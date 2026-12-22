import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function Landing() {
  const [responseCount, setResponseCount] = useState<number | null>(null);

  useEffect(() => {
    supabase.rpc("get_participant_count").then(({ data, error }) => {
      if (!error && typeof data === "number") setResponseCount(data);
    });
  }, []);

  const showSocialProof = responseCount !== null && responseCount >= 30;

  const teaserCards = [
    { emoji: "🔧", name: "The Pragmatic Executor" },
    { emoji: "⚡", name: "The Intuitive Founder" },
    { emoji: "📊", name: "The Calculated Risk-Taker" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main
        className="flex-1 flex items-center justify-center px-5 py-10 relative overflow-hidden landing-hero-bg"
      >
        <div className="max-w-[680px] w-full mx-auto fade-in space-y-7 relative z-10">
          <span
            className="landing-badge inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            Founder Challenge · Live
          </span>

          <h1
            className="font-display font-bold leading-[1.05] tracking-tight"
            style={{ fontSize: "clamp(36px, 8vw, 64px)" }}
          >
            What kind of founder are you?
          </h1>

          <p className="text-[18px] sm:text-[21px] font-medium text-body" style={{ lineHeight: 1.4 }}>
            Read a startup brief. Make a call. Find out how your mind works.
          </p>

          <p className="text-[15px] sm:text-[16px] text-body" style={{ lineHeight: 1.7 }}>
            You'll evaluate a venture opportunity the same way an actual founder would: with incomplete information, real trade-offs, and a decision to make. Takes 5 minutes. At the end, you receive your Founder Archetype: a personalised profile of how you weigh confidence, ambiguity, and opportunity.
          </p>

          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-wide text-caption font-medium">
              6 possible archetypes — which one are you?
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-2 overflow-x-auto -mx-1 px-1 pb-1">
              {teaserCards.map((c) => (
                <span
                  key={c.name}
                  className="rounded-full px-3 py-1.5 text-[12px] font-medium border text-caption opacity-70 whitespace-nowrap"
                  style={{ borderColor: "hsl(var(--line-soft))", background: "hsl(var(--surface))" }}
                >
                  {c.emoji} {c.name}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Link
              to="/survey"
              className="btn-primary inline-block w-full sm:w-auto text-center transition-all hover:-translate-y-0.5"
              style={{ minWidth: 260, boxShadow: "0 6px 20px -8px hsl(var(--primary) / 0.5)" }}
            >
              Find my founder archetype →
            </Link>
            {showSocialProof && (
              <p className="text-[13px] text-caption">
                {responseCount!.toLocaleString()} founders have already found theirs.
              </p>
            )}
            <div className="text-[12px] text-caption flex flex-wrap gap-x-4 gap-y-1 justify-start mt-2">
              <span>✓ Anonymous</span>
              <span>✓ 5 minutes</span>
              <span>✓ No sign-up</span>
              <span>✓ Academic research (UvA)</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line py-6 px-5">
        <div className="max-w-[680px] mx-auto text-[13px] text-caption flex items-center justify-between gap-3">
          <span>© 2026 Founder Archetype Study · University of Amsterdam</span>
          <Link to="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}
