interface Props {
  current: 1 | 2 | 3 | 4;
  label: string;
}

export function DotProgress({ current, label }: Props) {
  const fillPercent = ((current - 1) / 3) * 100;

  return (
    <div
      className="sticky top-0 z-30 -mx-5 px-5 py-3 mb-6 space-y-2 backdrop-blur"
      style={{ background: "hsl(var(--background) / 0.92)", borderBottom: "1px solid hsl(var(--line-soft))" }}
    >
      <div className="flex items-center justify-between gap-3 max-w-[640px] mx-auto">
        <div className="flex gap-2 items-center">
          {([1, 2, 3, 4] as const).map((n) => {
            const active = n === current;
            const done = n < current;
            return (
              <span
                key={n}
                className={`rounded-full transition-all ${active ? "dot-active-pulse" : ""}`}
                style={{
                  height: active ? 12 : 8,
                  width: active ? 12 : 8,
                  background: done || active ? "hsl(var(--primary))" : "hsl(var(--line-soft))",
                }}
              />
            );
          })}
        </div>
        <div className="text-[11px] font-medium uppercase tracking-[0.1em] text-caption flex-1 text-center truncate">
          {label}
        </div>
        <div style={{ width: 40 }} />
      </div>
      <div
        className="h-1 rounded-full overflow-hidden max-w-[640px] mx-auto"
        style={{ background: "hsl(var(--line-soft))" }}
      >
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${fillPercent}%`, background: "hsl(var(--primary))" }}
        />
      </div>
    </div>
  );
}
