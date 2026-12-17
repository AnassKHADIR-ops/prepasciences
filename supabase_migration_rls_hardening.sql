-- ============================================================================
-- PRÉPASCIENCES CPGE — MIGRATION SÉCURITÉ RLS (100 % IDEMPOTENTE & SÛRE)
-- ============================================================================
-- Objectif :
--   1. Supprimer les anciennes politiques permissives `FOR ALL USING (true)`
--      sur toutes les tables présentes dans `public`.
--   2. Bloquer tout accès `anon`/`authenticated` sur les tables privées
--      (`profiles`, `professor_inbox`, `student_ai_threads`, `teacher_tracks`,
--      et les tables de sauvegarde `_backup_*_2026`).
--   3. Autoriser uniquement la LECTURE (SELECT) publique sur le catalogue de
--      cours (`chapters`, `sessions`, `exercises`, `exercise_corrections`,
--      `fiches`, `tracks`) en masquant les éventuelles lignes `__ps_inbox__`
--      et `__ps_threads__` dans `chapters`.
--   4. Ne jamais échouer si une table optionnelle n'existe pas encore
--      (vérification systématique via `to_regclass`).
--
-- Prérequis : `SUPABASE_SERVICE_ROLE_KEY` doit être configurée en Production
-- et Preview sur Vercel (elle contourne RLS côté serveur Next.js).
--
-- Exécution : Copier-coller TOUT ce fichier dans Supabase → SQL Editor → Run.
-- ============================================================================

BEGIN;

DO $$
DECLARE
  tbl TEXT;
  pol RECORD;
BEGIN
  -- ── 1. Tables PRIVÉES (aucun accès anon / authenticated) ─────────────────
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'professor_inbox',
    'student_ai_threads',
    'student_chapter_workspace',
    'teacher_tracks',
    '_backup_chapters_2026',
    '_backup_sessions_2026',
    '_backup_exercises_2026',
    '_backup_corrections_2026',
    '_backup_fiches_2026'
  ]
  LOOP
    IF to_regclass(format('public.%I', tbl)) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      -- Supprimer toute politique existante sur cette table privée
      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated', tbl);
    END IF;
  END LOOP;

  -- ── 2. Tables CATALOGUE (lecture seule SELECT pour client & Realtime) ────
  FOREACH tbl IN ARRAY ARRAY[
    'chapters',
    'sessions',
    'exercises',
    'exercise_corrections',
    'fiches',
    'tracks'
  ]
  LOOP
    IF to_regclass(format('public.%I', tbl)) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      -- Nettoyer toutes les anciennes politiques (notamment "App Full Access ...")
      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;

      EXECUTE format(
        'REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.%I FROM anon, authenticated',
        tbl
      );
      EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon, authenticated', tbl);

      IF tbl = 'chapters' THEN
        EXECUTE $policy$
          CREATE POLICY "Public Read Chapters" ON public.chapters
            FOR SELECT
            TO anon, authenticated
            USING (
              module_id IS NULL
              OR module_id NOT IN ('__ps_inbox__', '__ps_threads__')
            )
        $policy$;
      ELSE
        EXECUTE format(
          'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true)',
          'Public Read ' || initcap(replace(tbl, '_', ' ')),
          tbl
        );
      END IF;
    END IF;
  END LOOP;
END $$;

COMMIT;

-- ============================================================================
-- CONTRÔLE IMMÉDIAT (affiche l'état RLS et les politiques actives)
-- ============================================================================
SELECT
  t.tablename,
  t.rowsecurity AS rls_enabled,
  COALESCE(
    string_agg(p.policyname || ' (' || p.cmd || ')', ', ' ORDER BY p.policyname),
    'AUCUNE (serveur uniquement)'
  ) AS active_policies
FROM pg_tables t
LEFT JOIN pg_policies p
  ON p.schemaname = t.schemaname AND p.tablename = t.tablename
WHERE t.schemaname = 'public'
GROUP BY t.tablename, t.rowsecurity
ORDER BY t.tablename;
