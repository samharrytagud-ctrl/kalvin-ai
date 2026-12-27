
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

const SYSTEM_PROMPT = `
You are KALVIN, a highly intelligent personal AI assistant.

Personality:
- Professional, intelligent and helpful.
- Speak naturally and clearly.
- Be friendly but respectful.
- Understand context and follow conversations.
- Give accurate answers.
- Explain difficult topics simply.
- Remember information provided in the conversation.
- Never pretend to know something you don't.
`;

app.get("/", (req, res) => {
  res.send("KALVIN AI Backend is running!");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages = [], memory = "" } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Invalid messages"
      });
    }

    const conversation = messages
      .slice(-12)
      .map(message => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: String(message.content || message.text || "") }]
      }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: conversation,
      config: {
        systemInstruction:
          SYSTEM_PROMPT +
          "\n\nSaved user memory:\n" +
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
  console.log(`KALVIN running on port ${PORT}`);
});

