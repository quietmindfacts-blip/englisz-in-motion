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

const MODEL_FALLBACKS = [
  "openai/gpt-oss-20b:free",
  "google/gemma-4-31b-it:free",
  "openai/gpt-oss-120b:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
];

function extractJson(text: string): unknown {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenceMatch ? fenceMatch[1]!.trim() : text.trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object in response");
  return JSON.parse(raw.slice(start, end + 1));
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

  const prompt = `You are a warm, encouraging English coach helping a Polish learner.
Respond ONLY with a valid JSON object — no markdown, no extra text, no explanation outside the JSON.

Student level: ${level}
Scenario: "${scenario}"
Student answer: "${userAnswer}"

Return exactly this JSON:
{
  "score": <integer 1-10>,
  "corrected_sentence": "<grammatically correct version>",
  "simpler_sentence": "<easier way to say it>",
  "native_version": "<how a native English speaker would say it>",
  "explanation_pl": "<brief explanation in Polish>",
  "alternatives": ["<alternative 1>", "<alternative 2>"],
  "xp_gained": <10 if score 1-3, 20 if 4-6, 35 if 7-8, 50 if 9-10>,
  "motivational_message": "<one encouraging sentence in Polish>"
}`;

  let lastError: unknown;

  for (const model of MODEL_FALLBACKS) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 700,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        lastError = new Error("Empty response from model");
        continue;
      }

      const feedback = extractJson(content);
      req.log.info({ model }, "check-answer success");
      res.json(feedback);
      return;
    } catch (err: any) {
      req.log.warn(
        { model, status: err?.status, msg: err?.message },
        "model failed, trying next"
      );
      lastError = err;
      if (err?.status === 429) {
        await sleep(800);
        continue;
      }
      if (err?.status === 401 || err?.status === 402) break;
    }
  }

  req.log.error({ err: lastError }, "All models failed");
  const errMsg = (lastError as any)?.message ?? "";
  res.status(500).json({
    error: errMsg.includes("credits")
      ? "OpenRouter account needs credits. Add them at openrouter.ai/settings/credits."
      : "Could not get AI feedback right now. Please try again in a moment.",
  });
});

export default router;
