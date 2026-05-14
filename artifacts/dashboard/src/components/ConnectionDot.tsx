import { useFirebaseConnection } from "@/lib/hooks";

export function ConnectionDot() {
  const connected = useFirebaseConnection();
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-2 h-2 rounded-full"
        style={{
          background: connected ? "#5BD4A0" : "#E87A8A",
          boxShadow: connected
            ? "0 0 8px rgba(91,212,160,0.8)"
            : "0 0 8px rgba(232,122,138,0.8)",
        }}
      />
      <span className="text-[11px] uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>
        {connected ? "Live" : "Offline"}
      </span>
    </div>
  );
}
