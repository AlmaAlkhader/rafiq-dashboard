import { fetch as expoFetch } from "expo/fetch";
import type { Insights, SessionRecord } from "./types";

const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;
const BASE = DOMAIN ? `https://${DOMAIN}` : "";

export async function fetchInsights(input: {
  childName?: string;
  history: SessionRecord[];
}): Promise<Insights> {
  const res = await fetch(`${BASE}/api/insights`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Insights failed: ${res.status}`);
  const data = (await res.json()) as Partial<Insights>;
  return {
    summary: data.summary ?? "",
    focusLetter: data.focusLetter ?? "",
    focusReason: data.focusReason ?? "",
    encouragement: data.encouragement ?? "",
    mastery: Array.isArray(data.mastery) ? data.mastery : [],
  };
}

export interface CoachMessage {
  role: "user" | "assistant";
  content: string;
}

export async function streamCoach(
  input: {
    question: string;
    childName?: string;
    history: SessionRecord[];
    messages: CoachMessage[];
  },
  onChunk: (text: string) => void,
): Promise<void> {
  const res = await expoFetch(`${BASE}/api/coach`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok || !res.body) throw new Error(`Coach failed: ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload) continue;
      let evt: { content?: string; done?: boolean; error?: string } | null =
        null;
      try {
        evt = JSON.parse(payload);
      } catch {
        continue;
      }
      if (evt?.error) throw new Error(evt.error);
      if (evt?.done) return;
      if (evt?.content) onChunk(evt.content);
    }
  }
}
