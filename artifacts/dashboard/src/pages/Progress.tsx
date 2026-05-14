import { useCurrentSession, useHistory, letterStats } from "@/lib/hooks";
import { ARABIC_LETTERS, LETTER_NAMES, toArabicLetter } from "@/lib/types";
import { Ring } from "@/components/Ring";

export function Progress() {
  const history = useHistory();
  const { results } = useCurrentSession();
  const stats = letterStats(history, results);

  return (
    <div className="space-y-4 pt-2">
      <div className="fade-up">
        <h1 className="text-3xl font-bold" style={{ color: "var(--cream)" }}>Progress</h1>
        <p className="text-sm mt-1" style={{ color: "var(--cream-dim)" }}>
          Last 7 days · 6 phonemes
        </p>
      </div>

      <div className="glass fade-up" style={{ animationDelay: "0.05s" }}>
        <div className="grid grid-cols-3 gap-4">
          {ARABIC_LETTERS.map((letter) => {
            const s = stats[letter];
            return (
              <div key={letter} className="flex flex-col items-center">
                <Ring
                  letter={letter}
                  accuracy={s?.accuracy ?? 0}
                  attempts={s?.attempts ?? 0}
                />
                <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>
                  {LETTER_NAMES[letter]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live results from current session */}
      {results.length > 0 && (
        <div className="glass fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="text-[10px] uppercase tracking-wider font-bold mb-3" style={{ color: "var(--gold)" }}>
            Live · This session
          </div>
          <div className="flex flex-wrap gap-2">
            {results.map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
                style={{
                  background: r.correct ? "rgba(91,212,160,0.14)" : "rgba(232,122,138,0.14)",
                  border: `1px solid ${r.correct ? "rgba(91,212,160,0.40)" : "rgba(232,122,138,0.40)"}`,
                  color: r.correct ? "#5BD4A0" : "#E87A8A",
                }}
              >
                <span className="font-amiri text-base" style={{ color: "var(--cream)" }}>
                  {toArabicLetter(r.letter)}
                </span>
                <span className="text-[10px] font-semibold uppercase">
                  {r.correct ? "Correct" : "Wrong"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length === 0 && results.length === 0 && (
        <div className="glass text-center py-8 fade-up">
          <p style={{ color: "var(--cream-dim)" }}>
            No data yet — once your child completes a session, progress will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
