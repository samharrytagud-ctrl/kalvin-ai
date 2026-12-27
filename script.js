
(() => {
  "use strict";

  // Prevent duplicate startup
  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const status = document.getElementById("kalvin-status");

  if (!chat || !input) {
    console.error("KALVIN: Chat or input element not found.");
    window.kalvinStarted = false;
    return;
  }

  // ==================================
  // KALVIN'S MEMORY
  // ==================================

  const memory = {
    name: "Sam",
    title: "Master",
    creator: "Sam",
    assistant: "KALVIN",
    hobbies: ["running", "track and field"],
    goals: ["self-improvement", "confidence"],
    personality: "professional and intelligent",
    device: "Chromebook"
  };

  // ==================================
  // CHAT DISPLAY
  // ==================================

  function addMessage(sender, message) {
    const line = document.createElement("div");
    line.style.margin = "10px 0";
    line.style.whiteSpace = "pre-wrap";

    const name = document.createElement("strong");
    name.textContent = sender + ": ";

    const content = document.createElement("span");
    content.textContent = message;

    line.append(name, content);
    chat.appendChild(line);
    chat.scrollTop = chat.scrollHeight;
  }

  // ==================================
  // VOICE SYSTEM
  // ==================================

  function speak(message) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-US";
    speech.rate = 0.90;
    speech.pitch = 0.75;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
  }

  function reply(message) {
    addMessage("KALVIN", message);
    speak(message);
  }

  // ==================================
  // MULTIPLICATION TABLE
  // ==================================

  function multiplicationTable(number) {
    let result = "Certainly, Master. Here is the " +
      number + " times table.\n";

    for (let i = 1; i <= 12; i++) {
      result += number + " × " + i + " = " +
        (number * i) + "\n";
    }

    return result.trim();
  }

  // ==================================
  // RESPONSE SYSTEM
  // ==================================

  function getResponse(message) {
    const text = message.toLowerCase().trim();
    const clean = text.replace(/[.,!?]/g, "");

    // Identity
    if (
      clean === "who am i" ||
      clean.includes("what is my name") ||
      clean.includes("whats my name") ||
      clean.includes("do you know me")
    ) {
      return "You are Sam, my creator and Master. You are passionate about running, track and field, and self-improvement. I am KALVIN, your personal AI assistant.";
    }

    // Creator
    if (
      clean.includes("who created you") ||
      clean.includes("who made you") ||
      clean.includes("your creator")
    ) {
      return "I was created by Sam, my Master. My purpose is to assist him with intelligence, knowledge, and efficiency.";
    }

    // Assistant identity
    if (
      clean === "who are you" ||
      clean.includes("your name")
    ) {
      return "I am KALVIN, Master Sam's personal AI assistant. All systems are operational.";
    }

    // Hobbies
    if (
      clean.includes("my hobbies") ||
      clean.includes("what do i like")
    ) {
      return "Master, your known interests include running and track and field.";
    }

    // Goals
    if (
      clean.includes("my goals") ||
      clean.includes("what are my goals")
    ) {
      return "Your goals include self-improvement and building confidence, Master.";
    }

    // Greetings
    if (
      /^(hi|hello|hey|yo|wassup|sup|good morning|good afternoon|good evening)$/.test(clean)
    ) {
      return "Greetings, Master Sam. KALVIN is online and ready to assist. What can I do for you today?";
    }

    if (clean.includes("how are you")) {
      return "All systems are functioning normally, Master. Thank you for asking.";
    }

    // Multiplication table
    if (
      clean.includes("multiplication table") ||
      clean.includes("times table") ||
      clean.includes("recite table")
    ) {
      const match = clean.match(/\b(\d{1,2})\b/);

      if (match) {
        const number = Number(match[1]);

        if (number >= 1 && number <= 12) {
          return multiplicationTable(number);
        }
      }

      return "Certainly, Master. Which multiplication table would you like me to recite? I know the tables from 1 to 12.";
    }

    // Simple multiplication
    const multiplication = clean.match(
      /^(\d+)\s*(?:x|\*|times)\s*(\d+)$/
    );

    if (multiplication) {
      const a = Number(multiplication[1]);
      const b = Number(multiplication[2]);
      return a + " multiplied by " + b + " equals " + (a * b) + ", Master.";
    }

    // Simple addition
    const addition = clean.match(/^(\d+)\s*\+\s*(\d+)$/);

    if (addition) {
      const a = Number(addition[1]);
      const b = Number(addition[2]);
      return a + " plus " + b + " equals " + (a + b) + ", Master.";
    }

    // Simple subtraction
    const subtraction = clean.match(/^(\d+)\s*-\s*(\d+)$/);

    if (subtraction) {
      const a = Number(subtraction[1]);
      const b = Number(subtraction[2]);
      return a + " minus " + b + " equals " + (a - b) + ", Master.";
    }

    // Simple division
    const division = clean.match(/^(\d+)\s*\/\s*(\d+)$/);

    if (division) {
      const a = Number(division[1]);
      const b = Number(division[2]);

      if (b === 0) return "Division by zero is undefined, Master.";

      return a + " divided by " + b + " equals " + (a / b) + ", Master.";
    }

    // Time
    if (clean.includes("what time")) {
      return "The current time is " +
        new Date().toLocaleTimeString() + ", Master.";
    }

    // Date
    if (clean.includes("what date") || clean.includes("today's date")) {
      return "Today is " +
        new Date().toLocaleDateString() + ", Master.";
    }

    // Thanks
    if (clean.includes("thank you") || clean === "thanks") {
      return "You're welcome, Master. Always ready to assist.";
    }

    // Goodbye
    if (
      clean.includes("goodbye") ||
      clean.includes("see you") ||
      clean === "bye"
    ) {
      return "Until next time, Master. KALVIN standing by.";
    }

    // Fallback
    return "I'm afraid I don't have that information in my current programmed knowledge, Master. Please ask me another question.";
  }

  // ==================================
  // SEND MESSAGE
  // ==================================

  function sendMessage() {
    const message = input.value.trim();

    if (!message) return;

    addMessage("MASTER", message);
    input.value = "";

    const response = getResponse(message);
    reply(response);
  }

  window.sendKalvinMessage = sendMessage;

  input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

  // ==================================
  // VOICE INPUT
  // ==================================

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    window.startKalvinListening = function() {
      try {
        recognition.start();
        if (status) status.textContent = "Listening...";
      } catch (error) {
        if (status) status.textContent = "Already listening.";
      }
    };

    recognition.onresult = function(event) {
      input.value = event.results[0][0].transcript;
      sendMessage();
      if (status) status.textContent = "Online";
    };

    recognition.onerror = function() {
      if (status) status.textContent = "Voice input unavailable.";
    };

    recognition.onend = function() {
      if (status) status.textContent = "Online";
    };
  }

  // ==================================
  // STARTUP GREETING
  // ==================================

  setTimeout(function() {
    reply(
      "Welcome back, Master Sam. KALVIN systems are online. All functions are operational. How may I assist you today?"
    );
  }, 700);

  if (status) status.textContent = "ONLINE";

})();
