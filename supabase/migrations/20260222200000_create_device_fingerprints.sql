-- device_fingerprints: Maps device fingerprints to user IDs
-- Used to detect quota circumvention via new anonymous accounts on the same device

CREATE TABLE public.device_fingerprints (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fingerprint text NOT NULL,
  platform text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, fingerprint)
);

ALTER TABLE public.device_fingerprints ENABLE ROW LEVEL SECURITY;

-- Users can read their own fingerprints
CREATE POLICY "Users can read own fingerprints"
  ON public.device_fingerprints
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Users can insert their own fingerprints
CREATE POLICY "Users can insert own fingerprints"
  ON public.device_fingerprints
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Index for abuse detection: lookup by fingerprint
CREATE INDEX idx_device_fingerprints_fingerprint
  ON public.device_fingerprints(fingerprint);
