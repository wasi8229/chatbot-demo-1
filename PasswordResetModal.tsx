import express from "express";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json({ limit: "10mb" }));

// Helper to initialize Groq SDK safely
const getAiClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  return new Groq({ apiKey });
};

// API Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasGroqKey: !!process.env.GROQ_API_KEY,
  });
});

// API Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;

    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: "Messages cannot be empty" });
    }

    const lastMessage = messages[messages.length - 1];
    const history = messages.slice(0, -1);

    const ai = getAiClient();
    if (!ai) {
      return res.json({
        text: "I am 'My Chat' AI assistant. My server is active and standing by! Configure GROQ_API_KEY in the environment to activate live AI generation.",
      });
    }

    const selectedModel = "llama-3.3-70b-versatile";

    const formattedMessages: Groq.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: systemInstruction || "You are My Chat, a helpful personal assistant.",
      },
      ...history.map((h: any) => ({
        role: (h.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
        content: h.content,
      })),
      { role: "user", content: lastMessage.content },
    ];

    const completion = await ai.chat.completions.create({
      messages: formattedMessages,
      model: selectedModel,
    });

    const reply = completion.choices[0]?.message?.content || "";

    if (!reply || reply.trim() === "") {
      return res.json({ text: "I received your message but couldn't generate a response. Please try again." });
    }

    res.json({ text: reply });
  } catch (err: any) {
    console.error("Groq API Error:", err);
    const errorMessage = err?.message || "Failed to generate AI response.";
    res.status(500).json({
      error: errorMessage,
      text: `AI generation failed: ${errorMessage}`,
    });
  }
});

// Password reset mock endpoint for returning users
app.post("/api/auth/reset-password", (req, res) => {
  const { newPassword, email } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters long." });
  }
  res.json({
    success: true,
    message: `Password successfully updated for ${email || "your account"}.`,
  });
});

// Vercel invokes the Express app itself as the request handler
export default app;
