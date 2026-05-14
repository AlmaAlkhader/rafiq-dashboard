import { useEffect, useMemo, useState } from "react";
import { Moon, Phone, CheckCircle2, XCircle, Sparkles, Flame } from "lucide-react";
import { useCurrentSession, useHistory, useSettings } from "@/lib/hooks";
import { toArabicLetter } from "@/lib/types";
import { fetchInsights } from "@/lib/api";
import type { Insights } from "@/lib/types";

export function Home() {
  const settings = useSettings();
  const { session, score, results, summary, calling } = useCurrentSession();
  const history = useHistory();

  const childName = settings.childName?.trim() || "your child";
  const schedule = settings.schedule || "17:00";

  const sessionLoaded = session !== null;
  const status = (session?.status ?? "").toString();
  const letterRaw = (session?.letter ?? "").toString();
  const letter = toArabicLetter(letterRaw);
  const rawResult = session?.result;
  const resultStr =
    typeof rawResult === "boolean"
      ? rawResult
        ? "correct"
        : "wrong"
      : (rawResult ?? "idle").toString();

  const isIdle =
    sessionLoaded && status === "idle" && letterRaw === "" && resultStr === "idle";

  const hasActive = sessionLoaded && (status === "listening" || status === "active" || letterRaw !== "");

  // Insights
  const [insights, setInsights] = useState<Insights | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const resultsKey = useMemo(
    () => results.map((r) => `${r.letter}:${r.correct}`).join("|"),
    [results],
  );

  useEffect(() => {
    if (!history.length && !results.length) return;
    let cancelled = false;
    setInsightsLoading(true);
    fetchInsights({
      childName,
      results,
      history: history.slice(0, 7).map((h) => ({ date: h.date, score: h.score })),
    })
      .then((i) => { if (!cancelled) setInsights(i); })
      .finally(() => { if (!cancelled) setInsightsLoading(false); });
    return () => { cancelled = true; };
  }, [resultsKey, history.length, childName]);

  const todayCount = results.length;
  const correctCount = results.filter((r) => r.correct).length;
  const sessionsCount = history.length;
  const streak = useMemo(() => {
    if (!history.length) return 0;
    const dates = new Set(history.map((h) => h.date));
    let s = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      if (dates.has(k)) s++;
      else if (i > 0) break;
    }
    return s;
  }, [history]);

  return (
    <div className="space-y-4 pt-2">
      {/* Greeting */}
      <div className="fade-up">
        <h1 className="text-3xl font-bold" style={{ color: "var(--cream)" }}>
          Hello, Parent
        </h1>
        <p className="text-base mt-1" style={{ color: "var(--cream-soft)" }}>
          {childName === "your child" ? "Your child" : `${childName}`}'s progress
        </p>
        <p className="text-sm mt-1" style={{ color: "var(--cream-dim)" }}>
          Daily practice at {schedule}
        </p>
      </div>

      {/* Live session card */}
      <div className="glass fade-up" style={{ animationDelay: "0.05s" }}>
        {!sessionLoaded ? (
          <div className="text-center py-6" style={{ color: "var(--cream-dim)" }}>Loading…</div>
        ) : isIdle ? (
          <div className="flex items-center gap-3 py-2">
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(245,196,94,0.10)" }}>
              <Moon size={20} style={{ color: "var(--gold)" }} />
            </div>
            <div>
              <div className="font-semibold" style={{ color: "var(--cream)" }}>No active session</div>
              <div className="text-xs" style={{ color: "var(--cream-dim)" }}>Next call at {schedule}</div>
            </div>
          </div>
        ) : hasActive ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--gold)" }}>
                {calling ? `Calling ${calling}` : "Live session"}
              </span>
              <Phone size={14} style={{ color: "var(--gold)" }} />
            </div>
            <div className="flex items-center justify-center py-4">
              <div className="text-center">
                <div className="font-amiri text-7xl leading-none" style={{ color: "var(--gold)" }}>
                  {letter || "—"}
                </div>
                <div className="text-xs uppercase tracking-wider mt-2" style={{ color: "var(--cream-dim)" }}>
                  Status: {status || "—"}
                </div>
              </div>
            </div>
            {resultStr === "correct" && (
              <div className="flex items-center justify-center gap-2 mt-2" style={{ color: "#5BD4A0" }}>
                <CheckCircle2 size={18} /> <span className="font-semibold">Correct!</span>
              </div>
            )}
            {resultStr === "wrong" && (
              <div className="flex items-center justify-center gap-2 mt-2" style={{ color: "#E87A8A" }}>
                <XCircle size={18} /> <span className="font-semibold">Try again</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-2" style={{ color: "var(--cream-dim)" }}>
            Session ended
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-2 fade-up" style={{ animationDelay: "0.1s" }}>
        <StatTile value={todayCount.toString()} label="Today" sub={`${correctCount} correct`} />
        <StatTile value={sessionsCount.toString()} label="Sessions" />
        <StatTile value={streak.toString()} label="Streak" icon={<Flame size={12} />} />
      </div>

      {/* Score from session */}
      {score !== null && (
        <div className="glass fade-up" style={{ animationDelay: "0.15s" }}>
          <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--cream-dim)" }}>
            Live score
          </div>
          <div className="text-3xl font-bold mt-1" style={{ color: "var(--gold)" }}>
            {score}{summary?.total ? <span className="text-base font-normal" style={{ color: "var(--cream-dim)" }}> / {summary.total}</span> : null}
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="glass fade-up" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} style={{ color: "var(--gold)" }} />
          <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--gold)" }}>
            AI insights
          </span>
        </div>
        {insightsLoading && !insights ? (
          <div className="space-y-2">
            <div className="h-3 rounded animate-pulse" style={{ background: "rgba(255,248,231,0.08)" }} />
            <div className="h-3 rounded animate-pulse w-3/4" style={{ background: "rgba(255,248,231,0.08)" }} />
          </div>
        ) : insights ? (
          <div className="space-y-2">
            <p className="text-sm leading-relaxed" style={{ color: "var(--cream-soft)" }}>
              {insights.summary}
            </p>
            {insights.encouragement && (
              <p className="text-xs italic" style={{ color: "var(--cream-dim)" }}>
                {insights.encouragement}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm" style={{ color: "var(--cream-dim)" }}>
            Complete a session to unlock personalised insights.
          </p>
        )}
      </div>
    </div>
  );
}

function StatTile({ value, label, sub, icon }: { value: string; label: string; sub?: string; icon?: React.ReactNode }) {
  return (
    <div className="glass" style={{ padding: 14, textAlign: "center" }}>
      <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider font-semibold mt-1 flex items-center justify-center gap-1" style={{ color: "var(--cream-dim)" }}>
        {icon}{label}
      </div>
      {sub && <div className="text-[10px] mt-0.5" style={{ color: "var(--cream-dim)" }}>{sub}</div>}
    </div>
  );
}
