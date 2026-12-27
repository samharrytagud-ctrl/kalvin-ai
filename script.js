
(() => {
  "use strict";

  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  // YOUR DEPLOYED REPLIT BACKEND URL
  const API_URL = "PASTE_YOUR_REPLIT_URL_HERE";

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const sendButton = document.getElementById("kalvin-send");
  const micButton = document.getElementById("kalvin-mic");
  const status = document.getElementById("kalvin-status");

  if (!chat || !input || !sendButton || !status) {
    console.error("KALVIN: Missing HTML elements.");
    window.kalvinStarted = false;
    return;
  }

  // PERSONAL MEMORY
  const memory = `
  USER: Sam
  Preferred title: Master
  Creator of KALVIN AI.
  Hobbies: Running and track and field.
  Goals: Self-improvement and confidence.

  GWEN:
  Sam has known Gwen since Grade 3.
  Described as kind, funny and beautiful.
  Enjoys doomscrolling.
  Good at academics.
  Someone Sam likes.
  `;

  // CHAT HISTORY
  let history = [];

  try {
    history = JSON.parse(
      localStorage.getItem("kalvinHistory") || "[]"
    );

    if (!Array.isArray(history)) history = [];
  } catch {
    history = [];
  }

  history = history.filter(m =>
    m && ["user", "assistant"].includes(m.role) &&
    typeof m.content === "string"
  ).slice(-20);

  let busy = false;
  let voiceEnabled = true;

  // DISPLAY
  function addMessage(sender, message) {
    const box = document.createElement("div");
    box.className =
      sender === "MASTER" ? "message master" : "message kalvin";

    const heading = document.createElement("strong");
    heading.textContent = sender;

    const content = document.createElement("div");
    content.textContent = message;

    box.append(heading, content);
    chat.appendChild(box);
    chat.scrollTop = chat.scrollHeight;
  }

  // VOICE
  function speak(message) {
    if (!voiceEnabled || !window.speechSynthesis) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-US";
    utterance.rate = 0.92;
    utterance.pitch = 0.78;

    const robot = document.getElementById("robot");

    utterance.onstart = () => robot?.classList.add("speaking");
    utterance.onend = () => robot?.classList.remove("speaking");
    utterance.onerror = () => robot?.classList.remove("speaking");

    speechSynthesis.speak(utterance);
  }

  function reply(message) {
    addMessage("KALVIN", message);
    speak(message);
  }

  // LOCAL MATH
  function calculate(text) {
    const clean = text.toLowerCase().trim();

    const match = clean.match(
      /^(\d+)\s*(?:x|\*|times|\+|-|\/)\s*(\d+)$/
    );

    if (!match) return null;

    const a = Number(match[1]);
    const b = Number(match[2]);

    if (/\bx\b|\*|times/.test(clean)) {
      return `${a} times ${b} equals ${a * b}, Master.`;
    }

    if (clean.includes("+")) {
      return `${a} plus ${b} equals ${a + b}, Master.`;
    }

    if (clean.includes("-")) {
      return `${a} minus ${b} equals ${a - b}, Master.`;
    }

    if (clean.includes("/")) {
      if (b === 0) return "Division by zero is undefined, Master.";
      return `${a} divided by ${b} equals ${a / b}, Master.`;
    }

    return null;
  }

  // AI CONNECTION
  async function askAI(question) {
    if (
      !API_URL.startsWith("https://") ||
      API_URL.includes("PASTE_YOUR")
    ) {
      throw new Error("Backend URL is not configured.");
    }

    const response = await fetch(
      API_URL.replace(/\/+$/, "") + "/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            ...history,
            { role: "user", content: question }
          ].slice(-12),
          memory
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    if (!data.reply) {
      throw new Error("Empty AI response.");
    }

    return data.reply;
  }

  // SEND
  async function sendMessage() {
    const question = input.value.trim();

    if (!question || busy) return;

    busy = true;
    sendButton.disabled = true;

    addMessage("MASTER", question);
    input.value = "";
    status.textContent = "THINKING...";

    try {
      let answer = calculate(question);

      if (!answer) {
        answer = await askAI(question);
      }

      history.push(
        { role: "user", content: question },
        { role: "assistant", content: answer }
      );

      history = history.slice(-20);

      try {
        localStorage.setItem(
          "kalvinHistory",
          JSON.stringify(history)
        );
      } catch (error) {
        console.warn("Could not save chat history.");
      }

      reply(answer);
      status.textContent = "SYSTEM ONLINE";

    } catch (error) {
      console.error(error);
      reply(
        "I'm having trouble connecting to my intelligence engine. " +
        error.message
      );
      status.textContent = "CONNECTION ERROR";

    } finally {
      busy = false;
      sendButton.disabled = false;
      input.focus();
    }
  }

  sendButton.addEventListener("click", sendMessage);

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") sendMessage();
  });

  // VOICE TOGGLE
  const voiceButton = document.getElementById("kalvin-voice");

  if (voiceButton) {
    voiceButton.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;
      voiceButton.textContent = voiceEnabled ? "VOICE ON" : "VOICE OFF";

      if (!voiceEnabled) speechSynthesis.cancel();
    });
  }

  // STOP SPEAKING
  const stopButton = document.getElementById("kalvin-stop");

  if (stopButton) {
    stopButton.addEventListener("click", () => {
      speechSynthesis.cancel();
    });
  }

  // VOICE INPUT
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (Recognition && micButton) {
    const recognition = new Recognition();
    let listening = false;

    recognition.lang = "en-US";
    recognition.continuous = false;

    micButton.addEventListener("click", () => {
      if (listening || busy) return;

      try {
        recognition.start();
        listening = true;
        status.textContent = "LISTENING...";
      } catch {
        status.textContent = "VOICE BUSY";
      }
    });

    recognition.onresult = event => {
      input.value = event.results[0][0].transcript;
      sendMessage();
    };

    recognition.onerror = () => {
      status.textContent = "VOICE ERROR";
    };

    recognition.onend = () => {
      listening = false;
      if (!busy) status.textContent = "SYSTEM ONLINE";
    };

  } else if (micButton) {
    micButton.disabled = true;
  }

  // STARTUP
  status.textContent = "SYSTEM ONLINE";

  if (!sessionStorage.getItem("kalvinWelcomed")) {
    sessionStorage.setItem("kalvinWelcomed", "true");

    setTimeout(() => {
      reply(
        "Welcome back, Master Sam. KALVIN is online. How may I assist you?"
      );
    }, 700);
  }

  console.log("KALVIN AI initialized.");

})();
