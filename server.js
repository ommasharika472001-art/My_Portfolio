// =========================================================
// University Registration Backend
// - Stores contact messages and registrations in private Firestore
// - Uses local lowdb only for project submissions
// - Sends Gmail OTP codes and optional Telegram contact alerts
// =========================================================
import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import cors from "cors";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { createHash, randomInt, randomUUID } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
let firestore = null;
let firebaseInitializationFailed = false;
const emailTransport = EMAIL_USER && EMAIL_PASS
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    })
  : null;

function initializeFirebase() {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountPath && !serviceAccountJson) return;

  try {
    const serviceAccount = serviceAccountJson
      ? JSON.parse(serviceAccountJson)
      : JSON.parse(readFileSync(path.resolve(serviceAccountPath), "utf8"));
    const projectId = process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id;
    if (!projectId || !serviceAccount.client_email || !serviceAccount.private_key) {
      throw new Error("The Firebase service account is missing required credentials.");
    }

    const app = getApps().find((item) => item.name === "portfolio-firestore")
      || initializeApp({
        credential: cert(serviceAccount),
        projectId,
      }, "portfolio-firestore");
    firestore = getFirestore(app);
  } catch (error) {
    firebaseInitializationFailed = true;
    console.error("Firebase Admin initialization failed:", error.message);
  }
}

initializeFirebase();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const dbFile = path.join(__dirname, "db.json");
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, { users: [] });
const contactRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many messages were submitted. Please try again later." },
});
const registrationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many registration attempts. Please try again later." },
});
const verificationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many verification attempts. Please try again later." },
});
const resendRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many code requests. Please try again later." },
});

async function initDb() {
  await db.read();
  db.data ||= { users: [], projectSubmissions: [], contactMessages: [] };
  db.data.users ||= [];
  db.data.projectSubmissions ||= [];
  db.data.contactMessages ||= [];
  await db.write();
}

async function sendTelegramMessage(message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return { sent: false, reason: "not_configured" };
  }

  const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: message,
      disable_web_page_preview: true,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.description || "Telegram notification failed.");
  }

  if (!payload.ok) throw new Error(payload.description || "Telegram did not accept the notification.");
  return { sent: true };
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isGmailAddress(email) {
  const normalized = normalizeEmail(email);
  return /[^\s@]+@gmail\.com/i.test(normalized);
}

function generateOtp() {
  return String(randomInt(100000, 1000000));
}

function registrationRef(email) {
  const id = createHash("sha256").update(normalizeEmail(email)).digest("hex");
  return firestore.collection("registrations").doc(id);
}

const OTP_EXPIRY_MINUTES = 10;

function getOtpMessage(code) {
  return `Your Netrokona University verification code is ${code}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`;
}

function getWelcomeMessage(fullName) {
  return `Welcome ${fullName}! Your Netrokona University student account is now verified and active.`;
}

async function sendOtpEmail(user, code) {
  const message = getOtpMessage(code);

  if (!emailTransport) {
    throw new Error("Gmail verification is not configured.");
  }

  await emailTransport.sendMail({
    from: `"Netrokona University" <${EMAIL_USER}>`,
    to: user.email,
    subject: "Your Netrokona University verification code",
    text: message,
  });

}

async function sendWelcomeEmail(user) {
  const message = getWelcomeMessage(user.fullName);

  if (!emailTransport) {
    throw new Error("Gmail verification is not configured.");
  }

  await emailTransport.sendMail({
    from: `"Netrokona University" <${EMAIL_USER}>`,
    to: user.email,
    subject: "Registration successful",
    text: message,
  });
}

