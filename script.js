const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

const themeToggle = document.getElementById("theme-toggle");
const themeModeSelect = document.getElementById("theme-mode-select");
const temperatureUnitSelect = document.getElementById("temperature-unit");
const timeFormatSelect = document.getElementById("time-format");
const alertToggle = document.getElementById("alert-toggle");
const alarmTimeInput = document.getElementById("alarm-time");
const setAlarmBtn = document.getElementById("set-alarm-btn");
const alarmStatusEl = document.getElementById("alarm-status");
const stopAlarmBtn = document.getElementById("stop-alarm-btn");
const resetCitiesBtn = document.getElementById("reset-cities");
const addCityForm = document.getElementById("add-city-form");
const addCityInput = document.getElementById("add-city-input");
const navButtons = document.querySelectorAll(".nav-btn");
const overviewPanel = document.getElementById("overview-panel");
const searchPage = document.getElementById("search-page");
const alertsPage = document.getElementById("alerts-page");
const weatherAlertListEl = document.getElementById("weather-alert-list");
const backToOverviewBtn = document.getElementById("back-to-overview");
const alertsBackBtn = document.getElementById("alerts-back-button");
const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const citySuggestionsEl = document.getElementById("city-suggestions");
const searchBtn = document.getElementById("search-btn");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const alertBannerEl = document.getElementById("alert-banner");
const cityNameEl = document.getElementById("city-name");
const countryEl = document.getElementById("country");
const tempEl = document.getElementById("temperature");
const conditionEl = document.getElementById("condition");
const weatherIconBadgeEl = document.getElementById("weather-icon-badge");
const iconEl = document.getElementById("weather-icon");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const feelsLikeEl = document.getElementById("feels-like");
const pressureEl = document.getElementById("pressure");
const windDirectionEl = document.getElementById("wind-direction");
const visibilityEl = document.getElementById("visibility");
const sunriseEl = document.getElementById("sunrise-time");
const sunsetEl = document.getElementById("sunset-time");
const savedCitiesEl = document.getElementById("saved-cities");
const savedCityWeatherEl = document.getElementById("saved-city-weather");
const refreshCitiesBtn = document.getElementById("refresh-cities");
const aboutButton = document.getElementById("about-button");
const aboutDialog = document.getElementById("about-dialog");
const closeAboutButton = document.getElementById("close-about");
const clockTimeEl = document.getElementById("clock-time");
const dateLabelEl = document.getElementById("date-label");
const timezoneLabelEl = document.getElementById("timezone-label");
const tempRangeEl = document.getElementById("temp-range");
const weekForecastEl = document.getElementById("week-forecast");
const detailCityNameEl = document.getElementById("detail-city-name");
const detailTempEl = document.getElementById("detail-temperature");
const detailConditionEl = document.getElementById("detail-condition");
const detailCountryEl = document.getElementById("detail-country");
const todayRangeEl = document.getElementById("today-range");
const detailTodayRangeEl = document.getElementById("detail-today-range");
const detailHumidityEl = document.getElementById("detail-humidity");
const detailWindEl = document.getElementById("detail-wind");
const detailFeelsLikeEl = document.getElementById("detail-feels-like");
const detailPressureEl = document.getElementById("detail-pressure");
const detailWindDirectionEl = document.getElementById("detail-wind-direction");
const detailVisibilityEl = document.getElementById("detail-visibility");
const saveSearchCityBtn = document.getElementById("save-search-city");

const weatherCodeMap = {
  0: { label: "Clear sky", emoji: "☀️" },
  1: { label: "Mainly clear", emoji: "🌤️" },
  2: { label: "Partly cloudy", emoji: "⛅" },
  3: { label: "Overcast", emoji: "☁️" },
  45: { label: "Fog", emoji: "🌫️" },
  48: { label: "Depositing rime fog", emoji: "🌫️" },
  51: { label: "Light drizzle", emoji: "🌦️" },
  53: { label: "Moderate drizzle", emoji: "🌦️" },
  55: { label: "Dense drizzle", emoji: "🌧️" },
  56: { label: "Freezing drizzle", emoji: "🌧️" },
  57: { label: "Heavy freezing drizzle", emoji: "🌧️" },
  61: { label: "Slight rain", emoji: "🌦️" },
  63: { label: "Moderate rain", emoji: "🌧️" },
  65: { label: "Heavy rain", emoji: "🌧️" },
  66: { label: "Freezing rain", emoji: "🌧️" },
  67: { label: "Heavy freezing rain", emoji: "🌧️" },
  71: { label: "Slight snow", emoji: "🌨️" },
  73: { label: "Moderate snow", emoji: "❄️" },
  75: { label: "Heavy snow", emoji: "❄️" },
  77: { label: "Snow grains", emoji: "❄️" },
  80: { label: "Slight rain showers", emoji: "🌦️" },
  81: { label: "Moderate rain showers", emoji: "🌧️" },
  82: { label: "Violent rain showers", emoji: "⛈️" },
  85: { label: "Slight snow showers", emoji: "🌨️" },
  86: { label: "Heavy snow showers", emoji: "❄️" },
  95: { label: "Thunderstorm", emoji: "⛈️" },
  96: { label: "Thunderstorm with hail", emoji: "⛈️" },
  99: { label: "Heavy thunderstorm with hail", emoji: "⛈️" }
};

