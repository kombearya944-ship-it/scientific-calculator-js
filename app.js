"use strict";

const calc = new Forma.Calculator();
const byId = id => document.getElementById(id);
const device = document.querySelector(".device");
const keys = [...device.querySelectorAll("[data-key]")];
const display = byId("lcd");
const message = byId("message");
const historyPanel = byId("history-panel");
const shortcutsPanel = byId("shortcuts-panel");
const storeKey = "forma.sc01.v1";
let sound = false;
let context;
let noticeTimer;

try {
  const saved = JSON.parse(localStorage.getItem(storeKey));
  if (saved) {
    sound = saved.sound === true;
    calc.angle = saved.angle === "RAD" ? "RAD" : "DEG";
    calc.history = saved.history.filter(row => typeof row.formula === "string" &&
      typeof row.result === "string" && /^-?\d+(\.\d+)?(e-?\d+)?$/.test(row.result)).slice(0, 50);
  }
} catch { /* Private browsing can limit storage. Keep the session usable. */ }

function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify({ angle: calc.angle, history: calc.history, sound }));
  } catch { notify("Saved for this session only"); }
}

function notify(text) {
  clearTimeout(noticeTimer);
  message.textContent = text || "";
  message.hidden = !text;
  if (text) noticeTimer = setTimeout(() => { message.hidden = true; }, 1750);
}

// Seven separate beveled segments per cell, with a decimal point in the gap.
const segments = [
  "M3 1H26L22 5H7Z", "M27 2V25L25 27L22.5 24V7Z",
  "M25 29L27 31V54L22.5 49V32Z", "M3 55L7 51H22L26 55Z",
  "M2 31L4 29L6.5 32V49L2 54Z", "M2 2L6.5 7V24L4 27L2 25Z",
  "M5 28L7.5 25.8H21.5L24 28L21.5 30.2H7.5Z"
];
const codes = {
  0:"012345", 1:"12", 2:"01346", 3:"01236", 4:"1256",
  5:"02356", 6:"023456", 7:"012", 8:"0123456", 9:"012356",
  "-":"6", e:"03456", "+":"6", " ":""
};
function draw(value) {
  if (!/^-?\d+\.?\d*(e[+-]?\d+)?$/.test(value)) {
    display.textContent = value;
    return;
  }
  const cells = value.match(/.\.?/g);
  while (cells.length < 10) cells.unshift(" ");
  const width = 36 * cells.length + 3;
  let svg = '<svg viewBox="0 0 ' + width + ' 57" preserveAspectRatio="xMaxYMid meet">';
  cells.forEach((cell, index) => {
    const active = codes[cell[0]];
    svg += '<g transform="translate(' + (index * 36 + 3) + ',0) skewX(-3)">';
    segments.forEach((path, i) => {
      svg += '<path class="' + (active.includes(i) ? "lit" : "ghost") + '" d="' + path + '"/>';
    });
    if (cell === "+") svg += '<path d="M12 17H17V39H12Z"/>';
    svg += '<rect class="' + (cell.endsWith(".") ? "lit" : "ghost") +
      '" x="30" y="50" width="5" height="5" rx=".7"/></g>';
  });
  display.innerHTML = svg + "</svg>";
}

function render() {
  const value = calc.display;
  draw(value);
  byId("answer").textContent = value;
  const expression = byId("expression");
  expression.textContent = calc.line;
  expression.scrollLeft = expression.scrollWidth;
  byId("memory").hidden = !calc.memory;
  byId("unit").textContent = calc.angle;
  device.querySelector('[data-key="angle"]').textContent = calc.angle;
  byId("sound").setAttribute("aria-pressed", String(sound));
  byId("sound").title = sound ? "Turn key sounds off" : "Turn key sounds on";
}

function clickSound() {
  if (!sound) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume();
    const oscillator = context.createOscillator(), gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(790, now);
    oscillator.frequency.exponentialRampToValueAtTime(165, now + .032);
    gain.gain.setValueAtTime(.12, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .045);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + .05);
  } catch { sound = false; notify("Sound unavailable"); }
}

const labels = { asin:"sin⁻¹", acos:"cos⁻¹", atan:"tan⁻¹", exp:"eˣ", ten:"10ˣ",
  cbrt:"∛", recip:"1/x", sin:"sin", cos:"cos", tan:"tan", ln:"ln", log:"log", sqrt:"√", square:"x²" };
