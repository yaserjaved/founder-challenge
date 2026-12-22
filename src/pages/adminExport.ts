import * as XLSX from "xlsx";

export interface ParticipantRow {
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

const NA = "NA";
const v = <T,>(x: T | null | undefined): T | string => (x === null || x === undefined ? NA : x);

const sheets = (data: ParticipantRow[]) => {
  const idCols = (r: ParticipantRow) => ({
    participant_id: r.id,
    submitted_at: r.created_at,
    condition: r.condition,
  });
  const clean = (r: ParticipantRow) =>
    !r.attention_flag && !r.speed_flag && !r.manipulation_flag ? 1 : 0;

  return {
    Overview: data.map((r) => ({
      ...idCols(r),
      archetype_name: r.archetype_name,
      dim_confidence: r.dim_confidence,
      dim_uncertainty_tolerance: r.dim_uncertainty_tolerance,
      dim_opportunity_orientation: r.dim_opportunity_orientation,
      dim_ai_disposition: r.dim_ai_disposition,
      decision_confidence_mean: r.decision_confidence,
      perceived_uncertainty_mean: r.perceived_uncertainty,
      opportunity_attractiveness_mean: r.opportunity_attractiveness,
      ese_mean: r.ese_mean,
      evaluation_intensity_mean: v(r.evaluation_intensity),
      clean_sample: clean(r),
    })),
    Demographics: data.map((r) => ({
      ...idCols(r),
      age_range: r.age_range,
      background: r.background,
      experience_level: r.experience_level,
      domain_familiarity: r.domain_familiarity,
      device_type: r.device_type,
    })),
    AI_and_Trust: data.map((r) => ({
      ...idCols(r),
      ai_prior_use: r.ai_prior_use ? 1 : 0,
      ai_frequency: r.ai_frequency,
      ai_trust_1: r.ai_trust,
      ai_trust_2: v(r.ai_trust_2),
      ai_helpfulness: v(r.ai_helpfulness),
      human_trust_mean: v(r.human_trust),
      ht_1: v(r.ht_1),
      ht_2: v(r.ht_2),
    })),
    ESE: data.map((r) => ({
      ...idCols(r),
      ese_1: r.ese_1, ese_2: r.ese_2, ese_3: r.ese_3, ese_4: r.ese_4,
      ese_mean: r.ese_mean,
    })),
    Perceived_Uncertainty: data.map((r) => ({
      ...idCols(r),
      pu_1: r.pu_1_raw, pu_2: r.pu_2_raw, pu_3: r.pu_3_raw,
      perceived_uncertainty_mean: r.perceived_uncertainty,
    })),
    Decision_Confidence: data.map((r) => ({
      ...idCols(r),
      dc_1: r.dc_1, dc_2: r.dc_2, dc_3: r.dc_3,
      decision_confidence_mean: r.decision_confidence,
    })),
    Opportunity_Attractiveness: data.map((r) => ({
      ...idCols(r),
      oa_1: r.oa_1, oa_2: r.oa_2, oa_3: r.oa_3,
      opportunity_attractiveness_mean: r.opportunity_attractiveness,
    })),
    Evaluation_Intensity: data.map((r) => ({
      ...idCols(r),
      ei_1: v(r.eval_intensity_1),
      ei_2: v(r.eval_intensity_2),
      ei_3: v(r.eval_intensity_3),
      evaluation_intensity_mean: v(r.evaluation_intensity),
    })),
    Quality_Flags: data.map((r) => ({
      ...idCols(r),
      attention_check: r.attention_check,
      attention_flag: r.attention_flag ? 1 : 0,
      speed_flag: r.speed_flag ? 1 : 0,
      manipulation_check: r.manipulation_check,
      manipulation_flag: r.manipulation_flag ? 1 : 0,
      time_on_step2_seconds: v(r.time_on_step2_seconds),
      clean_sample: clean(r),
      withdraw_code: r.withdraw_code,
    })),
  } as Record<string, Record<string, unknown>[]>;
};

export function downloadXLSX(data: ParticipantRow[], filename: string) {
  const wb = XLSX.utils.book_new();
  const sh = sheets(data);
  for (const [name, rows] of Object.entries(sh)) {
    const ws = XLSX.utils.json_to_sheet(rows);
    // auto width based on header length
    const headers = rows[0] ? Object.keys(rows[0]) : [];
    ws["!cols"] = headers.map((h) => {
      const maxLen = Math.max(
        h.length,
        ...rows.slice(0, 200).map((r) => String((r as Record<string, unknown>)[h] ?? "").length),
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 32) };
    });
    ws["!freeze"] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}

export function exportSvgToPng(container: HTMLElement, filename: string) {
  const svg = container.querySelector("svg");
  if (!svg) return;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const bbox = svg.getBoundingClientRect();
  const w = Math.ceil(bbox.width);
  const h = Math.ceil(bbox.height);
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  // White background rect
  const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  bg.setAttribute("width", String(w));
  bg.setAttribute("height", String(h));
  bg.setAttribute("fill", "#ffffff");
  clone.insertBefore(bg, clone.firstChild);

  const xml = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  const scale = 2;
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
}
