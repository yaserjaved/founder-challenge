-- Extend participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS time_on_brief integer,
  ADD COLUMN IF NOT EXISTS time_on_ai_panel integer,
  ADD COLUMN IF NOT EXISTS entrepreneurial_role text;

-- Extend covariates
ALTER TABLE public.covariates
  ADD COLUMN IF NOT EXISTS ese1 integer,
  ADD COLUMN IF NOT EXISTS ese2 integer,
  ADD COLUMN IF NOT EXISTS ese3 integer,
  ADD COLUMN IF NOT EXISTS ese4 integer,
  ADD COLUMN IF NOT EXISTS ese_score numeric,
  ADD COLUMN IF NOT EXISTS domain_familiarity integer;

ALTER TABLE public.covariates
  ALTER COLUMN professional_background DROP NOT NULL;

-- Extend responses (AI-only)
ALTER TABLE public.responses
  ADD COLUMN IF NOT EXISTS ei1 integer,
  ADD COLUMN IF NOT EXISTS ei2 integer;

-- New email_signups table (separate from survey data)
CREATE TABLE IF NOT EXISTS public.email_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.email_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_email_signups"
  ON public.email_signups
  FOR INSERT
  TO anon
  WITH CHECK (true);
