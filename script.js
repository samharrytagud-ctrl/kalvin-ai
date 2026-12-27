
(() => {
  "use strict";

  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const sendButton = document.getElementById("kalvin-send");
  const micButton = document.getElementById("kalvin-mic");
  const status = document.getElementById("kalvin-status");

  if (!chat || !input || !sendButton) {
    console.error("KALVIN: Required HTML elements are missing.");
    window.kalvinStarted = false;
    return;
  }

  // =====================================
  // MASTER SAM'S PROFILE
  // =====================================

  const profile = {
    name: "Sam",
    title: "Master",
    creator: "Sam",
    hobbies: ["running", "track and field"],
    goals: ["self-improvement", "confidence"],
    project: "KALVIN AI"
  };

  // =====================================
  // GWEN'S PROFILE
  // =====================================

  const gwen = {
    name: "Gwen",
    knownSince: "Grade 3",
    description: [
      "kind",
      "funny",
      "beautiful"
    ],
    interests: ["doomscrolling"],
    strengths: ["good at academics"],
    relationship: "Someone Sam likes"
  };

  // =====================================
  // DISPLAY MESSAGES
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
  // VOICE
  // =====================================

  function speak(message) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-US";
    utterance.rate = 0.91;
    utterance.pitch = 0.78;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  }

  function reply(message) {
    addMessage("KALVIN", message);
    speak(message);
  }

  // =====================================
  // MEMORY RESPONSES
  // =====================================

  function getResponse(message) {
    const text = message.toLowerCase().trim();
    const clean = text.replace(/[.,!?]/g, "");

    // Identity
    if (
      /^(who am i|what is my name|whats my name|do you know me)$/.test(clean) ||
      clean.includes("who is your master")
    ) {
      return "You are Sam, my creator and Master. You enjoy running and track and field, and your goals include self-improvement and confidence. I am KALVIN, your personal AI assistant.";
    }

    // Creator
    if (
      clean.includes("who created you") ||
      clean.includes("who made you") ||
      clean.includes("who is your creator")
    ) {
      return "I was created by Sam, my Master. He is the creator of KALVIN AI.";
    }

    // Assistant identity
    if (
      clean === "who are you" ||
      clean === "what are you" ||
      clean === "what is your name"
    ) {
      return "I am KALVIN, your personal AI assistant, created by Sam. My systems are online and ready to assist.";
    }

    // Hobby
    if (
      clean.includes("my hobby") ||
      clean.includes("my hobbies") ||
      clean.includes("what do i enjoy")
    ) {
      return "Your hobbies include running and track and field, Master.";
    }

    // Sport
    if (
      clean.includes("what sport") ||
      clean.includes("which sport") ||
      clean.includes("what do i play")
    ) {
      return "You are interested in track and field, Master.";
    }

    // Goals
    if (
      clean.includes("my goals") ||
      clean.includes("what are my goals")
    ) {
      return "Your goals are self-improvement and building confidence, Master.";
    }

    // Gwen
    if (
      clean.includes("who is gwen") ||
      clean.includes("tell me about gwen") ||
      clean.includes("what do you know about gwen")
    ) {
      return "Gwen is someone you have known since Grade 3, Master. You have described her as kind, funny, and beautiful. She enjoys doomscrolling and does well academically. You have told me that you like her.";
    }

    if (
      clean.includes("how do i know gwen") ||
      clean.includes("when did i meet gwen")
    ) {
      return "You have known Gwen since Grade 3, Master.";
    }

    if (
      clean.includes("what does gwen like") ||
      clean.includes("gwen hobbies")
    ) {
      return "You told me that Gwen enjoys doomscrolling, Master.";
    }

    // Greetings
    if (
      /^(hi|hello|hey|yo|wassup|sup|good morning|good afternoon|good evening)$/.test(clean)
    ) {
      return "Greetings, Master Sam. KALVIN is online and ready to assist. How may I help you today?";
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
          let result = "Certainly, Master. Here is the " +
            number + " times table.\n";

          for (let i = 1; i <= 12; i++) {
            result += number + " times " + i +
              " equals " + (number * i) + ".\n";
          }

          return result.trim();
        }
      }

      return "Certainly, Master. Which multiplication table should I recite? I know the tables from 1 to 12.";
    }

    // Multiplication: 8 x 8, 8 times 8
    const multiply = clean.match(
      /^(\d+)\s*(?:x|\*|times)\s*(\d+)$/
    );

    if (multiply) {
      const a = Number(multiply[1]);
      const b = Number(multiply[2]);
      return a + " times " + b + " equals " +
        (a * b) + ", Master.";
    }

    // Addition
    const add = clean.match(/^(\d+)\s*\+\s*(\d+)$/);

    if (add) {
      const a = Number(add[1]);
      const b = Number(add[2]);
      return a + " plus " + b + " equals " +
        (a + b) + ", Master.";
    }

    // Subtraction
    const subtract = clean.match(/^(\d+)\s*-\s*(\d+)$/);

    if (subtract) {
      const a = Number(subtract[1]);
      const b = Number(subtract[2]);
      return a + " minus " + b + " equals " +
        (a - b) + ", Master.";
    }

    // Division
    const divide = clean.match(/^(\d+)\s*\/\s*(\d+)$/);

    if (divide) {
      const a = Number(divide[1]);
      const b = Number(divide[2]);

      if (b === 0) {
        return "Division by zero is undefined, Master.";
      }

      return a + " divided by " + b + " equals " +
        (a / b) + ", Master.";
    }

    // Time
    if (clean.includes("what time")) {
      return "The current time is " +
        new Date().toLocaleTimeString() + ", Master.";
    }

    // Date
    if (
      clean.includes("what date") ||
      clean.includes("today's date") ||
      clean.includes("todays date")
    ) {
      return "Today's date is " +
        new Date().toLocaleDateString() + ", Master.";
    }

    // Thanks
    if (
      clean.includes("thank you") ||
      clean === "thanks"
    ) {
      return "You're welcome, Master. Always ready to assist.";
    }

    // Goodbye
    if (
      clean === "bye" ||
      clean.includes("goodbye") ||
      clean.includes("see you")
    ) {
      return "Until next time, Master. KALVIN standing by.";
    }

    return "I'm afraid I don't have that information in my current programmed knowledge, Master. Please ask me another question.";
  }

  // =====================================
  // SEND MESSAGE
  // =====================================

  function sendMessage() {
    const message = input.value.trim();

    if (!message) return;

    addMessage("MASTER", message);
    input.value = "";

    const answer = getResponse(message);
    reply(answer);
  }

  sendButton.addEventListener("click", sendMessage);

  input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

  // =====================================
  // VOICE INPUT
  // =====================================

  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (Recognition) {
    const recognition = new Recognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    micButton.addEventListener("click", function() {
      try {
        recognition.start();
        status.textContent = "LISTENING";
      } catch (error) {
        status.textContent = "VOICE BUSY";
      }
    });

    recognition.onresult = function(event) {
      input.value = event.results[0][0].transcript;
      sendMessage();
    };

    recognition.onerror = function() {
      status.textContent = "VOICE UNAVAILABLE";
    };

    recognition.onend = function() {
      status.textContent = "SYSTEM ONLINE";
    };
  } else {
    micButton.disabled = true;
    micButton.title = "Voice recognition is not supported in this browser.";
  }

  // =====================================
  // STARTUP
  // =====================================

  status.textContent = "SYSTEM ONLINE";

  setTimeout(function() {
    reply(
      "Welcome back, Master Sam. KALVIN systems are online. All functions are operational. How may I assist you today?"
    );
  }, 700);

  console.log("KALVIN initialized successfully.");

})();
