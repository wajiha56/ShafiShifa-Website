-- Shafi Shifa (شافی شفا) · WhatsApp provider onboarding: HBCS audit queue + one-time link sessions
-- (owner's rules R5-A, R11, R12, 7 Dec 2026). Run after 20261209_rate_limit_hits.sql. Safe to re-run.
--
-- After this, only the server (service role) writes hbcs_onboarding_queue: the browser insert policy is dropped.
-- whatsapp_onboarding_sessions never holds message text (rule R11) and has no policies (server only).

-- 1. Extend hbcs_onboarding_queue for WhatsApp provider onboarding & admin licence checks (R5-A, R11, R12)
DO $$
DECLARE
  constraint_rec RECORD;
BEGIN
  -- Drop any existing CHECK constraint on onboarding_category (name may be auto-generated)
  FOR constraint_rec IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.hbcs_onboarding_queue'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%onboarding_category%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.hbcs_onboarding_queue DROP CONSTRAINT IF EXISTS %I',
      constraint_rec.conname
    );
  END LOOP;

  ALTER TABLE public.hbcs_onboarding_queue
    ADD CONSTRAINT hbcs_onboarding_queue_category_check
    CHECK (
      onboarding_category IN (
        'Gateway_UC',
        'Allied_Health',
        'Pharmacy_HBCS',
        'Doctor',
        'Lab',
        'Device_Dealer'
      )
    );
END $$;

ALTER TABLE public.hbcs_onboarding_queue
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'web'
    CHECK (source IN ('web', 'whatsapp')),
  ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_public_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_text_version TEXT,
  ADD COLUMN IF NOT EXISTS details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS review_note TEXT
    CHECK (char_length(review_note) <= 500),
  ADD COLUMN IF NOT EXISTS reviewed_by TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS checked_register TEXT,
  ADD COLUMN IF NOT EXISTS checked_at TIMESTAMPTZ;

DO $$
DECLARE
  constraint_rec RECORD;
BEGIN
  -- Drop any existing CHECK constraint on verification_status before adding canonical set
  FOR constraint_rec IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.hbcs_onboarding_queue'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%verification_status%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.hbcs_onboarding_queue DROP CONSTRAINT IF EXISTS %I',
      constraint_rec.conname
    );
  END LOOP;

  ALTER TABLE public.hbcs_onboarding_queue
    ADD CONSTRAINT hbcs_onboarding_queue_verification_status_check
    CHECK (
      verification_status IN (
        'Pending_HBCS_Audit',
        'Needs_Info',
        'Approved',
        'Rejected'
      )
    );
END $$;

-- Close direct anon inserts; server service role only
ALTER TABLE public.hbcs_onboarding_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public insert hbcs onboarding" ON public.hbcs_onboarding_queue;

CREATE INDEX IF NOT EXISTS idx_hbcs_onboarding_queue_status_created
  ON public.hbcs_onboarding_queue (verification_status, created_at DESC);

-- 2. Server-only WhatsApp onboarding session table (no message bodies stored — Rule R11)
CREATE TABLE IF NOT EXISTS public.whatsapp_onboarding_sessions (
  phone_normalized TEXT PRIMARY KEY CHECK (phone_normalized ~ '^92[0-9]{10}$'),
  category TEXT NOT NULL CHECK (category IN ('Doctor', 'Lab', 'Pharmacy_HBCS', 'Device_Dealer')),
  link_nonce_hash TEXT,
  link_expires_at TIMESTAMPTZ,
  window_opened_at TIMESTAMPTZ NOT NULL,
  opted_out_at TIMESTAMPTZ,
  last_queue_id UUID REFERENCES public.hbcs_onboarding_queue(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.whatsapp_onboarding_sessions ENABLE ROW LEVEL SECURITY;
