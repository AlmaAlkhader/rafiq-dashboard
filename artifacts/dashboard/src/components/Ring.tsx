interface RingProps {
  letter: string;
  accuracy: number;
  attempts: number;
}

export function Ring({ letter, accuracy, attempts }: RingProps) {
  const size = 96;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(1, accuracy)));
  const color =
    accuracy >= 0.75 ? "#5BD4A0" : accuracy >= 0.4 ? "#F5C45E" : "#E87A8A";

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,248,231,0.10)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="ring-progress"
            style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-amiri text-3xl" style={{ color: "var(--gold)" }}>
            {letter}
          </span>
        </div>
      </div>
      <span className="text-xs font-semibold" style={{ color: "var(--cream-soft)" }}>
        {Math.round(accuracy * 100)}%
      </span>
      <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--cream-dim)" }}>
        {attempts} {attempts === 1 ? "try" : "tries"}
      </span>
    </div>
  );
}
