-- ============================================================================
-- PRÉPASCIENCES · MIGRATION : ISOLATION PAR FILIÈRE (tracks)
-- ----------------------------------------------------------------------------
-- Objectif : chaque filière (MP = MP/MPSI, PSI, TSI, PC, PT) possède son propre
-- espace de contenu. Une ressource (chapitre, séance, TD, corrigé, fiche)
-- appartient à UNE ET UNE SEULE filière.
--
-- Principes :
--   1. Nouvelle colonne `track_id` sur toutes les tables de contenu.
--   2. Clés primaires COMPOSITES (track_id, id) : les identifiants ne sont
--      uniques que dans leur filière → aucune collision/tombstone partagée.
--   3. Méta de synchronisation : une ligne par filière (`__ps_meta__:<track>`).
--   4. Rétro-remplissage : les lignes existantes sont dupliquées vers chaque
--      filière que citait leur badge (avant isolation).
--
-- ⚠ À exécuter dans l'éditeur SQL Supabase, en UNS SEUL BLOC, après une
--   sauvegarde (Supabase → Database → Backups).
-- ============================================================================

BEGIN;

-- ── 0. Sauvegardes de sécurité ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public._backup_chapters_2026 AS SELECT * FROM public.chapters;
CREATE TABLE IF NOT EXISTS public._backup_sessions_2026 AS SELECT * FROM public.sessions;
CREATE TABLE IF NOT EXISTS public._backup_exercises_2026 AS SELECT * FROM public.exercises;
CREATE TABLE IF NOT EXISTS public._backup_corrections_2026 AS SELECT * FROM public.exercise_corrections;
CREATE TABLE IF NOT EXISTS public._backup_fiches_2026 AS SELECT * FROM public.fiches;

-- ── 1. Table de référence des filières ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.tracks (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  pole TEXT CHECK (pole IN ('maths', 'pc')) NOT NULL,
  position INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.tracks (id, slug, label, pole, position) VALUES
  ('MP',  'mp',  'MP / MP* (MPSI)', 'maths', 1),
  ('PSI', 'psi', 'PSI',             'pc',    3),
  ('TSI', 'tsi', 'TSI',             'pc',    4),
  ('PC',  'pc',  'PC / PCSI',       'pc',    5),
  ('PT',  'pt',  'PT / PTSI',       'pc',    6)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  label = EXCLUDED.label,
  pole = EXCLUDED.pole,
  position = EXCLUDED.position;

-- MP et MP* ne forment qu'UNE filière.
-- Une tentative précédente a pu laisser des lignes rattachées à 'MP*' (ou la
-- fonction _ps_tracks_from_badge référencer cette valeur) : on nettoie AVANT
-- la suppression, sinon la clé étrangère bloque la migration.
DROP FUNCTION IF EXISTS public._ps_tracks_from_badge(TEXT);

DO $ps_prepare$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'chapters' AND column_name = 'track_id'
  ) THEN
    EXECUTE 'UPDATE public.chapters SET track_id = ''MP'' WHERE track_id = ''MP*''';
  END IF;
  IF EXISTS (SELECT 1 FROM public.tracks WHERE id = 'MP*') THEN
    DELETE FROM public.tracks WHERE id = 'MP*';
  END IF;
END $ps_prepare$;

-- ── 2. Ajout de la colonne track_id ──────────────────────────────────────
ALTER TABLE public.chapters            ADD COLUMN IF NOT EXISTS track_id TEXT REFERENCES public.tracks(id);
ALTER TABLE public.sessions            ADD COLUMN IF NOT EXISTS track_id TEXT;
ALTER TABLE public.exercises           ADD COLUMN IF NOT EXISTS track_id TEXT;
ALTER TABLE public.exercise_corrections ADD COLUMN IF NOT EXISTS track_id TEXT;
ALTER TABLE public.fiches              ADD COLUMN IF NOT EXISTS track_id TEXT;

