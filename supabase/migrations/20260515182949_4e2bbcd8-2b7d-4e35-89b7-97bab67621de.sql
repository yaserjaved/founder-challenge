ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS ai_trust_2 integer,
  ADD COLUMN IF NOT EXISTS eval_intensity_1 integer,
  ADD COLUMN IF NOT EXISTS eval_intensity_2 integer,
  ADD COLUMN IF NOT EXISTS eval_intensity_3 integer;