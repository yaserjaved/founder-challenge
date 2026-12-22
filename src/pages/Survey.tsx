import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle } from "lucide-react";
import { DotProgress } from "@/components/survey/DotProgress";
import { LikertButtons } from "@/components/survey/LikertButtons";
import { RadioCard } from "@/components/survey/RadioCard";
import { RunloopBrief } from "@/components/survey/RunloopBrief";
import { AIPanel } from "@/components/survey/AIPanel";
import { ArchetypeReveal } from "@/components/survey/ArchetypeReveal";
import { computeAll, withdrawCode, type RawAnswers } from "@/experiment/compute";
import { classifyArchetype, type ArchetypeName } from "@/experiment/archetypes";
import { supabase } from "@/integrations/supabase/client";

type Step = 0 | 1 | 2 | 3 | 4 | 5; // 0 = consent, 5 = result
type Condition = "control" | "ai";

interface ResponseData {
  age_range?: string;
  background?: string;
  experience_level?: string;
  ai_frequency?: number;
  ai_prior_use?: boolean;
  ai_trust?: number;
  ai_trust_2?: number;
  human_trust?: number;
  ht_1?: number;
  ht_2?: number;
  ese_1?: number; ese_2?: number; ese_3?: number; ese_4?: number;
  domain_familiarity?: number;
  pu_1_raw?: number; pu_2_raw?: number; pu_3_raw?: number;
  attention_check?: number;
  dc_1?: number; dc_2?: number; dc_3?: number;
  oa_1?: number; oa_2?: number; oa_3?: number;
  ei_1?: number | null; ei_2?: number | null; ei_3?: number | null;
  manipulation_check?: string;
  ai_helpfulness?: number;
}

const AGE_OPTIONS = [
  { value: "Under 20", label: "Under 20" },
  { value: "20-24", label: "20–24" },
  { value: "25-29", label: "25–29" },
  { value: "30-34", label: "30–34" },
  { value: "35-44", label: "35–44" },
  { value: "45+", label: "45+" },
];

const BACKGROUND_OPTIONS = [
  { value: "founder", label: "Currently founding or have founded a venture." },
  { value: "founding_team", label: "Part of an early-stage startup team with equity or a strategic role." },
  { value: "masters", label: "Enrolled in or recently completed an entrepreneurship or MBA programme (with at least one hands-on venture project)" },
  { value: "other", label: "Other professional or business background." },
];

const EXPERIENCE_OPTIONS = [
  { value: "none", label: "I have never tried to start a venture" },
  { value: "tried", label: "I tried but never launched" },
  { value: "one", label: "I have launched one venture" },
  { value: "two_plus", label: "I have launched two or more ventures" },
];

const YESNO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const MANIP_OPTIONS = [
  { value: "Yes", label: "Yes" },
  { value: "No", label: "No" },
  { value: "I'm not sure", label: "I'm not sure" },
];

const STORAGE_KEY = "survey_state_v1";

