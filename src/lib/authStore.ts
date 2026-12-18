"use client";

import {
  UserProfile,
  StudentStatus,
  StudentOffer,
  ProfileNotesMeta,
  ServerSecurityStatus,
} from "@/types/auth";
import type { TrackId } from "@/lib/tracks";
import { isTrialExpired } from "@/lib/trials";

const LEGACY_USERS_KEY_V1 = "prepasciences_users_db";
const LEGACY_USERS_KEY_V2 = "prepasciences_users_db_v2";
const SESSION_KEY = "prepasciences_session_user";
const TEACHER_VIEW_MODE_KEY = "prepasciences_teacher_view_mode";

export function parseNotesMeta(notesStr?: string | null): ProfileNotesMeta {
  if (!notesStr) return {};
  try {
    const parsed = JSON.parse(notesStr);
    if (typeof parsed === "object" && parsed !== null) {
      return parsed;
    }
  } catch {
    return { rawNotes: notesStr };
  }
  return { rawNotes: notesStr };
}

export function stringifyNotesMeta(meta: ProfileNotesMeta): string {
  return JSON.stringify(meta);
}

function sanitizeClientProfile(user: UserProfile): UserProfile {
  const expiredTrial =
    user.role === "student" &&
    user.status === "active" &&
    isTrialExpired(user.trialExpiresAt);
  const status: StudentStatus = expiredTrial ? "suspended" : user.status;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    filiere: user.filiere,
    center: user.center,
    offer: user.offer,
    status,
    createdAt: user.createdAt,
    approvedAt: expiredTrial ? undefined : user.approvedAt,
    approvedBy: expiredTrial ? undefined : user.approvedBy,
    trialStartedAt: user.trialStartedAt,
    trialExpiresAt: user.trialExpiresAt,
    trialDays: user.trialDays,
    revokedAt: expiredTrial ? user.trialExpiresAt : user.revokedAt,
    isTrial:
      user.role === "student" &&
      status === "active" &&
      Boolean(user.trialExpiresAt) &&
      !expiredTrial,
    notes: user.notes,
  };
}

export function clearUsersCache(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LEGACY_USERS_KEY_V1);
    localStorage.removeItem(LEGACY_USERS_KEY_V2);
  } catch {
    // Ignore
  }
}

export function getCurrentSession(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed || !parsed.email) return null;
    const safe = sanitizeClientProfile(parsed);
    if (safe.role === "student" && (safe.status !== "active" || isTrialExpired(safe.trialExpiresAt))) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return safe;
  } catch {
    return null;
  }
}

export function setCurrentSession(user: UserProfile | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sanitizeClientProfile(user)));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

export function getTeacherViewMode(): "teacher" | "preview-student" {
  if (typeof window === "undefined") return "teacher";
  try {
    const mode = localStorage.getItem(TEACHER_VIEW_MODE_KEY);
    return mode === "preview-student" ? "preview-student" : "teacher";
  } catch {
    return "teacher";
  }
}

export function setTeacherViewMode(mode: "teacher" | "preview-student"): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TEACHER_VIEW_MODE_KEY, mode);
  } catch {
    // Ignore
  }
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ── Vérification de la session serveur (Cookie HttpOnly signé HMAC-SHA256) ──
export async function fetchServerSession(): Promise<{
  user: UserProfile | null;
  securityStatus?: ServerSecurityStatus;
}> {
  try {
    const res = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await parseJsonSafe<{
      user?: UserProfile | null;
      securityStatus?: ServerSecurityStatus;
    }>(res);
    const user = data?.user ? sanitizeClientProfile(data.user) : null;
    setCurrentSession(user);
    return { user, securityStatus: data?.securityStatus };
  } catch {
    return { user: null };
  }
}

// ── Authentification : Connexion serveur (pose le cookie HttpOnly) ──
export async function loginUserAsync(
  identifier: string,
  pass?: string
): Promise<{
  success: boolean;
  user?: UserProfile;
  securityStatus?: ServerSecurityStatus;
  error?: string;
}> {
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ identifier, password: pass || "" }),
    });
    const data = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      securityStatus?: ServerSecurityStatus;
      error?: string;
    }>(res);

    if (data?.success && data.user) {
      const safeUser = sanitizeClientProfile(data.user);
      setCurrentSession(safeUser);
      clearUsersCache();
      return {
        success: true,
        user: safeUser,
        securityStatus: data.securityStatus,
      };
    }

    return {
      success: false,
      user: data?.user ? sanitizeClientProfile(data.user) : undefined,
      error: data?.error || "Impossible de vous connecter. Vérifiez vos identifiants.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la connexion au serveur.",
    };
  }
}

export async function logoutUserAsync(): Promise<void> {
  setCurrentSession(null);
  clearUsersCache();
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    // Ignore
  }
}

// ── Inscription étudiant (mot de passe haché en scrypt côté serveur) ──
export async function registerUserAsync(data: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  offer?: StudentOffer;
  filiere?: TrackId;
  center?: string;
  resourceRequested?: string;
}): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(data),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      error?: string;
    }>(res);

    if (payload?.success && payload.user) {
      return { success: true, user: sanitizeClientProfile(payload.user) };
    }
    return {
      success: false,
      error: payload?.error || "Impossible d'enregistrer votre demande. Veuillez réessayer.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de l'inscription.",
    };
  }
}

