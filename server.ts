import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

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
      const { messages, model, systemInstruction, tone, detail } = req.body;

      console.log("✅ Chat request received:", { messagesLength: messages?.length, bodyKeys: Object.keys(req.body) });
      console.log("📨 Full request body:", JSON.stringify(req.body, null, 2));

      if (!messages || messages.length === 0) {
        console.error("❌ Messages array is empty or missing");
        return res.status(400).json({ error: "Messages cannot be empty" });
      }

      // Last message is the current user message
      const lastMessage = messages[messages.length - 1];
      const history = messages.slice(0, -1);

      console.log("📝 Last message:", lastMessage);
      console.log("📚 History length:", history.length);

      const ai = getAiClient();
      if (!ai) {
        console.error("❌ Groq API key not configured");
        return res.json({
          text: "I am 'My Chat' AI assistant. My server is active and standing by! Configure GROQ_API_KEY in the .env file to activate live AI generation.",
        });
      }

      const selectedModel = "llama-3.3-70b-versatile";
      console.log("✅ Groq client initialized");
      console.log("🧭 Using Groq model:", selectedModel);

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

      console.log("🔄 Sending message to Groq API...");
      console.log("📤 Message content:", lastMessage.content);

      const completion = await ai.chat.completions.create({
        messages: formattedMessages,
        model: selectedModel,
      });

      console.log("✅ Response received from Groq API");

      const reply = completion.choices[0]?.message?.content || "";
      console.log("✅ Extracted reply:", reply);

      if (!reply || reply.trim() === "") {
        console.warn("⚠️ Empty reply from Groq API");
        return res.json({ text: "I received your message but couldn't generate a response. Please try again." });
      }

      console.log("✅ Sending response to client:", reply.substring(0, 100) + "...");
      res.json({ text: reply });
    } catch (err: any) {
      console.error("❌ Groq API Error:", err);
      console.error("Error details:", JSON.stringify({
        message: err?.message,
        stack: err?.stack,
        code: err?.code,
      }, null, 2));
      const errorMessage = err?.message || "Failed to generate AI response.";
      res.status(500).json({
        error: errorMessage,
        text: `AI generation failed: ${errorMessage}`,
      });
    }
  });

  // Password reset mock endpoint for returning users
  app.post("/api/auth/reset-password", (req, res) => {
    const { currentPassword, newPassword, email } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long." });
    }
    // Success response
    res.json({
      success: true,
      message: `Password successfully updated for ${email || "your account"}.`,
    });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
