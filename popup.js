const COUNTRIES = [
  { code: "FR", name: "France", city: "Paris", timeZone: "Europe/Paris", flag: "🇫🇷" },
  { code: "US", name: "États-Unis", city: "New York", timeZone: "America/New_York", flag: "🇺🇸" },
  { code: "GB", name: "Royaume-Uni", city: "Londres", timeZone: "Europe/London", flag: "🇬🇧" },
  { code: "MA", name: "Maroc", city: "Casablanca", timeZone: "Africa/Casablanca", flag: "🇲🇦" },
  { code: "JP", name: "Japon", city: "Tokyo", timeZone: "Asia/Tokyo", flag: "🇯🇵" },
  { code: "IN", name: "Inde", city: "New Delhi", timeZone: "Asia/Kolkata", flag: "🇮🇳" },
  { code: "BR", name: "Brésil", city: "São Paulo", timeZone: "America/Sao_Paulo", flag: "🇧🇷" },
  { code: "AU", name: "Australie", city: "Sydney", timeZone: "Australia/Sydney", flag: "🇦🇺" }
];

const DEFAULT_SELECTION = ["FR", "US", "JP"];
const STORAGE_KEY = "selectedCountryCodes";

const hourHand = document.getElementById("hour-hand");
const minuteHand = document.getElementById("minute-hand");
const secondHand = document.getElementById("second-hand");
const localDigitalTime = document.getElementById("local-digital-time");
const countriesList = document.getElementById("countries-time-list");

function getStorageApi() {
  if (typeof chrome !== "undefined" && chrome.storage?.sync) {
    return chrome.storage.sync;
  }
  return null;
}

function formatTime(date, timeZone) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone
  }).format(date);
}

function renderClock(now) {
  const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  hourHand.style.transform = `translateX(-50%) rotate(${hours * 30}deg)`;
  minuteHand.style.transform = `translateX(-50%) rotate(${minutes * 6}deg)`;
  secondHand.style.transform = `translateX(-50%) rotate(${seconds * 6}deg)`;

  localDigitalTime.textContent = `Heure locale: ${formatTime(now, Intl.DateTimeFormat().resolvedOptions().timeZone)}`;
}

function createCountryRow(country, now) {
  const li = document.createElement("li");

  const meta = document.createElement("div");
  meta.className = "country-meta";

  const name = document.createElement("span");
  name.className = "country-name";
  name.textContent = `${country.flag} ${country.name} (${country.city})`;

  const zone = document.createElement("span");
  zone.className = "country-zone";
  zone.textContent = country.timeZone;

  meta.append(name, zone);

  const time = document.createElement("span");
  time.className = "country-time";
  time.textContent = formatTime(now, country.timeZone);

  li.append(meta, time);
  return li;
}

function renderCountryTimes(selectedCodes, now) {
  countriesList.textContent = "";

  const selectedCountries = COUNTRIES.filter((country) => selectedCodes.includes(country.code));

  if (!selectedCountries.length) {
    const empty = document.createElement("li");
    empty.textContent = "Aucun pays sélectionné. Ouvrez \"Choisir les pays\".";
    countriesList.appendChild(empty);
    return;
  }

  for (const country of selectedCountries) {
    countriesList.appendChild(createCountryRow(country, now));
  }
}

function loadSelection() {
  const storage = getStorageApi();
  if (!storage) {
    return Promise.resolve(DEFAULT_SELECTION);
  }

  return new Promise((resolve) => {
    storage.get([STORAGE_KEY], (result) => {
      const raw = result?.[STORAGE_KEY];
      if (!Array.isArray(raw) || raw.length === 0) {
        resolve(DEFAULT_SELECTION);
        return;
      }
      resolve(raw);
    });
  });
}

async function start() {
  let selectedCodes = await loadSelection();

  const tick = () => {
    const now = new Date();
    renderClock(now);
    renderCountryTimes(selectedCodes, now);
  };

  tick();
  setInterval(tick, 1000);

  if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes[STORAGE_KEY]) {
        const next = changes[STORAGE_KEY].newValue;
        selectedCodes = Array.isArray(next) && next.length ? next : DEFAULT_SELECTION;
      }
    });
  }
}

start();
