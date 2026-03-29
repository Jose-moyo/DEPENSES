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

const form = document.getElementById("countries-form");
const saveBtn = document.getElementById("save-btn");
const status = document.getElementById("status");

function getStorageApi() {
  if (typeof chrome !== "undefined" && chrome.storage?.sync) {
    return chrome.storage.sync;
  }
  return null;
}

function createOption(country, selectedCodes) {
  const label = document.createElement("label");
  label.className = "country-option";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "country";
  checkbox.value = country.code;
  checkbox.checked = selectedCodes.includes(country.code);

  const text = document.createElement("span");
  text.className = "country-label";

  const main = document.createElement("span");
  main.textContent = `${country.flag} ${country.name} (${country.city})`;

  const zone = document.createElement("span");
  zone.className = "country-zone";
  zone.textContent = country.timeZone;

  text.append(main, zone);
  label.append(checkbox, text);
  return label;
}

function loadSelection() {
  const storage = getStorageApi();
  if (!storage) {
    return Promise.resolve(DEFAULT_SELECTION);
  }

  return new Promise((resolve) => {
    storage.get([STORAGE_KEY], (result) => {
      const raw = result?.[STORAGE_KEY];
      if (!Array.isArray(raw) || !raw.length) {
        resolve(DEFAULT_SELECTION);
        return;
      }
      resolve(raw);
    });
  });
}

function saveSelection(selectedCodes) {
  const storage = getStorageApi();
  if (!storage) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    storage.set({ [STORAGE_KEY]: selectedCodes }, () => resolve());
  });
}

function getSelectedCodes() {
  return Array.from(form.querySelectorAll('input[name="country"]:checked')).map((el) => el.value);
}

async function init() {
  const selectedCodes = await loadSelection();
  for (const country of COUNTRIES) {
    form.appendChild(createOption(country, selectedCodes));
  }

  saveBtn.addEventListener("click", async () => {
    const codes = getSelectedCodes();
    await saveSelection(codes.length ? codes : DEFAULT_SELECTION);
    status.textContent = "Préférences enregistrées ✅";
    setTimeout(() => {
      status.textContent = "";
    }, 1500);
  });
}

init();