const DEFAULT_CITIES = ["Dhaka", "Tokyo", "London"];
const COMMON_CITIES = [
  "Dhaka", "London", "Tokyo", "Paris", "New York", "Los Angeles", "Chicago", "Toronto", "Vancouver", "Sydney",
  "Melbourne", "Singapore", "Kuala Lumpur", "Bangkok", "Delhi", "Mumbai", "Kolkata", "Karachi", "Lahore", "Islamabad",
  "Dubai", "Abu Dhabi", "Doha", "Riyadh", "Istanbul", "Ankara", "Rome", "Milan", "Madrid", "Barcelona", "Lisbon",
  "Amsterdam", "Brussels", "Berlin", "Munich", "Vienna", "Prague", "Warsaw", "Budapest", "Athens", "Cairo", "Lagos",
  "Nairobi", "Cape Town", "Johannesburg", "Seoul", "Busan", "Beijing", "Shanghai", "Hong Kong", "Taipei", "Osaka",
  "Kyoto", "Jakarta", "Manila", "Auckland", "Wellington", "San Francisco", "Seattle", "Boston", "Miami", "Mexico City",
  "Sao Paulo", "Buenos Aires", "Santiago", "Dhaka"
];
const STORAGE_KEY = "weather-sense-cities";
const THEME_KEY = "weather-sense-theme";
const ALARM_KEY = "weather-sense-alarm";
const PRIMARY_CITY_KEY = "weather-sense-primary-city";
const TEMPERATURE_UNIT_KEY = "weather-sense-temperature-unit";
const TIME_FORMAT_KEY = "weather-sense-time-format";
const ALARM_FIRED_KEY = "weather-sense-alarm-fired";

let currentForecast = null;
let currentLocation = null;
let primaryCity = localStorage.getItem(PRIMARY_CITY_KEY) || "Dhaka";
let currentCity = primaryCity;
let currentView = "overview";
let currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
let currentWeatherCode = 0;
let themeMode = localStorage.getItem(THEME_KEY) || "auto";
let temperatureUnit = localStorage.getItem(TEMPERATURE_UNIT_KEY) || "C";
let timeFormat = localStorage.getItem(TIME_FORMAT_KEY) || "12";
const cityWeatherCache = new Map();
let alarmAudioContext = null;
let alarmSoundInterval = null;
let suggestionTimer = null;
let suggestionController = null;

function resolveWeatherType(code) {
  if ([0, 1].includes(code)) return "clear";
  if ([45, 48].includes(code)) return "fog";
  if ([2, 3].includes(code)) return "cloudy";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return "clear";
}

function setCurrentView(view) {
  currentView = view;
  overviewPanel.classList.toggle("hidden", view === "search" || view === "alerts");
  searchPage.classList.toggle("hidden", view !== "search");
  alertsPage.classList.toggle("hidden", view !== "alerts");
  navButtons.forEach((button) => {
    const isActive = button.dataset.view === view;
    button.classList.toggle("active", isActive);
  });

  if (view === "settings") {
    document.querySelector(".settings-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function readSavedCities() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return DEFAULT_CITIES.slice();
    const saved = JSON.parse(stored);
    return Array.isArray(saved) ? saved.filter((city) => typeof city === "string") : DEFAULT_CITIES.slice();
  } catch {
    return DEFAULT_CITIES.slice();
  }
}

function saveCities(cities) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
}

function getWeatherMeta(code) {
  return weatherCodeMap[code] || { label: "Weather conditions", emoji: "🌤️" };
}

function convertTemperature(value) {
  return temperatureUnit === "F" ? (value * 9) / 5 + 32 : value;
}

function roundedTemperature(value) {
  return Math.round(convertTemperature(value));
}

function normalizedCityName(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function cityEditDistance(first, second) {
  const left = normalizedCityName(first);
  const right = normalizedCityName(second);
  const grid = Array.from({ length: left.length + 1 }, () => Array(right.length + 1).fill(0));
  for (let row = 0; row <= left.length; row += 1) grid[row][0] = row;
  for (let column = 0; column <= right.length; column += 1) grid[0][column] = column;

  for (let row = 1; row <= left.length; row += 1) {
    for (let column = 1; column <= right.length; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1;
      grid[row][column] = Math.min(
        grid[row - 1][column] + 1,
        grid[row][column - 1] + 1,
        grid[row - 1][column - 1] + cost
      );
      if (row > 1 && column > 1 && left[row - 1] === right[column - 2] && left[row - 2] === right[column - 1]) {
        grid[row][column] = Math.min(grid[row][column], grid[row - 2][column - 2] + cost);
      }
    }
  }
  return grid[left.length][right.length];
}

function findCloseCityMatch(query) {
  const candidates = [...new Set([...COMMON_CITIES, ...readSavedCities()])];
  const normalizedQuery = normalizedCityName(query);
  const maximumDistance = normalizedQuery.length <= 5 ? 1 : 2;
  return candidates
    .map((name) => ({ name, distance: cityEditDistance(query, name) }))
    .filter((match) => match.distance > 0 && match.distance <= maximumDistance)
    .sort((first, second) => first.distance - second.distance || first.name.localeCompare(second.name))[0]?.name || "";
}

function hideCitySuggestions() {
  citySuggestionsEl.classList.add("hidden");
  citySuggestionsEl.replaceChildren();
}

function renderCitySuggestions(results, query) {
  const matches = new Map();
  const closeMatch = findCloseCityMatch(query);
  if (closeMatch) {
    matches.set(`${closeMatch}|Suggested spelling`, { name: closeMatch, country: "Suggested spelling", isSpellingSuggestion: true });
  }
  results.forEach((location) => {
    if (![...matches.values()].some((match) => match.name.toLowerCase() === location.name.toLowerCase())) {
      matches.set(`${location.name}|${location.country || ""}`, location);
    }
  });

  citySuggestionsEl.replaceChildren();
  [...matches.values()].slice(0, 7).forEach((location) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "city-suggestion";
    option.setAttribute("role", "option");
    const name = document.createElement("strong");
    name.textContent = location.name;
    const detail = document.createElement("span");
    detail.textContent = location.isSpellingSuggestion ? "Suggested spelling" : [location.admin1, location.country].filter(Boolean).join(", ");
    option.append(name, detail);
    option.addEventListener("click", () => {
      cityInput.value = location.name;
      hideCitySuggestions();
      form.requestSubmit();
    });
    citySuggestionsEl.appendChild(option);
  });

  citySuggestionsEl.classList.toggle("hidden", matches.size === 0);
}

