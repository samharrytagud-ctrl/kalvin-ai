
(() => {
"use strict";

if (window.kalvinStarted) return;
window.kalvinStarted = true;

const API_URL = "PASTE_YOUR_REPLIT_BACKEND_URL_HERE";

const $ = id => document.getElementById(id);
const chat = $("chat");
const input = $("message");
const status = $("status");
const robot = $("robot");
const send = $("send");
const memory = $("memory");

let voiceOn = true;
let busy = false;
let history = [];

try {
  history = JSON.parse(localStorage.getItem("kalvinHistory") || "[]");
  if (!Array.isArray(history)) history = [];
} catch {
  history = [];
}

memory.value = localStorage.getItem("kalvinMemory") || "";

function saveHistory() {
  localStorage.setItem("kalvinHistory", JSON.stringify(history.slice(-12)));
}

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "message " + type;
  div.textContent = (type === "bot" ? "KALVIN: " : "YOU: ") + text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function speak(text) {
  if (!voiceOn || !("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 0.94;
  speech.pitch = 0.78;

  const voices = speechSynthesis.getVoices();
  const maleVoice = voices.find(v =>
    v.lang.startsWith("en") && /male/i.test(v.name)
  );

  if (maleVoice) speech.voice = maleVoice;

  speech.onstart = () => robot.classList.add("speaking");
  speech.onend = () => robot.classList.remove("speaking");
  speech.onerror = () => robot.classList.remove("speaking");

  speechSynthesis.speak(speech);
}

async function askKalvin() {
  const question = input.value.trim();

  if (!question || busy) return;

  if (!API_URL.startsWith("https://") ||
      API_URL.includes("PASTE_YOUR")) {
    addMessage("My AI engine is not connected yet, Master.", "bot");
    return;
  }

  busy = true;
  send.disabled = true;

  addMessage(question, "user");
  input.value = "";

  history.push({role:"user", content:question});
  status.textContent = "THINKING...";

  try {
    const response = await fetch(
      API_URL.replace(/\/+$/, "") + "/api/chat",
      {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          messages:history.slice(-12),
          memory:memory.value
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed");
    }

    const reply = String(data.reply || "I have no response.");

    history.push({role:"assistant", content:reply});
    history = history.slice(-12);
    saveHistory();

    addMessage(reply, "bot");
    status.textContent = "SYSTEM ONLINE";
    speak(reply);

  } catch(error) {
    history.pop();
    saveHistory();
    addMessage("Connection error: " + error.message, "bot");
    status.textContent = "CONNECTION ERROR";
  } finally {
    busy = false;
    send.disabled = false;
    input.focus();
  }
}

send.addEventListener("click", askKalvin);

input.addEventListener("keydown", event => {
  if (event.key === "Enter") askKalvin();
});

$("voice").addEventListener("click", () => {
  voiceOn = !voiceOn;
  $("voice").textContent = voiceOn ? "🔊 VOICE ON" : "🔇 VOICE OFF";

  if (!voiceOn) {
    speechSynthesis.cancel();
    robot.classList.remove("speaking");
  }
});

$("stop").addEventListener("click", () => {
  speechSynthesis.cancel();
  robot.classList.remove("speaking");
});

$("clear").addEventListener("click", () => {
  chat.innerHTML = "";
  history = [];
  saveHistory();
});

$("saveMemory").addEventListener("click", () => {
  localStorage.setItem("kalvinMemory", memory.value);
  status.textContent = "MEMORY SAVED";
});

history.forEach(item => {
  if (item.role === "user" || item.role === "assistant") {
    addMessage(item.content, item.role === "user" ? "user" : "bot");
  }
});

if (!history.length) {
  const greeting = "Good day, Master. KALVIN systems are online. How may I assist you?";
  addMessage(greeting, "bot");
  history.push({role:"assistant", content:greeting});
  saveHistory();
}

})();
