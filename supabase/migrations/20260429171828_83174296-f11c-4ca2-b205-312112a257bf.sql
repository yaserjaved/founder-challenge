
-- participants
CREATE TABLE public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL UNIQUE,
  withdrawal_code text NOT NULL,
  condition text NOT NULL CHECK (condition IN ('control','ai_assisted')),
  consent_given boolean NOT NULL DEFAULT false,
  started_at timestamptz,
  completed_at timestamptz,
  total_seconds integer,
  device_type text CHECK (device_type IN ('mobile','tablet','desktop')),
  source text DEFAULT 'direct',
  assigned_archetype text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_participants_session ON public.participants(session_id);
CREATE INDEX idx_participants_completed ON public.participants(completed_at);

-- covariates
CREATE TABLE public.covariates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  age_range text NOT NULL,
  professional_background text NOT NULL,
  entrepreneurial_experience integer NOT NULL CHECK (entrepreneurial_experience BETWEEN 1 AND 4),
  ai_tool_use_frequency integer NOT NULL CHECK (ai_tool_use_frequency BETWEEN 1 AND 5),
  prior_ai_business_use boolean NOT NULL,
  ai_trust integer NOT NULL CHECK (ai_trust BETWEEN 1 AND 7),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- responses
CREATE TABLE public.responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  informational_clarity_raw integer NOT NULL CHECK (informational_clarity_raw BETWEEN 1 AND 7),
  predictive_uncertainty_raw integer NOT NULL CHECK (predictive_uncertainty_raw BETWEEN 1 AND 7),
  overall_ambiguity integer NOT NULL CHECK (overall_ambiguity BETWEEN 1 AND 7),
  evaluative_confidence integer NOT NULL CHECK (evaluative_confidence BETWEEN 1 AND 7),
  decisional_confidence integer NOT NULL CHECK (decisional_confidence BETWEEN 1 AND 7),
  predictive_confidence integer NOT NULL CHECK (predictive_confidence BETWEEN 1 AND 7),
  overall_attractiveness integer NOT NULL CHECK (overall_attractiveness BETWEEN 1 AND 7),
  pursuit_intention integer NOT NULL CHECK (pursuit_intention BETWEEN 1 AND 7),
  recommendation_intention integer NOT NULL CHECK (recommendation_intention BETWEEN 1 AND 7),
  ai_helpfulness integer CHECK (ai_helpfulness BETWEEN 1 AND 7),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- quality_flags
CREATE TABLE public.quality_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  attention_check_response integer NOT NULL,
  attention_check_passed boolean NOT NULL,
  manipulation_check_response text NOT NULL CHECK (manipulation_check_response IN ('yes','no','unsure')),
  manipulation_check_passed boolean NOT NULL,
  speed_flag boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.covariates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_flags ENABLE ROW LEVEL SECURITY;

-- Anon INSERT policies (writes only; admin reads via service role in edge function)
CREATE POLICY "anon_insert_participants" ON public.participants
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_update_own_participant" ON public.participants
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "anon_insert_covariates" ON public.covariates
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_insert_responses" ON public.responses
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_insert_quality_flags" ON public.quality_flags
  FOR INSERT TO anon WITH CHECK (true);

-- NOTE: No SELECT policies => anon cannot read. Admin reads via edge function with service role.
