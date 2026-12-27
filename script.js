
(() => {
  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const status = document.getElementById("kalvin-status");

  let pipWindow = null;

  // KALVIN'S SAVED MEMORY ABOUT SAM
  const defaultMemory = {
    creator: "Sam",
    nickname: "Master",
    hobby: "Running",
    sport: "Track and Field",
    goals: "Self-improvement and building confidence",
    personality: "Sometimes struggles with insecurity and appreciates encouragement",
    gwen: {
      name: "Gwen",
      relationship: "Sam's old classmate from Grade 3",
      qualities: ["beautiful", "kind", "funny"],
      interests: ["doomscrolling"],
      talent: "Good at academics",
      importance: "Someone Sam likes"
    }
  };

  let memory;

  try {
    const saved = localStorage.getItem("kalvinMemory");
    memory = saved ? JSON.parse(saved) : defaultMemory;
    localStorage.setItem("kalvinMemory", JSON.stringify(memory));
  } catch (error) {
    memory = defaultMemory;
  }

  function speak(message) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(message);
    voice.lang = "en-US";
    voice.rate = 0.95;
    voice.pitch = 0.85;

    speechSynthesis.speak(voice);
  }

  function getResponse(message) {
    const text = message.toLowerCase().trim();
    const words = text.replace(/[.,!?]/g, "").split(/\s+/);

    // SAM'S IDENTITY
    if (
      text.includes("who am i") ||
      text.includes("do you know me") ||
      text.includes("what is my name")
    ) {
      return "Of course, Master. Your name is Sam. You are my creator, a track and field athlete, and someone who is committed to self-improvement.";
    }

    if (
      text.includes("who created you") ||
      text.includes("who is your creator")
    ) {
      return "I was created by Sam, my developer and the person who brought me to life.";
    }

    if (
      text.includes("what is my hobby") ||
      text.includes("my hobbies")
    ) {
      return "Your main hobby is running, Master. You are also a track and field athlete.";
    }

    if (
      text.includes("what is my goal") ||
      text.includes("my goals")
    ) {
      return "Your goals include self-improvement, building confidence, and becoming a better version of yourself.";
    }

    if (
      text.includes("am i insecure") ||
      text.includes("what do you know about my personality")
    ) {
      return "I remember that you sometimes struggle with insecurity, Sam. But remember, your worth is not determined by your doubts. Keep working on yourself and recognize your progress.";
    }

    // GWEN'S INFORMATION
    if (
      text.includes("who is gwen") ||
      text.includes("tell me about gwen") ||
      text.includes("what do you know about gwen")
    ) {
      return "Gwen is someone important to you, Sam. She is your old classmate from Grade 3. You describe her as beautiful, kind, and funny. She enjoys doomscrolling and is good at academics.";
    }

    if (
      text.includes("do i like gwen") ||
      text.includes("who do i like") ||
      text.includes("who is my crush")
    ) {
      return "You told me that you like Gwen, your old classmate from Grade 3. You have described her as beautiful, kind, and funny.";
    }

    if (text.includes("does gwen like me")) {
      return "I don't know how Gwen feels, Sam. Only she can tell you that. Remember to respect her feelings and take things naturally.";
    }

    // GREETINGS
    if (
      ["hello", "hi", "hey", "yo", "wassup", "sup"].some(w =>
        words.includes(w)
      )
    ) {
      return "Hello, Master Sam. Good to have you back. How can I assist you today?";
    }

    if (text.includes("good morning"))
      return "Good morning, Master Sam. Ready for another productive day?";

    if (text.includes("good afternoon"))
      return "Good afternoon, Master Sam. I hope your day is going well.";

    if (text.includes("good evening"))
      return "Good evening, Master. How may I assist you?";

    if (text.includes("your name") || text.includes("who are you"))
      return "I am Kalvin, your personal AI assistant, created by Sam.";

    if (text.includes("how are you"))
      return "All systems operational, Master. Ready to assist.";

    if (text.includes("what can you do"))
      return "I can chat, speak, recognize your voice, perform calculations, and remember information about you.";

    // MULTIPLICATION
    if (
      text.includes("multiplication table") ||
      text.includes("times table") ||
      text.includes("recite table")
    ) {
      const match = text.match(/\b([1-9]|1[0-2])\b/);
      const number = match ? Number(match[0]) : 1;

      let result = "Certainly, Master. Here is the " +
        number + " times table. ";

      for (let i = 1; i <= 12; i++) {
        result += number + " times " + i + " equals " +
          number * i + ". ";
      }

      return result;
    }

    // SIMPLE ARITHMETIC
    const mathMatch = text.match(
      /^(\d+)\s*(?:x|\*|times|\+|-|plus|minus)\s*(\d+)$/
    );

    if (mathMatch) {
      const a = Number(mathMatch[1]);
      const b = Number(mathMatch[2]);

      if (text.includes("x") || text.includes("*") || text.includes("times"))
        return a + " multiplied by " + b + " equals " + (a * b) + ".";

      if (text.includes("+") || text.includes("plus"))
        return a + " plus " + b + " equals " + (a + b) + ".";

      return a + " minus " + b + " equals " + (a - b) + ".";
    }

    // TIME AND DATE
    if (text.includes("what time") || text === "time")
      return "The current time is " + new Date().toLocaleTimeString();

    if (text.includes("what date") || text === "date")
      return "Today is " + new Date().toLocaleDateString();

    // OTHER RESPONSES
    if (text.includes("thank you") || text.includes("thanks"))
      return "You're welcome, Master Sam. Always happy to assist.";

    if (text.includes("goodbye") || text === "bye")
      return "Goodbye, Master. Keep working toward your goals.";

    return "I'm afraid I don't have that information yet, Master. My knowledge is still developing.";
  }

  function addMessage(name, message) {
    if (!chat) return;

    const p = document.createElement("p");
    p.textContent = name + ": " + message;
    chat.appendChild(p);
    chat.scrollTop = chat.scrollHeight;
  }

  function kalvinSend() {
    if (!input) return;

    const message = input.value.trim();
    if (!message) return;

    addMessage("You", message);
    input.value = "";

    const answer = getResponse(message);
    addMessage("Kalvin", answer);
    speak(answer);
  }

  function kalvinVoice() {
    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Recognition) {
      if (status) status.textContent = "Voice recognition unavailable.";
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";

    recognition.onstart = () => {
      if (status) status.textContent = "Listening...";
    };

    recognition.onresult = event => {
      if (!input) return;
      input.value = event.results[0][0].transcript;
      kalvinSend();
    };

    recognition.onerror = () => {
      if (status) status.textContent = "Microphone error.";
    };

    recognition.onend = () => {
      if (status) status.textContent = "System Ready";
    };

    recognition.start();
  }

  function toggleKalvin() {
    document.getElementById("kalvin-window")
      ?.classList.toggle("hidden");
  }

  async function openKalvinFloating() {
    if (!window.documentPictureInPicture) {
      if (status)
        status.textContent = "Floating window is not supported.";
      return;
    }

    try {
      if (pipWindow && !pipWindow.closed) {
        pipWindow.focus();
        return;
      }

      pipWindow = await window.documentPictureInPicture.requestWindow({
        width: 340,
        height: 460
      });

      const style = pipWindow.document.createElement("style");

      style.textContent = `
        body {
          margin: 0;
          padding: 12px;
          background: #07111f;
          color: white;
          font-family: Arial, sans-serif;
        }
        #pip-chat { height: 330px; overflow-y: auto; }
        p {
          background: #102c40;
          padding: 9px;
          border-radius: 8px;
          overflow-wrap: anywhere;
        }
        input { width: 55%; padding: 9px; }
        button {
          padding: 9px;
          background: #00bcd4;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
        }
        h3 { color: #00eaff; }
      `;

      pipWindow.document.head.appendChild(style);

      const panel = pipWindow.document.createElement("div");

      panel.innerHTML = `
        <h3>◉ KALVIN AI</h3>
        <div id="pip-chat">
          <p>Kalvin: Welcome back, Master Sam!</p>
        </div>
        <input id="pip-input" placeholder="Ask Kalvin...">
        <button id="pip-send">Send</button>
      `;

      pipWindow.document.body.appendChild(panel);

      const pipChat = pipWindow.document.getElementById("pip-chat");
      const pipInput = pipWindow.document.getElementById("pip-input");

      function sendFromPip() {
        const message = pipInput.value.trim();
        if (!message) return;

        const user = pipWindow.document.createElement("p");
        user.textContent = "You: " + message;
        pipChat.appendChild(user);

        const answer = getResponse(message);

        const reply = pipWindow.document.createElement("p");
        reply.textContent = "Kalvin: " + answer;
        pipChat.appendChild(reply);

        pipInput.value = "";
        pipChat.scrollTop = pipChat.scrollHeight;

        speak(answer);
      }

      pipWindow.document.getElementById("pip-send")
        .addEventListener("click", sendFromPip);

      pipInput.addEventListener("keydown", event => {
        if (event.key === "Enter") sendFromPip();
      });

      pipWindow.addEventListener("pagehide", () => {
        pipWindow = null;
      });

      if (status)
        status.textContent = "Kalvin floating window opened!";

    } catch (error) {
      if (status)
        status.textContent = "Could not open floating window.";

      console.error(error);
    }
  }

  if (input) {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") kalvinSend();
    });
  }

  window.kalvinSend = kalvinSend;
  window.kalvinVoice = kalvinVoice;
  window.toggleKalvin = toggleKalvin;
  window.openKalvinFloating = openKalvinFloating;

  // GREET SAM WHEN THE PAGE OPENS
  addMessage(
    "Kalvin",
    "Welcome back, Master Sam. All systems are operational. How may I assist you?"
  );

  speak("Welcome back, Master Sam. All systems are operational.");
})();
