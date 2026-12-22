import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, ScatterChart, Scatter, ReferenceLine, LabelList,
} from "recharts";
import { downloadXLSX, exportSvgToPng } from "./adminExport";

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD ?? "";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

// Strong chart palette — readable on white backgrounds
const CHART_AI = "#2D5A4A";       // deep green (primary)
const CHART_CTRL = "#C2410C";     // deep amber/rust
const CHART_AXIS = "#334155";     // slate-700
const CHART_GRID = "#E2E8F0";     // slate-200
const CHART_MUTED = "#94A3B8";    // slate-400

interface Participant {
  id: string;
  created_at: string;
  condition: "ai" | "control";
  age_range: string;
  background: string;
  experience_level: string;
  ai_frequency: number;
  ai_prior_use: boolean;
  ai_trust: number;
  ai_trust_2: number | null;
  human_trust: number | null;
  ht_1: number | null;
  ht_2: number | null;
  ese_1: number; ese_2: number; ese_3: number; ese_4: number;
  ese_mean: number;
  domain_familiarity: number;
  pu_1_raw: number; pu_2_raw: number; pu_3_raw: number;
  perceived_uncertainty: number;
  attention_check: number;
  attention_flag: boolean;
  dc_1: number; dc_2: number; dc_3: number;
  decision_confidence: number;
  oa_1: number; oa_2: number; oa_3: number;
  opportunity_attractiveness: number;
  eval_intensity_1: number | null;
  eval_intensity_2: number | null;
  eval_intensity_3: number | null;
  evaluation_intensity: number | null;
  manipulation_check: string;
  manipulation_flag: boolean;
  ai_helpfulness: number | null;
  archetype_name: string;
  dim_confidence: number;
  dim_uncertainty_tolerance: number;
  dim_opportunity_orientation: number;
  dim_ai_disposition: number;
  withdraw_code: string;
  device_type: string;
  speed_flag: boolean;
  time_on_step2_seconds: number | null;
}

const ARCHETYPE_NAMES = [
  "The Pragmatic Executor",
  "The Calculated Risk-Taker",
  "The Visionary Builder",
  "The Pattern Seeker",
  "The Cautious Analyst",
  "The Intuitive Founder",
];

const shortArch = (n: string) => n.replace(/^The\s+/, "");

const mean = (arr: number[]): number | null =>
  arr.length === 0 ? null : arr.reduce((a, b) => a + b, 0) / arr.length;