async function updateCitySuggestions(query) {
  if (query.trim().length < 2) {
    hideCitySuggestions();
    return;
  }

  if (suggestionController) suggestionController.abort();
  suggestionController = new AbortController();
  const controller = suggestionController;
  try {
    const response = await fetch(`${GEOCODING_API_URL}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`, { signal: controller.signal });
    if (!response.ok) throw new Error("City suggestions unavailable");
    const data = await response.json();
    if (controller === suggestionController) renderCitySuggestions(data.results || [], query);
  } catch (error) {
    if (error.name !== "AbortError" && controller === suggestionController) renderCitySuggestions([], query);
  }
}

function formatClock() {
  const now = new Date();
  const timeZone = currentTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

  clockTimeEl.textContent = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: timeFormat === "12"
  }).format(now);

  dateLabelEl.textContent = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(now);
  timezoneLabelEl.textContent = timeZone.replaceAll("_", " ");
}

function updateSkyMood() {
  const timeZone = currentTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(now);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  const localDate = `${part("year")}-${part("month")}-${part("day")}`;
  const localMinutes = Number(part("hour")) * 60 + Number(part("minute"));

  const weatherType = resolveWeatherType(currentWeatherCode);
  document.body.dataset.weather = weatherType;

  const daily = currentForecast?.daily;
  const todayIndex = daily?.time?.indexOf(localDate) ?? -1;
  const minuteOf = (value) => {
    const time = value?.match(/T(\d{2}):(\d{2})/);
    return time ? Number(time[1]) * 60 + Number(time[2]) : null;
  };
  const sunrise = todayIndex >= 0 ? minuteOf(daily.sunrise[todayIndex]) : null;
  const sunset = todayIndex >= 0 ? minuteOf(daily.sunset[todayIndex]) : null;

  if (sunrise === null || sunset === null) {
    const hour = Math.floor(localMinutes / 60);
    document.body.dataset.sky = hour >= 6 && hour < 17 ? "day" : hour < 20 && hour >= 17 ? "sunset" : "night";
    applyTheme();
    return;
  }

  const daylightDuration = sunset - sunrise;
  const daylightProgress = Math.max(0, Math.min(1, (localMinutes - sunrise) / daylightDuration));
  const isDay = localMinutes >= sunrise && localMinutes <= sunset;
  const twilightMinutes = 45;

  if (isDay) {
    document.body.dataset.sky = localMinutes - sunrise < twilightMinutes || sunset - localMinutes < twilightMinutes ? "sunset" : "day";
    document.body.style.setProperty("--sun-x", `${4 + daylightProgress * 92}%`);
    document.body.style.setProperty("--sun-y", `${70 - Math.sin(daylightProgress * Math.PI) * 52}%`);
  } else {
    document.body.dataset.sky = "night";
    const nextSunrise = todayIndex < daily.sunrise.length - 1 ? minuteOf(daily.sunrise[todayIndex + 1]) : sunrise;
    const nightDuration = 1440 - sunset + nextSunrise;
    const nightElapsed = localMinutes > sunset
      ? localMinutes - sunset
      : 1440 - sunset + localMinutes;
    const nightProgress = Math.max(0, Math.min(1, nightElapsed / nightDuration));
    document.body.style.setProperty("--moon-x", `${88 - nightProgress * 76}%`);
    document.body.style.setProperty("--moon-y", `${68 - Math.sin(nightProgress * Math.PI) * 48}%`);
  }
  applyTheme();
}

function applyTheme() {
  const wasLight = document.body.classList.contains("theme-light");
  const isDark = themeMode === "dark" || (themeMode === "auto" && document.body.dataset.sky !== "day");
  document.body.classList.toggle("theme-dark", isDark);
  document.body.classList.toggle("theme-light", !isDark);
  themeToggle.classList.toggle("active", !isDark);
  themeModeSelect.value = themeMode;
  if (wasLight !== !isDark && currentForecast) {
    renderWeatherCharts(currentForecast);
    renderWeatherCharts(currentForecast, "detail-");
  }
}

function setTheme(theme) {
  themeMode = theme;
  applyTheme();
  localStorage.setItem(THEME_KEY, theme);
}