// ── Administration : Liste des étudiants (protégée par cookie admin HttpOnly) ──
export async function fetchAdminStudents(): Promise<{
  success: boolean;
  students: UserProfile[];
  securityStatus?: ServerSecurityStatus;
  error?: string;
}> {
  try {
    const res = await fetch("/api/admin/students", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await parseJsonSafe<{
      success?: boolean;
      students?: UserProfile[];
      securityStatus?: ServerSecurityStatus;
      error?: string;
    }>(res);

    if (res.ok && data?.success) {
      return {
        success: true,
        students: (data.students || []).map(sanitizeClientProfile),
        securityStatus: data.securityStatus,
      };
    }

    return {
      success: false,
      students: [],
      securityStatus: data?.securityStatus,
      error: data?.error || "Accès administrateur requis.",
    };
  } catch {
    return {
      success: false,
      students: [],
      error: "Erreur réseau lors du chargement des étudiants.",
    };
  }
}

// ── Administration : Ajout manuel d'un étudiant ──
export async function registerStudentAsync(data: {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  filiere?: TrackId;
  center?: string;
  offer?: StudentOffer;
  notes?: string;
  resourceRequested?: string;
  activateImmediately?: boolean;
  trialDays?: number;
}): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  try {
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(data),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      error?: string;
    }>(res);

    if (res.ok && payload?.success && payload.user) {
      return { success: true, user: sanitizeClientProfile(payload.user) };
    }
    return {
      success: false,
      error: payload?.error || "Impossible d'ajouter cet étudiant.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de l'ajout de l'étudiant.",
    };
  }
}

// ── Administration : Valider / Suspendre / Réactiver un étudiant ──
export async function updateStudentStatus(
  studentId: string,
  newStatus: StudentStatus
): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  try {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(studentId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "status", status: newStatus }),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      error?: string;
    }>(res);
    if (res.ok && payload?.success) {
      return {
        success: true,
        user: payload.user ? sanitizeClientProfile(payload.user) : undefined,
      };
    }
    return {
      success: false,
      error: payload?.error || "Impossible de mettre à jour le statut.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la mise à jour du statut.",
    };
  }
}

// ── Administration : Passer un étudiant en période d'essai / modifier la durée ──
export async function grantStudentTrial(
  studentId: string,
  trialDays: number
): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  try {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(studentId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "trial", trialDays }),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      error?: string;
    }>(res);
    if (res.ok && payload?.success) {
      return {
        success: true,
        user: payload.user ? sanitizeClientProfile(payload.user) : undefined,
      };
    }
    return {
      success: false,
      error: payload?.error || "Impossible d'appliquer la période d'essai.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la mise à jour de l'essai.",
    };
  }
}

// ── Administration : Validation rapide par email (Permanent ou Essai) ──
export async function quickApproveOrAddStudent(data: {
  email: string;
  fullName?: string;
  phone?: string;
  offer?: StudentOffer;
  mode?: "permanent" | "trial";
  trialDays?: number;
}): Promise<{ success: boolean; user?: UserProfile; message: string }> {
  try {
    const res = await fetch("/api/admin/students/quick-approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(data),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      user?: UserProfile;
      message?: string;
      error?: string;
    }>(res);

    if (res.ok && payload?.success) {
      return {
        success: true,
        user: payload.user ? sanitizeClientProfile(payload.user) : undefined,
        message: payload.message || "Accès validé avec succès !",
      };
    }
    return {
      success: false,
      message: payload?.message || payload?.error || "Impossible de valider cet étudiant.",
    };
  } catch {
    return {
      success: false,
      message: "Erreur réseau lors de la validation rapide.",
    };
  }
}

// ── Administration : Réinitialiser le mot de passe d'un étudiant ──
export async function adminSetStudentPassword(
  studentId: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(studentId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "password", newPassword }),
    });
    const payload = await parseJsonSafe<{ success?: boolean; error?: string }>(res);
    if (res.ok && payload?.success) {
      return { success: true };
    }
    return {
      success: false,
      error: payload?.error || "Impossible de modifier le mot de passe.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la modification du mot de passe.",
    };
  }
}

// ── Administration : Suppression définitive d'un étudiant ──
export async function deleteStudent(
  studentId: string
): Promise<{ success: boolean; mode?: "hard" | "soft" | "local"; error?: string }> {
  try {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(studentId)}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      mode?: "hard" | "soft" | "local";
      error?: string;
    }>(res);

    if (res.ok && payload?.success) {
      return { success: true, mode: payload.mode };
    }
    return {
      success: false,
      error: payload?.error || "La suppression n'a pas pu être confirmée.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la suppression.",
    };
  }
}

// ── Récupération de mot de passe étudiant (côté serveur) ──
export async function requestPasswordReset(email: string): Promise<{
  success: boolean;
  code?: string;
  student?: UserProfile;
  error?: string;
}> {
  try {
    const res = await fetch("/api/auth/reset-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ email }),
    });
    const payload = await parseJsonSafe<{
      success?: boolean;
      code?: string;
      student?: UserProfile;
      error?: string;
    }>(res);

    if (res.ok && payload?.success) {
      return {
        success: true,
        code: payload.code,
        student: payload.student ? sanitizeClientProfile(payload.student) : undefined,
      };
    }
    return {
      success: false,
      error: payload?.error || "Impossible de générer le code pour cette adresse.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la génération du code.",
    };
  }
}

export async function resetPasswordWithCode(
  email: string,
  code: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch("/api/auth/reset-confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ email, code, newPassword }),
    });
    const payload = await parseJsonSafe<{ success?: boolean; error?: string }>(res);
    if (res.ok && payload?.success) {
      return { success: true };
    }
    return {
      success: false,
      error: payload?.error || "Code incorrect ou expiré.",
    };
  } catch {
    return {
      success: false,
      error: "Erreur réseau lors de la réinitialisation du mot de passe.",
    };
  }
}
