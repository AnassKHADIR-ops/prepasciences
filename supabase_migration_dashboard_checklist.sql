-- ============================================================================
-- PRÉPASCIENCES CPGE — MIGRATION CHECKLIST PROGRAMME SUP & SPÉ (TABLEAU DE BORD)
-- Migration 100 % idempotente à exécuter dans Supabase → SQL Editor → Run
-- ============================================================================
-- Objectif :
--   Ajouter le suivi structuré par chapitre (case cochée « Terminé », liste
--   des sous-notions officielles cochées, date de validation) directement dans
--   `public.student_chapter_workspace`, en conservant toutes les données
--   existantes (`mastery_level`, `items`, `free_notes`).
--
-- Compatibilité :
--   L'application Next.js détecte automatiquement la présence de ces colonnes
--   (si cette migration n'est pas encore exécutée, l'état des cases cochées est
--   sauvegardé de façon transparente dans le champ JSONB `items` existant,
--   sans perte de données).
--
-- Sécurité :
--   RLS activée + REVOKE ALL pour `anon` et `authenticated`.
--   Toutes les lectures/écritures passent par /api/student/workspace côté serveur.
-- ============================================================================

BEGIN;

ALTER TABLE public.student_chapter_workspace
  ADD COLUMN IF NOT EXISTS is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS checked_notions JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_scw_user_track_completed
  ON public.student_chapter_workspace(user_email, track_id, is_completed);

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

-- ============================================================================
-- CONTRÔLE RAPIDE (vérifie les nouvelles colonnes et l'état RLS)
-- ============================================================================
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'student_chapter_workspace'
ORDER BY ordinal_position;
