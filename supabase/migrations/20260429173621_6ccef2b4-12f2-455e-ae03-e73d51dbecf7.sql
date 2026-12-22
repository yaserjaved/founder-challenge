-- Phase 2/3: enforce session_id uniqueness on participants
CREATE UNIQUE INDEX IF NOT EXISTS participants_session_id_key
  ON public.participants (session_id);

-- Helpful indexes for admin dashboard
CREATE INDEX IF NOT EXISTS participants_completed_at_idx
  ON public.participants (completed_at DESC);
CREATE INDEX IF NOT EXISTS participants_condition_idx
  ON public.participants (condition);
CREATE INDEX IF NOT EXISTS covariates_participant_idx
  ON public.covariates (participant_id);
CREATE INDEX IF NOT EXISTS responses_participant_idx
  ON public.responses (participant_id);
CREATE INDEX IF NOT EXISTS quality_flags_participant_idx
  ON public.quality_flags (participant_id);