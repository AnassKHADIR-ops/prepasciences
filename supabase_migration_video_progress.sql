-- ============================================================================
-- PRÉPASCIENCES CPGE — MIGRATION PROGRESSION VIDÉO (REPRISE COMME YOUTUBE)
-- Migration 100 % idempotente à exécuter dans Supabase → SQL Editor → Run
-- ============================================================================
-- Objectif :
--   Sauvegarder pour chaque étudiant la position exacte (en secondes) et la
--   durée de chaque vidéo visionnée afin de reprendre la lecture là où il
--   s'est arrêté, sur tous ses appareils (PC, tablette, mobile).
--
-- Compatibilité :
--   L'application fonctionne immédiatement sur Supabase même avant l'exécution
--   de ce script (repli transparent dans la ligne réservée __ps_video_progress__
--   de student_chapter_workspace). Dès que cette table existe, l'API l'utilise
--   automatiquement.
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.student_video_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_email TEXT NOT NULL,
  video_key TEXT NOT NULL,
  position_sec NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (position_sec >= 0),
  duration_sec NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (duration_sec >= 0),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  title TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_video_progress UNIQUE (user_email, video_key)
);

CREATE INDEX IF NOT EXISTS idx_svp_user_updated
  ON public.student_video_progress(user_email, updated_at DESC);

ALTER TABLE public.student_video_progress ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'student_video_progress'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.student_video_progress', pol.policyname);
  END LOOP;
END $$;

REVOKE ALL ON TABLE public.student_video_progress FROM anon, authenticated;

COMMIT;