export default function Survey() {
  const [step, setStep] = useState<Step>(0);
  const [data, setData] = useState<ResponseData>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [condition, setCondition] = useState<Condition | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [restored, setRestored] = useState(false);
  const [result, setResult] = useState<null | { archetype: ArchetypeName; dims: any; scores: any; code: string; saveError: boolean }>(null);

  const t0 = useRef<number>(Date.now());
  const t2Start = useRef<number | null>(null);
  const assigningRef = useRef(false);
  const submittedRef = useRef(false);

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.data) setData(saved.data);
        if (saved.condition) setCondition(saved.condition);
        if (typeof saved.step === "number" && saved.step >= 0 && saved.step <= 4) {
          setStep(saved.step as Step);
        }
      }
    } catch (e) {
      console.warn("[Survey] Could not restore state", e);
    }
    setRestored(true);
  }, []);

  // Autosave to localStorage whenever data/step/condition change (after restore)
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ data, step: step === 5 ? 4 : step, condition })
      );
    } catch (e) {
      // Silently ignore quota errors
    }
  }, [data, step, condition, restored]);

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [step]);

  useEffect(() => {
    if (step === 2 && condition === null && !assigningRef.current) {
      assigningRef.current = true;
      t2Start.current = Date.now();
      supabase.rpc("get_and_increment_condition").then(({ data, error }) => {
        if (error || !data) {
          console.error("[Survey] Assignment RPC failed, falling back to random:", error);
          setCondition(Math.random() < 0.5 ? "ai" : "control");
        } else {
          setCondition(data as Condition);
        }
      });
    }
  }, [step, condition]);

  const update = (patch: Partial<ResponseData>) => setData((d) => ({ ...d, ...patch }));

  const step1Required: (keyof ResponseData)[] = [
    "age_range", "background", "experience_level", "ai_frequency", "ai_prior_use",
    "ai_trust", "ai_trust_2", "human_trust", "ht_1", "ht_2", "ese_1", "ese_2", "ese_3", "ese_4", "domain_familiarity",
  ];

  const validateAndScroll = (keys: (keyof ResponseData)[]) => {
    const e: Record<string, boolean> = {};
    keys.forEach((k) => {
      const v = (data as any)[k];
      if (v === undefined || v === null || v === "") e[k] = true;
    });
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const first = Object.keys(e)[0];
      setTimeout(() => {
        document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return false;
    }
    return true;
  };

  const goBack = () => {
    setErrors({});
    setStep((s) => (s > 1 ? ((s - 1) as Step) : s));
  };

  const [ineligible, setIneligible] = useState(false);
  const goStep2 = () => {
    if (!validateAndScroll(step1Required)) return;
    if (data.background === "other") {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      setIneligible(true);
      return;
    }
    setStep(2);
  };
  const goStep3 = () => setStep(3);

  const goStep4 = () => {
    const required: (keyof ResponseData)[] = [
      "pu_1_raw", "pu_2_raw", "pu_3_raw", "attention_check",
      "dc_1", "dc_2", "dc_3", "oa_1", "oa_2", "oa_3",
    ];
    if (condition === "ai") required.push("ei_1", "ei_2", "ei_3");
    if (validateAndScroll(required)) setStep(4);
  };

  const onSubmit = async () => {
    if (submittedRef.current) return;
    const required: (keyof ResponseData)[] = ["manipulation_check"];
    if (data.manipulation_check === "Yes") required.push("ai_helpfulness");
    if (!validateAndScroll(required)) return;

    submittedRef.current = true;
    setSubmitting(true);
    setSaveError(false);

    const raw: RawAnswers = {
      ai_frequency: data.ai_frequency!,
      ai_trust: data.ai_trust!,
      ese_1: data.ese_1!, ese_2: data.ese_2!, ese_3: data.ese_3!, ese_4: data.ese_4!,
      pu_1_raw: data.pu_1_raw!, pu_2_raw: data.pu_2_raw!, pu_3_raw: data.pu_3_raw!,
      dc_1: data.dc_1!, dc_2: data.dc_2!, dc_3: data.dc_3!,
      oa_1: data.oa_1!, oa_2: data.oa_2!, oa_3: data.oa_3!,
      ei_1: condition === "ai" ? data.ei_1 ?? null : null,
      ei_2: condition === "ai" ? data.ei_2 ?? null : null,
      ei_3: condition === "ai" ? data.ei_3 ?? null : null,
    };
    const c = computeAll(raw);
    const archetype = classifyArchetype(c.dims);
    const code = withdrawCode();

    const totalSeconds = Math.round((Date.now() - t0.current) / 1000);
    const time_on_step2 = t2Start.current ? Math.round((Date.now() - t2Start.current) / 1000) : null;
    const attention_flag = data.attention_check !== 2;
    const manipulation_flag =
      (condition === "ai" && data.manipulation_check !== "Yes") ||
      (condition === "control" && data.manipulation_check === "Yes");
    const speed_flag = totalSeconds < 90;
    const device_type = window.innerWidth < 768 ? "mobile" : "desktop";

    const row = {
      condition: condition!,
      age_range: data.age_range!,
      background: data.background!,
      experience_level: data.experience_level!,
      ai_frequency: data.ai_frequency!,
      ai_prior_use: data.ai_prior_use!,
      ai_trust: data.ai_trust!,
      ai_trust_2: data.ai_trust_2 ?? null,
      human_trust: data.human_trust!,
      ht_1: data.ht_1!,
      ht_2: data.ht_2!,
      ese_1: data.ese_1!, ese_2: data.ese_2!, ese_3: data.ese_3!, ese_4: data.ese_4!,
      ese_mean: c.ese_mean,
      domain_familiarity: data.domain_familiarity!,
      pu_1_raw: data.pu_1_raw!, pu_2_raw: data.pu_2_raw!, pu_3_raw: data.pu_3_raw!,
      perceived_uncertainty: c.perceived_uncertainty,
      attention_check: data.attention_check!,
      attention_flag,
      dc_1: data.dc_1!, dc_2: data.dc_2!, dc_3: data.dc_3!,
      decision_confidence: c.decision_confidence,
      oa_1: data.oa_1!, oa_2: data.oa_2!, oa_3: data.oa_3!,
      opportunity_attractiveness: c.opportunity_attractiveness,
      ei_1: raw.ei_1, ei_2: raw.ei_2, ei_3: raw.ei_3,
      eval_intensity_1: condition === "ai" ? data.ei_1 ?? null : null,
      eval_intensity_2: condition === "ai" ? data.ei_2 ?? null : null,
      eval_intensity_3: condition === "ai" ? data.ei_3 ?? null : null,
      evaluation_intensity: c.evaluation_intensity,
      time_on_step2_seconds: time_on_step2,
      manipulation_check: data.manipulation_check!,
      manipulation_flag,
      ai_helpfulness: data.manipulation_check === "Yes" ? data.ai_helpfulness ?? null : null,
      archetype_name: archetype,
      dim_confidence: c.dims.dim_confidence,
      dim_uncertainty_tolerance: c.dims.dim_uncertainty_tolerance,
      dim_opportunity_orientation: c.dims.dim_opportunity_orientation,
      dim_ai_disposition: c.dims.dim_ai_disposition,
      withdraw_code: code,
      device_type,
      speed_flag,
    };

    const { error } = await supabase.from("participants").insert(row);

    if (error) {
      console.error("[Survey] Supabase insert failed:", error);
      setSaveError(true);
    }

    setResult({
      archetype,
      dims: c.dims,
      scores: {
        decision_confidence: c.decision_confidence,
        perceived_uncertainty: c.perceived_uncertainty,
        opportunity_attractiveness: c.opportunity_attractiveness,
      },
      code,
      saveError: !!error,
    });
    setStep(5);
    setSubmitting(false);
    if (!error) {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
    } else {
      submittedRef.current = false;
    }
  };

  const labels: Record<Exclude<Step, 0>, string> = {
    1: "About you",
    2: "The opportunity",
    3: "Your evaluation",
    4: "Last step",
    5: "Your archetype",
  };

  if (step === 0) {
    return <Consent onAccept={() => { t0.current = Date.now(); setStep(1); }} />;
  }

  if (ineligible) {
    return (
      <div className="min-h-screen bg-background flex items-center px-5 py-12">
        <div className="max-w-[560px] w-full mx-auto fade-in space-y-6 text-center">
          <h1 className="font-display text-[32px] sm:text-[40px] font-bold leading-[1.1] text-foreground">Not the right fit this time</h1>
          <p className="text-[16px] text-body" style={{ lineHeight: 1.7 }}>
            This study is designed for founders, startup team members, and entrepreneurship students. If you think you qualify and selected the wrong option, feel free to go back and try again.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={() => setIneligible(false)} className="btn-secondary">← Go back</button>
            <Link to="/" className="btn-primary inline-block">Done</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12 px-5">
      <div className="max-w-[640px] mx-auto pt-2">
        <DotProgress current={(step === 5 ? 4 : step) as 1 | 2 | 3 | 4} label={labels[step as Exclude<Step, 0>]} />

        {saveError && (
          <div
            className="mb-6 rounded-lg p-4 text-[14px]"
            style={{ background: "hsl(var(--error) / 0.1)", color: "hsl(var(--error))", border: "1px solid hsl(var(--error) / 0.3)" }}
          >
            We could not save your response. Please try again or email yaser.mohammed@student.uva.nl with your reference code.
          </div>
        )}

        <div key={step} className="fade-in">
          {step === 1 && <Step1 data={data} update={update} errors={errors} onContinue={goStep2} />}
          {step === 2 && condition && <Step2 condition={condition} onContinue={goStep3} onBack={goBack} />}
          {step === 3 && condition && <Step3 condition={condition} data={data} update={update} errors={errors} onContinue={goStep4} onBack={goBack} />}
          {step === 4 && condition && <Step4 condition={condition} data={data} update={update} errors={errors} onSubmit={onSubmit} submitting={submitting} onBack={goBack} />}
          {step === 5 && result && condition && (
            <ArchetypeReveal
              archetypeName={result.archetype}
              dims={result.dims}
              scores={result.scores}
              withdrawCode={result.code}
              condition={condition}
              saveError={result.saveError}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------- CONSENT ----------------- */

function Consent({ onAccept }: { onAccept: () => void }) {
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="min-h-screen bg-background flex items-center px-5 py-12">
      <div className="max-w-[600px] w-full mx-auto fade-in space-y-8">
        <h1 className="font-display text-[40px] sm:text-[48px] font-bold leading-[1.1] text-foreground">
          Before you begin
        </h1>
        <p className="text-[16px] text-body" style={{ lineHeight: 1.75 }}>
          This is a 5-minute study run by Yaser Mohammed, MSc Entrepreneurship, University of Amsterdam, supervised by Drs. A. Ooijer (Amsterdam Business School). You will read a startup brief and evaluate it , then receive a personalised Founder Archetype profile based on your responses.
          <br /><br />
          The full purpose of the study is explained in a debrief at the end. This is standard practice in experimental research and was approved as part of our ethical review.
          <br /><br />
          Your responses are fully anonymous and stored on EU servers. You may withdraw your data at any time using the reference code provided at the end.
        </p>

        <label
          className="flex items-start gap-3 p-4 rounded-xl cursor-pointer select-none"
          style={{ background: "hsl(var(--panel))", border: `1px solid ${agreed ? "hsl(var(--primary))" : "hsl(var(--line-soft))"}`, minHeight: 44 }}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-current"
            style={{ accentColor: "hsl(var(--primary))" }}
          />
          <span className="text-[15px] text-body" style={{ lineHeight: 1.6 }}>
            I have read the information above, I am 18 or older, I participate voluntarily, and I understand I can withdraw my data at any time using the code provided at the end of the survey.
          </span>
        </label>

        <div className="space-y-3">
          <button
            onClick={() => agreed && onAccept()}
            disabled={!agreed}
            className="btn-primary w-full sm:w-auto"
            style={{
              opacity: agreed ? 1 : 0.4,
              cursor: agreed ? "pointer" : "not-allowed",
              minWidth: 220,
            }}
          >
            Begin the survey
          </button>
          <p className="text-[13px] text-caption">
            By continuing you provide informed consent. Read our full{" "}
            <Link to="/privacy" target="_blank" rel="noopener" className="underline hover:text-foreground">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ----------------- STEPS ----------------- */

interface StepCommonProps {
  data: ResponseData;
  update: (patch: Partial<ResponseData>) => void;
  errors: Record<string, boolean>;
}
interface Step1Props extends StepCommonProps { onContinue: () => void; }
interface Step3Props extends StepCommonProps { condition: Condition; onContinue: () => void; onBack: () => void; }
interface Step4Props extends StepCommonProps { condition: Condition; onSubmit: () => void; submitting: boolean; onBack: () => void; }

function Q({ id, label, error, hint, children }: { id: string; label: string; error?: boolean; hint?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div id={`q-${id}`} className="space-y-3">
      <div className="flex items-start gap-2">
        <label className="block text-[15px] font-medium text-foreground flex-1" style={{ lineHeight: 1.5 }}>{label}</label>
        {hint && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="text-caption hover:text-foreground shrink-0 mt-0.5"
            aria-label="Why are we asking this?"
          >
            <HelpCircle size={16} />
          </button>
        )}
      </div>
      {hint && open && (
        <div className="text-[13px] text-caption rounded-lg p-3" style={{ background: "hsl(var(--panel))" }}>
          {hint}
        </div>
      )}
      <div style={error ? { padding: 8, border: "1px solid hsl(var(--error))", borderRadius: 8 } : undefined}>
        {children}
      </div>
    </div>
  );
}

function CardGroup({ title, subtitle, children }: { title?: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5 sm:p-6 space-y-5" style={{ background: "hsl(var(--panel))", border: "1px solid hsl(var(--line-soft))" }}>
      {title && (
        <div>
          <h3 className="text-[16px] font-semibold text-foreground">{title}</h3>
          {subtitle && <p className="text-[14px] text-caption mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

function Step1({ data, update, errors, onContinue }: Step1Props) {
  return (
    <div className="space-y-7">
      <header>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold mb-2">A bit about you first</h1>
        <p className="text-[15px] text-caption">Your answers are fully anonymous.</p>
      </header>

      <CardGroup title="The basics">
        <Q id="age_range" label="What is your age?" error={errors.age_range}>
          <select
            value={data.age_range ?? ""}
            onChange={(e) => update({ age_range: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border bg-surface focus:outline-none focus:ring-2"
            style={{ borderColor: "hsl(var(--line-soft))", fontSize: 16 }}
          >
            <option value="" disabled>Select…</option>
            {AGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Q>

        <Q id="background" label="Which best describes you?" error={errors.background}>
          <RadioCard options={BACKGROUND_OPTIONS} value={data.background ?? null} onChange={(v) => update({ background: v })} />
        </Q>

        <Q id="experience_level" label="What is your highest level of entrepreneurial experience?" error={errors.experience_level}>
          <RadioCard options={EXPERIENCE_OPTIONS} value={data.experience_level ?? null} onChange={(v) => update({ experience_level: v })} />
        </Q>
      </CardGroup>

      <CardGroup title="How you work with information">
        <Q id="ai_frequency" label="How often do you use AI tools (e.g. ChatGPT, Gemini, Copilot) in your work or studies?" error={errors.ai_frequency}>
          <LikertButtons value={data.ai_frequency ?? null} onChange={(v) => update({ ai_frequency: v })} leftLabel="Never" rightLabel="Daily" />
        </Q>

        <Q id="ai_prior_use" label="Have you ever used an AI tool to help evaluate a business idea or opportunity?" error={errors.ai_prior_use}>
          <RadioCard
            options={YESNO}
            value={data.ai_prior_use === undefined ? null : data.ai_prior_use ? "yes" : "no"}
            onChange={(v) => update({ ai_prior_use: v === "yes" })}
          />
        </Q>

        <Q
          id="ai_trust"
          label="How much do you trust AI-generated analysis when making business decisions?"
          error={errors.ai_trust}
          hint="We're studying how different sources of input, AI and human, shape the way founders weigh opportunities."
        >
          <LikertButtons value={data.ai_trust ?? null} onChange={(v) => update({ ai_trust: v })} leftLabel="Not at all" rightLabel="Completely" />
        </Q>

        <div className="text-[11px] uppercase tracking-[0.08em] font-medium text-caption pt-1">Related statement</div>

        <Q
          id="ai_trust_2"
          label="AI-generated business analyses are generally accurate enough to inform real decisions."
          error={errors.ai_trust_2}
          hint="Think about AI tools like ChatGPT, Gemini, or Copilot generating a market summary or opportunity analysis."
        >
          <LikertButtons value={data.ai_trust_2 ?? null} onChange={(v) => update({ ai_trust_2: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>

        <Q
          id="human_trust"
          label="When evaluating a business opportunity, how much do you trust the judgment of experienced human advisors over your own instincts?"
          error={errors.human_trust}
          hint="Comparing trust in AI versus human advisors helps us understand how each shapes founder confidence."
        >
          <LikertButtons value={data.human_trust ?? null} onChange={(v) => update({ human_trust: v })} leftLabel="Not at all" rightLabel="Completely" />
        </Q>
      </CardGroup>

      <CardGroup title="Advice and analysis" subtitle="Rate each statement from 1 (Strongly disagree) to 7 (Strongly agree)">
        <Q id="ht_1" label="When a contact I respect recommends a business opportunity, I generally trust their judgement." error={errors.ht_1}>
          <LikertButtons value={data.ht_1 ?? null} onChange={(v) => update({ ht_1: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
        <Q id="ht_2" label="I find it easy to act on advice from people with relevant experience, even with limited data." error={errors.ht_2}>
          <LikertButtons value={data.ht_2 ?? null} onChange={(v) => update({ ht_2: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
      </CardGroup>

      <CardGroup title="How you see yourself as an entrepreneur" subtitle="Rate each statement from 1 (Strongly disagree) to 7 (Strongly agree)">
        <Q id="ese_1" label="I am confident in my ability to identify new business opportunities." error={errors.ese_1}>
          <LikertButtons value={data.ese_1 ?? null} onChange={(v) => update({ ese_1: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
        <Q id="ese_2" label="I believe I can successfully start and manage a new venture." error={errors.ese_2}>
          <LikertButtons value={data.ese_2 ?? null} onChange={(v) => update({ ese_2: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
        <Q id="ese_3" label="I am capable of dealing with the setbacks that come with launching a business." error={errors.ese_3}>
          <LikertButtons value={data.ese_3 ?? null} onChange={(v) => update({ ese_3: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
        <Q id="ese_4" label="I feel I have the skills and knowledge to be an entrepreneur." error={errors.ese_4}>
          <LikertButtons value={data.ese_4 ?? null} onChange={(v) => update({ ese_4: v })} leftLabel="Strongly disagree" rightLabel="Strongly agree" />
        </Q>
      </CardGroup>

      <Q id="domain_familiarity" label="How familiar are you with subscription-based consumer product businesses (e.g. HelloFresh, Dollar Shave Club, Boldking)?" error={errors.domain_familiarity}>
        <LikertButtons value={data.domain_familiarity ?? null} onChange={(v) => update({ domain_familiarity: v })} leftLabel="Not at all familiar" rightLabel="Very familiar" />
      </Q>

      <button onClick={onContinue} className="btn-primary w-full sm:w-auto">Continue →</button>
    </div>
  );
}

function Step2({ condition, onContinue, onBack }: { condition: Condition; onContinue: () => void; onBack: () => void }) {
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => setShowScrollHint(window.scrollY < 300);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      setProgress(Math.min(100, (tick / 90) * 100));
      if (tick >= 90) {
        clearInterval(id);
        setReady(true);
      }
    }, 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-8">
      <div className="rounded-lg p-5 text-[15px] text-body" style={{ background: "hsl(var(--panel))", lineHeight: 1.7 }}>
        A contact you respect has spotted a gap in the Dutch market. They don't have the bandwidth to build it , but they think you might. Read the brief below as if it just landed in your inbox. At the end, you'll be asked whether you'd commit your own time and energy to launching it.
      </div>

      <RunloopBrief />

      {condition === "ai" && (
        <>
          <hr style={{ borderColor: "hsl(var(--line-soft))" }} />
          <AIPanel />
        </>
      )}

      <p className="text-[13px] italic text-caption text-center">
        Take your time, this is the most important part of the task.
      </p>

      <div className="space-y-3 pt-2">
        {!ready && (
          <div className="flex items-center gap-3">
            <div
              className="flex-1 rounded-full overflow-hidden"
              style={{ height: 3, background: "hsl(var(--line-soft))" }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: "hsl(var(--primary))",
                  transition: "width 0.9s linear",
                }}
              />
            </div>
            <span className="text-[11px] text-caption whitespace-nowrap">Reading timer active…</span>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={onBack} className="btn-secondary w-full sm:w-auto">← Back</button>
          <button
            onClick={onContinue}
            disabled={!ready}
            className="btn-primary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {ready ? "I've read the brief, continue →" : "Take a moment to read…"}
          </button>
        </div>

        {showScrollHint && (
          <div className="text-center pt-2">
            <button
              onClick={() => window.scrollBy({ top: 400, behavior: "smooth" })}
              className="inline-flex items-center gap-1 text-[13px] text-caption hover:text-foreground"
            >
              <ChevronDown size={14} /> Scroll to read the full brief
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Step3({ condition, data, update, errors, onContinue, onBack }: Step3Props) {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold mb-2">Your read on it</h1>
        <p className="text-[15px] text-caption">No right or wrong answers. Rate what you genuinely feel.</p>
      </header>

      <div
        className="rounded-lg p-4 text-[14px] text-body"
        style={{ background: "hsl(var(--accent-soft))", border: "1px solid hsl(var(--accent-border))", lineHeight: 1.6 }}
      >
        Answer as the person deciding whether to build this , someone weighing whether to commit their own time and energy to Runloop.
      </div>

      <section className="space-y-6">
        <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-caption">The Runloop opportunity</div>
        <p className="text-[13px] italic text-caption">Note: some scales below run in different directions, read each question carefully.</p>
        <Q id="pu_1_raw" label="How clear is the information available to you about Runloop?" error={errors.pu_1_raw}>
          <LikertButtons value={data.pu_1_raw ?? null} onChange={(v) => update({ pu_1_raw: v })} leftLabel="Very unclear" rightLabel="Very clear" />
        </Q>
        <Q id="pu_2_raw" label="How predictable is Runloop's future performance if you were to launch it?" error={errors.pu_2_raw}>
          <LikertButtons value={data.pu_2_raw ?? null} onChange={(v) => update({ pu_2_raw: v })} leftLabel="Very unpredictable" rightLabel="Very predictable" />
        </Q>
        <Q id="pu_3_raw" label="How much ambiguity do you feel about this opportunity overall?" error={errors.pu_3_raw}>
          <LikertButtons value={data.pu_3_raw ?? null} onChange={(v) => update({ pu_3_raw: v })} leftLabel="No ambiguity at all" rightLabel="A great deal of ambiguity" />
        </Q>
      </section>

      <Q id="attention_check" label="To help us check response quality, please select the number 2 on this scale." error={errors.attention_check}>
        <LikertButtons value={data.attention_check ?? null} onChange={(v) => update({ attention_check: v })} />
      </Q>

      <section className="space-y-6">
        <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-caption">Your confidence</div>
        <Q id="dc_1" label="How confident are you in the accuracy of your evaluation of Runloop?" error={errors.dc_1}>
          <LikertButtons value={data.dc_1 ?? null} onChange={(v) => update({ dc_1: v })} leftLabel="Not confident at all" rightLabel="Completely confident" />
        </Q>
        <Q id="dc_2" label="If you had to decide right now whether to launch Runloop, how sure would you be in that decision?" error={errors.dc_2}>
          <LikertButtons value={data.dc_2 ?? null} onChange={(v) => update({ dc_2: v })} leftLabel="Very unsure" rightLabel="Very sure" />
        </Q>
        <Q id="dc_3" label="How confident are you that your prediction of how Runloop would perform under your leadership would hold?" error={errors.dc_3}>
          <LikertButtons value={data.dc_3 ?? null} onChange={(v) => update({ dc_3: v })} leftLabel="Not confident at all" rightLabel="Completely confident" />
        </Q>
      </section>

      <section className="space-y-6">
        <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-caption">Opportunity attractiveness</div>
        <Q id="oa_1" label="Overall, how attractive is Runloop as a business opportunity?" error={errors.oa_1}>
          <LikertButtons value={data.oa_1 ?? null} onChange={(v) => update({ oa_1: v })} leftLabel="Not attractive at all" rightLabel="Extremely attractive" />
        </Q>
        <Q id="oa_2" label="If this were available to you, how likely would you be to commit your own time and energy to launching Runloop?" error={errors.oa_2}>
          <LikertButtons value={data.oa_2 ?? null} onChange={(v) => update({ oa_2: v })} leftLabel="Very unlikely" rightLabel="Very likely" />
        </Q>
        <Q id="oa_3" label="How likely would you be to recommend this opportunity to another founder you know?" error={errors.oa_3}>
          <LikertButtons value={data.oa_3 ?? null} onChange={(v) => update({ oa_3: v })} leftLabel="Very unlikely" rightLabel="Very likely" />
        </Q>
      </section>

      {condition === "ai" && (
        <section className="space-y-6">
          <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-caption">The AI analysis</div>
          <p className="text-[14px] text-caption">Three quick questions about how you used the analysis panel.</p>
          <Q id="ei_1" label="How carefully did you read the AI Market Analysis Panel?" error={errors.ei_1}>
            <LikertButtons value={data.ei_1 ?? null} onChange={(v) => update({ ei_1: v })} leftLabel="Not at all" rightLabel="Completely" />
          </Q>
          <Q id="ei_2" label="How strongly did it influence your evaluation of Runloop?" error={errors.ei_2}>
            <LikertButtons value={data.ei_2 ?? null} onChange={(v) => update({ ei_2: v })} leftLabel="Not at all" rightLabel="Completely" />
          </Q>
          <Q id="ei_3" label="How clearly did it help you understand the opportunity?" error={errors.ei_3}>
            <LikertButtons value={data.ei_3 ?? null} onChange={(v) => update({ ei_3: v })} leftLabel="Not at all" rightLabel="Completely" />
          </Q>
        </section>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onBack} className="btn-secondary w-full sm:w-auto">← Back</button>
        <button onClick={onContinue} className="btn-primary w-full sm:w-auto">Continue →</button>
      </div>
    </div>
  );
}

function Step4({ condition, data, update, errors, onSubmit, submitting, onBack }: Step4Props) {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold mb-2">Almost there</h1>
        <p className="text-[15px] text-caption">A quick quality check before we hand you your archetype.</p>
      </header>

      <Q id="manipulation_check" label="Did you see an AI-generated market analysis alongside the brief?" error={errors.manipulation_check}>
        <RadioCard options={MANIP_OPTIONS} value={data.manipulation_check ?? null} onChange={(v) => update({ manipulation_check: v })} />
      </Q>

      {data.manipulation_check === "Yes" && (
        <Q id="ai_helpfulness" label="How helpful was the AI analysis in forming your evaluation?" error={errors.ai_helpfulness}>
          <LikertButtons value={data.ai_helpfulness ?? null} onChange={(v) => update({ ai_helpfulness: v })} leftLabel="Not helpful at all" rightLabel="Extremely helpful" />
        </Q>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onBack} disabled={submitting} className="btn-secondary w-full sm:w-auto">← Back</button>
        <button onClick={onSubmit} disabled={submitting} className="btn-primary w-full sm:w-auto">
          {submitting ? "Submitting…" : "Submit my response"}
        </button>
      </div>
    </div>
  );
}
