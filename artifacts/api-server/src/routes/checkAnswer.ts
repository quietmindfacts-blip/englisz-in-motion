import { Router } from "express";
import OpenAI from "openai";
import { CheckAnswerBody } from "@workspace/api-zod";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env["OPENROUTER_API_KEY"],
  baseURL: "https://openrouter.ai/api/v1",
});

router.post("/check-answer", async (req, res) => {
  const parsed = CheckAnswerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { scenario, userAnswer, level } = parsed.data;

  const systemPrompt = `You are a warm, encouraging English coach helping a Polish speaker learn natural English. 
Your role is to give constructive, supportive feedback — like a patient coach, not a strict examiner.
Always respond with valid JSON only. No extra text.`;

  const userPrompt = `The student is at ${level} level.

Scenario: "${scenario}"
Student's answer: "${userAnswer}"

Analyze the answer and respond with this exact JSON structure:
{
  "score": <integer 1-10>,
  "corrected_sentence": "<grammatically correct version of what they wrote>",
  "simpler_sentence": "<an easier way to say it>",
  "native_version": "<how a native speaker would naturally say it>",
  "explanation_pl": "<brief explanation in Polish of main errors or what they did well>",
  "alternatives": ["<alternative 1>", "<alternative 2>"],
  "xp_gained": <integer: 10 for score 1-3, 20 for 4-6, 35 for 7-8, 50 for 9-10>,
  "motivational_message": "<short encouraging message in Polish, 1 sentence>"
}

For beginners: be very gentle, focus on communication success, reward attempts.
For intermediate: point out grammar and naturalness.
For advanced: focus on native-like flow and nuance.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 600,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "Empty response from AI" });
      return;
    }

    const feedback = JSON.parse(content);
    res.json(feedback);
  } catch (err) {
    req.log.error({ err }, "OpenRouter API error");
    res.status(500).json({ error: "Failed to get AI feedback" });
  }
});

export default router;
