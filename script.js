
(() => {
  "use strict";

  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  // =====================================
  // CONFIGURATION
  // =====================================

  const API_URL = "PASTE_YOUR_REPLIT_BACKEND_URL_HERE";

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const sendButton = document.getElementById("kalvin-send");
  const micButton = document.getElementById("kalvin-mic");
  const status = document.getElementById("kalvin-status");

  if (!chat || !input || !sendButton || !status) {
    console.error("KALVIN: Missing required HTML elements.");
    window.kalvinStarted = false;
    return;
  }

  // =====================================
  // PERSONAL MEMORY
  // =====================================

  const profile = {
    name: "Sam",
    title: "Master",
    hobbies: ["running", "track and field"],
    goals: ["self-improvement", "confidence"],
    project: "KALVIN AI"
  };

  const gwen = {
    name: "Gwen",
    knownSince: "Grade 3",
    description: ["kind", "funny", "beautiful"],
    interests: ["doomscrolling"],
    strengths: ["good at academics"],
    relationship: "Someone Sam likes"
  };

  const savedMemory = localStorage.getItem("kalvinMemory") || "";

  function getPersonalMemory() {
    return `
USER PROFILE:
Name: ${profile.name}
Preferred title: ${profile.title}
Hobbies: ${profile.hobbies.join(", ")}
Goals: ${profile.goals.join(", ")}
Project: ${profile.project}

INFORMATION ABOUT GWEN:
Name: ${gwen.name}
Known since: ${gwen.knownSince}
Description: ${gwen.description.join(", ")}
Interests: ${gwen.interests.join(", ")}
Strengths: ${gwen.strengths.join(", ")}
Relationship: ${gwen.relationship}

ADDITIONAL USER MEMORY:
${savedMemory}
`;
  }

  // =====================================
  // CONVERSATION HISTORY
  // =====================================

  let history = [];

  try {
    history = JSON.parse(
      localStorage.getItem("kalvinHistory") || "[]"
    );

    if (!Array.isArray(history)) history = [];
  } catch {
    history = [];
  }

  history = history.filter(item =>
    item &&
    ["user", "assistant"].includes(item.role) &&
    typeof item.content === "string"
  ).slice(-20);

  function saveHistory() {
    try {
      localStorage.setItem(
        "kalvinHistory",
        JSON.stringify(history)
      );
    } catch (error) {
      console.warn("KALVIN: Could not save conversation.");
    }
  }

  // =====================================
  // MESSAGE DISPLAY
  // =====================================

  function addMessage(sender, message) {
    const element = document.createElement("div");

    element.className =
      sender === "MASTER"
        ? "message master"
        : "message kalvin";

    const heading = document.createElement("strong");
    heading.textContent = sender;

    const content = document.createElement("div");
    content.textContent = message;

    element.appendChild(heading);
    element.appendChild(content);

    chat.appendChild(element);
    chat.scrollTop = chat.scrollHeight;
  }

  // =====================================
  // VOICE SYSTEM
  // =====================================

  let voiceEnabled = true;

  function speak(message) {
    if (!voiceEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);

    utterance.lang = "en-US";
    utterance.rate = 0.92;
    utterance.pitch = 0.78;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const preferredVoice = voices.find(voice =>
      voice.lang.startsWith("en") &&
      /male|david|mark|guy/i.test(voice.name)
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    const robot = document.getElementById("robot");

    utterance.onstart = () => {
      robot?.classList.add("speaking");
    };

    utterance.onend = () => {
      robot?.classList.remove("speaking");
    };

    utterance.onerror = () => {
      robot?.classList.remove("speaking");
    };

    window.speechSynthesis.speak(utterance);
  }

  function reply(message) {
    addMessage("KALVIN", message);
    speak(message);
  }

  // =====================================
  // BASIC MATHEMATICS
  // =====================================

  function calculate(text) {
    const clean = text.toLowerCase().trim();

    const multiplication = clean.match(
      /^(\d+)\s*(?:x|\*|times)\s*(\d+)$/
    );

    if (multiplication) {
      const a = Number(multiplication[1]);
      const b = Number(multiplication[2]);

      return `${a} times ${b} equals ${a * b}, Master.`;
    }

    const addition = clean.match(/^(\d+)\s*\+\s*(\d+)$/);

    if (addition) {
      return Number(addition[1]) + Number(addition[2]) +
        " is the answer, Master.";
    }

    const subtraction = clean.match(/^(\d+)\s*-\s*(\d+)$/);

    if (subtraction) {
      return Number(subtraction[1]) - Number(subtraction[2]) +
        " is the answer, Master.";
    }

    const division = clean.match(/^(\d+)\s*\/\s*(\d+)$/);

    if (division) {
      const a = Number(division[1]);
      const b = Number(division[2]);

      if (b === 0) return "Division by zero is undefined, Master.";

      return `${a / b} is the answer, Master.`;
    }

    return null;
  }

  // =====================================
  // LOCAL RESPONSES
  // =====================================

  function getLocalResponse(message) {
    const text = message.toLowerCase().trim();
    const clean = text.replace(/[.,!?]/g, "");

    const math = calculate(clean);
    if (math) return math;

    if (/^(who am i|what is my name|whats my name)$/.test(clean)) {
      return "You are Sam, my creator and Master. Your interests include running and track and field.";
    }

    if (
      clean.includes("my hobbies") ||
      clean.includes("my hobby")
    ) {
      return "Your hobbies include running and track and field, Master.";
    }

    if (
      clean.includes("who is gwen") ||
      clean.includes("tell me about gwen") ||
      clean.includes("what do you know about gwen")
    ) {
      return "Gwen is someone you have known since Grade 3. You described her as kind, funny, and beautiful. You also told me that you like her.";
    }

    if (
      clean.includes("who created you") ||
      clean.includes("who made you")
    ) {
      return "I was created by Sam, my Master.";
    }

    if (/^(hi|hello|hey|yo|wassup|sup)$/.test(clean)) {
      return "Greetings, Master Sam. KALVIN is online. How may I assist you?";
    }

    if (clean.includes("what time")) {
      return "The current time is " +
        new Date().toLocaleTimeString() + ", Master.";
    }

    if (clean.includes("what date") || clean.includes("today's date")) {
      return "Today's date is " +
        new Date().toLocaleDateString() + ", Master.";
    }

    return null;
  }

  // =====================================
  // AI CONNECTION
  // =====================================

  let busy = false;

  async function askAI(message) {
    if (
      !API_URL ||
      API_URL.includes("PASTE_YOUR_REPLIT")
    ) {
      return {
        error: "My AI connection has not been configured yet. My backend URL is missing."
      };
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
            { role: "user", content: message }
          ].slice(-12),
          memory: getPersonalMemory()
        })
      }
    );

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("The AI server returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(data.error || "AI server error.");
    }

    if (!data.reply) {
      throw new Error("The AI server did not return a reply.");
    }

    return { reply: data.reply };
  }

  // =====================================
  // SEND MESSAGE
  // =====================================

  async function sendMessage() {
    const text = input.value.trim();

    if (!text || busy) return;

    busy = true;
    sendButton.disabled = true;

    addMessage("MASTER", text);
    input.value = "";

    status.textContent = "PROCESSING...";

    try {
      const localAnswer = getLocalResponse(text);

      if (localAnswer) {
        history.push(
          { role: "user", content: text },
          { role: "assistant", content: localAnswer }
        );

        history = history.slice(-20);
        saveHistory();

        reply(localAnswer);
        status.textContent = "SYSTEM ONLINE";
        return;
      }

      status.textContent = "THINKING...";

      const result = await askAI(text);

      if (result.error) {
        reply(result.error);
      } else {
        history.push(
          { role: "user", content: text },
          { role: "assistant", content: result.reply }
        );

        history = history.slice(-20);
        saveHistory();

        reply(result.reply);
      }

      status.textContent = "SYSTEM ONLINE";

    } catch (error) {
      console.error("KALVIN AI ERROR:", error);

      reply(
        "I am currently unable to reach my intelligence engine. " +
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

  // =====================================
  // VOICE CONTROLS
  // =====================================

  const voiceButton = document.getElementById("kalvin-voice");

  if (voiceButton) {
    voiceButton.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;

      voiceButton.textContent = voiceEnabled
        ? "VOICE ON"
        : "VOICE OFF";

      if (!voiceEnabled) {
        window.speechSynthesis?.cancel();
      }
    });
  }

  const stopButton = document.getElementById("kalvin-stop");

  if (stopButton) {
    stopButton.addEventListener("click", () => {
      window.speechSynthesis?.cancel();
    });
  }

  // =====================================
  // VOICE RECOGNITION
  // =====================================

  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (Recognition && micButton) {
    const recognition = new Recognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    let listening = false;

    micButton.addEventListener("click", () => {
      if (listening || busy) return;

      try {
        recognition.start();
        listening = true;
        status.textContent = "LISTENING...";
      } catch (error) {
        status.textContent = "VOICE BUSY";
      }
    });

    recognition.onresult = event => {
      input.value = event.results[0][0].transcript;
      sendMessage();
    };

    recognition.onerror = () => {
      status.textContent = "VOICE UNAVAILABLE";
    };

    recognition.onend = () => {
      listening = false;

      if (!busy) {
        status.textContent = "SYSTEM ONLINE";
      }
    };

  } else if (micButton) {
    micButton.disabled = true;
    micButton.title = "Voice recognition unavailable.";
  }

  // =====================================
  // CLEAR CONVERSATION
  // =====================================

  const clearButton = document.getElementById("kalvin-clear");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      chat.innerHTML = "";
      history = [];
      saveHistory();
      reply("Conversation cleared, Master. My personal profile remains available.");
    });
  }

  // =====================================
  // STARTUP
  // =====================================

  status.textContent = "SYSTEM ONLINE";

  if (!sessionStorage.getItem("kalvinWelcomed")) {
    sessionStorage.setItem("kalvinWelcomed", "true");

    setTimeout(() => {
      reply(
        "Welcome back, Master Sam. KALVIN systems are online. How may I assist you today?"
      );
    }, 700);
  }

  console.log("KALVIN 2.0 initialized successfully.");

})();
