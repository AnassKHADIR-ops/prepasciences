-- ============================================================================
-- PRÉPASCIENCES CPGE — MIGRATION PÉRIODES D'ESSAI & RÉVOCATION AUTOMATIQUE
-- (100 % IDEMPOTENTE & SÛRE — Prête à exécuter dans Supabase → SQL Editor)
-- ============================================================================
-- Objectifs :
--   1. Ajouter les colonnes `trial_started_at`, `trial_expires_at`, `trial_days`
--      (et `revoked_at`) sur `public.profiles` + un index partiel sur les essais actifs.
--   2. Protéger ces colonnes (ainsi que `status`) via un trigger `BEFORE UPDATE`
--      afin qu'un étudiant ne puisse jamais prolonger ou modifier son essai.
--   3. Mettre à jour / créer les fonctions serveur (`SECURITY DEFINER`) :
--      - `is_approved_user(p_user_id UUID)`
--      - `expire_overdue_trials()`
--      - `sync_my_access_status()`
--      - `get_users_list()`
--      - `approve_user(p_user_id UUID)`
--      - `quick_approve_by_email(p_email TEXT)`
--      - `grant_trial_access(p_user_id UUID, p_days INTEGER)`
--      - `grant_trial_by_email(p_email TEXT, p_days INTEGER)`
--   4. Planifier `expire_overdue_trials()` toutes les 15 minutes via `pg_cron`
--      (bloc protégé : ne bloque jamais la migration si `pg_cron` n'est pas activé).
--   5. Préserver le verrouillage RLS strict sur `public.profiles`.
--
-- Note de compatibilité :
--   Le schéma `prepasciences` utilise `status IN ('pending', 'active', 'suspended')`.
--   - Compte actif permanent  : `status = 'active' AND trial_expires_at IS NULL`
--   - Compte en essai actif   : `status = 'active' AND trial_expires_at > now()`
--   - Essai expiré / révoqué  : `status = 'suspended'` + `revoked_at = trial_expires_at`
-- ============================================================================

BEGIN;

-- ── 1. Colonnes de gestion des essais sur `public.profiles` ─────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trial_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS trial_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS trial_days INTEGER,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;

-- Contrainte douce sur `trial_days` (1 à 365 jours lorsqu'elle est renseignée)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_trial_days_range_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_trial_days_range_check
      CHECK (trial_days IS NULL OR (trial_days >= 1 AND trial_days <= 365));
  END IF;
END $$;

-- Index partiel optimisé pour l'expiration automatique et la liste des essais actifs
CREATE INDEX IF NOT EXISTS idx_profiles_active_trials
  ON public.profiles (trial_expires_at)
  WHERE status = 'active' AND trial_expires_at IS NOT NULL;

-- ── 2. Trigger de protection des colonnes d'essai et de statut ────────────────
CREATE OR REPLACE FUNCTION public.protect_profile_trial_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_caller_role TEXT := NULL;
  v_is_privileged BOOLEAN := FALSE;
BEGIN
  -- Autoriser les opérations internes Postgres / Supabase Admin / service_role
  IF current_user IN ('postgres', 'supabase_admin', 'service_role')
     OR v_role = 'service_role'
     OR COALESCE(current_setting('app.allow_trial_mutation', true), '') = 'on' THEN
    v_is_privileged := TRUE;
  ELSIF auth.uid() IS NOT NULL THEN
    SELECT p.role INTO v_caller_role
    FROM public.profiles p
    WHERE p.id = auth.uid();
    IF v_caller_role IN ('admin', 'teacher') THEN
      v_is_privileged := TRUE;
    END IF;
  END IF;

  IF NOT v_is_privileged THEN
    IF NEW.trial_started_at IS DISTINCT FROM OLD.trial_started_at
       OR NEW.trial_expires_at IS DISTINCT FROM OLD.trial_expires_at
       OR NEW.trial_days IS DISTINCT FROM OLD.trial_days
       OR NEW.revoked_at IS DISTINCT FROM OLD.revoked_at
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Modification non autorisée des champs de contrôle d''accès ou de période d''essai.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_trial_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_trial_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_trial_columns();

-- ── 3. Helper RLS / Auth : is_approved_user() ───────────────────────────────
CREATE OR REPLACE FUNCTION public.is_approved_user(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = p_user_id
      AND (
        p.role IN ('admin', 'teacher')
        OR (
          p.status = 'active'
          AND (p.trial_expires_at IS NULL OR p.trial_expires_at > now())
        )
      )
  );
$$;

-- ── 4. Expiration automatique globale : expire_overdue_trials() ─────────────
CREATE OR REPLACE FUNCTION public.expire_overdue_trials()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER := 0;
BEGIN
  PERFORM set_config('app.allow_trial_mutation', 'on', true);

  UPDATE public.profiles
  SET
    status = 'suspended',
    revoked_at = COALESCE(trial_expires_at, now()),
    approved_at = NULL,
    approved_by = NULL
  WHERE role = 'student'
    AND status = 'active'
    AND trial_expires_at IS NOT NULL
    AND trial_expires_at <= now();

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- ── 5. Auto-synchronisation à l'ouverture de session : sync_my_access_status()
CREATE OR REPLACE FUNCTION public.sync_my_access_status(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.profiles%ROWTYPE;
  v_expired BOOLEAN := FALSE;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_user_id');
  END IF;

  -- Un utilisateur authentifié standard ne peut synchroniser que son propre profil
  IF current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Accès refusé.';
  END IF;

  SELECT * INTO v_row
  FROM public.profiles
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  IF v_row.role = 'student'
     AND v_row.status = 'active'
     AND v_row.trial_expires_at IS NOT NULL
     AND v_row.trial_expires_at <= now() THEN
    PERFORM set_config('app.allow_trial_mutation', 'on', true);
    UPDATE public.profiles
    SET
      status = 'suspended',
      revoked_at = v_row.trial_expires_at,
      approved_at = NULL,
      approved_by = NULL
    WHERE id = p_user_id
    RETURNING * INTO v_row;
    v_expired := TRUE;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'id', v_row.id,
    'status', v_row.status,
    'expired', v_expired,
    'trial_started_at', v_row.trial_started_at,
    'trial_expires_at', v_row.trial_expires_at,
    'trial_days', v_row.trial_days,
    'revoked_at', v_row.revoked_at,
    'is_trial', (v_row.status = 'active' AND v_row.trial_expires_at IS NOT NULL AND v_row.trial_expires_at > now())
  );
END;
$$;

-- ── 6. Liste admin des comptes actifs uniquement : get_users_list() ─────────
CREATE OR REPLACE FUNCTION public.get_users_list()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role TEXT := NULL;
  v_is_privileged BOOLEAN := FALSE;
  v_result JSONB;
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role')
     OR COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role' THEN
    v_is_privileged := TRUE;
  ELSIF auth.uid() IS NOT NULL THEN
    SELECT p.role INTO v_caller_role FROM public.profiles p WHERE p.id = auth.uid();
    IF v_caller_role IN ('admin', 'teacher') THEN
      v_is_privileged := TRUE;
    END IF;
  END IF;

  IF NOT v_is_privileged THEN
    RAISE EXCEPTION 'Accès réservé aux professeurs et administrateurs.';
  END IF;

  -- Expiration automatique systématique avant de renvoyer la liste
  PERFORM public.expire_overdue_trials();

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'full_name', p.full_name,
        'email', p.email,
        'phone', p.phone,
        'role', p.role,
        'filiere', p.filiere,
        'center', p.center,
        'offer', p.offer,
        'status', p.status,
        'created_at', p.created_at,
        'approved_at', p.approved_at,
        'approved_by', p.approved_by,
        'trial_started_at', p.trial_started_at,
        'trial_expires_at', p.trial_expires_at,
        'trial_days', p.trial_days,
        'revoked_at', p.revoked_at,
        'is_trial', (p.role = 'student' AND p.trial_expires_at IS NOT NULL AND p.trial_expires_at > now())
      )
      ORDER BY
        CASE
          WHEN p.status = 'pending' THEN 0
          WHEN p.status = 'active' AND p.trial_expires_at IS NOT NULL AND p.trial_expires_at > now() THEN 1
          WHEN p.status = 'active' THEN 2
          ELSE 3
        END ASC,
        p.trial_expires_at ASC NULLS LAST,
        p.created_at DESC
    ),
    '[]'::jsonb
  )
  INTO v_result
  FROM public.profiles p
  WHERE COALESCE(p.notes, '') NOT LIKE '%"deleted":true%';

  RETURN v_result;