function showLoading(isLoading) {
  loadingEl.hidden = !isLoading;
  searchBtn.disabled = isLoading;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function clearError() {
  errorEl.textContent = "";
  errorEl.hidden = true;
}

function showAlert(message) {
  if (!alertToggle.checked) return;
  alertBannerEl.textContent = message;
  alertBannerEl.classList.remove("hidden");
}

function hideAlert() {
  alertBannerEl.classList.add("hidden");
  alertBannerEl.textContent = "";
}

function persistCity(city) {
  const value = city.trim();
  if (!value) return false;

  const list = readSavedCities();
  if (list.some((item) => item.toLowerCase() === value.toLowerCase())) return false;
  if (list.length >= 8) return false;
  saveCities([...list, value]);
  renderSavedCities();
  renderCityOverview();
  return true;
}

function renderSavedCities() {
  const cities = readSavedCities();
  savedCitiesEl.innerHTML = "";

  cities.forEach((city) => {
    const row = document.createElement("div");
    row.className = "city-row";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "city-chip" + (city.toLowerCase() === currentCity.toLowerCase() ? " selected" : "");
    openButton.textContent = city;
    openButton.addEventListener("click", () => {
      setCurrentView("overview");
      fetchWeather(city);
    });

    const defaultButton = document.createElement("button");
    defaultButton.type = "button";
    defaultButton.className = "city-action" + (city.toLowerCase() === primaryCity.toLowerCase() ? " is-primary" : "");
    defaultButton.textContent = city.toLowerCase() === primaryCity.toLowerCase() ? "★" : "☆";
    defaultButton.setAttribute("aria-label", `Set ${city} as default city`);
    defaultButton.title = `Set ${city} as default city`;
    defaultButton.addEventListener("click", () => setPrimaryCity(city));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "city-action city-remove";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Remove ${city}`);
    removeButton.addEventListener("click", () => removeCity(city));

    row.append(openButton, defaultButton, removeButton);
    savedCitiesEl.appendChild(row);
  });
}

function renderCityOverview() {
  const cities = readSavedCities();
  savedCityWeatherEl.replaceChildren();

  if (!cities.length) {
    const emptyState = document.createElement("p");
    emptyState.className = "city-empty-state";
    emptyState.textContent = "Add a city to see its local weather here.";
    savedCityWeatherEl.appendChild(emptyState);
    return;
  }

  cities.forEach((city) => {
    const cached = cityWeatherCache.get(city.toLowerCase());
    const entry = cached?.weatherData ? cached : null;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "city-weather-card" + (city.toLowerCase() === primaryCity.toLowerCase() ? " primary-city" : "");
    card.addEventListener("click", () => {
      setCurrentView("overview");
      fetchWeather(city);
    });

    const heading = document.createElement("span");
    heading.className = "city-weather-name";
    heading.textContent = entry?.location.country ? `${entry.location.name}, ${entry.location.country}` : city;

    const condition = document.createElement("span");
    condition.className = "city-weather-condition";
    condition.textContent = entry ? getWeatherMeta(entry.weatherData.current.weather_code).label : cached?.error ? "Weather unavailable" : "Loading weather...";

    const temperature = document.createElement("strong");
    temperature.className = "city-weather-temperature";
    temperature.textContent = entry ? `${roundedTemperature(entry.weatherData.current.temperature_2m)}°${temperatureUnit}` : "--°";

    const localClock = document.createElement("time");
    localClock.className = "city-local-time";
    localClock.dataset.timezone = entry?.weatherData.timezone || "";
    localClock.textContent = entry ? formatCityClock(entry.weatherData.timezone) : cached?.error ? "Time unavailable" : "Local time loading";

    const icon = document.createElement("span");
    icon.className = "city-weather-icon";
    icon.textContent = entry ? getWeatherMeta(entry.weatherData.current.weather_code).emoji : cached?.error ? "!" : "…";
    icon.setAttribute("aria-hidden", "true");

    const top = document.createElement("span");
    top.className = "city-weather-top";
    top.append(heading, icon);
    card.append(top, condition, temperature, localClock);
    savedCityWeatherEl.appendChild(card);
  });
}

function formatCityClock(timeZone) {
  if (!timeZone) return "Local time loading";
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hour12: timeFormat === "12" }).format(new Date());
}

function updateCityClocks() {
  document.querySelectorAll(".city-local-time[data-timezone]").forEach((clock) => {
    clock.textContent = formatCityClock(clock.dataset.timezone);
  });
}

async function loadCityWeather(city, forceRefresh = false) {
  const key = city.trim().toLowerCase();
  const cached = cityWeatherCache.get(key);
  if (!forceRefresh && cached) {
    if (cached.promise) return cached.promise;
    if (Date.now() - cached.fetchedAt < 10 * 60 * 1000) return cached;
  }

  const request = (async () => {
    const geoResponse = await fetch(`${GEOCODING_API_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    if (!geoResponse.ok) throw new Error("Unable to search for that city.");
    const geoData = await geoResponse.json();
    const location = geoData.results?.[0];
    if (!location) throw new Error("City not found. Please enter a valid city name.");

    const weatherUrl = `${WEATHER_API_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,weather_code,wind_speed_10m,wind_direction_10m,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_max,pressure_msl_max&timezone=auto&forecast_days=7`;
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Unable to load the weather forecast for this location.");
    const weatherData = await weatherResponse.json();
    const entry = { location, weatherData, fetchedAt: Date.now() };
    cityWeatherCache.set(key, entry);
    cityWeatherCache.set(location.name.toLowerCase(), entry);
    return entry;
  })();

  cityWeatherCache.set(key, { promise: request });
  try {
    return await request;
  } catch (error) {
    cityWeatherCache.delete(key);
    throw error;
  }
}

function setPrimaryCity(city) {
  primaryCity = city;
  localStorage.setItem(PRIMARY_CITY_KEY, city);
  renderSavedCities();
  renderCityOverview();
  setCurrentView("overview");
  fetchWeather(city);
}

function removeCity(city) {
  const remaining = readSavedCities().filter((item) => item.toLowerCase() !== city.toLowerCase());
  if (!remaining.length) {
    showError("Keep at least one saved city in your dashboard.");
    return;
  }

  saveCities(remaining);
  if (primaryCity.toLowerCase() === city.toLowerCase()) {
    primaryCity = remaining[0];
    localStorage.setItem(PRIMARY_CITY_KEY, primaryCity);
  }
  cityWeatherCache.delete(city.toLowerCase());
  renderSavedCities();
  renderCityOverview();
  if (currentCity.toLowerCase() === city.toLowerCase()) fetchWeather(primaryCity);
}

async function refreshSavedCityWeather(forceRefresh = false) {
  const cities = readSavedCities();
  renderCityOverview();
  await Promise.all(cities.map(async (city) => {
    try {
      await loadCityWeather(city, forceRefresh);
    } catch {
      cityWeatherCache.set(city.toLowerCase(), { error: true });
    }
  }));
  renderCityOverview();
}

function buildLineChart(svg, series, labels, unit) {
  const [viewX, viewY, width, height] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
  const padding = { top: 16, right: 18, bottom: 30, left: 18 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const availableSeries = series.filter((item) => Array.isArray(item.values) && item.values.length === labels.length);

  if (!availableSeries.length || !labels.length) {
    svg.innerHTML = `<text class="chart-empty" x="${width / 2}" y="${height / 2}" text-anchor="middle">Forecast metric unavailable</text>`;
    return;
  }

  const allValues = availableSeries.flatMap((item) => item.values).filter(Number.isFinite);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const range = maxValue - minValue || 1;
  const xFor = (index) => padding.left + (labels.length === 1 ? chartWidth / 2 : (index * chartWidth) / (labels.length - 1));
  const yFor = (value) => padding.top + chartHeight - ((value - minValue) / range) * chartHeight;

  const paths = availableSeries.map((item, seriesIndex) => {
    const points = item.values.map((value, index) => `${xFor(index)},${yFor(value)}`);
    const fillId = `gradient-${svg.id}-${seriesIndex}`;
    const fillPath = availableSeries.length === 1
      ? `<path d="M ${points[0]} L ${points.slice(1).join(" L ")} L ${xFor(labels.length - 1)},${padding.top + chartHeight} L ${xFor(0)},${padding.top + chartHeight} Z" fill="url(#${fillId})"></path>`
      : "";
    const dots = item.values.map((value, index) => `<circle cx="${xFor(index)}" cy="${yFor(value)}" r="3"><title>${labels[index]}: ${Math.round(value)}${unit}</title></circle>`).join("");

    return `
      ${fillPath}
      <polyline points="${points.join(" ")}" fill="none" stroke="${item.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>
      <g fill="${item.color}">${dots}</g>
    `;
  }).join("");

  const dayLabels = labels.map((label, index) => `<text x="${xFor(index)}" y="${height - 6}" text-anchor="middle">${label}</text>`).join("");
  svg.innerHTML = `<defs>${availableSeries.map((item, index) => `<linearGradient id="gradient-${svg.id}-${index}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${item.color}" stop-opacity="0.28"></stop><stop offset="100%" stop-color="${item.color}" stop-opacity="0"></stop></linearGradient>`).join("")}</defs><g class="chart-lines">${paths}</g><g class="chart-days">${dayLabels}</g>`;
}

function renderWeatherCharts(data, prefix = "") {
  const daily = data.daily;
  const labels = daily.time.map((day) => new Intl.DateTimeFormat("en-US", { timeZone: data.timezone, weekday: "short" }).format(new Date(`${day}T12:00:00Z`)));
  const unit = `°${temperatureUnit}`;
  const isLight = document.body.classList.contains("theme-light");
  const colors = isLight
    ? { high: "#b54708", low: "#0067a8", humidity: "#006a75", wind: "#6540a5", pressure: "#26733d" }
    : { high: "#ffbd70", low: "#7dd3fc", humidity: "#7dd3fc", wind: "#c4b5fd", pressure: "#86efac" };

  buildLineChart(document.getElementById(`${prefix}temperature-chart`), [
    { values: daily.temperature_2m_max.map(convertTemperature), color: colors.high },
    { values: daily.temperature_2m_min.map(convertTemperature), color: colors.low }
  ], labels, unit);
  buildLineChart(document.getElementById(`${prefix}humidity-chart`), [
    { values: daily.relative_humidity_2m_max, color: colors.humidity }
  ], labels, "%");
  buildLineChart(document.getElementById(`${prefix}wind-chart`), [
    { values: daily.wind_speed_10m_max, color: colors.wind }
  ], labels, " km/h");
  buildLineChart(document.getElementById(`${prefix}pressure-chart`), [
    { values: daily.pressure_msl_max, color: colors.pressure }
  ], labels, " hPa");

  const minTemp = Math.min(...daily.temperature_2m_min);
  const maxTemp = Math.max(...daily.temperature_2m_max);
  const range = `${roundedTemperature(minTemp)}°${temperatureUnit} to ${roundedTemperature(maxTemp)}°${temperatureUnit}`;
  const rangeTarget = document.getElementById(prefix ? "detail-temp-range" : "temp-range");
  if (rangeTarget) rangeTarget.textContent = range;
}

function renderWeekForecast(data, target = weekForecastEl) {
  const daily = data.daily;
  target.innerHTML = daily.time.map((day, index) => {
    const code = daily.weather_code[index];
    const meta = getWeatherMeta(code);
    const low = roundedTemperature(daily.temperature_2m_min[index]);
    const high = roundedTemperature(daily.temperature_2m_max[index]);
    const label = new Intl.DateTimeFormat("en-US", { timeZone: data.timezone, weekday: "short" }).format(new Date(`${day}T12:00:00Z`));
    return `
      <article class="day-card ${index === 0 ? "active" : ""}">
        <span class="day-name">${label}</span>
        <span class="day-icon" aria-label="${meta.label}">${meta.emoji}</span>
        <strong>${high}°</strong>
        <span class="day-low">${low}°</span>
      </article>
    `;
  }).join("");
}

function formatTime(value) {
  const match = value?.match(/T(\d{2}):(\d{2})/);
  if (!match) return "--:--";
  const hours = Number(match[1]);
  const minutes = match[2];
  if (timeFormat === "24") return `${String(hours).padStart(2, "0")}:${minutes}`;
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}

function evaluateAlerts(data) {
  const daily = data.daily;
  const precipitationRisk = Math.max(...(daily.precipitation_probability_max || [0]));
  const thunder = daily.weather_code.some((code) => [95, 96, 99].includes(code));
  const windy = Math.max(...(daily.wind_speed_10m_max || [0])) > 30;

  if (!alertToggle.checked) {
    hideAlert();
  } else if (thunder) {
    showAlert("⚠️ Thunderstorm alert: strong weather activity is expected today.");
  } else if (precipitationRisk >= 75 || windy) {
    showAlert("🌧️ Rain alert: carry an umbrella and expect gusty conditions.");
  } else {
    hideAlert();
  }

  renderAlertsPage(data);
}

function renderAlertsPage(data) {
  const daily = data.daily;
  const messages = [];
  const todayCode = daily.weather_code[0];
  const precipitation = daily.precipitation_probability_max?.[0];
  const maxWind = daily.wind_speed_10m_max?.[0];

  if ([95, 96, 99].includes(todayCode)) messages.push({ kind: "danger", title: "Thunderstorm risk", detail: "Thunderstorm conditions are forecast today. Monitor local safety advice." });
  if (typeof precipitation === "number" && precipitation >= 75) messages.push({ kind: "warning", title: "High precipitation probability", detail: `${Math.round(precipitation)}% chance of precipitation today.` });
  if (typeof maxWind === "number" && maxWind > 30) messages.push({ kind: "warning", title: "Strong wind forecast", detail: `Forecast wind may reach ${Math.round(maxWind)} km/h today.` });

  weatherAlertListEl.replaceChildren();
  if (!messages.length) {
    const clear = document.createElement("article");
    clear.className = "weather-alert-item alert-clear";
    clear.textContent = "No severe weather alerts for today based on the available forecast.";
    weatherAlertListEl.appendChild(clear);
    return;
  }

  messages.forEach((message) => {
    const item = document.createElement("article");
    item.className = `weather-alert-item alert-${message.kind}`;
    const title = document.createElement("strong");
    title.textContent = message.title;
    const detail = document.createElement("p");
    detail.textContent = message.detail;
    item.append(title, detail);
    weatherAlertListEl.appendChild(item);
  });
}

async function handleAlarm() {
  const alarmValue = alarmTimeInput.value;
  if (!alarmValue) {
    alarmStatusEl.textContent = "Choose an alarm time first.";
    alarmTimeInput.focus();
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    alarmStatusEl.textContent = "Sound alarms are not supported by this browser.";
    return;
  }

  if (!alarmAudioContext || alarmAudioContext.state === "closed") {
    alarmAudioContext = new AudioContextClass();
  }
  try {
    await alarmAudioContext.resume();
    if (alarmAudioContext.state !== "running") {
      alarmStatusEl.textContent = "Sound is blocked by the browser. Allow sound for this site, then press Set alarm again.";
      return;
    }
  } catch {
    alarmStatusEl.textContent = "Sound could not start. Allow sound for this site, then press Set alarm again.";
    return;
  }

  localStorage.setItem(ALARM_KEY, alarmValue);
  localStorage.removeItem(ALARM_FIRED_KEY);
  playAlarmChime();
  alarmStatusEl.textContent = `Alarm set for ${alarmValue} in ${currentCity} local time. A test sound just played. Keep this page open for the alarm.`;
}

function playAlarmChime() {
  if (!alarmAudioContext || alarmAudioContext.state !== "running") return;

  const tones = [880, 1174.66, 987.77];
  const startAt = alarmAudioContext.currentTime;
  tones.forEach((frequency, index) => {
    const oscillator = alarmAudioContext.createOscillator();
    const gain = alarmAudioContext.createGain();
    const start = startAt + index * 0.22;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
    oscillator.connect(gain);
    gain.connect(alarmAudioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.2);
  });
}

function startAlarmSound() {
  stopAlarmSound();
  stopAlarmBtn.hidden = false;
  alarmStatusEl.textContent = "Alarm is ringing. Stop the sound when you are ready.";
  playAlarmChime();
  alarmSoundInterval = window.setInterval(playAlarmChime, 1800);
}

function stopAlarmSound() {
  if (alarmSoundInterval !== null) {
    window.clearInterval(alarmSoundInterval);
    alarmSoundInterval = null;
  }
  stopAlarmBtn.hidden = true;
}

function checkAlarmMatch() {
  const alarmValue = localStorage.getItem(ALARM_KEY);
  if (!alarmValue) return;

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: currentTimezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());
  const nowTime = `${parts.find((part) => part.type === "hour")?.value}:${parts.find((part) => part.type === "minute")?.value}`;
  const localDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: currentTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
  const fireKey = `${currentTimezone}:${localDate}:${alarmValue}`;
  if (nowTime === alarmValue && localStorage.getItem(ALARM_FIRED_KEY) !== fireKey) {
    localStorage.setItem(ALARM_FIRED_KEY, fireKey);
    startAlarmSound();
    showAlert(`⏰ Weather alarm for ${currentCity}: it is ${alarmValue}.`);
  }
}

function displayWeather(location, weatherData) {
  const current = weatherData.current;
  const daily = weatherData.daily;
  currentTimezone = weatherData.timezone || currentTimezone;
  currentWeatherCode = current.weather_code;

  if (!location || !current || typeof current.temperature_2m !== "number") {
    showError("Weather data is incomplete. Please try again.");
    return;
  }

  const weatherMeta = getWeatherMeta(current.weather_code);
  currentLocation = location;
  currentCity = location.name;
  currentForecast = weatherData;
  formatClock();
  updateSkyMood();
  cityNameEl.textContent = location.name;
  countryEl.textContent = location.country || "";
  tempEl.textContent = roundedTemperature(current.temperature_2m);
  document.querySelectorAll(".unit").forEach((unit) => {
    unit.textContent = `°${temperatureUnit}`;
  });
  conditionEl.textContent = weatherMeta.label;
  weatherIconBadgeEl.textContent = weatherMeta.emoji;
  humidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  windEl.textContent = `${Number(current.wind_speed_10m).toFixed(1)} km/h`;
  windDirectionEl.textContent = Number.isFinite(current.wind_direction_10m) ? `${Math.round(current.wind_direction_10m)}°` : "Unavailable";
  visibilityEl.textContent = Number.isFinite(current.visibility) ? `${(current.visibility / 1000).toFixed(1)} km` : "Unavailable";
  feelsLikeEl.textContent = `${roundedTemperature(current.apparent_temperature)}°${temperatureUnit}`;
  pressureEl.textContent = `${Math.round(current.pressure_msl)} hPa`;
  const todayRange = `Today: ${roundedTemperature(daily.temperature_2m_max[0])}°${temperatureUnit} / ${roundedTemperature(daily.temperature_2m_min[0])}°${temperatureUnit}`;
  todayRangeEl.textContent = todayRange;
  sunriseEl.textContent = formatTime(daily.sunrise[0]);
  sunsetEl.textContent = formatTime(daily.sunset[0]);

  detailCityNameEl.textContent = location.name;
  detailTempEl.textContent = roundedTemperature(current.temperature_2m);
  detailConditionEl.textContent = weatherMeta.label;
  detailCountryEl.textContent = location.country || "";
  detailTodayRangeEl.textContent = todayRange;
  detailHumidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  detailWindEl.textContent = `${Number(current.wind_speed_10m).toFixed(1)} km/h`;
  detailWindDirectionEl.textContent = windDirectionEl.textContent;
  detailVisibilityEl.textContent = visibilityEl.textContent;
  detailFeelsLikeEl.textContent = `${roundedTemperature(current.apparent_temperature)}°${temperatureUnit}`;
  detailPressureEl.textContent = `${Math.round(current.pressure_msl)} hPa`;

  const svgWeather = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="${weatherMeta.label}">
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-size="58">${weatherMeta.emoji}</text>
    </svg>
  `;
  iconEl.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgWeather)}`;
  iconEl.alt = weatherMeta.label;

  renderWeatherCharts(weatherData);
  renderWeatherCharts(weatherData, "detail-");
  renderWeekForecast(weatherData);
  renderWeekForecast(weatherData, document.getElementById("detail-week-forecast"));
  evaluateAlerts(weatherData);
  renderSavedCities();
  renderCityOverview();
}

async function fetchWeather(city, forceRefresh = false) {
  clearError();
  hideAlert();
  showLoading(true);

  try {
    const { location, weatherData } = await loadCityWeather(city, forceRefresh);
    displayWeather(location, weatherData);
  } catch (error) {
    showError(error.message || "Unable to connect to the server. Please check your internet connection.");
  } finally {
    showLoading(false);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const typedCity = cityInput.value.trim();

  if (!typedCity) {
    showError("Please enter a city name.");
    return;
  }

  const correctedCity = findCloseCityMatch(typedCity);
  const city = correctedCity || typedCity;
  cityInput.value = "";
  hideCitySuggestions();
  setCurrentView("search");
  fetchWeather(city).then(() => {
    if (correctedCity && !errorEl.hidden) return;
    if (correctedCity) showAlert(`Spelling corrected to ${correctedCity}.`);
  });
});

cityInput.addEventListener("input", () => {
  window.clearTimeout(suggestionTimer);
  const query = cityInput.value.trim();
  suggestionTimer = window.setTimeout(() => updateCitySuggestions(query), 240);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideCitySuggestions();
});

document.addEventListener("click", (event) => {
  if (!form.contains(event.target)) hideCitySuggestions();
});

addCityForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const city = addCityInput.value.trim();

  if (!city) {
    showError("Please enter a city name to add.");
    return;
  }

  clearError();
  loadingEl.textContent = "Finding city and loading its weather...";
  showLoading(true);
  try {
    const { location } = await loadCityWeather(city);
    if (readSavedCities().some((savedCity) => savedCity.toLowerCase() === location.name.toLowerCase())) {
      showError(`${location.name} is already in your saved locations.`);
      return;
    }
    if (!persistCity(location.name)) {
      showError("You can save up to eight cities.");
      return;
    }
    addCityInput.value = "";
    renderCityOverview();
  } catch (error) {
    showError(error.message || "Unable to add this city. Please try again.");
  } finally {
    loadingEl.textContent = "Loading weather information...";
    showLoading(false);
  }
});

