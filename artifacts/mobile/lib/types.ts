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

export interface LetterResult {
  letter: ArabicLetter | string;
  correct: boolean;
  accuracy?: number;
}

export interface CurrentSession {
  status?: "idle" | "active" | "completed";
  startedAt?: number;
  letter?: string;
}

export interface SessionRecord {
  date: string;
  score: number;
  results: LetterResult[];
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
