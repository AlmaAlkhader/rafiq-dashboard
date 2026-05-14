import { useEffect, useRef, useState } from "react";
import { User, Clock, Globe, Smartphone, Check, Save } from "lucide-react";
import { useSettings } from "@/lib/hooks";
import { writeAt } from "@/lib/firebase";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);
const MINUTES = [0, 15, 30, 45];

function fmt(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function Settings() {
  const settings = useSettings();
  const [name, setName] = useState("");
  const [hour, setHour] = useState(17);
  const [minute, setMinute] = useState(0);
  const [lang, setLang] = useState<"ar" | "en">("en");
  const [savedTick, setSavedTick] = useState(false);
  const [scheduleTick, setScheduleTick] = useState(false);
  const scheduleHydrated = useRef(false);

  useEffect(() => {
    if (settings.childName !== undefined) setName(settings.childName ?? "");
    if (settings.language) setLang(settings.language);
  }, [settings.childName, settings.language]);

  useEffect(() => {
    if (scheduleHydrated.current) return;
    if (!settings.schedule) return;
    const [h, m] = settings.schedule.split(":").map(Number);
    if (!isNaN(h)) setHour(h);
    if (!isNaN(m)) setMinute(m);
    scheduleHydrated.current = true;
  }, [settings.schedule]);

  // Debounced auto-save schedule
  useEffect(() => {
    if (!scheduleHydrated.current) return;
    const value = fmt(hour, minute);
    if (value === settings.schedule) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        await writeAt("settings/schedule", value);
        console.log("[settings] /settings/schedule →", value);
        if (cancelled) return;
        setScheduleTick(true);
        setTimeout(() => setScheduleTick(false), 1200);
      } catch (e) {
        console.error("[settings] schedule write failed", e);
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(t); };
  }, [hour, minute, settings.schedule]);

  const save = async () => {
    try {
      await Promise.all([
        writeAt("settings/childName", name),
        writeAt("settings/language", lang),
      ]);
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 1500);
    } catch (e) {
      console.error("[settings] save failed", e);
    }
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="fade-up">
        <h1 className="text-3xl font-bold" style={{ color: "var(--cream)" }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: "var(--cream-dim)" }}>
          Personalise the experience
        </p>
      </div>

      {/* Name */}
      <div className="glass fade-up" style={{ animationDelay: "0.05s" }}>
        <Label icon={<User size={14} />}>Child's name</Label>
        <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "rgba(255,248,231,0.06)", border: "1px solid var(--glass-border)" }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ahmed"
            className="flex-1 text-base py-1"
          />
        </div>
      </div>

      {/* Schedule */}
      <div className="glass fade-up" style={{ animationDelay: "0.1s" }}>
        <Label icon={<Clock size={14} />}>Daily practice time</Label>
        <p className="text-xs mt-1" style={{ color: "var(--cream-dim)" }}>When should Rafiq call your child?</p>
        <div className="flex items-center gap-3 mt-3">
          <span className="text-3xl font-bold" style={{ color: "var(--gold)" }}>{fmt(hour, minute)}</span>
          {scheduleTick && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider" style={{ background: "rgba(91,212,160,0.14)", color: "#5BD4A0", border: "1px solid rgba(91,212,160,0.40)" }}>
              <Check size={10} /> Saved
            </div>
          )}
        </div>

        <div className="text-[10px] uppercase tracking-wider font-semibold mt-4 mb-2" style={{ color: "var(--cream-dim)" }}>Hour</div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {HOURS.map((h) => (
            <Chip key={h} active={h === hour} onClick={() => setHour(h)}>{String(h).padStart(2, "0")}</Chip>
          ))}
        </div>

        <div className="text-[10px] uppercase tracking-wider font-semibold mt-4 mb-2" style={{ color: "var(--cream-dim)" }}>Minute</div>
        <div className="flex gap-2">
          {MINUTES.map((m) => (
            <Chip key={m} active={m === minute} onClick={() => setMinute(m)}>:{String(m).padStart(2, "0")}</Chip>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="glass fade-up" style={{ animationDelay: "0.15s" }}>
        <Label icon={<Globe size={14} />}>Interface language</Label>
        <div className="grid grid-cols-2 gap-2 mt-3">
          {(["en", "ar"] as const).map((l) => {
            const active = l === lang;
            return (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="py-3 rounded-xl font-bold transition-all"
                style={{
                  background: active ? "var(--gold)" : "rgba(255,248,231,0.06)",
                  color: active ? "var(--purple-deep)" : "var(--cream)",
                  border: `1px solid ${active ? "var(--gold)" : "var(--glass-border)"}`,
                }}
              >
                {l === "en" ? "English" : "العربية"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Install instructions */}
      <div className="glass fade-up" style={{ animationDelay: "0.2s" }}>
        <Label icon={<Smartphone size={14} />}>Install on your phone</Label>
        <p className="text-xs mt-1" style={{ color: "var(--cream-dim)" }}>
          Add Rafiq to your Home Screen for one-tap access.
        </p>
        <div className="mt-3 space-y-3">
          <Step n={1}>
            <strong>iPhone:</strong> open this page in <strong>Safari</strong>, tap the <strong>Share</strong> button, then choose <strong>Add to Home Screen</strong>.
          </Step>
          <Step n={2}>
            <strong>Android:</strong> open this page in <strong>Chrome</strong>, tap the menu (⋮), then <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
          </Step>
        </div>
      </div>

      {/* Save */}
      <button onClick={save} className="btn-primary flex items-center justify-center gap-2 fade-up" style={{ animationDelay: "0.25s" }}>
        {savedTick ? <Check size={18} /> : <Save size={18} />}
        {savedTick ? "Saved" : "Save changes"}
      </button>
    </div>
  );
}

function Label({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--cream)" }}>
      <span style={{ color: "var(--gold)" }}>{icon}</span>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all"
      style={{
        background: active ? "var(--gold)" : "rgba(255,248,231,0.06)",
        color: active ? "var(--purple-deep)" : "var(--cream)",
        border: `1px solid ${active ? "var(--gold)" : "var(--glass-border)"}`,
      }}
    >
      {children}
    </button>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "var(--gold)", color: "var(--purple-deep)" }}>
        <span className="text-xs font-bold">{n}</span>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: "var(--cream-soft)" }}>
        {children}
      </p>
    </div>
  );
}
