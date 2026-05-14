import { useState } from "react";
import { Home as HomeIcon, BarChart3, Calendar, Sparkles, Settings as SettingsIcon } from "lucide-react";
import { Home } from "@/pages/Home";
import { Progress } from "@/pages/Progress";
import { History } from "@/pages/History";
import { Coach } from "@/pages/Coach";
import { Settings } from "@/pages/Settings";
import { ConnectionDot } from "@/components/ConnectionDot";

type Tab = "home" | "progress" | "history" | "coach" | "settings";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "progress", label: "Progress", icon: BarChart3 },
  { id: "history", label: "History", icon: Calendar },
  { id: "coach", label: "Coach", icon: Sparkles },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("home");

  return (
    <div className="min-h-screen flex flex-col" style={{ paddingBottom: "calc(76px + env(safe-area-inset-bottom))" }}>
      <header className="px-4 pt-6 pb-3 flex items-center justify-between sticky top-0 z-10" style={{ background: "linear-gradient(180deg, rgba(26,11,46,0.95), rgba(26,11,46,0.7) 80%, transparent)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--gold), var(--gold-deep))" }}>
            <span className="font-amiri text-xl" style={{ color: "var(--purple-deep)" }}>ر</span>
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: "var(--cream)" }}>Rafiq</div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>Parent Dashboard</div>
          </div>
        </div>
        <ConnectionDot />
      </header>

      <main className="flex-1 px-4 pb-6 max-w-md mx-auto w-full">
        {tab === "home" && <Home />}
        {tab === "progress" && <Progress />}
        {tab === "history" && <History />}
        {tab === "coach" && <Coach />}
        {tab === "settings" && <Settings />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="max-w-md mx-auto px-3 py-2" style={{ background: "rgba(26,11,46,0.92)", backdropFilter: "blur(16px)", borderTop: "1px solid var(--glass-border)" }}>
          <div className="flex items-center justify-between">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-all"
                  style={{
                    color: active ? "var(--gold)" : "var(--cream-dim)",
                    background: active ? "rgba(245,196,94,0.12)" : "transparent",
                    minWidth: 56,
                  }}
                >
                  <Icon size={20} />
                  <span className="text-[10px] font-semibold tracking-wide">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
