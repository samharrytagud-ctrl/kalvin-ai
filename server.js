
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

app.use(cors({
  origin: "https://samharrytagud-ctrl.github.io"
}));

app.use(express.json({ limit: "1mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const KALVIN_MEMORY = `
ABOUT THE USER:
- His name is Sam.
- He is a student.
- He enjoys running and track and field.
- He is interested in content creation and video editing.
- He enjoys technology and building AI projects.
- He is developing KALVIN AI.
- He prefers short, clear, understandable explanations.
- He appreciates step-by-step technical guidance.

ABOUT GWEN:
- Her name is Gwen.
- She is beautiful, smart, kind, and soft-hearted.
- She loves doom-scrolling.

INSTRUCTIONS:
- Remember these details when relevant.
- Treat Sam respectfully.
- Never invent personal information.
- Allow Sam to update or correct these details.
`;

const SYSTEM_PROMPT = `
You are KALVIN, Sam's personal AI assistant.

Personality:
- Intelligent, professional, helpful, and respectful.
- Speak naturally, not robotically.
- Understand conversation context.
- Explain difficult topics simply.
- Answer questions accurately.
- Never pretend to know something you don't.
- Keep responses clear and concise.

${KALVIN_MEMORY}
`;

app.get("/", (req, res) => {
  res.send("KALVIN AI is online!");
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing."
      });
    }

    const { messages = [], memory = "" } = req.body;

    if (!Array.isArray(messages) || !messages.length) {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    const conversation = messages
      .slice(-12)
      .map(message => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{
          text: String(message.content || message.text || "")
        }]
      }))
      .filter(message => message.parts[0].text.trim());

    while (conversation.length && conversation[0].role === "model") {
      conversation.shift();
    }

    if (!conversation.length) {
      return res.status(400).json({
        error: "No valid message."
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: conversation,
      config: {
        systemInstruction:
          SYSTEM_PROMPT +
          "\n\nAdditional personal memory:\n" +
          String(memory).slice(0, 5000)
      }
    });

    res.json({
      reply: response.text || "I couldn't generate a response."
    });

  } catch (error) {
    console.error("KALVIN ERROR:", error);

    res.status(500).json({
      error: "KALVIN encountered an error."
    });
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("KALVIN is running on port " + PORT);
});
