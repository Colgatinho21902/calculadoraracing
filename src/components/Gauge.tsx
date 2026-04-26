import { useEffect, useState } from "react";

type Props = {
  pct: number;        // 0..1
  value: string | number;
  unit: string;
  color?: "primary" | "warning" | "destructive" | "info";
};

const COLOR_HSL: Record<NonNullable<Props["color"]>, string> = {
  primary: "hsl(var(--primary))",
  warning: "hsl(var(--warning))",
  destructive: "hsl(var(--destructive))",
  info: "hsl(var(--info))",
};

export function Gauge({ pct, value, unit, color = "primary" }: Props) {
  const arc = 283;
  const [animPct, setAnimPct] = useState(0);
  const c = COLOR_HSL[color];

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimPct(Math.min(1, Math.max(0, pct))));
    return () => cancelAnimationFrame(id);
  }, [pct]);

  const offset = arc - arc * animPct;
  const gradientId = `gauge-${color}`;

  return (
    <div className="mx-auto w-44">
      <svg viewBox="0 0 200 110" className="w-full overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={c} stopOpacity="0.5" />
            <stop offset="100%" stopColor={c} />
          </linearGradient>
        </defs>
        <path
          d="M20,105 A90,90,0,0,1,180,105"
          fill="none"
          stroke="hsl(var(--border-strong))"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M20,105 A90,90,0,0,1,180,105"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={arc}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)" }}
        />
        <text
          x="100"
          y="82"
          textAnchor="middle"
          fill={c}
          fontSize="28"
          fontWeight="700"
          fontFamily="Space Grotesk, sans-serif"
        >
          {value}
        </text>
        <text
          x="100"
          y="98"
          textAnchor="middle"
          fill="hsl(var(--text-dim))"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="2"
        >
          {unit.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
