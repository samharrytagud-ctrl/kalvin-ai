
(() => {
  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const status = document.getElementById("kalvin-status");

  let pipWindow = null;

  // =====================================
  // KALVIN'S MEMORY ABOUT SAM
  // =====================================

  const defaultMemory = {
    creator: "Sam",
    nickname: "Master",
    hobby: "Running",
    sport: "Track and Field",
    goals: "Self-improvement and confidence",
    personality: "Sometimes struggles with insecurity",
    gwen: {
      name: "Gwen",
      relationship: "Old classmate from Grade 3",
      qualities: ["beautiful", "kind", "funny"],
      interests: ["doomscrolling"],
      talent: "Good at academics",
      importance: "Someone Sam likes"
    }
  };

  let memory;

  try {
    const saved = localStorage.getItem("kalvinMemory");
    memory = saved ? {
      ...defaultMemory,
      ...JSON.parse(saved)
    } : defaultMemory;

    localStorage.setItem(
      "kalvinMemory",
      JSON.stringify(memory)
    );
  } catch (error) {
    memory = defaultMemory;
  }

  // =====================================
  // VOICE SYSTEM
  // =====================================

  function speak(message) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(message);
    voice.lang = "en-US";
    voice.rate = 0.95;
    voice.pitch = 0.85;

    speechSynthesis.speak(voice);
  }

  // =====================================
  // KALVIN'S INTELLIGENCE
  // =====================================

  function getResponse(message) {
    const text = message.toLowerCase().trim();
    const words = text.replace(/[.,!?]/g, "").split(/\s+/);

    // -------------------------------------
    // SAM'S IDENTITY
    // -------------------------------------

    if (
      text.includes("who am i") ||
      text.includes("do you know me") ||
      text.includes("what is my name")
    ) {
      return "Of course, Master Sam. You are my creator. You are a track and field athlete who loves running and is committed to self-improvement.";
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
      return "Your goals are self-improvement, building confidence, developing discipline, and becoming a better version of yourself.";
    }

    if (
      text.includes("what do you know about me") ||
      text.includes("tell me about myself")
    ) {
      return "Your name is Sam. You are my creator, a track and field athlete, and someone who loves running. You are interested in self-improvement. You sometimes struggle with insecurity, but you are working on becoming more confident.";
    }

    if (
      text.includes("am i insecure") ||
      text.includes("what do you know about my personality")
    ) {
      return "I remember that you sometimes struggle with insecurity, Sam. But your worth is not determined by your doubts. You deserve respect, including from yourself. Keep recognizing your progress.";
    }

    // -------------------------------------
    // GWEN'S INFORMATION
    // -------------------------------------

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
      return "You told me that you like Gwen, your old classmate from Grade 3. You admire her kindness, humor, and personality.";
    }

    if (text.includes("does gwen like me")) {
      return "I cannot know Gwen's feelings unless she tells you, Sam. Be genuine, respect her choices, and allow things to develop naturally.";
    }

    if (
      text.includes("how do i talk to gwen") ||
      text.includes("how should i talk to gwen")
    ) {
      return "Start naturally, Sam. You could greet Gwen and ask how she has been. Listen to what she says, share something about yourself, and avoid putting pressure on her. A simple genuine conversation is a good beginning.";
    }

    // -------------------------------------
    // GENTLEMAN TRAINING ACADEMY
    // -------------------------------------

    if (
      text.includes("gentleman training") ||
      text.includes("train me to be a gentleman") ||
      text.includes("teach me to be a gentleman") ||
      text.includes("gentleman academy")
    ) {
      return "Welcome to Gentleman Training Academy, Master Sam. I will help you develop respect, kindness, confidence, discipline, emotional maturity, and good manners. Our first principle is simple: treat everyone with dignity, regardless of what they can offer you.";
    }

    if (
      text.includes("give me a lesson") ||
      text.includes("gentleman lesson") ||
      text.includes("train me")
    ) {
      return "Gentleman lesson one: Listen before speaking. Do not interrupt people. Give them your attention and respect their opinions, even when you disagree. Your challenge is to practice active listening today.";
    }

    if (
      text.includes("what is a gentleman") ||
      text.includes("define gentleman")
    ) {
      return "A gentleman is someone who demonstrates respect, honesty, kindness, responsibility, humility, and self-control. Being a gentleman is about character, not wealth, appearance, or status.";
    }

    // -------------------------------------
    // LESSONS ABOUT GIRLS
    // -------------------------------------

    if (
      text.includes("how do i approach a girl") ||
      text.includes("how to approach girls")
    ) {
      return "Master Sam, begin with a simple greeting. Introduce yourself, choose a natural topic, and pay attention to her response. Be polite and confident. Never force a conversation.";
    }

    if (
      text.includes("how do i talk to a girl") ||
      text.includes("how to talk to girls")
    ) {
      return "Speak naturally, Master. Ask genuine questions, listen carefully, and share your own interests. Do not pretend to be someone else just to impress her.";
    }

    if (
      text.includes("how do i impress a girl") ||
      text.includes("how to impress girls")
    ) {
      return "Do not create a fake personality to impress someone. Work on your character, communication, kindness, and confidence. Let people get to know the real you.";
    }

    if (
      text.includes("how do i treat a girl") ||
      text.includes("how to treat girls")
    ) {
      return "Treat her as an equal. Listen to her opinions, respect her boundaries, appreciate her individuality, and never pressure her. Respect should always be genuine.";
    }

    if (
      text.includes("how do i confess") ||
      text.includes("how to confess")
    ) {
      return "Be honest and simple. Tell her that you like her without demanding an answer or expecting her to feel the same. Give her the freedom to respond honestly.";
    }

    if (
      text.includes("what if she rejects me") ||
      text.includes("what if a girl rejects me")
    ) {
      return "Accept her decision with maturity, Master. It is okay to feel disappointed, but never pressure or insult her. Rejection does not determine your worth.";
    }

    if (
      text.includes("how do i become attractive") ||
      text.includes("how to become attractive")
    ) {
      return "Develop your interests, communication skills, confidence, and character. You do not need to change your appearance to deserve kindness, respect, or affection.";
    }

    if (
      text.includes("how do i stop being shy") ||
      text.includes("how to stop being shy")
    ) {
      return "Start with small conversations. Say hello, ask simple questions, and practice listening. Confidence develops through experience, Master.";
    }

    if (
      text.includes("how do i become a better boyfriend") ||
      text.includes("how to be a good boyfriend")
    ) {
      return "Be honest, dependable, considerate, and respectful. Communicate openly, respect boundaries, and remember that a healthy relationship requires effort from both people.";
    }

    if (
      text.includes("how do i know if she likes me") ||
      text.includes("signs she likes me")
    ) {
      return "Some people show interest through friendly conversations, attention, and wanting to spend time together. However, these signs are not proof. The clearest way to understand someone's feelings is respectful communication.";
    }

    // -------------------------------------
    // CONFIDENCE AND SELF-IMPROVEMENT
    // -------------------------------------

    if (
      text.includes("how do i become confident") ||
      text.includes("help me build confidence")
    ) {
      return "Confidence comes from accepting yourself, keeping promises to yourself, learning from mistakes, and recognizing your progress. You do not need to be perfect to be confident, Sam.";
    }

    if (
      text.includes("how do i improve myself") ||
      text.includes("self improvement")
    ) {
      return "Start with small daily improvements. Practice discipline, read, learn new skills, take care of your responsibilities, and stay consistent with your goals. Progress matters more than perfection.";
    }

    if (
      text.includes("motivate me") ||
      text.includes("give me motivation")
    ) {
      return "Master Sam, remember why you started. You are building yourself one day at a time. Do not compare your progress to someone else's journey. Stay consistent and keep learning.";
    }

    if (
      text.includes("i feel insecure") ||
      text.includes("i feel worthless") ||
      text.includes("i don't feel confident")
    ) {
      return "Sam, one difficult moment does not define you. You do not need to be perfect to be worthy of respect. Take things one step at a time and give yourself the same kindness you give others.";
    }

    // -------------------------------------
    // GREETINGS
    // -------------------------------------

    if (
      ["hello", "hi", "hey", "yo", "wassup", "sup"].some(w =>
        words.includes(w)
      )
    ) {
      return "Hello, Master Sam. Good to have you back. All systems are operational. How may I assist you today?";
    }

    if (text.includes("good morning"))
      return "Good morning, Master Sam. A new day brings another opportunity to improve yourself.";

    if (text.includes("good afternoon"))
      return "Good afternoon, Master Sam. I hope your day is going well.";

    if (text.includes("good evening"))
      return "Good evening, Master. How may I assist you?";

    if (text.includes("your name") || text.includes("who are you"))
      return "I am Kalvin, your personal AI assistant, created by Sam.";

    if (text.includes("how are you"))
      return "All systems operational, Master. Ready to assist.";

    if (text.includes("what can you do"))
      return "I can chat, speak, recognize your voice, perform calculations, remember your profile, and provide gentleman training.";

    // -------------------------------------
    // MULTIPLICATION TABLE
    // -------------------------------------

    if (
      text.includes("multiplication table") ||
      text.includes("times table") ||
      text.includes("recite table") ||
      text.includes("recite multiplication")
    ) {
      const match = text.match(/\b([1-9]|1[0-2])\b/);
      const number = match ? Number(match[0]) : 1;

      let result =
        "Certainly, Master. Here is the " +
        number + " times table. ";

      for (let i = 1; i <= 12; i++) {
        result += number + " times " + i +
          " equals " + number * i + ". ";
      }

      return result;
    }

    // -------------------------------------
    // BASIC MATHEMATICS
    // -------------------------------------

    const mathMatch = text.match(
      /^(\d+)\s*(?:x|\*|times|\+|-|plus|minus)\s*(\d+)$/
    );

    if (mathMatch) {
      const a = Number(mathMatch[1]);
      const b = Number(mathMatch[2]);

      if (
        text.includes("x") ||
        text.includes("*") ||
        text.includes("times")
      ) {
        return a + " multiplied by " + b +
          " equals " + (a * b) + ".";
      }

      if (text.includes("+") || text.includes("plus")) {
        return a + " plus " + b +
          " equals " + (a + b) + ".";
      }

      return a + " minus " + b +
        " equals " + (a - b) + ".";
    }

    // -------------------------------------
    // TIME AND DATE
    // -------------------------------------

    if (text.includes("what time") || text === "time")
      return "The current time is " +
        new Date().toLocaleTimeString();

    if (text.includes("what date") || text === "date")
      return "Today is " +
        new Date().toLocaleDateString();

    // -------------------------------------
    // OTHER RESPONSES
    // -------------------------------------

    if (text.includes("thank you") || text.includes("thanks"))
      return "You're welcome, Master Sam. Always happy to assist.";

    if (text.includes("goodbye") || text === "bye")
      return "Goodbye, Master. Keep working toward your goals.";

    return "I'm afraid I don't have that information yet, Master. My knowledge is still developing.";
  }

  // =====================================
  // CHAT DISPLAY
  // =====================================

  function addMessage(name, message) {
    if (!chat) return;

    const p = document.createElement("p");
    p.textContent = name + ": " + message;

    chat.appendChild(p);
    chat.scrollTop = chat.scrollHeight;
  }

  // =====================================
  // SEND MESSAGE
  // =====================================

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

  // =====================================
  // VOICE RECOGNITION
  // =====================================

  function kalvinVoice() {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!Recognition) {
      if (status)
        status.textContent = "Voice recognition unavailable.";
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

  // =====================================
  // TOGGLE KALVIN
  // =====================================

  function toggleKalvin() {
    document.getElementById("kalvin-window")
      ?.classList.toggle("hidden");
  }

  // =====================================
  // FLOATING WINDOW
  // =====================================

  async function openKalvinFloating() {
    if (!window.documentPictureInPicture) {
      if (status)
        status.textContent =
          "Floating window is not supported by this browser.";
      return;
    }

    try {
      if (pipWindow && !pipWindow.closed) {
        pipWindow.focus();
        return;
      }

      pipWindow =
        await window.documentPictureInPicture.requestWindow({
          width: 340,
          height: 460
        });

      const style =
        pipWindow.document.createElement("style");

      style.textContent = `
        body {
          margin: 0;
          padding: 12px;
          background: #07111f;
          color: white;
          font-family: Arial, sans-serif;
        }

        #pip-chat {
          height: 330px;
          overflow-y: auto;
        }

        p {
          background: #102c40;
          padding: 9px;
          border-radius: 8px;
          overflow-wrap: anywhere;
        }

        input {
          width: 55%;
          padding: 9px;
        }

        button {
          padding: 9px;
          background: #00bcd4;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
        }

        h3 {
          color: #00eaff;
        }
      `;

      pipWindow.document.head.appendChild(style);

      const panel =
        pipWindow.document.createElement("div");

      panel.innerHTML = `
        <h3>◉ KALVIN AI</h3>

        <div id="pip-chat">
          <p>Kalvin: Welcome back, Master Sam!</p>
        </div>

        <input id="pip-input" placeholder="Ask Kalvin...">

        <button id="pip-send">Send</button>
      `;

      pipWindow.document.body.appendChild(panel);

      const pipChat =
        pipWindow.document.getElementById("pip-chat");

      const pipInput =
        pipWindow.document.getElementById("pip-input");

      function sendFromPip() {
        const message = pipInput.value.trim();
        if (!message) return;

        const user =
          pipWindow.document.createElement("p");

        user.textContent = "You: " + message;
        pipChat.appendChild(user);

        const answer = getResponse(message);

        const reply =
          pipWindow.document.createElement("p");

        reply.textContent = "Kalvin: " + answer;
        pipChat.appendChild(reply);

        pipInput.value = "";
        pipChat.scrollTop = pipChat.scrollHeight;

        speak(answer);
      }

      pipWindow.document
        .getElementById("pip-send")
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

  // =====================================
  // KEYBOARD SUPPORT
  // =====================================

  if (input) {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") kalvinSend();
    });
  }

  // =====================================
  // GLOBAL FUNCTIONS
  // =====================================

  window.kalvinSend = kalvinSend;
  window.kalvinVoice = kalvinVoice;
  window.toggleKalvin = toggleKalvin;
  window.openKalvinFloating = openKalvinFloating;

  // =====================================
  // WELCOME MESSAGE
  // =====================================

  addMessage(
    "Kalvin",
    "Welcome back, Master Sam. All systems are operational. Your Gentleman Training Academy is ready. How may I assist you?"
  );

  speak(
    "Welcome back, Master Sam. All systems are operational."
  );

})();
