const durations = { focus: 25 * 60_000, break: 5 * 60_000 };
const labels = { focus: "專注", break: "休息" };
const card = document.querySelector(".timer-card");
const modeLabel = document.querySelector("#mode");
const timeLabel = document.querySelector("#time");
const mosquito = document.querySelector(".mosquito");
const toggle = document.querySelector("#toggle");
const reset = document.querySelector("#reset");
const switchMode = document.querySelector("#switch-mode");
const settingsButton = document.querySelector("#settings-button");
const settings = document.querySelector("#settings");
const focusMinutes = document.querySelector("#focus-minutes");
const breakMinutes = document.querySelector("#break-minutes");
const status = document.querySelector("#status");

let mode = "focus";
let remaining = durations[mode];
let deadline = null;
let interval = null;
let catchTimeout;

function clearFrogCatch() {
  clearTimeout(catchTimeout);
  card.classList.remove("frog-catch");
}

function render() {
  const seconds = Math.ceil(remaining / 1000);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secondsText = String(seconds % 60).padStart(2, "0");
  const time = `${minutesText}:${secondsText}`;

  if (timeLabel.textContent !== time) timeLabel.textContent = time;
  card.dataset.mode = mode;
  card.classList.toggle("is-running", deadline !== null);
  modeLabel.textContent = labels[mode];
  switchMode.textContent = mode === "focus" ? "休息" : "專注";
  toggle.textContent = deadline !== null ? "暫停" : remaining === durations[mode] ? "開始" : "繼續";
}

function stop() {
  clearInterval(interval);
  interval = null;
  deadline = null;
}

function tick() {
  if (deadline === null) return;
  remaining = Math.max(0, deadline - Date.now());

  if (remaining === 0) {
    const completed = labels[mode];
    if (mode === "focus") {
      mosquito.style.setProperty("--caught-from", getComputedStyle(mosquito).transform);
      card.classList.add("frog-catch");
      catchTimeout = setTimeout(clearFrogCatch, 1500);
    }
    stop();
    mode = mode === "focus" ? "break" : "focus";
    remaining = durations[mode];
    status.textContent = `${completed}結束，可以開始${labels[mode]}。`;
  }
  render();
}

toggle.addEventListener("click", () => {
  if (deadline !== null) {
    tick();
    stop();
    render();
    return;
  }
  status.textContent = "";
  clearFrogCatch();
  deadline = Date.now() + remaining;
  interval = setInterval(tick, 200);
  render();
});

reset.addEventListener("click", () => {
  tick();
  clearFrogCatch();
  stop();
  remaining = durations[mode];
  status.textContent = "";
  render();
});

document.addEventListener("visibilitychange", tick);

switchMode.addEventListener("click", () => {
  clearFrogCatch();
  stop();
  mode = mode === "focus" ? "break" : "focus";
  remaining = durations[mode];
  status.textContent = `可以開始${labels[mode]}。`;
  render();
});

settingsButton.addEventListener("click", () => {
  settings.hidden = !settings.hidden;
  settingsButton.setAttribute("aria-expanded", String(!settings.hidden));
  if (!settings.hidden) focusMinutes.focus();
});

settings.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFrogCatch();
  durations.focus = focusMinutes.valueAsNumber * 60_000;
  durations.break = breakMinutes.valueAsNumber * 60_000;
  stop();
  remaining = durations[mode];
  settings.hidden = true;
  settingsButton.setAttribute("aria-expanded", "false");
  settingsButton.focus();
  status.textContent = "時間已更新。";
  render();
});
