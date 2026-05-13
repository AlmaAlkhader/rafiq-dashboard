import { Router, type IRouter } from "express";
import {
  ANTHROPIC_MODEL,
  AnthropicNotConfiguredError,
  getAnthropic,
} from "../lib/anthropic";

const router: IRouter = Router();

const SYSTEM_INSIGHTS = `You are Rafiq's AI coaching engine for Arabic pronunciation learning.
The user is a parent of a young child learning to pronounce difficult Arabic letters
(ع ح خ غ ق ص). You receive the child's recent session history and produce a JSON object
with these exact keys:

{
  "summary": "1-2 sentence personalized weekly performance summary in English mentioning the child's name, what they're improving on and what they struggle with",
  "focusLetter": "ONE Arabic letter character that should be today's focus (lowest accuracy)",
  "focusReason": "Short English sentence explaining why this letter is the focus",
  "encouragement": "1-2 short warm sentences in English celebrating progress and motivating the parent",
  "mastery": [
    { "letter": "ع", "accuracy": 0.78, "predictedDays": 6 }
  ]
}

Predicted days = estimated days until the child reaches >=90% accuracy at current improvement rate.
Use a conservative estimate (3-30 days). Output ONLY valid JSON, no markdown, no commentary.`;

router.post("/insights", async (req, res) => {
  try {
    const { childName, history } = req.body ?? {};
    const userPrompt = `Child name: ${childName ?? "the child"}
Session history (most recent first):
${JSON.stringify(history ?? [], null, 2)}

Generate the insights JSON now.`;

    const message = await getAnthropic().messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 1024,
      system: SYSTEM_INSIGHTS,
      messages: [{ role: "user", content: userPrompt }],
    });

    const block = message.content[0];
    const text = block && block.type === "text" ? block.text : "{}";
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { summary: cleaned };
    }
    res.json(parsed);
  } catch (err) {
    req.log.error({ err }, "insights failed");
    if (err instanceof AnthropicNotConfiguredError) {
      res.status(503).json({ error: "AI service not configured" });
      return;
    }
    res.status(500).json({ error: "Failed to generate insights" });
  }
});

const SYSTEM_COACH = `You are Rafiq's AI Coach: a warm, knowledgeable assistant helping
parents support their child's Arabic pronunciation learning. You see the child's full
session history. Be specific, cite numbers from the history, and give actionable, kind
guidance. Keep replies concise (2-4 short paragraphs). Use plain text, no markdown headers.`;

router.post("/coach", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  try {
    const { question, childName, history, messages: priorMessages } = req.body ?? {};
    const context = `Child name: ${childName ?? "the child"}
Session history:
${JSON.stringify(history ?? [], null, 2)}`;

    const chatMessages: { role: "user" | "assistant"; content: string }[] = [];
    if (Array.isArray(priorMessages)) {
      for (const m of priorMessages) {
        if (m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string") {
          chatMessages.push({ role: m.role, content: m.content });
        }
      }
    }
    chatMessages.push({
      role: "user",
      content: `${context}\n\nParent's question: ${question ?? ""}`,
    });

    const stream = getAnthropic().messages.stream({
      model: ANTHROPIC_MODEL,
      max_tokens: 2048,
      system: SYSTEM_COACH,
      messages: chatMessages,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        res.write(
          `data: ${JSON.stringify({ content: event.delta.text })}\n\n`,
        );
      }
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "coach failed");
    const msg =
      err instanceof AnthropicNotConfiguredError
        ? "AI service not configured"
        : "Coach failed to respond";
    res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
    res.end();
  }
});

export default router;
