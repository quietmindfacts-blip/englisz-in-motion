import { Router } from "express";
import OpenAI from "openai";
import { CheckAnswerBody } from "@workspace/api-zod";

const router = Router();

if (!process.env["OPENROUTER_API_KEY"]) {
  console.error("OPENROUTER_API_KEY is not set — /api/check-answer will fail");
}

const openai = new OpenAI({
  apiKey: process.env["OPENROUTER_API_KEY"] ?? "missing",
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://english-in-motion.replit.app",
    "X-Title": "English in Motion",
  },
});

const SYSTEM_PROMPT = `You are an English coach for Polish learners. You evaluate their English answers to real-life scenarios and return feedback in strict JSON format.

Be encouraging but honest. Focus on naturalness, not just grammar. Think like a native speaker reviewing a message.

You MUST return only valid JSON, no markdown, no explanation outside JSON. Use this exact structure:

{
  "score": <integer 1-10>,
  "corrected_sentence": "<grammatically correct version of what user said>",
  "simpler_sentence": "<simplest correct version, good for beginners>",
  "native_version": "<how a native speaker would naturally say it>",
  "explanation_pl": "<brief explanation of main errors or tips, in Polish, max 2 sentences, friendly tone>",
  "alternatives": ["<alternative phrase 1>", "<alternative phrase 2>"],
  "vocabulary_tips": "<one practical vocab tip in Polish, max 1 sentence>",
  "motivational_message": "<short motivating message in English, max 1 sentence>",
  "xp_gained": <integer between 5 and 30 based on score>
}

Scoring guide:
- 1-3: major grammar errors, unnatural, hard to understand
- 4-6: understandable but unnatural or with clear mistakes
- 7-8: correct and fairly natural
- 9-10: native-like, no improvements needed

XP guide: score 1-3 = 5-10 XP, score 4-6 = 10-15 XP, score 7-8 = 15-25 XP, score 9-10 = 25-30 XP`;

const SAFE_DEFAULTS = {
  score: 5,
  corrected_sentence: "",
  simpler_sentence: "",
  native_version: "",
  explanation_pl: "Brak wyjaśnienia.",
  alternatives: [],
  vocabulary_tips: "",
  motivational_message: "Keep going!",
  xp_gained: 10,
};

function fillMissingFields(data: Record<string, unknown>): typeof SAFE_DEFAULTS {
  const result: Record<string, unknown> = { ...SAFE_DEFAULTS };
  for (const key of Object.keys(SAFE_DEFAULTS)) {
    if (data[key] !== undefined && data[key] !== null) {
      result[key] = data[key];
    }
  }
  return result as typeof SAFE_DEFAULTS;
}

function extractJson(text: string): Record<string, unknown> {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenceMatch ? fenceMatch[1]!.trim() : text.trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object in response");
  return JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

router.post("/check-answer", async (req, res) => {
  const parsed = CheckAnswerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { scenario, userAnswer, level } = parsed.data;

  const userMessage = `Scenario: ${scenario}
Level: ${level}
User's answer: "${userAnswer}"

Evaluate this answer for the given scenario and level. For Beginner level be extra encouraging. For Advanced level be more demanding about naturalness.`;

  // Paid models first — used automatically once OpenRouter credits are loaded.
  // Free-tier fallbacks ensure the app always works even with zero balance.
  const models = [
    { id: "openai/gpt-4o-2024-11-20", retryOn429: false },
    { id: "openai/gpt-4.1", retryOn429: false },
    { id: "anthropic/claude-opus-4.8-fast", retryOn429: true },
    { id: "openai/gpt-oss-20b:free", retryOn429: false },
    { id: "google/gemma-4-31b-it:free", retryOn429: false },
    { id: "qwen/qwen3-next-80b-a3b-instruct:free", retryOn429: false },
    { id: "meta-llama/llama-3.2-3b-instruct:free", retryOn429: true },
  ];

  let lastError: unknown;

  for (const { id: model, retryOn429 } of models) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: 600,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        lastError = new Error("Empty response from model");
        continue;
      }

      const raw = extractJson(content);
      const feedback = fillMissingFields(raw);
      req.log.info({ model }, "check-answer success");
      res.json(feedback);
      return;
    } catch (err: any) {
      req.log.warn(
        { model, status: err?.status, msg: err?.message },
        "model failed, trying next"
      );
      lastError = err;
      if (err?.status === 429 && retryOn429) {
        await sleep(1000);
        continue;
      }
      // Only hard-stop on auth failure — 402 (no credits) should fall through to next model
      if (err?.status === 401) break;
    }
  }

  req.log.error({ err: lastError }, "All models failed");
  const errMsg = (lastError as any)?.message ?? "";
  res.status(500).json({
    error: errMsg.includes("credits") || (lastError as any)?.status === 402
      ? "OpenRouter account needs credits. Add them at openrouter.ai/settings/credits."
      : "Could not get AI feedback right now. Please try again.",
  });
});

export default router;
