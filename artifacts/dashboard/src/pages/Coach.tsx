import { useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useCurrentSession, useHistory, useSettings } from "@/lib/hooks";
import { streamCoach } from "@/lib/api";

interface Msg {
  role: "user" | "rafiq";
  text: string;
}

const SUGGESTIONS = [
  "How is my child doing?",
  "Which letter needs more practice?",
  "Tips to help with خ",
  "What can I do at home?",
];

export function Coach() {
  const settings = useSettings();
  const { results } = useCurrentSession();
  const history = useHistory();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || streaming) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }, { role: "rafiq", text: "" }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamCoach(
        {
          childName: settings.childName ?? "your child",
          question: q,
          results,
          history: history.slice(0, 7).map((h) => ({ date: h.date, score: h.score })),
        },
        (chunk) => {
          setMessages((m) => {
            const copy = [...m];
            const last = copy[copy.length - 1];
            if (last?.role === "rafiq") {
              copy[copy.length - 1] = { ...last, text: last.text + chunk };
            }
            return copy;
          });
        },
        controller.signal,
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        console.error("[coach] stream error", e);
        setMessages((m) => {
          const copy = [...m];
          const last = copy[copy.length - 1];
          if (last?.role === "rafiq" && !last.text) {
            copy[copy.length - 1] = { ...last, text: "Sorry, I couldn't reach the coach right now." };
          }
          return copy;
        });
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="fade-up">
        <h1 className="text-3xl font-bold flex items-center gap-2" style={{ color: "var(--cream)" }}>
          AI Coach
          <Sparkles size={20} style={{ color: "var(--gold)" }} />
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--cream-dim)" }}>
          Ask anything about your child's pronunciation
        </p>
      </div>

      <div className="space-y-3">
        {messages.length === 0 ? (
          <div className="glass text-center py-6 fade-up">
            <p className="text-sm mb-4" style={{ color: "var(--cream-soft)" }}>
              Try one of these to get started:
            </p>
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="btn-ghost text-left">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={m.role === "user" ? "bubble-user" : "bubble-rafiq"}>
                {m.text || <span className="opacity-60">…</span>}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30" style={{ paddingBottom: "calc(76px + env(safe-area-inset-bottom))" }}>
        <div className="max-w-md mx-auto px-4 pb-2">
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 px-3 py-2"
            style={{
              background: "rgba(26,11,46,0.95)",
              border: "1px solid var(--glass-border)",
              borderRadius: 16,
              backdropFilter: "blur(12px)",
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the coach…"
              className="flex-1 px-2 py-2 text-sm"
              disabled={streaming}
            />
            <button
              type="submit"
              disabled={!input.trim() || streaming}
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: input.trim() && !streaming ? "var(--gold)" : "rgba(245,196,94,0.20)",
                color: "var(--purple-deep)",
                opacity: input.trim() && !streaming ? 1 : 0.5,
              }}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
