-- ============================================================================
-- PRÉPASCIENCES CPGE — AVANCEMENT DE LECTURE DES PDF
-- Migration idempotente : Supabase → SQL Editor → Run
-- ============================================================================
-- Sécurité : le site n'utilise pas Supabase Auth (session maison), donc aucune
-- règle ne peut s'appuyer sur auth.uid(). La table est fermée aux clés
-- publiques (RLS sans aucune policy + REVOKE). Seul le serveur y accède
-- (service_role), dans /api/student/pdf-progress, filtré sur l'e-mail de la
-- session : chaque étudiant ne lit et n'écrit que ses propres lignes.
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.student_pdf_progress (
  user_email TEXT NOT NULL,
  user_id TEXT,
  doc_key TEXT NOT NULL,
  title TEXT,
  position REAL NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 1),
  max_position REAL NOT NULL DEFAULT 0 CHECK (max_position BETWEEN 0 AND 1),
  page INTEGER NOT NULL DEFAULT 1,
  pages INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_email, doc_key)
);

ALTER TABLE public.student_pdf_progress ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.student_pdf_progress FROM anon, authenticated;

COMMIT;
