import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const TARGET_SCORE = 6.3;

function Row({ kind, children }: { kind: "strength" | "risk"; children: React.ReactNode }) {
  const color = kind === "strength" ? "hsl(var(--primary))" : "hsl(var(--error))";
  return (
    <div className="pl-3 my-2.5 text-[14px] text-body" style={{ borderLeft: `3px solid ${color}`, lineHeight: 1.6 }}>
      {children}
    </div>
  );
}

export function AIPanel() {
  const [score, setScore] = useState(0);
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setScore(+(eased * TARGET_SCORE).toFixed(1));
      setBarWidth(eased * (TARGET_SCORE / 10) * 100);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="space-y-4">
      <p className="italic text-[15px] text-caption">
        Before forming your view, you quickly run the brief through your AI tool. Here's what it returned.
      </p>

      <div
        className="card-soft p-6 sm:p-7 space-y-5"
        style={{ borderColor: "hsl(var(--accent-border))", borderRadius: "12px" }}
      >
        <div className="flex items-center justify-between gap-3 pb-3" style={{ borderBottom: "1px solid hsl(var(--line-soft))" }}>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium"
            style={{ background: "hsl(var(--accent-soft))", color: "hsl(var(--primary))" }}>
            <Sparkles size={12} /> AI Market Analysis Panel
          </span>
          <span className="text-[11px] text-caption">Generated in 4 seconds</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <div className="text-[12px] font-medium text-caption uppercase tracking-[0.08em]">Opportunity Score</div>
            <div>
              <span className="font-display text-[36px] font-bold text-primary leading-none tabular-nums">{score.toFixed(1)}</span>
              <span className="text-[15px] text-caption">/10</span>
            </div>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "hsl(var(--line-soft))" }}>
            <div className="h-full transition-all" style={{ width: `${barWidth}%`, background: "hsl(var(--primary))" }} />
          </div>
          <div className="text-[12px] text-caption">Moderate to promising</div>
        </div>

        <p className="text-[14px] text-body" style={{ lineHeight: 1.6 }}>
          The Dutch running gear market is growing and underserved in the subscription space. Consumer willingness to pay for convenience is high in this demographic. Similar models in adjacent European markets have demonstrated 18 to 24 month payback periods at modest scale.
        </p>

        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-primary">Key Strengths</h4>
          <Row kind="strength">First-mover position in a validated category with no Dutch competitor currently operating.</Row>
          <Row kind="strength">Low technical barrier to launch, proven subscription infrastructure tools exist at low cost.</Row>
          <Row kind="strength">Early organic traction with 180 pre-signups suggests real demand before any paid marketing.</Row>
        </div>

        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-error">Key Risks</h4>
          <Row kind="risk">Unit economics depend heavily on return logistics cost staying below €4.50 per pair at scale.</Row>
          <Row kind="risk">Acquisition channels beyond running communities are untested and may require paid spend earlier than projected.</Row>
          <Row kind="risk">Customer segment may be too narrow, high-frequency runners are a small subset of the Dutch running population.</Row>
        </div>

        <div className="rounded-lg p-4 text-[14px] font-medium text-body" style={{ background: "hsl(var(--background))" }}>
          Verdict: Moderate-to-promising opportunity with execution risk concentrated on segment focus and acquisition cost at scale.
        </div>
      </div>

      <p className="italic text-[12px] text-caption">
        This analysis was generated automatically based on the brief above. It does not account for information not present in the brief.
      </p>
    </div>
  );
}