-- ── 3. Rétro-remplissage (l'état pré-isolation est dupliqué par filière) ──
-- 3.1 Chapitres : filières déduites du badge libre (même règle que
--     scripts/split-tracks.mjs).
CREATE OR REPLACE FUNCTION public._ps_tracks_from_badge(badge TEXT)
RETURNS TEXT[] LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
  b TEXT := upper(coalesce(badge, ''));
  res TEXT[] := ARRAY[]::TEXT[];
  tokens TEXT[];
  t TEXT;
BEGIN
  -- 15 accents -> 15 lettres ASCII (mise en majuscules ensuite)
  b := translate(b, 'ÉÈÊËÀÂÄÎÏÔÖÙÛÜÇ', 'EEEEAAAIIOOUUCX');
  tokens := regexp_split_to_array(b, '[^A-Z0-9*]+');
  FOREACH t IN ARRAY tokens LOOP
    IF t = 'MPSI' OR t = 'MP' OR t = 'MP*' OR t = 'MP2' THEN res := array_append(res, 'MP'); END IF;
    IF t = 'PCSI' OR t = 'PC' THEN res := array_append(res, 'PC'); END IF;
    IF t = 'PTSI' OR t = 'PT' THEN res := array_append(res, 'PT'); END IF;
    IF t = 'PSI' THEN res := array_append(res, 'PSI'); END IF;
    IF t = 'TSI' THEN res := array_append(res, 'TSI'); END IF;
  END LOOP;

  -- Chapitres « Cœur » : tronc commun des filières Spé
  IF position('COEUR' IN b) > 0 THEN
    res := res || ARRAY['MP','PSI','PC','TSI'];
  END IF;

  -- Badge éditorial sans filière : duplication vers toutes les filières
  IF coalesce(array_length(res, 1), 0) = 0 THEN
    res := ARRAY['MP','PSI','PC','TSI','PT'];
  END IF;

  RETURN ARRAY(SELECT DISTINCT x FROM unnest(res) AS x ORDER BY 1);
END;
$$;

-- Duplication des chapitres existants vers chaque filière citée.
INSERT INTO public.chapters (id, module_id, num, titre, description, badge, track_id, created_at)
SELECT c.id, c.module_id, c.num, c.titre, c.description, c.badge, trk.track_id, c.created_at
FROM public.chapters c
CROSS JOIN LATERAL unnest(public._ps_tracks_from_badge(c.badge)) AS trk(track_id)
WHERE c.track_id IS NULL
  AND c.module_id NOT IN ('__meta__', '__ps_inbox__', '__ps_threads__')
ON CONFLICT DO NOTHING;

-- 3.2 Contenu rattaché aux chapitres : duplication suivant le chapitre
--     source (séances, TD, corrigés, fiches).
INSERT INTO public.sessions (id, chapter_id, titre, sous, support_url, video_url, track_id, created_at)
SELECT s.id, s.chapter_id, s.titre, s.sous, s.support_url, s.video_url, c.track_id, s.created_at
FROM public.sessions s
JOIN public.chapters c ON c.id = s.chapter_id
WHERE s.track_id IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.exercises (id, chapter_id, titre, sous, enonce_url, video_url, track_id, created_at)
SELECT e.id, e.chapter_id, e.titre, e.sous, e.enonce_url, e.video_url, c.track_id, e.created_at
FROM public.exercises e
JOIN public.chapters c ON c.id = e.chapter_id
WHERE e.track_id IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.exercise_corrections (id, exercise_id, titre, url, type, track_id, created_at)
SELECT co.id, co.exercise_id, co.titre, co.url, co.type, c.track_id, co.created_at
FROM public.exercise_corrections co
JOIN public.exercises e ON e.id = co.exercise_id
JOIN public.chapters c ON c.id = e.chapter_id
WHERE co.track_id IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.fiches (id, chapter_id, titre, sous, url, track_id, created_at)
SELECT f.id, f.chapter_id, f.titre, f.sous, f.url, c.track_id, f.created_at
FROM public.fiches f
JOIN public.chapters c ON c.id = f.chapter_id
WHERE f.track_id IS NULL
ON CONFLICT DO NOTHING;

-- 3.3 Méta de synchronisation : une ligne par filière
INSERT INTO public.chapters (id, module_id, num, titre, description, badge, track_id, created_at)
SELECT '__ps_meta__:' || t.slug, '__meta__', 0, 'meta', '{}', 'meta', t.id, NOW()
FROM public.tracks t
ON CONFLICT DO NOTHING;

-- 3.4 Filet de sécurité : aucun enfant ne doit rester sans filière, sinon
--     l'étape 4 échouerait (23502 null value in column "track_id").
--     a) Héritage DIRECT du chapitre parent quand il connaît déjà sa filière.
INSERT INTO public.sessions (id, chapter_id, titre, sous, support_url, video_url, track_id, created_at)
SELECT s.id, s.chapter_id, s.titre, s.sous, s.support_url, s.video_url, c.track_id, s.created_at
FROM public.sessions s
JOIN public.chapters c ON c.id = s.chapter_id
WHERE s.track_id IS NULL AND c.track_id IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.exercises (id, chapter_id, titre, sous, enonce_url, video_url, track_id, created_at)
SELECT e.id, e.chapter_id, e.titre, e.sous, e.enonce_url, e.video_url, c.track_id, e.created_at
FROM public.exercises e
JOIN public.chapters c ON c.id = e.chapter_id
WHERE e.track_id IS NULL AND c.track_id IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.exercise_corrections (id, exercise_id, titre, url, type, track_id, created_at)
SELECT co.id, co.exercise_id, co.titre, co.url, co.type, e.track_id, co.created_at
FROM public.exercise_corrections co
JOIN public.exercises e ON e.id = co.exercise_id
WHERE co.track_id IS NULL AND e.track_id IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO public.fiches (id, chapter_id, titre, sous, url, track_id, created_at)
SELECT f.id, f.chapter_id, f.titre, f.sous, f.url, c.track_id, f.created_at
FROM public.fiches f
JOIN public.chapters c ON c.id = f.chapter_id
WHERE f.track_id IS NULL AND c.track_id IS NOT NULL
ON CONFLICT DO NOTHING;

