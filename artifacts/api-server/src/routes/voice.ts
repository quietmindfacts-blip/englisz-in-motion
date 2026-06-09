import { Router } from "express";
import multer from "multer";
import OpenAI, { toFile } from "openai";

const router = Router();

const whisperClient = new OpenAI({
  apiKey: process.env["OPENAI_API_KEY"] ?? "missing",
});

const chatClient = new OpenAI({
  apiKey: process.env["OPENROUTER_API_KEY"] ?? "missing",
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://english-in-motion.replit.app",
    "X-Title": "English in Motion",
  },
});

const upload = multer({ storage: multer.memoryStorage() });

const ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

const VOICE_SYSTEM_PROMPT =
  "You are a friendly native English speaker helping a Polish student practice conversational English. Keep responses short (2-3 sentences max), natural, and conversational. Gently correct mistakes if any.";

const CHAT_MODELS = [
  "google/gemma-4-31b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "openai/gpt-oss-20b:free",
];

router.post("/voice/transcribe", upload.single("audio"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No audio file provided" });
    return;
  }
  if (!process.env["OPENAI_API_KEY"]) {
    res.status(500).json({ error: "OPENAI_API_KEY is not configured" });
    return;
  }
  try {
    const fileObj = await toFile(req.file.buffer, "audio.m4a", {
      type: req.file.mimetype || "audio/m4a",
    });
    const transcription = await whisperClient.audio.transcriptions.create({
      file: fileObj,
      model: "whisper-1",
    });
    res.json({ text: transcription.text });
  } catch (err: any) {
    req.log.error({ err }, "voice/transcribe failed");
    res.status(500).json({ error: "Transcription failed. Check your OPENAI_API_KEY." });
  }
});

router.post("/voice/chat", async (req, res) => {
  const { messages } = req.body as { messages: { role: string; content: string }[] };
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required" });
    return;
  }
  let lastError: unknown;
  for (const model of CHAT_MODELS) {
    try {
      const completion = await chatClient.chat.completions.create({
        model,
        messages: [{ role: "system", content: VOICE_SYSTEM_PROMPT }, ...messages] as any,
        max_tokens: 150,
        temperature: 0.7,
      });
      const reply = completion.choices[0]?.message?.content ?? "";
      res.json({ reply });
      return;
    } catch (err: any) {
      req.log.warn({ model, status: err?.status }, "voice/chat model failed, trying next");
      lastError = err;
      if (err?.status === 401) break;
    }
  }
  req.log.error({ err: lastError }, "voice/chat all models failed");
  res.status(500).json({ error: "Could not get AI response right now." });
});

router.post("/voice/speak", async (req, res) => {
  const { text } = req.body as { text: string };
  if (!text || typeof text !== "string") {
    res.status(400).json({ error: "text is required" });
    return;
  }
  const apiKey = process.env["ELEVENLABS_API_KEY"];
  if (!apiKey) {
    res.status(500).json({ error: "ELEVENLABS_API_KEY is not configured" });
    return;
  }
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );
    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`ElevenLabs ${response.status}: ${errBody}`);
    }
    const audioBuffer = await response.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    res.json({ audio: base64Audio, mimeType: "audio/mpeg" });
  } catch (err: any) {
    req.log.error({ err }, "voice/speak failed");
    res.status(500).json({ error: "Speech synthesis failed. Check your ELEVENLABS_API_KEY." });
  }
});

export default router;