resetCitiesBtn.addEventListener("click", () => {
  if (!window.confirm("Reset saved cities to Dhaka, Tokyo, and London?")) return;
  saveCities(DEFAULT_CITIES.slice());
  primaryCity = DEFAULT_CITIES[0];
  localStorage.setItem(PRIMARY_CITY_KEY, primaryCity);
  renderSavedCities();
  refreshSavedCityWeather(true);
  fetchWeather(primaryCity);
  setCurrentView("overview");
});

refreshCitiesBtn.addEventListener("click", async () => {
  await refreshSavedCityWeather(true);
  await fetchWeather(currentCity, true);
});

alertToggle.addEventListener("change", () => {
  if (!alertToggle.checked) {
    hideAlert();
    return;
  }
  if (currentForecast) evaluateAlerts(currentForecast);
});

setAlarmBtn.addEventListener("click", handleAlarm);
stopAlarmBtn.addEventListener("click", () => {
  stopAlarmSound();
  alarmStatusEl.textContent = "Alarm sound stopped.";
});
aboutButton.addEventListener("click", () => aboutDialog.showModal());
closeAboutButton.addEventListener("click", () => aboutDialog.close());

backToOverviewBtn.addEventListener("click", () => {
  setCurrentView("overview");
  fetchWeather(primaryCity);
});

