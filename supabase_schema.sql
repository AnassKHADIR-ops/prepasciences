-- ============================================================================
-- PRÉPASCIENCES CPGE · SCHÉMA SUPABASE POSTGRESQL (PRODUCTION)
-- Compatible avec les applications de Mathématiques et de Physique-Chimie
-- Option A : Inscription en attente de validation manuelle par les professeurs
-- ============================================================================

-- Extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. Table des Profils Utilisateurs (Étudiants & Professeurs) ──
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  role TEXT CHECK (role IN ('student', 'teacher', 'admin')) DEFAULT 'student',
  filiere TEXT CHECK (filiere IN ('MP', 'MP*', 'TSI', 'Autre')) DEFAULT 'MP*',
  center TEXT NOT NULL DEFAULT 'CPGE Maroc',
  offer TEXT CHECK (offer IN ('pc', 'maths', 'integral')) DEFAULT 'pc',
  status TEXT CHECK (status IN ('pending', 'active', 'suspended')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  approved_by TEXT,
  notes TEXT
);

-- Index pour accélérer les recherches et filtres
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_offer ON public.profiles(offer);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ── 2. Table des Chapitres de Cours ──
CREATE TABLE IF NOT EXISTS public.chapters (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL, -- 'em', 'thermo', 'meca', 'optique', 'chimie', 'maths_algebre', etc.
  num INT NOT NULL,
  titre TEXT NOT NULL,
  description TEXT,
  badge TEXT DEFAULT 'Spé MP / MP*',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chapters_module ON public.chapters(module_id);

-- ── 3. Table des Séances de Cours & Replays ──
CREATE TABLE IF NOT EXISTS public.sessions (
  id TEXT PRIMARY KEY,
  chapter_id TEXT REFERENCES public.chapters(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  sous TEXT,
  support_url TEXT, -- Lien Google Drive du support PDF
  video_url TEXT,   -- Lien YouTube ou Drive de la vidéo
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_chapter ON public.sessions(chapter_id);

-- ── 4. Table des Travaux Dirigés (TDs) ──
CREATE TABLE IF NOT EXISTS public.exercises (
  id TEXT PRIMARY KEY,
  chapter_id TEXT REFERENCES public.chapters(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  sous TEXT,
  enonce_url TEXT, -- Lien Google Drive de l'Énoncé
  video_url TEXT,  -- Lien YouTube ou Drive de la résolution vidéo
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exercises_chapter ON public.exercises(chapter_id);

-- ── 5. Table des MULTI-CORRIGÉS (Plusieurs corrections possibles par TD) ──
CREATE TABLE IF NOT EXISTS public.exercise_corrections (
  id TEXT PRIMARY KEY,
  exercise_id TEXT REFERENCES public.exercises(id) ON DELETE CASCADE,
  titre TEXT NOT NULL, -- ex: 'Corrigé 1 : Méthode énergétique', 'Corrigé officiel rédigé'
  url TEXT NOT NULL,   -- Lien Google Drive du corrigé PDF ou lien vidéo
  type TEXT CHECK (type IN ('pdf', 'video')) DEFAULT 'pdf',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_corrections_exercise ON public.exercise_corrections(exercise_id);

-- ── 6. Table des Fiches de Synthèse & Formulaires ──
CREATE TABLE IF NOT EXISTS public.fiches (
  id TEXT PRIMARY KEY,
  chapter_id TEXT REFERENCES public.chapters(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  sous TEXT,
  url TEXT NOT NULL, -- Lien Google Drive du formulaire PDF
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fiches_chapter ON public.fiches(chapter_id);

-- ── 7. Sécurité Row Level Security (RLS) ──
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fiches ENABLE ROW LEVEL SECURITY;

-- Politiques de lecture seule sur le catalogue (les écritures passent par /api/content avec SUPABASE_SERVICE_ROLE_KEY)
-- Les tables privées (`profiles`, `professor_inbox`, `student_ai_threads`) n'ont AUCUNE politique anon/authenticated.
REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE
  public.chapters,
  public.sessions,
  public.exercises,
  public.exercise_corrections,
  public.fiches
FROM anon, authenticated;

DROP POLICY IF EXISTS "Public Read Chapters" ON public.chapters;
CREATE POLICY "Public Read Chapters" ON public.chapters
  FOR SELECT TO anon, authenticated
  USING (module_id IS NULL OR module_id NOT IN ('__ps_inbox__', '__ps_threads__'));

DROP POLICY IF EXISTS "Public Read Sessions" ON public.sessions;
CREATE POLICY "Public Read Sessions" ON public.sessions
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public Read Exercises" ON public.exercises;
CREATE POLICY "Public Read Exercises" ON public.exercises
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public Read Corrections" ON public.exercise_corrections;
CREATE POLICY "Public Read Corrections" ON public.exercise_corrections
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public Read Fiches" ON public.fiches;
CREATE POLICY "Public Read Fiches" ON public.fiches
  FOR SELECT TO anon, authenticated
  USING (true);

-- Activation du Temps Réel (Supabase Realtime) — idempotent si déjà activé
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'chapters',
    'sessions',
    'exercises',
    'exercise_corrections',
    'fiches'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;

-- ── 8. Boîte de réception Professeurs (Essais d'exercices & Signalements depuis le Tuteur IA) ──
CREATE TABLE IF NOT EXISTS public.professor_inbox (
  id TEXT PRIMARY KEY,
  pole TEXT CHECK (pole IN ('maths', 'pc')) NOT NULL,
  reason TEXT CHECK (reason IN ('essai', 'blocage', 'probleme')) NOT NULL DEFAULT 'blocage',
  status TEXT CHECK (status IN ('new', 'resolved')) NOT NULL DEFAULT 'new',
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_phone TEXT NOT NULL DEFAULT '',
  student_filiere TEXT NOT NULL DEFAULT 'CPGE',
  student_message TEXT NOT NULL,
  ai_summary TEXT,
  image_data_url TEXT,
  current_path TEXT,
  delivered_via TEXT NOT NULL DEFAULT 'inbox',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT,
  professor_replies JSONB NOT NULL DEFAULT '[]'::jsonb,
  student_unread BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_professor_inbox_pole_status ON public.professor_inbox(pole, status);
CREATE INDEX IF NOT EXISTS idx_professor_inbox_created ON public.professor_inbox(created_at DESC);

ALTER TABLE public.professor_inbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.professor_inbox FROM anon, authenticated;

-- ── 9. Synchronisation Cloud des Discussions Support PrépaSciences (PC + Mobile) ──
CREATE TABLE IF NOT EXISTS public.student_ai_threads (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  pole TEXT CHECK (pole IN ('maths', 'pc')) NOT NULL DEFAULT 'pc',
  title TEXT NOT NULL,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  has_professor_reply BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_ai_threads_email_updated
  ON public.student_ai_threads(user_email, updated_at DESC);

ALTER TABLE public.student_ai_threads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.student_ai_threads FROM anon, authenticated;

-- ── 10. Espace Personnel Étudiant par Chapitre (Maîtrise + Exercices à traiter + Notes) ──
CREATE TABLE IF NOT EXISTS public.student_chapter_workspace (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_email TEXT NOT NULL,
  track_id TEXT NOT NULL DEFAULT 'MP',
  chapter_id TEXT NOT NULL,
  mastery_level SMALLINT NOT NULL DEFAULT 0 CHECK (mastery_level >= 0 AND mastery_level <= 5),
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  free_notes TEXT NOT NULL DEFAULT '',
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  checked_notions JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_chapter_workspace UNIQUE (user_email, track_id, chapter_id)
);

ALTER TABLE public.student_chapter_workspace
  ADD COLUMN IF NOT EXISTS is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS checked_notions JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_scw_user_track
  ON public.student_chapter_workspace(user_email, track_id);

CREATE INDEX IF NOT EXISTS idx_scw_user_id
  ON public.student_chapter_workspace(user_id);

CREATE INDEX IF NOT EXISTS idx_scw_user_track_completed
  ON public.student_chapter_workspace(user_email, track_id, is_completed);

ALTER TABLE public.student_chapter_workspace ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.student_chapter_workspace FROM anon, authenticated;
