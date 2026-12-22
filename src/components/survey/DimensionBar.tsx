import { useEffect, useState } from "react";

interface Props {
  label: string;
  value: number; // 0..7
  index?: number;
}

export function DimensionBar({ label, value, index = 0 }: Props) {
  const targetPct = Math.max(0, Math.min(100, (value / 7) * 100));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(targetPct), 80 + index * 120);
    return () => clearTimeout(t);
  }, [targetPct, index]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[14px] font-medium text-foreground">{label}</span>
        <span className="text-[13px] text-caption tabular-nums">{value.toFixed(1)} / 7</span>
      </div>
      <div
        className="h-2.5 rounded-full overflow-hidden"
        style={{ background: "hsl(var(--accent-soft))" }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            background: "hsl(var(--primary))",
            transition: "width 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>
    </div>
  );
}
