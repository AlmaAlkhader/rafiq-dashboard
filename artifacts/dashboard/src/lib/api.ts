import type { Insights, SessionResult } from "./types";

export async function fetchInsights(input: {
  childName: string;
  results: SessionResult[];
  history: { date: string; score: number }[];
}): Promise<Insights | null> {
  try {
    const r = await fetch("/api/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!r.ok) {
      console.error("[insights] HTTP", r.status);
      return null;
    }
    return (await r.json()) as Insights;
  } catch (e) {
    console.error("[insights] error", e);
    return null;
  }
}

export async function streamCoach(
  input: {
    childName: string;
    question: string;
    results: SessionResult[];
    history: { date: string; score: number }[];
  },
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const r = await fetch("/api/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  if (!r.ok || !r.body) {
    throw new Error(`coach HTTP ${r.status}`);
  }
  const reader = r.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") {
        if (payload === "[DONE]") return;
        continue;
      }
      try {
        const j = JSON.parse(payload);
        if (j.done === true) return;
        if (typeof j.error === "string") {
          onChunk(`\n[${j.error}]`);
          return;
        }
        const piece =
          typeof j.content === "string"
            ? j.content
            : typeof j.text === "string"
              ? j.text
              : "";
        if (piece) onChunk(piece);
      } catch {
        if (payload) onChunk(payload);
      }
    }
  }
}
