import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getDatabase,
  goOnline,
  onValue,
  ref,
  set,
  type Database,
} from "firebase/database";

const apiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

if (!apiKey) {
  console.error(
    "[firebase] Missing EXPO_PUBLIC_GOOGLE_API_KEY — Firebase will fail to authenticate.",
  );
}

const firebaseConfig = {
  apiKey: apiKey ?? "",
  databaseURL: "https://rafiq-2026-default-rtdb.firebaseio.com",
  projectId: "rafiq-2026",
};

export const app: FirebaseApp = initializeApp(firebaseConfig);
export const db: Database = getDatabase(app);

try {
  goOnline(db);
} catch (e) {
  console.warn("[firebase] goOnline failed", e);
}

let connectionLogged = false;
onValue(
  ref(db, ".info/connected"),
  (snap) => {
    const connected = snap.val() === true;
    if (!connectionLogged || connected) {
      console.log(
        `[firebase] Realtime DB ${connected ? "CONNECTED" : "disconnected"} → rafiq-2026`,
      );
      connectionLogged = true;
    }
  },
  (err) => {
    console.error("[firebase] connection listener error", err);
  },
);

export function listen<T>(
  path: string,
  cb: (value: T | null) => void,
  onError?: (err: Error) => void,
): () => void {
  const r = ref(db, path);
  const unsub = onValue(
    r,
    (snap) => {
      cb((snap.val() as T) ?? null);
    },
    (err) => {
      console.error(`[firebase] listener error on "${path}"`, err);
      onError?.(err);
    },
  );
  return unsub;
}

export async function writeAt(path: string, value: unknown): Promise<void> {
  try {
    await set(ref(db, path), value);
  } catch (err) {
    console.error(`[firebase] write failed at "${path}"`, err);
    throw err;
  }
}
