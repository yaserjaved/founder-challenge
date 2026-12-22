interface Props {
  value: number | null;
  onChange: (v: number) => void;
  leftLabel?: string;
  rightLabel?: string;
  invalid?: boolean;
  id?: string;
}

export function LikertButtons({ value, onChange, leftLabel, rightLabel, invalid, id }: Props) {
  return (
    <div id={id} className="space-y-2">
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 max-w-[368px]">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => {
          const selected = value === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              aria-pressed={selected}
              onMouseEnter={(e) => {
                if (!selected) e.currentTarget.style.transform = "scale(1.08)";
              }}
              onMouseLeave={(e) => {
                if (!selected) e.currentTarget.style.transform = "scale(1)";
              }}
              className="aspect-square w-full max-w-[40px] mx-auto rounded-full border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-1"
              style={{
                background: selected ? "hsl(var(--primary))" : "hsl(var(--surface))",
                color: selected ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))",
                borderColor: invalid
                  ? "hsl(var(--error))"
                  : selected
                  ? "hsl(var(--primary))"
                  : "hsl(var(--line-soft))",
                transform: selected ? "scale(1.18)" : "scale(1)",
                transition: "transform .15s ease, background-color .15s ease, color .15s ease",
              }}
            >
              {n}
            </button>
          );
        })}
      </div>
      {(leftLabel || rightLabel) && (
        <div className="flex justify-between text-xs text-caption max-w-[368px]">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}
