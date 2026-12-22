import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { Copy, Check, ChevronDown, Linkedin, Link2, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { ARCHETYPES, type ArchetypeName } from "@/experiment/archetypes";
import { DimensionBar } from "./DimensionBar";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  archetypeName: ArchetypeName;
  dims: {
    dim_confidence: number;
    dim_uncertainty_tolerance: number;
    dim_opportunity_orientation: number;
    dim_ai_disposition: number;
  };
  scores?: {
    decision_confidence: number;
    perceived_uncertainty: number;
    opportunity_attractiveness: number;
  };
  withdrawCode: string;
  condition: "control" | "ai";
  saveError: boolean;
}

const HERO: Record<ArchetypeName, { gradient: string; tagline: string; titleColor: string; shape: JSX.Element }> = {
  "The Pragmatic Executor": {
    gradient: "linear-gradient(135deg, #0c4a6e 0%, #075985 55%, #0369a1 100%)",
    tagline: "Ships first, perfects later.",
    titleColor: "#bae6fd",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 400 240" preserveAspectRatio="none">
        <rect x="40" y="40" width="80" height="80" stroke="white" strokeWidth="2" fill="none" />
        <rect x="80" y="80" width="80" height="80" stroke="white" strokeWidth="2" fill="none" />
        <rect x="240" y="60" width="120" height="120" stroke="white" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  "The Calculated Risk-Taker": {
    gradient: "linear-gradient(135deg, #064e3b 0%, #047857 60%, #059669 100%)",
    tagline: "Moves on signal, not certainty.",
    titleColor: "#a7f3d0",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 400 240" preserveAspectRatio="none">
        <polyline points="20,200 80,140 140,170 200,90 260,120 320,50 380,80" stroke="white" strokeWidth="2.5" fill="none" />
        <circle cx="200" cy="90" r="6" fill="white" />
      </svg>
    ),
  },
  "The Visionary Builder": {
    gradient: "linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #ea580c 100%)",
    tagline: "Builds what others cannot yet see.",
    titleColor: "#fef3c7",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 240" preserveAspectRatio="none">
        <circle cx="200" cy="120" r="100" stroke="white" strokeWidth="2" fill="none" />
        <circle cx="200" cy="120" r="60" stroke="white" strokeWidth="2" fill="none" />
        <circle cx="200" cy="120" r="20" fill="white" />
      </svg>
    ),
  },
  "The Pattern Seeker": {
    gradient: "linear-gradient(135deg, #312e81 0%, #4f46e5 55%, #7c3aed 100%)",
    tagline: "Reads the data, finds the signal.",
    titleColor: "#ddd6fe",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 400 240" preserveAspectRatio="none">
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="240" stroke="white" strokeWidth="1" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} stroke="white" strokeWidth="1" />
        ))}
      </svg>
    ),
  },
  "The Cautious Analyst": {
    gradient: "linear-gradient(135deg, #111827 0%, #1f2937 55%, #374151 100%)",
    tagline: "Knows what they are walking into.",
    titleColor: "#fbbf24",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 400 240" preserveAspectRatio="none">
        <path d="M 200 30 L 340 100 L 340 180 L 200 220 L 60 180 L 60 100 Z" stroke="white" strokeWidth="2" fill="none" />
        <path d="M 200 70 L 300 120 L 300 170 L 200 200 L 100 170 L 100 120 Z" stroke="white" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  "The Intuitive Founder": {
    gradient: "linear-gradient(135deg, #831843 0%, #be185d 55%, #db2777 100%)",
    tagline: "Trusts the read before the analysis.",
    titleColor: "#fce7f3",
    shape: (
      <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 240" preserveAspectRatio="none">
        <path d="M 0 160 Q 100 80 200 140 T 400 120" stroke="white" strokeWidth="2.5" fill="none" />
        <path d="M 0 200 Q 100 120 200 180 T 400 160" stroke="white" strokeWidth="2.5" fill="none" />
      </svg>
    ),
  },
};

function confidenceLabel(v: number) {
  if (v >= 5.5) return "High confidence";
  if (v >= 3.5) return "Moderate confidence";
  return "Lower confidence";
}
function uncertaintyLabel(v: number) {
  if (v >= 5.5) return "High uncertainty";
  if (v >= 3.5) return "Moderate uncertainty";
  return "Low uncertainty";
}
function attractivenessLabel(v: number) {
  if (v >= 5.5) return "Highly attractive";
  if (v >= 3.5) return "Moderately attractive";
  return "Less attractive";
}

