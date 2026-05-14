import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db, listen } from "@/lib/firebase";
import {
  toArabicLetter,
  type CurrentSession,
  type SessionResult,
  type SessionRecord,
  type SessionSummary,
  type Settings,
} from "@/lib/types";

function logRaw(path: string, value: unknown): void {
  console.log(`[firebase] ${path} →`, value);
}

export function useCurrentSession(): {
  session: CurrentSession | null;
  score: number | null;
  results: SessionResult[];
  summary: SessionSummary | null;
  calling: string | null;
} {
  const [session, setSession] = useState<CurrentSession | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [calling, setCalling] = useState<string | null>(null);

  useEffect(() => {
    const u1 = listen<CurrentSession>("session/current", (v) => {
      logRaw("/session/current", v);
      setSession(v);
    });
    const u2 = listen<number>("session/score", (v) => {
      logRaw("/session/score", v);
      setScore(typeof v === "number" ? v : null);
    });
    const u3 = listen<unknown>("session/results", (val) => {
      logRaw("/session/results", val);
      if (!val) return setResults([]);
      let arr: SessionResult[] = [];
      if (Array.isArray(val)) {
        arr = val.filter(
          (x): x is SessionResult =>
            !!x && typeof x === "object" && "letter" in (x as object),
        );
      } else if (typeof val === "object") {
        arr = Object.values(val as Record<string, SessionResult>).filter(
          (x): x is SessionResult =>
            !!x && typeof x === "object" && "letter" in x,
        );
      }
      setResults(arr);
    });
    const u4 = listen<SessionSummary>("session/summary", (v) => {
      logRaw("/session/summary", v);
      setSummary(v);
    });
    const u5 = listen<string>("session/calling", (v) => {
      logRaw("/session/calling", v);
      setCalling(typeof v === "string" ? v : null);
    });
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, []);

  return { session, score, results, summary, calling };
}

export function useHistory(): SessionRecord[] {
  const [history, setHistory] = useState<SessionRecord[]>([]);
  useEffect(() => {
    const u = listen<unknown>("history", (val) => {
      logRaw("/history", val);
      if (!val || typeof val !== "object") return setHistory([]);
      const obj = val as Record<string, Partial<SessionRecord>>;
      const arr: SessionRecord[] = Object.keys(obj).map((date) => {
        const v = obj[date] ?? {};
        const rawResults = (v.results ?? []) as unknown;
        let results: SessionResult[] = [];
        if (Array.isArray(rawResults)) {
          results = rawResults.filter(Boolean) as SessionResult[];
        } else if (rawResults && typeof rawResults === "object") {
          results = Object.values(
            rawResults as Record<string, SessionResult>,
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
    });
    return () => u();
  }, []);
  return history;
}

export function useSettings(): Settings {
  const [settings, setSettings] = useState<Settings>({});
  useEffect(() => {
    const u1 = listen<string>("settings/childName", (v) => {
      logRaw("/settings/childName", v);
      setSettings((s) => ({ ...s, childName: v ?? undefined }));
    });
    const u2 = listen<string>("settings/schedule", (v) => {
      logRaw("/settings/schedule", v);
      setSettings((s) => ({ ...s, schedule: v ?? undefined }));
    });
    const u3 = listen<"ar" | "en">("settings/language", (v) => {
      logRaw("/settings/language", v);
      setSettings((s) => ({ ...s, language: v ?? "en" }));
    });
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);
  return settings;
}

export function useFirebaseConnection(): boolean {
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    const r = ref(db, ".info/connected");
    const unsub = onValue(r, (snap) => {
      setConnected(snap.val() === true);
    });
    return () => unsub();
  }, []);
  return connected;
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
  liveResults: SessionResult[] = [],
): Record<string, { accuracy: number; trend: number; attempts: number }> {
  const out: Record<
    string,
    { accuracy: number; trend: number; attempts: number }
  > = {};
  const recent = history.slice(0, 7);
  const previous = history.slice(7, 14);
  const calc = (data: SessionRecord[], extra: SessionResult[] = []) => {
    const map: Record<string, { ok: number; total: number }> = {};
    const all: SessionResult[] = [...extra];
    data.forEach((s) => all.push(...s.results));
    all.forEach((r) => {
      const k = toArabicLetter(String(r.letter));
      if (!k) return;
      if (!map[k]) map[k] = { ok: 0, total: 0 };
      map[k].total += 1;
      if (r.correct) map[k].ok += 1;
    });
    return map;
  };
  const r = calc(recent, liveResults);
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