const fmt = (v: number | null, d = 2) => (v == null ? "—" : v.toFixed(d));
const median = (arr: number[]): number | null => {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

function computeStats(data: Participant[]) {
  const ai = data.filter((r) => r.condition === "ai");
  const ctrl = data.filter((r) => r.condition === "control");
  const flagged = data.filter((r) => r.attention_flag || r.speed_flag || r.manipulation_flag);
  const clean = data.filter((r) => !r.attention_flag && !r.speed_flag && !r.manipulation_flag);
  const readTimes = data.map((r) => r.time_on_step2_seconds).filter((v): v is number => v != null);
  return {
    total: data.length,
    aiCount: ai.length,
    ctrlCount: ctrl.length,
    flaggedCount: flagged.length,
    flagRate: data.length > 0 ? ((flagged.length / data.length) * 100).toFixed(1) : "0",
    cleanCount: clean.length,
    cleanPct: data.length > 0 ? ((clean.length / data.length) * 100).toFixed(1) : "0",
    attnFails: data.filter((r) => r.attention_flag).length,
    speedFails: data.filter((r) => r.speed_flag).length,
    manipFails: data.filter((r) => r.manipulation_flag).length,
    medianRead: median(readTimes),
    aiTrustMean: mean(data.map((r) => r.ai_trust)),
    ai: {
      dc: mean(ai.map((r) => r.decision_confidence)),
      pu: mean(ai.map((r) => r.perceived_uncertainty)),
      oa: mean(ai.map((r) => r.opportunity_attractiveness)),
      ese: mean(ai.map((r) => r.ese_mean)),
      aiTrust: mean(ai.map((r) => r.ai_trust)),
    },
    ctrl: {
      dc: mean(ctrl.map((r) => r.decision_confidence)),
      pu: mean(ctrl.map((r) => r.perceived_uncertainty)),
      oa: mean(ctrl.map((r) => r.opportunity_attractiveness)),
      ese: mean(ctrl.map((r) => r.ese_mean)),
      aiTrust: mean(ctrl.map((r) => r.ai_trust)),
    },
  };
}

function archetypeDistribution(data: Participant[]) {
  return ARCHETYPE_NAMES.map((name) => ({
    name,
    short: shortArch(name),
    ai: data.filter((r) => r.condition === "ai" && r.archetype_name === name).length,
    control: data.filter((r) => r.condition === "control" && r.archetype_name === name).length,
  }));
}

function timeSeries(data: Participant[]) {
  const sorted = [...data].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const byDay: Record<string, { ai: number; control: number }> = {};
  for (const r of sorted) {
    const day = r.created_at.slice(0, 10);
    if (!byDay[day]) byDay[day] = { ai: 0, control: 0 };
    byDay[day][r.condition] += 1;
  }
  const days = Object.keys(byDay).sort();
  let cAi = 0, cCtrl = 0;
  return days.map((d) => {
    cAi += byDay[d].ai;
    cCtrl += byDay[d].control;
    return { date: d, ai: cAi, control: cCtrl };
  });
}

function aiTrustHistogram(data: Participant[]) {
  const buckets: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  for (const r of data) if (r.ai_trust >= 1 && r.ai_trust <= 7) buckets[r.ai_trust] += 1;
  return Object.entries(buckets).map(([score, count]) => ({ score: Number(score), count }));
}

function downloadCSV(data: Participant[], filename: string) {
  const columns: { header: string; get: (r: Participant) => unknown }[] = [
    // BLOCK 1 — Identifiers & experiment design
    { header: "participant_id", get: (r) => r.id },
    { header: "submitted_at", get: (r) => r.created_at },
    { header: "condition", get: (r) => r.condition },
    { header: "device_type", get: (r) => r.device_type },
    { header: "withdraw_code", get: (r) => r.withdraw_code },
    { header: "clean_sample", get: (r) => (!r.attention_flag && !r.speed_flag && !r.manipulation_flag ? 1 : 0) },
    // BLOCK 2 — Quality flags
    { header: "attention_check", get: (r) => r.attention_check },
    { header: "attention_flag", get: (r) => (r.attention_flag ? 1 : 0) },
    { header: "speed_flag", get: (r) => (r.speed_flag ? 1 : 0) },
    { header: "manipulation_check", get: (r) => r.manipulation_check },
    { header: "manipulation_flag", get: (r) => (r.manipulation_flag ? 1 : 0) },
    { header: "time_on_step2_seconds", get: (r) => r.time_on_step2_seconds ?? "NA" },
    // BLOCK 3 — Demographics & covariates
    { header: "age_range", get: (r) => r.age_range },
    { header: "background", get: (r) => r.background },
    { header: "experience_level", get: (r) => r.experience_level },
    { header: "domain_familiarity", get: (r) => r.domain_familiarity },
    // BLOCK 4 — AI disposition
    { header: "ai_prior_use", get: (r) => (r.ai_prior_use ? 1 : 0) },
    { header: "ai_frequency", get: (r) => r.ai_frequency },
    { header: "ai_trust_1", get: (r) => r.ai_trust },
    { header: "ai_trust_2", get: (r) => r.ai_trust_2 ?? "NA" },
    { header: "ai_helpfulness", get: (r) => r.ai_helpfulness ?? "NA" },
    // BLOCK 5 — Human trust
    { header: "human_trust", get: (r) => r.human_trust ?? "NA" },
    { header: "ht_1", get: (r) => r.ht_1 ?? "NA" },
    { header: "ht_2", get: (r) => r.ht_2 ?? "NA" },
    // BLOCK 6 — ESE
    { header: "ese_1", get: (r) => r.ese_1 },
    { header: "ese_2", get: (r) => r.ese_2 },
    { header: "ese_3", get: (r) => r.ese_3 },
    { header: "ese_4", get: (r) => r.ese_4 },
    { header: "ese_mean", get: (r) => r.ese_mean?.toFixed(3) ?? "NA" },
    // BLOCK 7 — Perceived Uncertainty
    { header: "pu_1", get: (r) => r.pu_1_raw },
    { header: "pu_2", get: (r) => r.pu_2_raw },
    { header: "pu_3", get: (r) => r.pu_3_raw },
    { header: "perceived_uncertainty_mean", get: (r) => r.perceived_uncertainty?.toFixed(3) ?? "NA" },
    // BLOCK 8 — Decision Confidence
    { header: "dc_1", get: (r) => r.dc_1 },
    { header: "dc_2", get: (r) => r.dc_2 },
    { header: "dc_3", get: (r) => r.dc_3 },
    { header: "decision_confidence_mean", get: (r) => r.decision_confidence?.toFixed(3) ?? "NA" },
    // BLOCK 9 — Opportunity Attractiveness
    { header: "oa_1", get: (r) => r.oa_1 },
    { header: "oa_2", get: (r) => r.oa_2 },
    { header: "oa_3", get: (r) => r.oa_3 },
    { header: "opportunity_attractiveness_mean", get: (r) => r.opportunity_attractiveness?.toFixed(3) ?? "NA" },
    // BLOCK 10 — Evaluation Intensity
    { header: "ei_1", get: (r) => r.eval_intensity_1 ?? "NA" },
    { header: "ei_2", get: (r) => r.eval_intensity_2 ?? "NA" },
    { header: "ei_3", get: (r) => r.eval_intensity_3 ?? "NA" },
    { header: "evaluation_intensity_mean", get: (r) => r.evaluation_intensity?.toFixed(3) ?? "NA" },
    // BLOCK 11 — Archetype output
    { header: "archetype_name", get: (r) => r.archetype_name },
    { header: "dim_confidence", get: (r) => r.dim_confidence },
    { header: "dim_uncertainty_tolerance", get: (r) => r.dim_uncertainty_tolerance },
    { header: "dim_opportunity_orientation", get: (r) => r.dim_opportunity_orientation },
    { header: "dim_ai_disposition", get: (r) => r.dim_ai_disposition },
  ];

  const esc = (v: unknown): string => {
    if (v === null || v === undefined || v === "") return "";
    const s = String(v);
    if (typeof v === "string" && !/^-?\d+(\.\d+)?$/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const headers = columns.map((c) => c.header).join(",");
  const rows = data.map((r) => columns.map((c) => esc(c.get(r))).join(","));
  const content = "\uFEFF" + [headers, ...rows].join("\r\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type Tab = "overview" | "charts" | "responses";
type SortKey = "time" | "dc" | "pu" | "oa" | "ese";

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("admin_authed") === "1");
  const [input, setInput] = useState("");
  const [authError, setAuthError] = useState(false);

  const [data, setData] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(15);
  const [filterFlagged, setFilterFlagged] = useState(false);
  const [filterCondition, setFilterCondition] = useState<"all" | "ai" | "control">("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [resetText, setResetText] = useState("");
  const [showReset, setShowReset] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [copied, setCopied] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const fetchData = useCallback(async () => {
    if (!authed) return;
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-data`, {
        headers: { Authorization: `Bearer ${ADMIN_PASSWORD}` },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}${text ? ` , ${text}` : ""}`);
      }
      const json = await res.json();
      setData(json.data ?? []);
      setSelected(new Set());
      setLastRefresh(new Date());
      setCountdown(15);
    } catch (e: any) {
      setFetchError(e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [authed]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    if (!authed) return;
    const id = setInterval(fetchData, 15000);
    return () => clearInterval(id);
  }, [authed, fetchData]);
  useEffect(() => {
    if (!authed) return;
    const id = setInterval(() => setCountdown((c) => (c <= 1 ? 15 : c - 1)), 1000);
    return () => clearInterval(id);
  }, [authed]);

  const tryAuth = () => {
    if (input === ADMIN_PASSWORD) {
      sessionStorage.setItem("admin_authed", "1");
      setAuthed(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const signOut = () => {
    sessionStorage.removeItem("admin_authed");
    setAuthed(false);
    setData([]);
    setInput("");
  };

  const deleteSelected = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    if (!confirm(`Delete ${ids.length} response(s)? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-data`, {
        method: "POST",
        headers: { Authorization: `Bearer ${ADMIN_PASSWORD}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_ids", ids }),
      });
      if (!res.ok) throw new Error(await res.text());
      await fetchData();
    } catch (e: any) {
      alert("Delete failed: " + (e?.message ?? "unknown"));
    }
  };

  const resetAll = async () => {
    if (resetText !== "RESET") return;
    if (!confirm("Permanently delete ALL participant rows? This cannot be undone.")) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-data`, {
        method: "POST",
        headers: { Authorization: `Bearer ${ADMIN_PASSWORD}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_all", confirm: "RESET" }),
      });
      if (!res.ok) throw new Error(await res.text());
      setShowReset(false);
      setResetText("");
      await fetchData();
    } catch (e: any) {
      alert("Reset failed: " + (e?.message ?? "unknown"));
    }
  };

  const stats = useMemo(() => computeStats(data), [data]);
  const dist = useMemo(() => archetypeDistribution(data), [data]);
  const series = useMemo(() => timeSeries(data), [data]);
  const trustHist = useMemo(() => aiTrustHistogram(data), [data]);
  const cleanCsv = useMemo(
    () => data.filter((r) => !r.attention_flag && !r.speed_flag && !r.manipulation_flag),
    [data],
  );

  const filteredRows = useMemo(() => {
    const base = data
      .filter((r) => (filterFlagged ? r.attention_flag || r.speed_flag || r.manipulation_flag : true))
      .filter((r) => (filterCondition === "all" ? true : r.condition === filterCondition));
    const accessor = (r: Participant): number => {
      switch (sortKey) {
        case "time": return new Date(r.created_at).getTime();
        case "dc": return r.decision_confidence ?? 0;
        case "pu": return r.perceived_uncertainty ?? 0;
        case "oa": return r.opportunity_attractiveness ?? 0;
        case "ese": return r.ese_mean ?? 0;
      }
    };
    return [...base].sort((a, b) => (sortDir === "asc" ? accessor(a) - accessor(b) : accessor(b) - accessor(a)));
  }, [data, filterFlagged, filterCondition, sortKey, sortDir]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-5">
        <div className="max-w-[360px] w-full space-y-4">
          <h1 className="font-display text-[28px] font-bold">Admin access</h1>
          <p className="text-[14px] text-caption">Enter the admin password to continue.</p>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryAuth()}
            placeholder="Password"
            className="w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2"
            style={{ borderColor: authError ? "hsl(var(--error))" : "hsl(var(--line-soft))", fontSize: 16 }}
          />
          {authError && <p className="text-[13px] text-error">Incorrect password.</p>}
          <button onClick={tryAuth} className="btn-primary w-full mt-2">Enter</button>
        </div>
      </div>
    );
  }

  const allSelected = filteredRows.length > 0 && filteredRows.every((r) => selected.has(r.id));
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filteredRows.map((r) => r.id)));
  };
  const toggleOne = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  // Condition balance
  const total = Math.max(stats.total, 1);
  const aiPctBalance = (stats.aiCount / total) * 100;
  const ctrlPctBalance = (stats.ctrlCount / total) * 100;
  const balanceOff = stats.total > 0 && (aiPctBalance < 45 || aiPctBalance > 55);

  const copyStats = async () => {
    const dates = data.map((r) => r.created_at).sort();
    const firstDate = dates[0]?.slice(0, 10) ?? "—";
    const lastDate = dates[dates.length - 1]?.slice(0, 10) ?? "—";
    const text =
      `N = ${stats.total} | AI condition: ${stats.aiCount} | Control: ${stats.ctrlCount}\n` +
      `Clean sample (all flags passed): ${stats.cleanCount} (${stats.cleanPct}%)\n` +
      `Mean decision confidence (AI): ${fmt(stats.ai.dc)} | (Control): ${fmt(stats.ctrl.dc)}\n` +
      `Mean perceived uncertainty (AI): ${fmt(stats.ai.pu)} | (Control): ${fmt(stats.ctrl.pu)}\n` +
      `Mean opportunity attractiveness (AI): ${fmt(stats.ai.oa)} | (Control): ${fmt(stats.ctrl.oa)}\n` +
      `Data collection period: ${firstDate} – ${lastDate}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const kpis = [
    { label: "Total responses", value: stats.total },
    { label: "AI group", value: stats.aiCount },
    { label: "Control group", value: stats.ctrlCount },
    { label: "Flagged", value: `${stats.flaggedCount} (${stats.flagRate}%)` },
    { label: "Median read time", value: stats.medianRead != null ? `${Math.round(stats.medianRead)}s` : "—" },
    { label: "AI trust (mean)", value: fmt(stats.aiTrustMean) },
  ];

  const groupBarData = [
    { metric: "Decision Confidence", AI: stats.ai.dc ?? 0, Control: stats.ctrl.dc ?? 0,
      aiRaw: stats.ai.dc, ctrlRaw: stats.ctrl.dc },
    { metric: "Perceived Uncertainty", AI: stats.ai.pu ?? 0, Control: stats.ctrl.pu ?? 0,
      aiRaw: stats.ai.pu, ctrlRaw: stats.ctrl.pu },
    { metric: "Opp. Attractiveness", AI: stats.ai.oa ?? 0, Control: stats.ctrl.oa ?? 0,
      aiRaw: stats.ai.oa, ctrlRaw: stats.ctrl.oa },
  ];

  const qualityBreakdown = [
    { label: "Attention check", failed: stats.attnFails, color: CHART_CTRL },
    { label: "Speed (too fast)", failed: stats.speedFails, color: "#9333EA" },
    { label: "Manipulation check", failed: stats.manipFails, color: "#0891B2" },
  ];

  const chartRefs = {
    groupBar: useRef<HTMLDivElement>(null),
    archDist: useRef<HTMLDivElement>(null),
    timeSeries: useRef<HTMLDivElement>(null),
    trustHist: useRef<HTMLDivElement>(null),
    scatter: useRef<HTMLDivElement>(null),
  };
  const exportChart = (ref: React.RefObject<HTMLDivElement>, name: string) => () => {
    if (ref.current) exportSvgToPng(ref.current, `${name}-${new Date().toISOString().slice(0, 10)}.png`);
  };
  const ExportPngBtn = ({ onClick }: { onClick: () => void }) => (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded text-[12px] font-medium"
      style={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--line-soft))" }}
    >
      Export PNG
    </button>
  );

  const SortHeader = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      className="py-2 pr-3 font-medium cursor-pointer select-none"
      onClick={() => toggleSort(k)}
    >
      {label}{sortKey === k ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
    </th>
  );

  return (
    <div className="min-h-screen bg-background py-6 px-5">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-[28px] font-bold">Admin</h1>
            <p className="text-[12px] text-caption">
              {loading
                ? "Loading…"
                : lastRefresh
                  ? `Last updated ${lastRefresh.toLocaleTimeString()} · auto-refresh in ${countdown}s`
                  : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={fetchData} className="px-4 py-2 rounded-lg border text-[13px]"
              style={{ borderColor: "hsl(var(--line-soft))", background: "hsl(var(--surface))" }}>
              Refresh
            </button>
            <button
              onClick={() => downloadXLSX(data, `runloop-responses-${new Date().toISOString().slice(0, 10)}.xlsx`)}
              className="btn-primary" style={{ fontSize: 13 }}
            >
              Export Excel (organised)
            </button>
            <button
              onClick={() => downloadXLSX(cleanCsv, `runloop-clean-${new Date().toISOString().slice(0, 10)}.xlsx`)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium"
              style={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--line-soft))" }}
            >
              Excel · clean ({stats.cleanCount})
            </button>
            <button
              onClick={() => downloadCSV(data, `runloop-responses-${new Date().toISOString().slice(0, 10)}.csv`)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium"
              style={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--line-soft))" }}
            >
              CSV (flat)
            </button>
            <button
              onClick={() => setShowReset((s) => !s)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium"
              style={{ background: "hsl(var(--error) / 0.1)", color: "hsl(var(--error))", border: "1px solid hsl(var(--error) / 0.3)" }}
            >
              Reset all data
            </button>
            <button onClick={signOut} className="px-4 py-2 rounded-lg border text-[13px]"
              style={{ borderColor: "hsl(var(--line-soft))", background: "hsl(var(--surface))" }}>
              Sign out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b" style={{ borderColor: "hsl(var(--line-soft))" }}>
          {(["overview", "charts", "responses"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-4 py-2 text-[13px] font-medium capitalize -mb-px border-b-2"
              style={{
                borderColor: tab === t ? "hsl(var(--primary))" : "transparent",
                color: tab === t ? "hsl(var(--primary))" : "hsl(var(--caption))",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {fetchError && (
          <div className="rounded-lg p-4 text-[14px] break-words"
            style={{ background: "hsl(var(--error) / 0.1)", color: "hsl(var(--error))", border: "1px solid hsl(var(--error) / 0.3)" }}>
            Failed to load admin data: {fetchError}
          </div>
        )}

        {showReset && (
          <div className="card-soft p-4 space-y-3" style={{ borderColor: "hsl(var(--error) / 0.3)" }}>
            <p className="text-[14px] font-medium text-error">
              This will permanently delete every participant row. Type RESET to confirm.
            </p>
            <div className="flex gap-2">
              <input
                value={resetText}
                onChange={(e) => setResetText(e.target.value)}
                placeholder="Type RESET"
                className="flex-1 px-3 py-2 rounded border"
                style={{ borderColor: "hsl(var(--line-soft))", fontSize: 16 }}
              />
              <button
                onClick={resetAll}
                disabled={resetText !== "RESET"}
                className="px-4 py-2 rounded-lg text-[13px] font-medium disabled:opacity-40"
                style={{ background: "hsl(var(--error))", color: "white" }}
              >
                Confirm reset
              </button>
            </div>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {kpis.map(({ label, value }) => (
                <div key={label} className="card-soft p-4">
                  <div className="text-[11px] uppercase tracking-[0.08em] text-caption">{label}</div>
                  <div className="font-display text-[22px] font-bold mt-1">{value}</div>
                </div>
              ))}
            </div>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">Condition balance</h2>
                <div className="text-[12px] text-caption">
                  AI: {stats.aiCount} ({aiPctBalance.toFixed(0)}%) · Control: {stats.ctrlCount} ({ctrlPctBalance.toFixed(0)}%)
                  {balanceOff && <span className="ml-2 text-[11px] px-2 py-0.5 rounded" style={{ background: "hsl(45 95% 50% / 0.15)", color: "hsl(35 80% 35%)" }}>off-balance</span>}
                </div>
              </div>
              <div className="flex h-3 rounded-full overflow-hidden" style={{ background: "hsl(var(--line-soft))" }}>
                <div style={{ width: `${aiPctBalance}%`, background: CHART_AI }} />
                <div style={{ width: `${ctrlPctBalance}%`, background: CHART_CTRL }} />
              </div>
            </section>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold">Data quality & exclusion flags</h2>
                  <p className="text-[12px] text-caption mt-0.5">Per-check failure rates across {total} responses.</p>
                </div>
                <button
                  onClick={copyStats}
                  className="px-3 py-1.5 rounded text-[12px] font-medium"
                  style={{ background: "hsl(var(--primary))", color: "white" }}
                >
                  {copied ? "✓ Copied" : "Copy N & means for thesis"}
                </button>
              </div>

              {/* Clean sample headline */}
              <div className="flex items-end justify-between mb-2">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.08em] text-caption">Clean sample</div>
                  <div className="font-display text-[28px] font-bold leading-none mt-1">
                    {stats.cleanCount}
                    <span className="text-[14px] text-caption font-normal ml-2">of {total} ({stats.cleanPct}%)</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-[0.08em] text-caption">Flagged</div>
                  <div className="font-display text-[18px] font-semibold mt-1" style={{ color: CHART_CTRL }}>
                    {stats.flaggedCount} <span className="text-[12px] text-caption font-normal">({stats.flagRate}%)</span>
                  </div>
                </div>
              </div>
              <div className="flex h-2.5 rounded-full overflow-hidden mb-6" style={{ background: "hsl(var(--line-soft))" }}>
                <div style={{ width: `${total ? (stats.cleanCount / total) * 100 : 0}%`, background: CHART_AI }} />
              </div>

              {/* Per-check stacked bars */}
              <div className="space-y-3">
                {qualityBreakdown.map(({ label, failed, color }) => {
                  const pct = total ? (failed / total) * 100 : 0;
                  return (
                    <div key={label}>
                      <div className="flex items-center justify-between text-[12px] mb-1">
                        <span className="font-medium">{label}</span>
                        <span className="text-caption tabular-nums">
                          {failed} failed <span className="opacity-60">· {pct.toFixed(1)}%</span>
                        </span>
                      </div>
                      <div className="flex h-2 rounded-full overflow-hidden" style={{ background: "hsl(var(--line-soft))" }}>
                        <div style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* CHARTS TAB */}
        {tab === "charts" && (
          <>
            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">Primary DVs: AI vs Control (means, 1–7 scale)</h2>
                <ExportPngBtn onClick={exportChart(chartRefs.groupBar, "primary-dvs")} />
              </div>
              <div ref={chartRefs.groupBar} style={{ width: "100%", height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={groupBarData} margin={{ top: 24, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis dataKey="metric" tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} />
                    <YAxis domain={[1, 7]} tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12, color: CHART_AXIS }} />
                    <ReferenceLine y={4} stroke={CHART_MUTED} strokeDasharray="4 4" label={{ value: "midpoint", fontSize: 10, fill: CHART_AXIS }} />
                    <Bar dataKey="AI" fill={CHART_AI} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="AI" position="top" formatter={(v: number) => v ? v.toFixed(2) : "—"} style={{ fontSize: 11, fill: CHART_AXIS }} />
                    </Bar>
                    <Bar dataKey="Control" fill={CHART_CTRL} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="Control" position="top" formatter={(v: number) => v ? v.toFixed(2) : "—"} style={{ fontSize: 11, fill: CHART_AXIS }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <table className="w-full text-[12px] mt-4">
                <thead>
                  <tr className="text-left text-caption border-b" style={{ borderColor: "hsl(var(--line-soft))" }}>
                    <th className="py-2 pr-3">Metric</th><th className="py-2 pr-3">AI mean</th><th className="py-2 pr-3">Control mean</th><th className="py-2 pr-3">Δ</th><th className="py-2 pr-3">Direction</th>
                  </tr>
                </thead>
                <tbody>
                  {groupBarData.map((row) => {
                    const diff = row.aiRaw != null && row.ctrlRaw != null ? row.aiRaw - row.ctrlRaw : null;
                    return (
                      <tr key={row.metric} className="border-b" style={{ borderColor: "hsl(var(--line-soft))" }}>
                        <td className="py-2 pr-3">{row.metric}</td>
                        <td className="py-2 pr-3 tabular-nums">{fmt(row.aiRaw)}</td>
                        <td className="py-2 pr-3 tabular-nums">{fmt(row.ctrlRaw)}</td>
                        <td className="py-2 pr-3 tabular-nums">{diff == null ? "—" : (diff > 0 ? "+" : "") + diff.toFixed(2)}</td>
                        <td className="py-2 pr-3">{diff == null ? "—" : diff > 0 ? "↑ AI higher" : diff < 0 ? "↓ Control higher" : "="}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">Founder Archetype Distribution by Condition</h2>
                <ExportPngBtn onClick={exportChart(chartRefs.archDist, "archetype-distribution")} />
              </div>
              <div ref={chartRefs.archDist} style={{ width: "100%", height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={dist} layout="vertical" margin={{ top: 5, right: 40, left: 100, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} />
                    <YAxis type="category" dataKey="short" tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} width={120} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12, color: CHART_AXIS }} />
                    <Bar dataKey="ai" name="AI" fill={CHART_AI} radius={[0, 3, 3, 0]}>
                      <LabelList dataKey="ai" position="right" style={{ fontSize: 11, fill: CHART_AXIS }} />
                    </Bar>
                    <Bar dataKey="control" name="Control" fill={CHART_CTRL} radius={[0, 3, 3, 0]}>
                      <LabelList dataKey="control" position="right" style={{ fontSize: 11, fill: CHART_AXIS }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">Cumulative Responses Over Time</h2>
                <ExportPngBtn onClick={exportChart(chartRefs.timeSeries, "cumulative-responses")} />
              </div>
              {data.length < 5 ? (
                <p className="text-[13px] text-caption">Collecting data... (need ≥5 responses)</p>
              ) : (
                <div ref={chartRefs.timeSeries} style={{ width: "100%", height: 280 }}>
                  <ResponsiveContainer>
                    <LineChart data={series}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: CHART_AXIS }} stroke={CHART_AXIS} />
                      <YAxis tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} allowDecimals={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12, color: CHART_AXIS }} />
                      <Line type="monotone" dataKey="ai" name="AI" stroke={CHART_AI} strokeWidth={2.5} dot={{ r: 3, fill: CHART_AI }} />
                      <Line type="monotone" dataKey="control" name="Control" stroke={CHART_CTRL} strokeWidth={2.5} dot={{ r: 3, fill: CHART_CTRL }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">AI Trust Moderator Distribution (n={stats.total})</h2>
                <ExportPngBtn onClick={exportChart(chartRefs.trustHist, "ai-trust-distribution")} />
              </div>
              <div ref={chartRefs.trustHist} style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer>
                  <BarChart data={trustHist}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis dataKey="score" tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} label={{ value: "AI trust (1–7)", position: "insideBottom", offset: -2, fontSize: 11, fill: CHART_AXIS }} />
                    <YAxis tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} allowDecimals={false} />
                    <Tooltip />
                    {stats.aiTrustMean != null && (
                      <ReferenceLine x={stats.aiTrustMean} stroke={CHART_CTRL} strokeDasharray="4 4" label={{ value: `μ=${stats.aiTrustMean.toFixed(2)}`, fontSize: 10, fill: CHART_CTRL }} />
                    )}
                    <Bar dataKey="count" fill={CHART_AI} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card-soft p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-[15px] font-semibold">Decision Confidence vs Perceived Uncertainty by Condition</h2>
                <ExportPngBtn onClick={exportChart(chartRefs.scatter, "dc-vs-pu-scatter")} />
              </div>
              <div ref={chartRefs.scatter} style={{ width: "100%", height: 360 }}>
                <ResponsiveContainer>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis type="number" dataKey="x" name="DC" domain={[1, 7]} tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} label={{ value: "Decision Confidence", position: "bottom", fontSize: 12, fill: CHART_AXIS }} />
                    <YAxis type="number" dataKey="y" name="PU" domain={[1, 7]} tick={{ fontSize: 12, fill: CHART_AXIS }} stroke={CHART_AXIS} label={{ value: "Perceived Uncertainty", angle: -90, position: "insideLeft", fontSize: 12, fill: CHART_AXIS }} />
                    <ReferenceLine x={4} stroke={CHART_MUTED} strokeDasharray="4 4" />
                    <ReferenceLine y={4} stroke={CHART_MUTED} strokeDasharray="4 4" />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: CHART_AXIS }} />
                    <Scatter
                      name="AI"
                      data={data.filter((r) => r.condition === "ai").map((r) => ({ x: r.decision_confidence, y: r.perceived_uncertainty }))}
                      fill={CHART_AI}
                    />
                    <Scatter
                      name="Control"
                      data={data.filter((r) => r.condition === "control").map((r) => ({ x: r.decision_confidence, y: r.perceived_uncertainty }))}
                      fill={CHART_CTRL}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-caption mt-2">Quadrants split at scale midpoint (4). Bottom-right = high confidence + low uncertainty.</p>
            </section>
          </>
        )}

        {/* RESPONSES TAB */}
        {tab === "responses" && (
          <section className="card-soft p-5">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <h2 className="text-[15px] font-semibold">Responses</h2>
              <div className="flex items-center gap-3 text-[12px] flex-wrap">
                {selected.size > 0 && (
                  <button
                    onClick={deleteSelected}
                    className="px-3 py-1.5 rounded text-[12px] font-medium"
                    style={{ background: "hsl(var(--error))", color: "white" }}
                  >
                    Delete selected ({selected.size})
                  </button>
                )}
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={filterFlagged} onChange={(e) => setFilterFlagged(e.target.checked)} />
                  Flagged only
                </label>
                <select
                  value={filterCondition}
                  onChange={(e) => setFilterCondition(e.target.value as "all" | "ai" | "control")}
                  style={{ fontSize: 12, padding: "4px 8px", borderRadius: 6, border: "1px solid hsl(var(--line-soft))", background: "hsl(var(--background))" }}
                >
                  <option value="all">All conditions</option>
                  <option value="ai">AI only</option>
                  <option value="control">Control only</option>
                </select>
                <span className="text-caption">{filteredRows.length} rows</span>
              </div>
            </div>
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-[12px] min-w-[900px]">
                <thead>
                  <tr className="text-left text-caption">
                    <th className="py-2 pr-3 w-8">
                      <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                    </th>
                    <SortHeader k="time" label="Time" />
                    <th className="py-2 pr-3 font-medium">Condition</th>
                    <th className="py-2 pr-3 font-medium">Archetype</th>
                    <SortHeader k="dc" label="DC" />
                    <SortHeader k="pu" label="PU" />
                    <SortHeader k="oa" label="OA" />
                    <SortHeader k="ese" label="ESE" />
                    <th className="py-2 pr-3 font-medium">Flags</th>
                    <th className="py-2 pr-3 font-medium">Code</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.slice(0, 500).map((r) => {
                    const flags = [
                      r.attention_flag && "Attn",
                      r.speed_flag && "Speed",
                      r.manipulation_flag && "Manip",
                    ].filter(Boolean) as string[];
                    return (
                      <tr key={r.id} className="border-t" style={{ borderColor: "hsl(var(--line-soft))" }}>
                        <td className="py-2 pr-3">
                          <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} />
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                        <td className="py-2 pr-3">{r.condition === "ai" ? "AI" : "Control"}</td>
                        <td className="py-2 pr-3">{shortArch(r.archetype_name)}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.decision_confidence?.toFixed(1) ?? "—"}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.perceived_uncertainty?.toFixed(1) ?? "—"}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.opportunity_attractiveness?.toFixed(1) ?? "—"}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.ese_mean?.toFixed(1) ?? "—"}</td>
                        <td className="py-2 pr-3">
                          {flags.length === 0 ? (
                            <span className="text-caption">Clean</span>
                          ) : (
                            flags.map((f) => (
                              <span key={f} className="inline-block mr-1 px-1.5 py-0.5 rounded text-[11px]"
                                style={{ background: "hsl(var(--error) / 0.15)", color: "hsl(var(--error))" }}>
                                {f}
                              </span>
                            ))
                          )}
                        </td>
                        <td className="py-2 pr-3 font-mono text-[11px]">{r.withdraw_code}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