export function ArchetypeReveal({ archetypeName, dims, scores, withdrawCode, condition, saveError }: Props) {
  const profile = ARCHETYPES[archetypeName];
  const hero = HERO[archetypeName];
  const cardRef = useRef<HTMLDivElement>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [debriefOpen, setDebriefOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState("");

  const shareUrl = typeof window !== "undefined" ? window.location.origin : "";
  const shareTitle = `My founder archetype: ${profile.name}`;
  const shareSummary = `${profile.name} , ${hero.tagline} I just took the "Would you launch it?" 5-minute founder challenge and got my archetype. Take it yourself: ${shareUrl}`;
  const shareTextX = `I just discovered my founder archetype: ${profile.name} , ${hero.tagline}\n\nTake the 5-minute "Would you launch it?" challenge and find out yours:`;

  const onLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareTitle)}&summary=${encodeURIComponent(shareSummary)}&source=${encodeURIComponent("Would you launch it?")}`,
      "_blank",
      "noopener",
    );
  };

  const onX = () => {
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(shareTextX)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener",
    );
  };

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  };

  const onCopyLink = async () => {
    if (await copyToClipboard(`${shareSummary}`)) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const onCopyCode = async () => {
    if (await copyToClipboard(withdrawCode)) {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const onDownload = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, { backgroundColor: null, scale: 2, useCORS: true });
      const link = document.createElement("a");
      link.download = `founder-archetype-${profile.name.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      onCopyLink();
    }
  };

  const onSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email.");
      return;
    }
    const { error } = await supabase.from("giveaway_entries").insert({ email });
    if (error) setEmailError("Could not save. Try again.");
    else setEmailSent(true);
  };

  const debriefBody =
    condition === "ai"
      ? "You evaluated the Runloop opportunity alongside an AI market analysis panel. The other half of participants saw only the written brief. We are studying whether AI-generated analysis changes how confident founders feel when evaluating an opportunity. The study design was not shared in advance to avoid influencing your responses, which is standard in experimental research."
      : "You evaluated the Runloop opportunity based on the written brief alone. Half of participants also saw an AI market analysis panel alongside the same brief. We are studying whether AI-generated analysis changes how confident founders feel when evaluating an opportunity. The study design was not shared in advance to avoid influencing your responses, which is standard in experimental research.";

  return (
    <div className="fade-in space-y-8">
      {saveError && (
        <div
          className="rounded-lg p-4 text-[14px]"
          style={{ background: "hsl(var(--error) / 0.1)", color: "hsl(var(--error))", border: "1px solid hsl(var(--error) / 0.3)" }}
        >
          Your response could not be saved. Please email yaser.mohammed@student.uva.nl with your reference code.
        </div>
      )}

      {/* HERO CARD */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-2xl p-7 sm:p-10 text-white"
        style={{ background: hero.gradient, minHeight: 280 }}
      >
        {hero.shape}
        <div className="relative z-10 space-y-4">
          <div className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-80">
            Your Founder Archetype
          </div>
          <h2
            className="font-display font-bold leading-[1.02] arch-rise"
            style={{ fontSize: "clamp(40px, 9vw, 64px)", color: hero.titleColor }}
          >
            {profile.name}
          </h2>
          <p className="text-[15px] sm:text-[16px] opacity-90 italic" style={{ lineHeight: 1.5 }}>
            {hero.tagline}
          </p>
          <p className="text-[14px] sm:text-[15px] opacity-95 pt-2" style={{ lineHeight: 1.7, maxWidth: 560 }}>
            {profile.description}
          </p>
          <div className="pt-3">
            <button
              onClick={onCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
              style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff" }}
            >
              {linkCopied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy to share</>}
            </button>
          </div>
        </div>
      </div>

      <hr style={{ borderColor: "hsl(var(--line-soft))" }} />

      {/* DIMENSION BARS */}
      <div className="card-soft p-5 sm:p-6 space-y-4" style={{ borderRadius: 12 }}>
        <h3 className="text-[15px] font-semibold text-foreground">Your dimension scores</h3>
        <div className="space-y-4">
          <DimensionBar label="Confidence" value={dims.dim_confidence} index={0} />
          <DimensionBar label="Uncertainty Tolerance" value={dims.dim_uncertainty_tolerance} index={1} />
          <DimensionBar label="Opportunity Orientation" value={dims.dim_opportunity_orientation} index={2} />
          <DimensionBar label="AI Disposition" value={dims.dim_ai_disposition} index={3} />
        </div>
      </div>

      {/* SCORE SUMMARY */}
      {scores && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ScoreCard label="Decision Confidence" value={scores.decision_confidence} sub={confidenceLabel(scores.decision_confidence)} />
          <ScoreCard label="Perceived Uncertainty" value={scores.perceived_uncertainty} sub={uncertaintyLabel(scores.perceived_uncertainty)} />
          <ScoreCard label="Opportunity Attractiveness" value={scores.opportunity_attractiveness} sub={attractivenessLabel(scores.opportunity_attractiveness)} />
        </div>
      )}

      {/* SHARE */}
      <div className="space-y-3">
        <h3 className="text-[18px] font-semibold text-foreground">Share your archetype</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <ShareBtn onClick={onLinkedIn} icon={<Linkedin size={16} />}>LinkedIn</ShareBtn>
          <ShareBtn onClick={onX} icon={<XIcon />}>Share on X</ShareBtn>
          <ShareBtn onClick={onCopyLink} icon={linkCopied ? <Check size={16} /> : <Link2 size={16} />}>
            {linkCopied ? "Copied" : "Copy link"}
          </ShareBtn>
          <ShareBtn onClick={onDownload} icon={<Download size={16} />}>Download card</ShareBtn>
        </div>
      </div>

      {/* GIVEAWAY */}
      <div className="card-soft p-5 sm:p-6" style={{ borderRadius: 12 }}>
        <h4 className="text-[15px] font-semibold text-foreground">Want to win something?</h4>
        <p className="text-[14px] text-body mt-1">
          Drop your email for a chance to win a professional site build. Stored separately from your survey responses.
        </p>
        {emailSent ? (
          <p className="text-[14px] font-medium text-primary mt-3">You are in. Good luck.</p>
        ) : (
          <form onSubmit={onSubmitEmail} className="space-y-2 mt-3">
            <div className="flex gap-2 flex-col sm:flex-row">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3 rounded-lg border bg-surface focus:outline-none focus:ring-2"
                style={{ borderColor: emailError ? "hsl(var(--error))" : "hsl(var(--line-soft))", fontSize: 16 }}
              />
              <button type="submit" className="btn-primary">Enter me</button>
            </div>
            {emailError && <p className="text-[12px] text-error">{emailError}</p>}
          </form>
        )}
      </div>

      {/* WITHDRAW CODE CALLOUT */}
      <div
        className="rounded-xl p-5 space-y-2"
        style={{ background: "hsl(var(--accent-soft))", border: "1px dashed hsl(var(--accent-border))" }}
      >
        <div className="text-[11px] uppercase tracking-[0.1em] font-semibold text-caption">Your reference code</div>
        <div className="flex items-center justify-between gap-2">
          <code className="font-mono text-[20px] font-bold text-foreground tracking-wider">{withdrawCode}</code>
          <button
            onClick={onCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium hover:opacity-90"
            style={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--line-soft))", color: "hsl(var(--foreground))" }}
          >
            {codeCopied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
          </button>
        </div>
        <p className="text-[12px] text-caption">Save this if you'd like to withdraw your data later.</p>
      </div>

      {/* ABOUT */}
      <div>
        <button
          onClick={() => setDebriefOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-left"
          style={{ background: "hsl(var(--panel))", border: "1px solid hsl(var(--line-soft))" }}
        >
          <span className="text-[15px] font-semibold text-foreground">About this study</span>
          <ChevronDown size={18} className="text-caption transition-transform" style={{ transform: debriefOpen ? "rotate(180deg)" : "rotate(0)" }} />
        </button>
        {debriefOpen && (
          <div className="px-4 py-5 text-[14px] text-body space-y-4 fade-in" style={{ lineHeight: 1.75 }}>
            <p>{debriefBody}</p>
            <p>Questions? Email <a href="mailto:yaser.mohammed@student.uva.nl" className="underline">yaser.mohammed@student.uva.nl</a> with your reference code.</p>
          </div>
        )}

        <div className="text-center pt-8">
          <Link to="/" className="text-[14px] underline text-body hover:text-foreground">Done</Link>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="card-soft p-4 text-center" style={{ borderRadius: 12 }}>
      <div className="text-[11px] uppercase tracking-[0.08em] text-caption font-medium">{label}</div>
      <div className="font-display text-[28px] font-bold text-foreground mt-1 tabular-nums">
        {value.toFixed(1)}<span className="text-[15px] text-caption font-normal">/7</span>
      </div>
      <div className="text-[12px] text-body mt-1">{sub}</div>
    </div>
  );
}

function ShareBtn({ children, onClick, icon }: { children: React.ReactNode; onClick: () => void; icon?: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 px-3 py-3 rounded-lg border text-[13px] font-medium transition-colors hover:bg-accent-soft"
      style={{ borderColor: "hsl(var(--line-soft))", background: "hsl(var(--surface))", color: "hsl(var(--foreground))", minHeight: 44 }}
    >
      {icon}
      {children}
    </button>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
