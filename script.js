
(() => {
  if (window.kalvinStarted) return;
  window.kalvinStarted = true;

  const chat = document.getElementById("kalvin-chat");
  const input = document.getElementById("kalvin-input");
  const status = document.getElementById("kalvin-status");

  let pipWindow = null;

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

    if (["hello", "hi", "hey"].some(w => words.includes(w)))
      return "Hello! How can I help you today?";
    if (text.includes("good morning"))
      return "Good morning! Have a productive day.";
    if (text.includes("good afternoon"))
      return "Good afternoon! How may I assist you?";
    if (text.includes("your name") || text.includes("who are you"))
      return "I am Kalvin, your personal AI assistant.";
    if (text.includes("who created you"))
      return "I was created by my developer.";
    if (text.includes("how are you"))
      return "I am functioning perfectly and ready to assist you.";
    if (text.includes("what can you do"))
      return "I can chat, speak and recognize your voice.";
    if (text.includes("what time") || text === "time")
      return "The current time is " + new Date().toLocaleTimeString();
    if (text.includes("what date") || text === "date")
      return "Today is " + new Date().toLocaleDateString();
    if (text.includes("thank you") || text.includes("thanks"))
      return "You're welcome!";
    if (text.includes("goodbye") || text === "bye")
      return "Goodbye! Have a productive day.";

    return "I don't have an answer for that yet. My knowledge is still developing.";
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
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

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
    document.getElementById("kalvin-window")?.classList.toggle("hidden");
  }

  async function openKalvinFloating() {
    if (!window.documentPictureInPicture) {
      if (status) status.textContent = "Floating window is not supported by this browser.";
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
        p { background: #102c40; padding: 9px; border-radius: 8px; overflow-wrap: anywhere; }
        input { width: 55%; padding: 9px; }
        button { padding: 9px; background: #00bcd4; border: 0; border-radius: 6px; cursor: pointer; }
        h3 { color: #00eaff; }
      `;

      pipWindow.document.head.appendChild(style);

      const panel = pipWindow.document.createElement("div");
      panel.innerHTML = `
        <h3>◉ KALVIN AI</h3>
        <div id="pip-chat"><p>Kalvin: I am now floating!</p></div>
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

      if (status) status.textContent = "Kalvin floating window opened!";
    } catch (error) {
      if (status) status.textContent = "Could not open floating window.";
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
})();
// KALVIN Floating K Button
(() => {
  if (document.getElementById("kalvin-floating-k")) return;

  const button = document.createElement("button");
  button.id = "kalvin-floating-k";
  button.textContent = "K";

  Object.assign(button.style, {
    position: "fixed",
    bottom: "25px",
    right: "25px",
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: "#07111f",
    color: "#00eaff",
    border: "2px solid #00eaff",
    boxShadow: "0 0 18px #00eaff",
    fontSize: "26px",
    fontWeight: "bold",
    cursor: "pointer",
    zIndex: "999999"
  });

  button.onclick = () => {
    if (typeof window.toggleKalvin === "function") {
      window.toggleKalvin();
    }
  };

  document.body.appendChild(button);
})();
