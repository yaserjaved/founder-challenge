ALTER TABLE public.responses ADD COLUMN IF NOT EXISTS ei3 integer;
ALTER TABLE public.participants ADD COLUMN IF NOT EXISTS archetype_modifier text;