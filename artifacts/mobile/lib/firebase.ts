import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getDatabase,
  ref,
  onValue,
  set,
  type Database,
} from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyA_bIfwhTgBRa8gdyz4lVcy0sdyU5BwrWs",
  databaseURL: "https://rafiq-2026-default-rtdb.firebaseio.com",
  projectId: "rafiq-2026",
};

export const app: FirebaseApp = initializeApp(firebaseConfig);
export const db: Database = getDatabase(app);

export function listen<T>(
  path: string,
  cb: (value: T | null) => void,
): () => void {
  const r = ref(db, path);
  const unsub = onValue(r, (snap) => {
    cb((snap.val() as T) ?? null);
  });
  return unsub;
}

export async function writeAt(path: string, value: unknown): Promise<void> {
  await set(ref(db, path), value);
}