alertsBackBtn.addEventListener("click", () => setCurrentView("overview"));

saveSearchCityBtn.addEventListener("click", () => {
  if (!currentLocation) return;
  if (!persistCity(currentLocation.name)) {
    showError(readSavedCities().some((city) => city.toLowerCase() === currentLocation.name.toLowerCase())
      ? `${currentLocation.name} is already in your saved locations.`
      : "You can save up to eight cities.");
    return;
  }
  showAlert(`${currentLocation.name} added to saved locations.`);
});

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetView = button.dataset.view;
    setCurrentView(targetView);
    if (targetView === "search") {
      fetchWeather(currentCity);
    }
    if (targetView === "alerts" && currentForecast) renderAlertsPage(currentForecast);
  });
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("theme-dark") ? "light" : "dark";
  setTheme(nextTheme);
});

themeModeSelect.addEventListener("change", () => setTheme(themeModeSelect.value));

temperatureUnitSelect.addEventListener("change", () => {
  temperatureUnit = temperatureUnitSelect.value;
  localStorage.setItem(TEMPERATURE_UNIT_KEY, temperatureUnit);
  if (currentForecast && currentLocation) displayWeather(currentLocation, currentForecast);
  renderCityOverview();
});

timeFormatSelect.addEventListener("change", () => {
  timeFormat = timeFormatSelect.value;
  localStorage.setItem(TIME_FORMAT_KEY, timeFormat);
  formatClock();
  updateCityClocks();
  if (currentForecast) {
    sunriseEl.textContent = formatTime(currentForecast.daily.sunrise[0]);
    sunsetEl.textContent = formatTime(currentForecast.daily.sunset[0]);
  }
});