app.post("/api/register", registrationRateLimit, async (req, res) => {
  try {
    if (!firestore) {
      return res.status(503).json({
        message: "Firebase Firestore is not configured. Set up Firebase credentials before accepting registrations.",
      });
    }
    if (!emailTransport) {
      return res.status(503).json({
        message: "Gmail verification is not configured. Set EMAIL_USER and EMAIL_PASS before accepting registrations.",
      });
    }

    const {
      fullName,
      fatherName,
      motherName,
      dateOfBirth,
      gender,
      nid,
      studentId,
      department,
      semester,
      academicSession,
      sscGpa,
      hscGpa,
      phone,
      address,
      profilePhoto,
      email,
      password,
    } = req.body || {};

    if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 100) {
      return res.status(400).json({ message: "Full name is required." });
    }
    if (typeof fatherName !== "string" || !fatherName.trim() || fatherName.trim().length > 100) {
      return res.status(400).json({ message: "Father's name is required." });
    }
    if (typeof motherName !== "string" || !motherName.trim() || motherName.trim().length > 100) {
      return res.status(400).json({ message: "Mother's name is required." });
    }
    if (typeof dateOfBirth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || Number.isNaN(Date.parse(dateOfBirth)) || new Date(dateOfBirth).toISOString().slice(0, 10) !== dateOfBirth || new Date(dateOfBirth) > new Date()) {
      return res.status(400).json({ message: "A valid date of birth is required." });
    }
    if (!["male", "female", "other"].includes(gender)) {
      return res.status(400).json({ message: "Please select a valid gender." });
    }
    if (typeof nid !== "string" || !/^[\da-zA-Z -]{6,20}$/.test(nid.trim())) {
      return res.status(400).json({ message: "A valid NID or birth certificate number is required." });
    }
    if (typeof studentId !== "string" || !studentId.trim() || studentId.trim().length > 40) {
      return res.status(400).json({ message: "Student ID is required." });
    }
    if (typeof department !== "string" || !department.trim()) {
      return res.status(400).json({ message: "Department is required." });
    }
    if (typeof semester !== "string" || !semester.trim()) {
      return res.status(400).json({ message: "Year/Semester is required." });
    }
    if (typeof academicSession !== "string" || !/^\d{4}-\d{4}$/.test(academicSession) || Number(academicSession.slice(5)) <= Number(academicSession.slice(0, 4))) {
      return res.status(400).json({ message: "Enter a valid academic session, such as 2022-2023." });
    }
    if (!Number.isFinite(sscGpa) || sscGpa < 0 || sscGpa > 5 || !Number.isFinite(hscGpa) || hscGpa < 0 || hscGpa > 5) {
      return res.status(400).json({ message: "SSC and HSC GPA must be between 0 and 5." });
    }
    if (typeof phone !== "string" || !/^01[3-9]\d{8}$/.test(phone)) {
      return res.status(400).json({ message: "Enter a valid 11-digit Bangladesh mobile number." });
    }
    if (typeof address !== "string" || address.trim().length < 5 || address.trim().length > 300) {
      return res.status(400).json({ message: "A valid present address is required." });
    }
    if (typeof profilePhoto !== "string" || profilePhoto.length > 800000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(profilePhoto)) {
      return res.status(400).json({ message: "A valid passport photo is required. Please choose a JPG or PNG image up to 2 MB." });
    }
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Gmail address is required." });
    }
    if (!isGmailAddress(email)) {
      return res.status(400).json({ message: "Please use a valid Gmail address ending in @gmail.com." });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const normalizedEmail = normalizeEmail(email);
    const userRef = registrationRef(normalizedEmail);
    const existingSnapshot = await userRef.get();
    const existing = existingSnapshot.exists ? existingSnapshot.data() : null;

    if (existing?.verified) {
      return res.status(409).json({ message: "This Gmail address is already registered and verified." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const code = generateOtp();
    const otpExpiresAt = Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000;

    const userRecord = {
      fullName: fullName.trim(),
      fatherName: fatherName.trim(),
      motherName: motherName.trim(),
      dateOfBirth,
      gender,
      nid: nid.trim(),
      studentId: studentId.trim(),
      department,
      semester,
      academicSession,
      sscGpa,
      hscGpa,
      phone,
      address: address.trim(),
      profilePhoto,
      email: normalizedEmail,
      passwordHash,
      verified: false,
      otpHash: await bcrypt.hash(code, 10),
      otpExpiresAt,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    await userRef.set(userRecord);

    try {
      await sendOtpEmail(userRecord, code);
    } catch (sendErr) {
      console.error("OTP email send failed:", sendErr.message);
      await userRef.update({ otpHash: null, otpExpiresAt: null });
      return res.status(502).json({
        message: "We could not send a verification code to that email address. Please try again later.",
      });
    }

    return res.status(200).json({
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

app.post("/api/verify", verificationRateLimit, async (req, res) => {
  try {
    if (!firestore) {
      return res.status(503).json({ message: "Firebase Firestore is not configured." });
    }
    const { email, code } = req.body || {};

    if (typeof email !== "string" || !email.trim() || typeof code !== "string" || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ message: "Gmail address and verification code are required." });
    }

    const normalizedEmail = normalizeEmail(email);
    const userRef = registrationRef(normalizedEmail);
    const userSnapshot = await userRef.get();
    if (!userSnapshot.exists) {
      return res.status(404).json({ message: "No pending registration found for this Gmail address." });
    }

    const user = userSnapshot.data();

    if (user.verified) {
      return res.status(409).json({ message: "This account is already verified." });
    }

    if (Date.now() > user.otpExpiresAt) {
      return res.status(410).json({ message: "This code has expired. Please request a new one." });
    }

    if (typeof user.otpHash !== "string" || !(await bcrypt.compare(code.trim(), user.otpHash))) {
      return res.status(400).json({ message: "Incorrect verification code. Please try again." });
    }

    await userRef.update({
      verified: true,
      otpHash: null,
      otpExpiresAt: null,
      verifiedAt: new Date().toISOString(),
    });

    try {
      await sendWelcomeEmail(user);
    } catch (emailErr) {
      console.error("Welcome email failed:", emailErr.message);
    }

    return res.status(200).json({
      message: `Welcome, ${user.fullName}! Your student account is now verified and active.`,
    });
  } catch (err) {
    console.error("Verification error:", err);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

app.post("/api/resend-code", resendRateLimit, async (req, res) => {
  try {
    if (!firestore) {
      return res.status(503).json({ message: "Firebase Firestore is not configured." });
    }
    if (!emailTransport) {
      return res.status(503).json({ message: "Gmail verification is not configured." });
    }
    const { email } = req.body || {};
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Gmail address is required." });
    }

    const normalizedEmail = normalizeEmail(email);
    const userRef = registrationRef(normalizedEmail);
    const userSnapshot = await userRef.get();
    if (!userSnapshot.exists) {
      return res.status(404).json({ message: "No pending registration found for this Gmail address." });
    }

    const user = userSnapshot.data();
    if (user.verified) {
      return res.status(409).json({ message: "This account is already verified." });
    }

    const code = generateOtp();
    await userRef.update({
      otpHash: await bcrypt.hash(code, 10),
      otpExpiresAt: Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000,
    });

    try {
      await sendOtpEmail(user, code);
    } catch (sendErr) {
      console.error("Resend OTP failed:", sendErr.message);
      await userRef.update({ otpHash: null, otpExpiresAt: null });
      return res.status(502).json({ message: "Could not resend the verification code. Please try again later." });
    }

    return res.status(200).json({ message: "A new verification code has been sent." });
  } catch (err) {
    console.error("Resend error:", err);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

app.get("/api/projects", async (req, res) => {
  try {
    await db.read();
    const submissions = Array.isArray(db.data.projectSubmissions) ? db.data.projectSubmissions : [];
    res.json({ projects: submissions });
  } catch (error) {
    console.error("Project fetch error:", error);
    res.status(500).json({ message: "Unable to load project submissions." });
  }
});

app.post("/api/project-register", async (req, res) => {
  try {
    const { title, category, description, demoUrl } = req.body || {};

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Project title is required." });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ message: "Project category is required." });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Project summary is required." });
    }

    await db.read();
    db.data.projectSubmissions ||= [];

    const submission = {
      id: randomUUID(),
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      demoUrl: demoUrl && demoUrl.trim() ? demoUrl.trim() : "",
      createdAt: new Date().toISOString(),
    };

    db.data.projectSubmissions.push(submission);
    await db.write();

    try {
      await sendTelegramMessage(`New project submission: ${submission.title} (${submission.category})`);
    } catch (telegramErr) {
      console.warn("Telegram notification failed:", telegramErr.message);
    }

    return res.status(201).json({ message: "Project submitted successfully." });
  } catch (error) {
    console.error("Project submission error:", error);
    return res.status(500).json({ message: "Unable to submit project right now." });
  }
});

app.get("/api/contact-message-count", async (req, res) => {
  try {
    if (!firestore) return res.status(503).json({ message: "Firebase Firestore is not configured." });
    const snapshot = await firestore.collection("contactMessages").count().get();
    return res.json({ count: snapshot.data().count });
  } catch (error) {
    console.error("Contact message count error:", error.message);
    return res.status(500).json({ message: "Unable to load contact message count." });
  }
});

app.post("/api/contact", contactRateLimit, async (req, res) => {
  try {
    if (!firestore) {
      return res.status(503).json({
        message: "Firebase Firestore is not configured. Your message was not submitted; please try again after setup.",
      });
    }
    const { name, email, message } = req.body || {};

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({ message: "Name is required." });
    }
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) {
      return res.status(400).json({ message: "Email is required." });
    }
    if (typeof message !== "string" || !message.trim() || message.trim().length > 3500) {
      return res.status(400).json({ message: "Message is required." });
    }

    const contactRecord = {
      id: randomUUID(),
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    await firestore.collection("contactMessages").doc(contactRecord.id).create(contactRecord);

    let notification;
    try {
      notification = await sendTelegramMessage(
        `New portfolio contact message\nName: ${contactRecord.name}\nEmail: ${contactRecord.email}\nMessage:\n${contactRecord.message}`
      );
    } catch (telegramErr) {
      console.error("Telegram contact notification failed:", telegramErr.message);
      notification = { sent: false, reason: "failed" };
    }

    const responseMessage = notification.sent
      ? "Your message was saved securely and sent to Telegram."
      : notification.reason === "not_configured"
        ? "Your message was saved securely in Firebase, but Telegram is not configured yet."
        : "Your message was saved securely in Firebase, but the Telegram alert could not be sent.";
    return res.status(201).json({
      message: responseMessage,
      saved: true,
      telegramNotification: notification.sent ? "sent" : notification.reason,
    });
  } catch (error) {
    console.error("Contact submission error:", error.message);
    return res.status(500).json({ message: "Unable to save your message to Firebase. Please try again." });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    firebaseConfigured: Boolean(firestore) && !firebaseInitializationFailed,
    emailConfigured: Boolean(emailTransport),
    telegramConfigured: Boolean(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID),
  });
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});