function secondary(button) {
  button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
  for (const item of keys.filter(k => k.dataset.alt)) {
    const { key, alt } = item.dataset;
    item.dataset.key = alt;
    item.dataset.alt = key;
    item.textContent = labels[alt];
    if (["sqrt","cbrt","square","recip"].includes(alt)) {
      item.setAttribute("aria-label", { sqrt:"Square root", cbrt:"Cube root", square:"Square", recip:"Reciprocal" }[alt]);
    }
  }
}

function press(key, button) {
  notify("");
  clickSound();
  if (button) {
    button.classList.add("pressed");
    clearTimeout(button.release);
    button.release = setTimeout(() => button.classList.remove("pressed"), 105);
  }
  if (key === "second") return secondary(button);
  const info = calc.press(key);
  if (info) notify(info);
  if (key === "angle" || key === "=") save();
  render();
}

keys.forEach(button => button.addEventListener("click", () => press(button.dataset.key, button)));

byId("scientific").onclick = () => {
  const active = device.classList.toggle("expanded");
  byId("functions").hidden = !active;
  byId("scientific").setAttribute("aria-pressed", String(active));
};

byId("sound").onclick = () => {
  sound = !sound;
  clickSound();
  render();
  save();
};

function showHistory() {
  const list = byId("records");
  list.replaceChildren();
  historyPanel.querySelector("footer").hidden = !calc.history.length;
  if (!calc.history.length) {
    const empty = document.createElement("p");
    empty.textContent = "No calculations yet";
    list.append(empty);
  }
  for (const row of calc.history) {
    const button = document.createElement("button");
    const result = document.createElement("strong");
    const unit = /(sin|cos|tan)\(/.test(row.formula) ? " · " + row.angle : "";
    button.textContent = row.formula + unit;
    result.textContent = row.result;
    button.append(result);
    button.onclick = () => {
      try { calc.recallHistory(row); }
      catch { notify("Cannot recall this entry"); }
      historyPanel.close();
      render();
    };
    list.append(button);
  }
  if (!historyPanel.open) historyPanel.showModal();
  list.scrollTop = 0;
}

byId("history").onclick = showHistory;
byId("erase").onclick = () => {
  calc.history = [];
  save();
  showHistory();
  historyPanel.querySelector(".close").focus();
};
byId("shortcuts").onclick = () => shortcutsPanel.showModal();
for (const panel of [historyPanel, shortcutsPanel]) {
  panel.querySelector(".close").onclick = () => panel.close();
  panel.addEventListener("click", event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
}

async function copyNumber() {
  const value = calc.display;
  if (calc.error || !/^-?\d/.test(value)) return;
  try {
    await navigator.clipboard.writeText(value);
    notify("Copied");
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.className = "sr-only";
    document.body.append(field);
    field.select();
    try { notify(document.execCommand("copy") ? "Copied" : "Copy unavailable"); }
    catch { notify("Copy unavailable"); }
    field.remove();
  }
}
byId("copy").onclick = copyNumber;

document.addEventListener("paste", event => {
  if (historyPanel.open || shortcutsPanel.open) return;
  event.preventDefault();
  notify(calc.paste(event.clipboardData.getData("text/plain")));
  render();
});

const keyMap = { Enter:"=", Escape:"clear", Delete:"clear", Backspace:"back",
  F9:"sign", x:"*", X:"*", ",":".", "−":"-", "÷":"/", "×":"*" };
// Preserve native Enter activation when navigating buttons with Tab. Once a
// calculation starts, Enter always evaluates it, even with a toolbar in focus.
let tabNavigation = false;
document.addEventListener("pointerdown", () => { tabNavigation = false; });
document.addEventListener("keydown", event => {
  if (historyPanel.open || shortcutsPanel.open || event.altKey || event.isComposing) return;
  if (event.key === "Tab") { tabNavigation = true; return; }
  if (event.key === "Enter" && tabNavigation && event.target instanceof HTMLButtonElement) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === "c" && !window.getSelection().toString()) {
      event.preventDefault();
      copyNumber();
    }
    return;
  }
  const shortcut = { s: "scientific", h: "history", "?": "shortcuts" }[event.key.toLowerCase()];
  if (shortcut) {
    event.preventDefault();
    if (!event.repeat) byId(shortcut).click();
    return;
  }
  const key = keyMap[event.key] || event.key;
  const button = keys.find(item => item.dataset.key === key);
  if (!button) return;
  tabNavigation = false;
  event.preventDefault();
  if (!event.repeat || key === "back" || /^\d$/.test(key)) press(key, button);
});

render();