function initialize() {
  const savedCities = readSavedCities();
  if (!savedCities.some((city) => city.toLowerCase() === primaryCity.toLowerCase())) {
    primaryCity = savedCities[0] || "Dhaka";
    localStorage.setItem(PRIMARY_CITY_KEY, primaryCity);
  }
  currentCity = primaryCity;
  setTheme(localStorage.getItem(THEME_KEY) || themeMode);
  temperatureUnit = localStorage.getItem(TEMPERATURE_UNIT_KEY) || "C";
  temperatureUnitSelect.value = temperatureUnit;
  timeFormat = localStorage.getItem(TIME_FORMAT_KEY) || "12";
  timeFormatSelect.value = timeFormat;
  const savedAlarm = localStorage.getItem(ALARM_KEY);
  if (savedAlarm) {
    alarmTimeInput.value = savedAlarm;
    alarmStatusEl.textContent = `Alarm set for ${savedAlarm}. Press Set alarm to enable sound in this browser session.`;
  }
  renderSavedCities();
  renderCityOverview();
  refreshSavedCityWeather();
  fetchWeather(primaryCity);
  formatClock();
  updateSkyMood();
  setCurrentView("overview");
  setInterval(() => {
    formatClock();
    updateSkyMood();
    checkAlarmMatch();
    updateCityClocks();
  }, 1000);
}

initialize();
