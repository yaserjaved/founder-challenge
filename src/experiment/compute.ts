import type { Dimensions } from "./archetypes";

export interface RawAnswers {
  // Step 1
  ai_frequency: number;
  ai_trust: number;
  ese_1: number; ese_2: number; ese_3: number; ese_4: number;
  // Step 3
  pu_1_raw: number; pu_2_raw: number; pu_3_raw: number;
  dc_1: number; dc_2: number; dc_3: number;
  oa_1: number; oa_2: number; oa_3: number;
  ei_1?: number | null; ei_2?: number | null; ei_3?: number | null;
}

export interface Composites {
  ese_mean: number;
  perceived_uncertainty: number;
  decision_confidence: number;
  opportunity_attractiveness: number;
  evaluation_intensity: number | null;
  dims: Dimensions;
}

const reverse = (v: number) => 8 - v;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function computeAll(r: RawAnswers): Composites {
  const ese_mean = mean([r.ese_1, r.ese_2, r.ese_3, r.ese_4]);
  const perceived_uncertainty = mean([reverse(r.pu_1_raw), reverse(r.pu_2_raw), r.pu_3_raw]);
  const decision_confidence = mean([r.dc_1, r.dc_2, r.dc_3]);
  const opportunity_attractiveness = mean([r.oa_1, r.oa_2, r.oa_3]);
  const evaluation_intensity =
    r.ei_1 != null && r.ei_2 != null && r.ei_3 != null
      ? mean([r.ei_1, r.ei_2, r.ei_3])
      : null;

  const dims: Dimensions = {
    dim_confidence: decision_confidence,
    dim_uncertainty_tolerance: 8 - perceived_uncertainty,
    dim_opportunity_orientation: opportunity_attractiveness,
    dim_ai_disposition: mean([r.ai_trust, r.ai_frequency]),
  };

  return {
    ese_mean,
    perceived_uncertainty,
    decision_confidence,
    opportunity_attractiveness,
    evaluation_intensity,
    dims,
  };
}

export function withdrawCode(): string {
  return "RL-" + Date.now().toString(36).toUpperCase().slice(-6);
}
