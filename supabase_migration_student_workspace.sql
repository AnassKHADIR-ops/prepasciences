-- ============================================================================
-- PRÉPASCIENCES CPGE — ESPACE PERSONNEL ÉTUDIANT PAR CHAPITRE & AIGUILLE DE MAÎTRISE
-- Migration 100 % idempotente à exécuter dans Supabase → SQL Editor → Run
-- ============================================================================
-- Objectif :
--   Offrir à chaque étudiant inscrit une base de données personnalisée, isolée
--   par compte (`user_email` / `user_id`), par filière (`track_id`) et par
--   chapitre (`chapter_id`), comprenant :
--     1. Son niveau d'auto-évaluation / maîtrise (0 à 5 : Non évalué → Fort)
--     2. Ses entrées structurées (exercices à traiter, points à revoir, méthodes, objectifs)
--     3. Ses notes libres personnelles, séparées du programme officiel.
--
-- Sécurité :
--   RLS activée + aucun accès direct anon/authenticated. Toutes les lectures
--   et écritures passent par /api/student/workspace avec session HttpOnly
--   signée et SUPABASE_SERVICE_ROLE_KEY côté serveur.
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.student_chapter_workspace (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_email TEXT NOT NULL,
  track_id TEXT NOT NULL DEFAULT 'MP',
  chapter_id TEXT NOT NULL,
  mastery_level SMALLINT NOT NULL DEFAULT 0 CHECK (mastery_level >= 0 AND mastery_level <= 5),
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  free_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_chapter_workspace UNIQUE (user_email, track_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_scw_user_track
  ON public.student_chapter_workspace(user_email, track_id);

CREATE INDEX IF NOT EXISTS idx_scw_user_id
  ON public.student_chapter_workspace(user_id);

CREATE INDEX IF NOT EXISTS idx_scw_updated_at
  ON public.student_chapter_workspace(updated_at DESC);

ALTER TABLE public.student_chapter_workspace ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'student_chapter_workspace'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.student_chapter_workspace', pol.policyname);
  END LOOP;
END $$;

REVOKE ALL ON TABLE public.student_chapter_workspace FROM anon, authenticated;

COMMIT;
