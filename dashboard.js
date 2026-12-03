const config = window.PORTFOLIO_CONFIG || {};

const profileName = document.getElementById('profileName');
const profileTitle = document.getElementById('profileTitle');
const profileDepartment = document.getElementById('profileDepartment');
const profileSemester = document.getElementById('profileSemester');
const profileInterests = document.getElementById('profileInterests');
const profileUniversity = document.getElementById('profileUniversity');
const profileEmail = document.getElementById('profileEmail');
const projectForm = document.getElementById('projectForm');
const projectMessage = document.getElementById('projectMessage');
const projectList = document.getElementById('projectList');

if (profileName) profileName.textContent = config.name || 'Omma Sharika Shama';
if (profileTitle) profileTitle.textContent = config.title || 'Computer Science & Engineering Student';
if (profileDepartment) profileDepartment.textContent = 'CSE';
if (profileSemester) profileSemester.textContent = '4th Year, 2nd Semester';
if (profileInterests) profileInterests.textContent = (config.interests || []).slice(0, 2).join(', ');
if (profileUniversity) profileUniversity.textContent = config.university || 'Netrokona University';
if (profileEmail) profileEmail.textContent = config.email || 'omma.sharika@example.com';

const defaultProjects = [
  {
    title: 'University Registration Portal',
    category: 'Web App',
    description: 'A responsive registration system with email OTP verification and university student onboarding flow.',
    demoUrl: 'register.html',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Scientific Calculator',
    category: 'Tool',
    description: 'A lightweight calculator for core arithmetic and scientific functions.',
    demoUrl: 'calculator.html',
    createdAt: new Date().toISOString()
  }
];

async function loadProjects() {
  try {
    const response = await fetch('http://localhost:5000/api/projects');
    if (!response.ok) throw new Error('Backend unavailable');
    const data = await response.json();
    renderProjects(data.projects || defaultProjects);
  } catch (error) {
    renderProjects(defaultProjects);
  }
}

function renderProjects(items) {
  if (!projectList) return;

  if (!items || items.length === 0) {
    projectList.innerHTML = '<div class="empty-state">No submissions yet.</div>';
    return;
  }

  projectList.innerHTML = items
    .slice(0, 4)
    .map((item) => `
      <article class="mini-project">
        <div>
          <span class="tag">${item.category || 'Project'}</span>
          <h3>${item.title}</h3>
          <p>${item.description || 'Project description not provided.'}</p>
        </div>
        <a href="${item.demoUrl || '#'}" target="_blank" rel="noreferrer">Open</a>
      </article>
    `)
    .join('');
}

projectForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    title: document.getElementById('projectTitle').value.trim(),
    category: document.getElementById('projectCategory').value,
    description: document.getElementById('projectDescription').value.trim(),
    demoUrl: document.getElementById('projectDemo').value.trim()
  };

  if (!payload.title || !payload.category || !payload.description) {
    projectMessage.textContent = 'Please fill in the title, category, and summary.';
    projectMessage.classList.add('error');
    return;
  }

  projectMessage.classList.remove('error');
  projectMessage.textContent = 'Submitting...';

  try {
    const response = await fetch('http://localhost:5000/api/project-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Submission failed');
    }

    projectMessage.textContent = data.message || 'Project submitted successfully.';
    projectForm.reset();
    loadProjects();
  } catch (error) {
    projectMessage.textContent = error.message || 'Unable to submit project right now.';
    projectMessage.classList.add('error');
  }
});

loadProjects();
