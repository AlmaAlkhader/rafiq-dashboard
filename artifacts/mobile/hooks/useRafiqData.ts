import { useEffect, useState } from "react";
import { listen } from "@/lib/firebase";
import type {
  CurrentSession,
  LetterResult,
  SessionRecord,
  Settings,
} from "@/lib/types";

export function useCurrentSession(): {
  session: CurrentSession | null;
  score: number | null;
  results: LetterResult[];
} {
  const [session, setSession] = useState<CurrentSession | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [results, setResults] = useState<LetterResult[]>([]);

  useEffect(() => {
    const u1 = listen<CurrentSession>("session/current", setSession);
    const u2 = listen<number>("session/score", setScore);
    const u3 = listen<Record<string, LetterResult>>(
      "session/results",
      (val) => {
        if (!val) return setResults([]);
        const arr = Object.keys(val)
          .sort()
          .map((k) => val[k])
          .filter((v): v is LetterResult => Boolean(v));
        setResults(arr);
      },
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  return { session, score, results };
}

export function useHistory(): SessionRecord[] {
  const [history, setHistory] = useState<SessionRecord[]>([]);
  useEffect(() => {
    const u = listen<Record<string, Partial<SessionRecord>>>(
      "history",
      (val) => {
        if (!val) return setHistory([]);
        const arr: SessionRecord[] = Object.keys(val).map((date) => {
          const v = val[date] ?? {};
          const rawResults = (v.results ?? []) as unknown;
          let results: LetterResult[] = [];
          if (Array.isArray(rawResults)) {
            results = rawResults.filter(Boolean) as LetterResult[];
          } else if (rawResults && typeof rawResults === "object") {
            results = Object.values(
              rawResults as Record<string, LetterResult>,
            ).filter(Boolean);
          }
          return {
            date,
            score: typeof v.score === "number" ? v.score : 0,
            results,
            duration: v.duration,
            letters:
              v.letters ??
              Array.from(new Set(results.map((r) => r.letter))).filter(Boolean),
          };
        });
        arr.sort((a, b) => (a.date < b.date ? 1 : -1));
        setHistory(arr);
      },
    );
    return () => u();
  }, []);
  return history;
}

export function useSettings(): Settings {
  const [settings, setSettings] = useState<Settings>({});
  useEffect(() => {
    const u1 = listen<string>("settings/childName", (v) =>
      setSettings((s) => ({ ...s, childName: v ?? undefined })),
    );
    const u2 = listen<string>("settings/schedule", (v) =>
      setSettings((s) => ({ ...s, schedule: v ?? undefined })),
    );
    const u3 = listen<"ar" | "en">("settings/language", (v) =>
      setSettings((s) => ({ ...s, language: v ?? "en" })),
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);
  return settings;
}

export function computeStreak(history: SessionRecord[]): number {
  if (history.length === 0) return 0;
  const dates = new Set(history.map((h) => h.date));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (dates.has(key)) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function letterStats(
  history: SessionRecord[],
): Record<string, { accuracy: number; trend: number; attempts: number }> {
  const out: Record<
    string,
    { accuracy: number; trend: number; attempts: number }
  > = {};
  const recent = history.slice(0, 7);
  const previous = history.slice(7, 14);
  const calc = (data: SessionRecord[]) => {
    const map: Record<string, { ok: number; total: number }> = {};
    data.forEach((s) => {
      s.results.forEach((r) => {
        const k = String(r.letter);
        if (!map[k]) map[k] = { ok: 0, total: 0 };
        map[k].total += 1;
        if (r.correct) map[k].ok += 1;
      });
    });
    return map;
  };
  const r = calc(recent);
  const p = calc(previous);
  const keys = new Set([...Object.keys(r), ...Object.keys(p)]);
  keys.forEach((k) => {
    const rk = r[k];
    const pk = p[k];
    const a = rk && rk.total ? rk.ok / rk.total : 0;
    const b = pk && pk.total ? pk.ok / pk.total : a;
    out[k] = {
      accuracy: a,
      trend: a - b,
      attempts: rk?.total ?? 0,
    };
  });
  return out;
}
