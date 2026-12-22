-- Balanced assignment counter
CREATE TABLE IF NOT EXISTS public.assignment_counter (
  id INT PRIMARY KEY DEFAULT 1,
  count INT NOT NULL DEFAULT 0,
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO public.assignment_counter (id, count) VALUES (1, 0)
  ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.assignment_counter ENABLE ROW LEVEL SECURITY;

-- No direct policies needed; access is via SECURITY DEFINER RPC only.

CREATE OR REPLACE FUNCTION public.get_and_increment_condition()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_count INT;
BEGIN
  UPDATE public.assignment_counter
  SET count = count + 1
  WHERE id = 1
  RETURNING count - 1 INTO current_count;

  IF current_count % 2 = 0 THEN
    RETURN 'ai';
  ELSE
    RETURN 'control';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_and_increment_condition() TO anon, authenticated;

-- Public participant counter (no row data exposure)
CREATE OR REPLACE FUNCTION public.get_participant_count()
RETURNS INT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INT FROM public.participants;
$$;

GRANT EXECUTE ON FUNCTION public.get_participant_count() TO anon, authenticated;