export const ARABIC_LETTERS = ["ع", "ح", "خ", "غ", "ق", "ص"] as const;
export type ArabicLetter = (typeof ARABIC_LETTERS)[number];

export const LETTER_NAMES: Record<ArabicLetter, string> = {
  "ع": "Ayn",
  "ح": "Ḥaa",
  "خ": "Khaa",
  "غ": "Ghayn",
  "ق": "Qaaf",
  "ص": "Ṣaad",
};

// Maps English transliteration keys (used by the toy device) -> Arabic letter.
export const ENGLISH_TO_ARABIC: Record<string, ArabicLetter> = {
  ayn: "ع",
  ha: "ح",
  kha: "خ",
  ghayn: "غ",
  qaf: "ق",
  sad: "ص",
};

export function toArabicLetter(input: string | undefined | null): string {
  if (!input) return "";
  const key = input.trim();
  if (key.length === 1) return key; // already Arabic
  const lower = key.toLowerCase();
  return ENGLISH_TO_ARABIC[lower] ?? key;
}

export type SessionStatus =
  | "idle"
  | "listening"
  | "active"
  | "completed"
  | string;
export type SessionResultStatus = "pending" | "correct" | "wrong" | string;

export interface CurrentSession {
  letter?: string;
  status?: SessionStatus;
  result?: SessionResultStatus | boolean;
}

export interface SessionResult {
  letter: string;
  correct: boolean;
}

export interface SessionSummary {
  complete?: boolean;
  score?: number;
  total?: number;
}

export interface SessionRecord {
  date: string;
  score: number;
  results: SessionResult[];
  duration?: number;
  letters?: string[];
}

export interface Settings {
  childName?: string;
  schedule?: string;
  language?: "ar" | "en";
}

export interface MasteryItem {
  letter: string;
  accuracy: number;
  predictedDays: number;
}

export interface Insights {
  summary: string;
  focusLetter: string;
  focusReason: string;
  encouragement: string;
  mastery: MasteryItem[];
}
