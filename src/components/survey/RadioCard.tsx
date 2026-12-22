interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value: string | null;
  onChange: (v: string) => void;
  invalid?: boolean;
  id?: string;
}

export function RadioCard({ options, value, onChange, invalid, id }: Props) {
  return (
    <div id={id} className="space-y-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="w-full text-left flex items-start gap-3 p-4 rounded-lg border transition-all duration-150 hover:border-primary/60 hover:shadow-sm"
            style={{
              background: selected ? "hsl(var(--accent-soft))" : "hsl(var(--surface))",
              borderColor: invalid
                ? "hsl(var(--error))"
                : selected
                ? "hsl(var(--primary))"
                : "hsl(var(--line-soft))",
            }}
          >
            <span
              className="mt-0.5 h-5 w-5 rounded-full border-2 shrink-0 flex items-center justify-center"
              style={{
                borderColor: selected ? "hsl(var(--primary))" : "hsl(var(--line-soft))",
                background: selected ? "hsl(var(--primary))" : "transparent",
              }}
            >
              {selected && <span className="h-2 w-2 rounded-full bg-white" />}
            </span>
            <span className="text-[15px] text-foreground leading-snug">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
