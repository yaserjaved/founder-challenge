
-- Preserve old data
ALTER TABLE IF EXISTS public.participants RENAME TO participants_legacy_v1;
ALTER TABLE IF EXISTS public.covariates RENAME TO covariates_legacy_v1;
ALTER TABLE IF EXISTS public.responses RENAME TO responses_legacy_v1;
ALTER TABLE IF EXISTS public.quality_flags RENAME TO quality_flags_legacy_v1;

-- New flat participants table
CREATE TABLE public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  condition text NOT NULL,
  age_range text NOT NULL,
  background text NOT NULL,
  experience_level text NOT NULL,
  ai_frequency integer NOT NULL,
  ai_prior_use boolean NOT NULL,
  ai_trust integer NOT NULL,
  ese_1 integer NOT NULL,
  ese_2 integer NOT NULL,
  ese_3 integer NOT NULL,
  ese_4 integer NOT NULL,
  ese_mean numeric NOT NULL,
  domain_familiarity integer NOT NULL,
  pu_1_raw integer NOT NULL,
  pu_2_raw integer NOT NULL,
  pu_3_raw integer NOT NULL,
  perceived_uncertainty numeric NOT NULL,
  attention_check integer NOT NULL,
  attention_flag boolean NOT NULL,
  dc_1 integer NOT NULL,
  dc_2 integer NOT NULL,
  dc_3 integer NOT NULL,
  decision_confidence numeric NOT NULL,
  oa_1 integer NOT NULL,
  oa_2 integer NOT NULL,
  oa_3 integer NOT NULL,
  opportunity_attractiveness numeric NOT NULL,
  ei_1 integer,
  ei_2 integer,
  ei_3 integer,
  evaluation_intensity numeric,
  time_on_step2_seconds integer,
  manipulation_check text NOT NULL,
  manipulation_flag boolean NOT NULL,
  ai_helpfulness integer,
  archetype_name text NOT NULL,
  dim_confidence numeric NOT NULL,
  dim_uncertainty_tolerance numeric NOT NULL,
  dim_opportunity_orientation numeric NOT NULL,
  dim_ai_disposition numeric NOT NULL,
  withdraw_code text NOT NULL,
  device_type text,
  speed_flag boolean NOT NULL DEFAULT false
);

ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_participants_v2"
  ON public.participants FOR INSERT TO anon
  WITH CHECK (true);

-- Separate giveaway entries (GDPR separation, no FK)
CREATE TABLE public.giveaway_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL
);

ALTER TABLE public.giveaway_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_giveaway_entries"
  ON public.giveaway_entries FOR INSERT TO anon
  WITH CHECK (true);