--     b) Dernier recours : les orphelins (parent introuvable, badge vide) sont
--        rattachés à la filière du profil de leur professeur, sinon à MP.
UPDATE public.chapters c
SET track_id = COALESCE(
  (SELECT p.filiere FROM public.profiles p
    WHERE p.filiere IN ('MP','PSI','TSI','PC','PT') LIMIT 1),
  'MP')
WHERE c.track_id IS NULL;

UPDATE public.sessions s
SET track_id = (SELECT c.track_id FROM public.chapters c WHERE c.id = s.chapter_id LIMIT 1)
WHERE s.track_id IS NULL;

UPDATE public.exercises e
SET track_id = (SELECT c.track_id FROM public.chapters c WHERE c.id = e.chapter_id LIMIT 1)
WHERE e.track_id IS NULL;

UPDATE public.exercise_corrections co
SET track_id = (SELECT e.track_id FROM public.exercises e WHERE e.id = co.exercise_id LIMIT 1)
WHERE co.track_id IS NULL;

UPDATE public.fiches f
SET track_id = (SELECT c.track_id FROM public.chapters c WHERE c.id = f.chapter_id LIMIT 1)
WHERE f.track_id IS NULL;

--     c) Diagnostic AVANT la contrainte : affiche les lignes récalcitrantes
--        au lieu de laisser PostgreSQL échouer sans contexte.
DO $ps_diagnostic$
DECLARE
  n_chapters INT; n_sessions INT; n_exercises INT; n_corrections INT; n_fiches INT;
BEGIN
  SELECT count(*) INTO n_chapters    FROM public.chapters             WHERE track_id IS NULL;
  SELECT count(*) INTO n_sessions    FROM public.sessions             WHERE track_id IS NULL;
  SELECT count(*) INTO n_exercises   FROM public.exercises            WHERE track_id IS NULL;
  SELECT count(*) INTO n_corrections FROM public.exercise_corrections WHERE track_id IS NULL;
  SELECT count(*) INTO n_fiches      FROM public.fiches               WHERE track_id IS NULL;

  IF n_chapters + n_sessions + n_exercises + n_corrections + n_fiches > 0 THEN
    RAISE EXCEPTION
      'Rattachement impossible — restants sans filière : chapters=%, sessions=%, exercises=%, corrigés=%, fiches=%. Vérifiez les parents : chapitre d''une séance, TD d''un corrigé, fiche d''un chapitre.',
      n_chapters, n_sessions, n_exercises, n_corrections, n_fiches;
  END IF;
END $ps_diagnostic$;

-- ── 4. Clés primaires composites : identifiants uniques PAR filière ───────
ALTER TABLE public.chapters             ALTER COLUMN track_id SET NOT NULL;
ALTER TABLE public.sessions             ALTER COLUMN track_id SET NOT NULL;
ALTER TABLE public.exercises            ALTER COLUMN track_id SET NOT NULL;
ALTER TABLE public.exercise_corrections ALTER COLUMN track_id SET NOT NULL;
ALTER TABLE public.fiches               ALTER COLUMN track_id SET NOT NULL;

ALTER TABLE public.sessions             DROP CONSTRAINT IF EXISTS sessions_chapter_id_fkey;
ALTER TABLE public.exercises            DROP CONSTRAINT IF EXISTS exercises_chapter_id_fkey;
ALTER TABLE public.fiches               DROP CONSTRAINT IF EXISTS fiches_chapter_id_fkey;
ALTER TABLE public.exercise_corrections DROP CONSTRAINT IF EXISTS exercise_corrections_exercise_id_fkey;

