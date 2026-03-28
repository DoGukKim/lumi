CREATE TABLE public.legal_documents (
  id            serial       PRIMARY KEY,
  type          varchar(20)  NOT NULL CHECK (type IN ('privacy', 'terms')),
  version_date  date         NOT NULL,
  content       text         NOT NULL,
  is_active     boolean      NOT NULL DEFAULT true,
  created_at    timestamptz  NOT NULL DEFAULT now(),
  CONSTRAINT uq_legal_doc_version UNIQUE (type, version_date)
);

CREATE INDEX idx_legal_documents_type_active
  ON public.legal_documents (type, is_active, version_date DESC);

ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active legal documents"
  ON public.legal_documents FOR SELECT
  USING (is_active = true);

-- Rollback: DROP TABLE public.legal_documents CASCADE;