END;
$$;

-- ── 7. Promotion en accès permanent : approve_user() & quick_approve_by_email()
CREATE OR REPLACE FUNCTION public.approve_user(
  p_user_id UUID,
  p_approved_by TEXT DEFAULT 'Professeur CPGE'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role TEXT := NULL;
  v_row public.profiles%ROWTYPE;
BEGIN
  IF current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    SELECT p.role INTO v_caller_role FROM public.profiles p WHERE p.id = auth.uid();
    IF v_caller_role IS NULL OR v_caller_role NOT IN ('admin', 'teacher') THEN
      RAISE EXCEPTION 'Accès réservé aux professeurs et administrateurs.';
    END IF;
  END IF;

  PERFORM set_config('app.allow_trial_mutation', 'on', true);

  UPDATE public.profiles
  SET
    status = 'active',
    approved_at = now(),
    approved_by = COALESCE(NULLIF(TRIM(p_approved_by), ''), 'Professeur CPGE'),
    trial_started_at = NULL,
    trial_expires_at = NULL,
    trial_days = NULL,
    revoked_at = NULL
  WHERE id = p_user_id
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Utilisateur introuvable.';
  END IF;

  RETURN jsonb_build_object(
    'id', v_row.id,
    'email', v_row.email,
    'full_name', v_row.full_name,
    'status', v_row.status,
    'trial_started_at', v_row.trial_started_at,
    'trial_expires_at', v_row.trial_expires_at,
    'trial_days', v_row.trial_days,
    'is_trial', false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.quick_approve_by_email(
  p_email TEXT,
  p_approved_by TEXT DEFAULT 'Professeur CPGE'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_email TEXT := lower(trim(COALESCE(p_email, '')));
  v_user_id UUID;
BEGIN
  IF v_clean_email = '' THEN
    RAISE EXCEPTION 'Adresse email requise.';
  END IF;

  SELECT id INTO v_user_id
  FROM public.profiles
  WHERE lower(email) = v_clean_email
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Aucun profil trouvé pour cet email : %', v_clean_email;
  END IF;

  RETURN public.approve_user(v_user_id, p_approved_by);
END;
$$;

-- ── 8. Attribution / Modification d'une période d'essai (1–365 jours) ──────
CREATE OR REPLACE FUNCTION public.grant_trial_access(
  p_user_id UUID,
  p_days INTEGER,
  p_approved_by TEXT DEFAULT 'Professeur CPGE'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role TEXT := NULL;
  v_now TIMESTAMPTZ := now();
  v_expires TIMESTAMPTZ;
  v_row public.profiles%ROWTYPE;
BEGIN
  IF current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    SELECT p.role INTO v_caller_role FROM public.profiles p WHERE p.id = auth.uid();
    IF v_caller_role IS NULL OR v_caller_role NOT IN ('admin', 'teacher') THEN
      RAISE EXCEPTION 'Accès réservé aux professeurs et administrateurs.';
    END IF;
  END IF;

  IF p_days IS NULL OR p_days < 1 OR p_days > 365 THEN
    RAISE EXCEPTION 'La durée d''essai doit être comprise entre 1 et 365 jours.';
  END IF;

  v_expires := v_now + make_interval(days => p_days);

  PERFORM set_config('app.allow_trial_mutation', 'on', true);

  UPDATE public.profiles
  SET
    status = 'active',
    approved_at = v_now,
    approved_by = COALESCE(NULLIF(TRIM(p_approved_by), ''), 'Professeur CPGE'),
    trial_started_at = v_now,
    trial_expires_at = v_expires,
    trial_days = p_days,
    revoked_at = NULL
  WHERE id = p_user_id
    AND role = 'student'
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Étudiant introuvable.';
  END IF;

  RETURN jsonb_build_object(
    'id', v_row.id,
    'email', v_row.email,
    'full_name', v_row.full_name,
    'status', v_row.status,
    'trial_started_at', v_row.trial_started_at,
    'trial_expires_at', v_row.trial_expires_at,
    'trial_days', v_row.trial_days,
    'is_trial', true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.grant_trial_by_email(
  p_email TEXT,
  p_days INTEGER,
  p_approved_by TEXT DEFAULT 'Professeur CPGE'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_email TEXT := lower(trim(COALESCE(p_email, '')));
  v_user_id UUID;
BEGIN
  IF v_clean_email = '' THEN
    RAISE EXCEPTION 'Adresse email requise.';
  END IF;

  SELECT id INTO v_user_id
  FROM public.profiles
  WHERE lower(email) = v_clean_email
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Aucun profil trouvé pour cet email : %', v_clean_email;
  END IF;

  RETURN public.grant_trial_access(v_user_id, p_days, p_approved_by);
END;
$$;

-- ── 9. Permissions RPC strictes ─────────────────────────────────────────────
REVOKE ALL ON FUNCTION public.protect_profile_trial_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.expire_overdue_trials() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_users_list() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.approve_user(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.quick_approve_by_email(TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.grant_trial_access(UUID, INTEGER, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.grant_trial_by_email(TEXT, INTEGER, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sync_my_access_status(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_approved_user(UUID) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_approved_user(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.sync_my_access_status(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.expire_overdue_trials() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_users_list() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.approve_user(UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.quick_approve_by_email(TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.grant_trial_access(UUID, INTEGER, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.grant_trial_by_email(TEXT, INTEGER, TEXT) TO authenticated, service_role;

-- ── 10. Planification optionnelle pg_cron (toutes les 15 minutes) ───────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    BEGIN
      PERFORM cron.unschedule('expire-overdue-trials-15m');
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
    PERFORM cron.schedule(
      'expire-overdue-trials-15m',
      '*/15 * * * *',
      'SELECT public.expire_overdue_trials();'
    );
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

COMMIT;

-- ============================================================================
-- VÉRIFICATION RAPIDE (affiche les colonnes ajoutées et l'index des essais)
-- ============================================================================
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'profiles'
  AND column_name IN ('trial_started_at', 'trial_expires_at', 'trial_days', 'revoked_at')
ORDER BY column_name;
