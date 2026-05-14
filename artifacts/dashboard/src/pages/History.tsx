import { CheckCircle2, XCircle } from "lucide-react";
import { useHistory } from "@/lib/hooks";
import { toArabicLetter } from "@/lib/types";

export function History() {
  const history = useHistory();

  return (
    <div className="space-y-4 pt-2">
      <div className="fade-up">
        <h1 className="text-3xl font-bold" style={{ color: "var(--cream)" }}>History</h1>
        <p className="text-sm mt-1" style={{ color: "var(--cream-dim)" }}>
          {history.length} {history.length === 1 ? "session" : "sessions"} recorded
        </p>
      </div>

      {history.length === 0 ? (
        <div className="glass text-center py-10 fade-up">
          <p className="font-semibold mb-1" style={{ color: "var(--cream)" }}>
            No sessions yet
          </p>
          <p className="text-sm" style={{ color: "var(--cream-dim)" }}>
            Complete a session to see history.
          </p>
        </div>
      ) : (
        history.map((h, idx) => {
          const correct = h.results.filter((r) => r.correct).length;
          const total = h.results.length;
          return (
            <div key={h.date} className="glass fade-up" style={{ animationDelay: `${0.05 + idx * 0.04}s` }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-semibold" style={{ color: "var(--cream)" }}>{h.date}</div>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>
                    {total} {total === 1 ? "attempt" : "attempts"} · {correct} correct
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{h.score}</div>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>Score</div>
                </div>
              </div>
              <div className="space-y-1.5">
                {h.results.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg px-3 py-2"
                    style={{ background: "rgba(255,248,231,0.04)" }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-amiri text-2xl" style={{ color: "var(--gold)" }}>
                        {toArabicLetter(r.letter)}
                      </span>
                      <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: "var(--cream-dim)" }}>
                        Attempt {i + 1}
                      </span>
                    </div>
                    {r.correct ? (
                      <div className="flex items-center gap-1.5" style={{ color: "#5BD4A0" }}>
                        <CheckCircle2 size={16} />
                        <span className="text-xs font-semibold">Correct</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5" style={{ color: "#E87A8A" }}>
                        <XCircle size={16} />
                        <span className="text-xs font-semibold">Wrong</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
