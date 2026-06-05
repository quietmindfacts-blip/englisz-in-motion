import { Router } from "express";
import OpenAI from "openai";
import { CheckDialogueTurnBody, DialogueSummaryBody } from "@workspace/api-zod";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env["OPENROUTER_API_KEY"] ?? "missing",
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://english-in-motion.replit.app",
    "X-Title": "English in Motion",
  },
});

const TURN_DEFAULTS = {
  quick_tip: "Dobra odpowiedź!",
  corrected: "",
  score: 5,
  xp: 10,
};

const SUMMARY_DEFAULTS = {
  overall_score: 5,
  best_sentence: "",
  worst_sentence: "",
  main_tip: "Ćwicz regularnie!",
  total_xp: 50,
  motivational_message: "Great effort! Keep practising every day.",
};

const MODELS = [
  { id: "google/gemma-4-31b-it:free", retryOn429: true },
  { id: "meta-llama/llama-3.3-70b-instruct:free", retryOn429: true },
  { id: "openai/gpt-oss-20b:free", retryOn429: true },
];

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

async function callAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number,
  log: any
): Promise<Record<string, unknown>> {
  let lastError: unknown;
  for (const { id: model, retryOn429 } of MODELS) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: maxTokens,
      });
      const content = completion.choices[0]?.message?.content;
      if (!content) {
        lastError = new Error("Empty response");
        continue;
      }
      log.info({ model }, "dialogue AI call success");
      return extractJson(content);
    } catch (err: any) {
      log.warn({ model, status: err?.status }, "model failed, trying next");
      lastError = err;
      if (err?.status === 429 && retryOn429) {
        await sleep(1000);
        continue;
      }
      if (err?.status === 401) break;
    }
  }
  throw lastError;
}

const TURN_SYSTEM_PROMPT = `You are an English coach for Polish learners in a role-play dialogue. Evaluate the user's response briefly and return ONLY valid JSON, no markdown.

Return this exact structure:
{
  "quick_tip": "<one short tip in Polish, max 1 sentence, friendly>",
  "corrected": "<grammatically correct, natural version of what the user said>",
  "score": <integer 1-10>,
  "xp": <integer 5-20 based on score>
}

Scoring: 1-3 major errors, 4-6 understandable but unnatural, 7-8 correct and natural, 9-10 native-like.
XP: score 1-3 → 5-8, score 4-6 → 8-12, score 7-8 → 12-17, score 9-10 → 17-20.
Keep quick_tip short and encouraging.`;

const SUMMARY_SYSTEM_PROMPT = `You are an English coach for Polish learners. You've just reviewed a 5-turn English conversation role-play. Give a final summary in ONLY valid JSON, no markdown.

Return this exact structure:
{
  "overall_score": <float 1.0-10.0, average of all turn scores>,
  "best_sentence": "<the user's best sentence verbatim>",
  "worst_sentence": "<the user's weakest sentence verbatim>",
  "main_tip": "<the single most important tip in Polish, max 2 sentences>",
  "total_xp": <integer, sum of all turn XP>,
  "motivational_message": "<short encouraging message in English, max 1 sentence>"
}`;

router.post("/check-dialogue-turn", async (req, res) => {
  const parsed = CheckDialogueTurnBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { aiLine, userAnswer, turnNumber, character, dialogueContext, level } = parsed.data;

  const userMessage = `Dialogue context: ${dialogueContext}
Character: ${character}
Turn ${turnNumber} of 5
AI said: "${aiLine}"
User answered: "${userAnswer}"
Level: ${level}

Evaluate the user's response.`;

  try {
    const raw = await callAI(TURN_SYSTEM_PROMPT, userMessage, 200, req.log);
    const result = { ...TURN_DEFAULTS, ...raw };
    res.json(result);
  } catch (err: any) {
    req.log.error({ err }, "check-dialogue-turn failed");
    res.status(500).json({ error: "Could not get feedback right now. Please try again." });
  }
});

router.post("/dialogue-summary", async (req, res) => {
  const parsed = DialogueSummaryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { character, setting, level, turns } = parsed.data;

  const turnsText = turns
    .map(
      (t, i) =>
        `Turn ${i + 1}: AI: "${t.aiLine}" | User: "${t.userAnswer}" | Score: ${t.score}/10`
    )
    .join("\n");

  const totalXP = turns.reduce((sum, t) => {
    if (t.score >= 9) return sum + 18;
    if (t.score >= 7) return sum + 14;
    if (t.score >= 4) return sum + 10;
    return sum + 6;
  }, 0);

  const userMessage = `Setting: ${setting}
Character: ${character}
Level: ${level}

Conversation:
${turnsText}

Total XP: ${totalXP}
Give the full summary. Use the exact total_xp: ${totalXP}`;

  try {
    const raw = await callAI(SUMMARY_SYSTEM_PROMPT, userMessage, 350, req.log);
    const result = { ...SUMMARY_DEFAULTS, ...raw, total_xp: totalXP };
    res.json(result);
  } catch (err: any) {
    req.log.error({ err }, "dialogue-summary failed");
    res.status(500).json({ error: "Could not get summary right now. Please try again." });
  }
});

export default router;
