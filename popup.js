// ELEMENTS
// ==========================
const lengthRange = document.getElementById("lengthRange");
const lengthInput = document.getElementById("length");
const lenValue = document.getElementById("lenValue");
const resultEl = document.getElementById("result");
const generateBtn = document.getElementById("generate");
const copyBtn = document.getElementById("copy");
const historyBox = document.getElementById("history");
const themeBtn = document.getElementById("themeToggle");
const prefixEnabled = document.getElementById("prefixEnabled");
const prefixText = document.getElementById("prefixText");
const strengthBar = document.getElementById("strengthBar");
const strengthText = document.getElementById("strengthText");

// UPDATE THEME BUTTON TEXT
function updateThemeButton() {
  const isDark = document.body.classList.contains("dark");
  themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  themeBtn.className = isDark ? "theme-btn dark-mode" : "theme-btn light-mode";
}

function updatePrefixField() {
  prefixText.classList.toggle("hidden", !prefixEnabled.checked);
}

function evaluatePasswordStrength(password) {
  if (!password) {
    return { percent: 0, label: "N/A", color: "#9ca3af" };
  }

  const length = password.length;
  let basePercent = 0;
  let label = "Very Weak";
  let color = "#ef4444";

  if (length >= 32) {
    basePercent = 90;
    label = "Very Strong";
    color = "#22c55e";
  } else if (length >= 24) {
    basePercent = 70;
    label = "Strong";
    color = "#10b981";
  } else if (length >= 20) {
    basePercent = 50;
    label = "Moderate";
    color = "#f59e0b";
  } else if (length >= 16) {
    basePercent = 35;
    label = "Weak";
    color = "#f97316";
  } else {
    basePercent = 15;
    label = "Very Weak";
    color = "#ef4444";
  }

  let varietyBonus = 0;
  if (/[a-z]/.test(password)) varietyBonus += 5;
  if (/[A-Z]/.test(password)) varietyBonus += 5;
  if (/[0-9]/.test(password)) varietyBonus += 5;
  if (/[^A-Za-z0-9]/.test(password)) varietyBonus += 5;

  const percent = Math.min(100, basePercent + varietyBonus);
  return { percent, label, color };
}

function updateStrength(password) {
  const strength = evaluatePasswordStrength(password);
  strengthBar.style.width = `${strength.percent}%`;
  strengthBar.style.background = strength.color;
  strengthText.textContent = `Strength: ${strength.label}`;
}

// SYNC INPUTS
function sync(value) {
  value = Math.min(32, Math.max(6, Number(value)));
  lengthRange.value = value;
  lengthInput.value = value;
  lenValue.textContent = value;
}

lengthRange.addEventListener("input", () => sync(lengthRange.value));
lengthInput.addEventListener("input", () => sync(lengthInput.value));
prefixEnabled.addEventListener("change", updatePrefixField);

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    generateBtn.click();
  }
});

// PASSWORD GENERATOR
function generatePassword(length, options) {
  let chars = "abcdefghijklmnopqrstuvwxyz";

  if (options.uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (options.numbers) chars += "0123456789";
  if (options.symbols) chars += "!@#$%^&*()_+{}[]<>?";

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }

  return password;
}

// HISTORY (LAST 5)
function saveHistory(pw) {
  let history = JSON.parse(localStorage.getItem("history")) || [];

  history.unshift(pw);
  history = history.slice(0, 5);

  localStorage.setItem("history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const div = document.getElementById("history");
  let history = JSON.parse(localStorage.getItem("history")) || [];

  div.innerHTML = "";

  // Update title
  document.getElementById("historyTitle").textContent = "History";

  const btn = document.createElement("button");
    btn.textContent = "Copy";
    btn.className = "copy-btn";

  history.forEach(pw => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.textContent = pw;

    item.addEventListener("click", async () => {
      await navigator.clipboard.writeText(pw);
      item.textContent = "Copied!";
      setTimeout(() => (item.textContent = pw), 800);
    });

    div.appendChild(item);
  });
}

document.getElementById("generate").addEventListener("click", async () => {
  const btn = document.getElementById("generate");

  const length = Number(document.getElementById("length").value);

  const options = {
    uppercase: document.getElementById("uppercase").checked,
    numbers: document.getElementById("numbers").checked,
    symbols: document.getElementById("symbols").checked
  };

  const prefix = prefixEnabled.checked ? prefixText.value.trim() : "";
  const prefixLength = prefix.length;
  const randomLength = Math.max(0, length - prefixLength);
  const password = generatePassword(randomLength, options);
  const finalPassword = prefix ? `${prefix}${password}` : password;

  document.getElementById("result").value = finalPassword;
  updateStrength(finalPassword);

  // save history
  saveHistory(finalPassword);

  // auto copy
  await navigator.clipboard.writeText(finalPassword);

  // 🔥 visual effect
  btn.classList.add("copied");
  btn.textContent = "Copied";

  setTimeout(() => {
    btn.classList.remove("copied");
    btn.textContent = "Generate Password";
  }, 800);
});

// COPY
document.getElementById("copy").addEventListener("click", async () => {
  const btn = document.getElementById("copy");
  await navigator.clipboard.writeText(resultEl.value);

  // 🔥 visual effect
  btn.classList.add("copied");
  btn.textContent = "Copied!";

  setTimeout(() => {
    btn.classList.remove("copied");
    btn.textContent = "Copy";
  }, 800);
});

// THEME (INSIDE HISTORY)
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");

  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );

  // Update button icon
  updateThemeButton();
});

// LOAD
window.onload = () => {
  // Reset history on open
  localStorage.setItem("history", JSON.stringify([]));
  renderHistory();

  const theme = localStorage.getItem("theme");
  if (theme) document.body.className = theme;

  updateThemeButton();
  updatePrefixField();
  updateStrength(resultEl.value);
};