ALTER TABLE public.chapters             DROP CONSTRAINT IF EXISTS chapters_pkey;
ALTER TABLE public.sessions             DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE public.exercises            DROP CONSTRAINT IF EXISTS exercises_pkey;
ALTER TABLE public.exercise_corrections DROP CONSTRAINT IF EXISTS exercise_corrections_pkey;
ALTER TABLE public.fiches               DROP CONSTRAINT IF EXISTS fiches_pkey;

ALTER TABLE public.chapters             ADD PRIMARY KEY (track_id, id);
ALTER TABLE public.sessions             ADD PRIMARY KEY (track_id, id);
ALTER TABLE public.exercises            ADD PRIMARY KEY (track_id, id);
ALTER TABLE public.exercise_corrections ADD PRIMARY KEY (track_id, id);
ALTER TABLE public.fiches               ADD PRIMARY KEY (track_id, id);

-- Rattachements invariants : un contenu ne peut pointer que vers SA filière.
ALTER TABLE public.sessions
  ADD CONSTRAINT sessions_chapter_same_track
  FOREIGN KEY (track_id, chapter_id) REFERENCES public.chapters(track_id, id) ON DELETE CASCADE;

ALTER TABLE public.exercises
  ADD CONSTRAINT exercises_chapter_same_track
  FOREIGN KEY (track_id, chapter_id) REFERENCES public.chapters(track_id, id) ON DELETE CASCADE;

ALTER TABLE public.fiches
  ADD CONSTRAINT fiches_chapter_same_track
  FOREIGN KEY (track_id, chapter_id) REFERENCES public.chapters(track_id, id) ON DELETE CASCADE;

ALTER TABLE public.exercise_corrections
  ADD CONSTRAINT corrections_exercise_same_track
  FOREIGN KEY (track_id, exercise_id) REFERENCES public.exercises(track_id, id) ON DELETE CASCADE;

-- ── 5. Index par filière ────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_chapters_track              ON public.chapters(track_id, module_id);
CREATE INDEX IF NOT EXISTS idx_sessions_track_chapter      ON public.sessions(track_id, chapter_id);
CREATE INDEX IF NOT EXISTS idx_exercises_track_chapter     ON public.exercises(track_id, chapter_id);
CREATE INDEX IF NOT EXISTS idx_corrections_track_exercise  ON public.exercise_corrections(track_id, exercise_id);
CREATE INDEX IF NOT EXISTS idx_fiches_track_chapter        ON public.fiches(track_id, chapter_id);

-- ── 6. Droit des professeurs : quelles filières peut éditer un prof ──────
CREATE TABLE IF NOT EXISTS public.teacher_tracks (
  teacher_email TEXT NOT NULL,
  track_id TEXT REFERENCES public.tracks(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (teacher_email, track_id)
);

-- Par défaut, chaque professeur agrégé reçoit sa filière principale.
INSERT INTO public.teacher_tracks (teacher_email, track_id) VALUES
  ('anass.khadir@gmail.com', 'MP')
ON CONFLICT DO NOTHING;

-- ── 7. Étudiants : filière obligatoire parmi les filières actives ───────
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_filiere_check;
UPDATE public.profiles SET filiere = 'MP' WHERE filiere IS NULL OR filiere NOT IN ('MP','PSI','TSI','PC','PT');
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_filiere_check
  -- MP et MP* = même filière : l'ancienne valeur étoilée est rattachée à MP
  CHECK (filiere IS NULL OR filiere IN ('MP','PSI','TSI','PC','PT'));

-- ── 8. Realtime : la colonne track_id est transmise aux clients ────────
-- (aucune action requise : les lignes sont filtrées côté client par track_id)

DROP FUNCTION IF EXISTS public._ps_tracks_from_badge(TEXT);

COMMIT;

-- ============================================================================
-- CONTRÔLES À EXÉCUTER APRÈS LA MIGRATION
-- ============================================================================
-- SELECT track_id, COUNT(*) AS chapitres FROM public.chapters
--   WHERE module_id NOT IN ('__meta__','__ps_inbox__','__ps_threads__') GROUP BY 1 ORDER BY 1;
-- SELECT track_id, COUNT(*) AS seances FROM public.sessions GROUP BY 1 ORDER BY 1;
-- SELECT COUNT(*) AS orphelins FROM public.sessions s
--   WHERE NOT EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = s.chapter_id AND c.track_id = s.track_id);
