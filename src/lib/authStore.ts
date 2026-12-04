"use client";

import { UserProfile, UserRole, StudentStatus, StudentOffer, ProfileNotesMeta } from "@/types/auth";
import { supabase } from "./supabase";

const USERS_KEY = "prepasciences_users_db_v2";
const LEGACY_USERS_KEY = "prepasciences_users_db";
const SESSION_KEY = "prepasciences_session_user";
const TEACHER_VIEW_MODE_KEY = "prepasciences_teacher_view_mode";

const ADMIN_EMAILS = new Set<string>([
  "anass.khadir@usmba.ac.ma",
  "eddams@prepasciences.ma",
  "khadir@prepasciences.ma",
]);

export function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ── Utilitaires pour le stockage structuré de métadonnées dans la colonne notes ──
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

export function isProfileDeleted(profile: { notes?: string | null }): boolean {
  return Boolean(parseNotesMeta(profile.notes).deleted);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.has(email.trim().toLowerCase());
}

/**
 * Nettoie l'objet de session avant stockage local (ne jamais exposer le mot de passe dans SESSION_KEY).
 */
function sanitizeSessionUser(user: UserProfile): UserProfile {
  const safeCopy: UserProfile = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: isAdminEmail(user.email) ? "admin" : user.role,
    filiere: user.filiere,
    center: user.center,
    offer: user.offer,
    status: isAdminEmail(user.email) ? "active" : user.status,
    createdAt: user.createdAt,
    approvedAt: user.approvedAt,
    approvedBy: user.approvedBy,
  };
  return safeCopy;
}

/**
 * Comptes administrateurs / professeurs CPGE uniquement (aucun étudiant codé en dur pour la confidentialité).
 */
export const INITIAL_USERS: UserProfile[] = [
  {
    id: "00000000-0000-0000-0000-000000000000",
    email: "anass.khadir@usmba.ac.ma",
    fullName: "Pr. Anass KHADIR",
    password: "admin",
    phone: "+212659041407",
    role: "admin",
    filiere: "MP*",
    center: "Centre CPGE ERRAZI — El Jadida",
    offer: "integral",
    status: "active",
    createdAt: "2026-09-01T08:00:00Z",
    notes: JSON.stringify({ pwd: "admin" }),
  },
  {
    id: "00000000-0000-0000-0000-000000000001",
    email: "eddams@prepasciences.ma",
    fullName: "Pr. Hassan EDDAMS",
    password: "eddams",
    phone: "+212721729799",
    role: "admin",
    filiere: "MP*",
    center: "CPGE Lycée Moulay Abdellah- Safi",
    offer: "pc",
    status: "active",
    createdAt: "2026-09-01T08:00:00Z",
    notes: JSON.stringify({ pwd: "eddams" }),
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    email: "khadir@prepasciences.ma",
    fullName: "Pr. Anass KHADIR",
    password: "admin",
    phone: "+212659041407",
    role: "admin",
    filiere: "MP*",
    center: "Centre CPGE ERRAZI — El Jadida",
    offer: "maths",
    status: "active",
    createdAt: "2026-09-01T08:00:00Z",
    notes: JSON.stringify({ pwd: "admin" }),
  },
];

interface SupabaseProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: string;
  filiere?: string | null;
  center?: string | null;
  offer?: string | null;
  status: string;
  created_at?: string | null;
  approved_at?: string | null;
  approved_by?: string | null;
  notes?: string | null;
}

function mapSupabaseRowToProfile(row: SupabaseProfileRow): UserProfile {
  const meta = parseNotesMeta(row.notes);
  const admin = isAdminEmail(row.email);
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name || row.email.split("@")[0],
    phone: row.phone || "+212600000000",
    role: admin ? "admin" : ((row.role as UserRole) || "student"),
    filiere: (row.filiere as UserProfile["filiere"]) || "MP*",
    center: row.center || "CPGE Maroc",
    offer: (row.offer as StudentOffer) || "pc",
    status: admin ? "active" : ((row.status as StudentStatus) || "pending"),
    createdAt: row.created_at || new Date().toISOString(),
    approvedAt: row.approved_at || undefined,
    approvedBy: row.approved_by || undefined,
    notes: row.notes || undefined,
    password: meta.pwd || undefined,
  };
}

export function clearUsersCache(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem(LEGACY_USERS_KEY);
  } catch {
    // Ignore
  }
}

export function getUsersDB(): UserProfile[] {
  if (typeof window === "undefined") return INITIAL_USERS;
  try {
    // Nettoyage de l'ancienne clé legacy (v1) qui contenait des comptes de démonstration
    if (localStorage.getItem(LEGACY_USERS_KEY) !== null) {
      localStorage.removeItem(LEGACY_USERS_KEY);
    }

    const raw = localStorage.getItem(USERS_KEY);
    const parsed: UserProfile[] = raw ? JSON.parse(raw) : [];
    const users: UserProfile[] = Array.isArray(parsed)
      ? parsed.filter((u) => u && u.email && !isProfileDeleted(u))
      : [];

    let changed = !raw || users.length !== (Array.isArray(parsed) ? parsed.length : 0);

    // Garantir uniquement la présence des comptes administrateurs (jamais de ré-injection d'étudiants supprimés)
    INITIAL_USERS.forEach((initUser) => {
      const idx = users.findIndex((u) => u.email.toLowerCase() === initUser.email.toLowerCase());
      if (idx === -1) {
        users.unshift({ ...initUser });
        changed = true;
      } else {
        if (users[idx].role !== "admin" || users[idx].status !== "active") {
          users[idx].role = "admin";
          users[idx].status = "active";
          changed = true;
        }
        if (!users[idx].password) {
          users[idx].password = initUser.password;
          changed = true;
        }
      }
    });

    users.forEach((u) => {
      if (!u.password && u.notes) {
        const meta = parseNotesMeta(u.notes);
        if (meta.pwd) {
          u.password = meta.pwd;
          changed = true;
        }
      }
    });

    if (changed) {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    return users;
  } catch {
    return INITIAL_USERS.map((u) => ({ ...u }));
  }
}

export function saveUsersDB(users: UserProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    const clean = users.filter((u) => u && !isProfileDeleted(u));
    localStorage.setItem(USERS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore
  }
}

export function getCurrentSession(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user: UserProfile = JSON.parse(raw);
    if (isAdminEmail(user.email)) {
      user.role = "admin";
      user.status = "active";
    }
    return sanitizeSessionUser(user);
  } catch {
    return null;
  }
}

export function setCurrentSession(user: UserProfile | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sanitizeSessionUser(user)));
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

/**
 * Requête ciblée sur un seul email (ne télécharge jamais la liste des autres étudiants).
 */
async function fetchSingleProfileByEmail(email: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const cleanEmail = email.trim().toLowerCase();
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", cleanEmail)
      .maybeSingle();
    if (error || !data) return null;
    return mapSupabaseRowToProfile(data as SupabaseProfileRow);
  } catch {
    return null;
  }
}

function resolveAdminShortcut(cleanId: string, users: UserProfile[]): UserProfile | undefined {
  if (
    cleanId === "anass.khadir@usmba.ac.ma" ||
    cleanId === "khadir" ||
    cleanId === "khadir@prepasciences.ma" ||
    cleanId === "+212659041407"
  ) {
    return (
      users.find((u) => u.email.toLowerCase() === "anass.khadir@usmba.ac.ma") ||
      users.find((u) => u.email.toLowerCase() === "khadir@prepasciences.ma") ||
      INITIAL_USERS[0]
    );
  }
  if (
    cleanId === "eddams" ||
    cleanId === "eddams@prepasciences.ma" ||
    cleanId === "+212721729799"
  ) {
    return (
      users.find((u) => u.email.toLowerCase() === "eddams@prepasciences.ma") ||
      INITIAL_USERS[1]
    );
  }
  return undefined;
}

function finalizeLoginCheck(
  user: UserProfile | undefined,
  cleanPass: string,
  persistFn?: (u: UserProfile) => void
): { success: boolean; user?: UserProfile; error?: string } {
  if (!user || isProfileDeleted(user)) {
    return {
      success: false,
      error: "Identifiant introuvable. Avez-vous créé votre compte sur la plateforme ?",
    };
  }

  if (isAdminEmail(user.email) || user.role === "admin") {
    user.role = "admin";
    user.status = "active";
  }

  const userEffectivePass = user.password || (user.notes ? parseNotesMeta(user.notes).pwd : undefined);

  if (userEffectivePass) {
    if (!cleanPass) {
      return {
        success: false,
        error: "Veuillez renseigner votre mot de passe.",
      };
    }
    if (userEffectivePass !== cleanPass) {
      return {
        success: false,
        error: "Mot de passe incorrect. Vous pouvez utiliser le lien « Mot de passe oublié ? » pour le réinitialiser.",
      };
    }
  } else if (cleanPass) {
    user.password = cleanPass;
    const meta = parseNotesMeta(user.notes);
    meta.pwd = cleanPass;
    user.notes = stringifyNotesMeta(meta);
    persistFn?.(user);
  }

  if (user.status === "suspended") {
    return {
      success: false,
      user: sanitizeSessionUser(user),
      error: "Votre accès a été suspendu. Veuillez contacter vos professeurs via WhatsApp.",
    };
  }

  if (user.status === "pending" && user.role !== "admin" && user.role !== "teacher") {
    return {
      success: false,
      user: sanitizeSessionUser(user),
      error:
        "Votre compte est actuellement en attente de validation par vos professeurs. Vous pouvez également cliquer sur « Contacter le Professeur » pour accélérer l'activation.",
    };
  }

  const safeUser = sanitizeSessionUser(user);
  setCurrentSession(safeUser);
  // Si c'est un étudiant, ne pas conserver de liste d'autres étudiants dans le cache local
  if (safeUser.role === "student") {
    clearUsersCache();
  }
  return { success: true, user: safeUser };
}

// ── Authentification : Connexion Temps Réel (vérifie le statut validé en direct dans Supabase) ──
export async function loginUserAsync(
  identifier: string,
  pass?: string
): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = (pass || "").trim();
  const users = getUsersDB();

  // 1. Connexion instantanée pour les comptes administrateurs / professeurs
  const adminMatch = resolveAdminShortcut(cleanId, users);
  if (adminMatch) {
    return finalizeLoginCheck({ ...adminMatch }, cleanPass);
  }

  // 2. Pour les étudiants : vérification directe ciblée sur Supabase (statut à jour à la seconde près!)
  let remoteUser: UserProfile | null = null;
  if (supabase && cleanId.includes("@")) {
    remoteUser = await fetchSingleProfileByEmail(cleanId);
    if (remoteUser && isProfileDeleted(remoteUser)) {
      return {
        success: false,
        error: "Identifiant introuvable. Avez-vous créé votre compte sur la plateforme ?",
      };
    }
  }

  const localUser = users.find(
    (u) =>
      u.email.toLowerCase() === cleanId ||
      (u.phone && u.phone.replace(/[\s-]/g, "") === cleanId.replace(/[\s-]/g, ""))
  );

  const effectiveUser = remoteUser
    ? {
        ...remoteUser,
        password: remoteUser.password || localUser?.password,
      }
    : localUser
    ? { ...localUser }
    : undefined;

  return finalizeLoginCheck(effectiveUser, cleanPass, (updatedUser) => {
    if (supabase) {
      supabase
        .from("profiles")
        .update({ notes: updatedUser.notes })
        .eq("id", updatedUser.id)
        .then(({ error }) => {
          if (error) console.error("Erreur sauvegarde mot de passe initial:", error);
        });
    }
  });
}

// Fallback synchrone conservé pour compatibilité
export function loginUser(
  identifier: string,
  pass?: string
): { success: boolean; user?: UserProfile; error?: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = (pass || "").trim();
  const users = getUsersDB();

  const user =
    resolveAdminShortcut(cleanId, users) ||
    users.find(
      (u) =>
        u.email.toLowerCase() === cleanId ||
        (u.phone && u.phone.replace(/[\s-]/g, "") === cleanId.replace(/[\s-]/g, ""))
    );

  return finalizeLoginCheck(user ? { ...user } : undefined, cleanPass, (updatedUser) => {
    const idx = users.findIndex((u) => u.id === updatedUser.id);
    if (idx !== -1) {
      users[idx] = updatedUser;
      saveUsersDB(users);
    }
  });
}

// ── Authentification : Inscription Simplifiée avec Persistance Cloud Vérifiée ──
export async function registerUserAsync(data: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  offer?: StudentOffer;
  filiere?: "MP" | "MP*" | "TSI" | "Autre";
  center?: string;
  resourceRequested?: string;
}): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  const cleanEmail = data.email.trim().toLowerCase();
  const cleanName = data.fullName.trim();
  const cleanPassword = data.password.trim();
  const rawPhone = (data.phone || "").trim();
  const cleanPhone = rawPhone.length > 3 ? rawPhone : "+212600000000";

  if (!cleanName || !cleanEmail || !cleanPassword) {
    return {
      success: false,
      error: "Veuillez renseigner votre nom, adresse email et mot de passe.",
    };
  }

  if (cleanPassword.length < 4) {
    return {
      success: false,
      error: "Le mot de passe doit comporter au moins 4 caractères.",
    };
  }

  const users = getUsersDB();
  const remoteExisting = await fetchSingleProfileByEmail(cleanEmail);
  const localExisting = users.find((u) => u.email.toLowerCase() === cleanEmail);

  // Bloquer uniquement si un compte ACTIF / NON SUPPRIMÉ existe déjà
  if ((remoteExisting && !isProfileDeleted(remoteExisting)) || (localExisting && !isProfileDeleted(localExisting))) {
    return {
      success: false,
      error: "Un compte existe déjà avec cette adresse email. Veuillez vous connecter.",
    };
  }

  const admin = isAdminEmail(cleanEmail);
  const role: UserRole = admin ? "admin" : "student";
  const status: StudentStatus = admin ? "active" : "pending";
  const nowIso = new Date().toISOString();

  const notesMeta: ProfileNotesMeta = {
    pwd: cleanPassword,
    resourceRequested: data.resourceRequested || undefined,
  };
  const notesString = stringifyNotesMeta(notesMeta);

  // Si un ancien compte supprimé portait le même email en base, réutiliser son ID proprement
  const targetId = remoteExisting?.id || generateUUID();

  const newUser: UserProfile = {
    id: targetId,
    email: cleanEmail,
    fullName: cleanName,
    password: cleanPassword,
    phone: cleanPhone,
    role,
    status,
    filiere: data.filiere || "MP*",
    center: data.center?.trim() || "CPGE Maroc",
    offer: data.offer || "pc",
    createdAt: nowIso,
    notes: notesString,
  };

  if (supabase) {
    if (remoteExisting) {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: newUser.fullName,
          phone: newUser.phone,
          role: newUser.role,
          status: newUser.status,
          filiere: newUser.filiere,
          center: newUser.center,
          offer: newUser.offer,
          approved_at: null,
          approved_by: null,
          notes: notesString,
        })
        .eq("id", targetId);
      if (error) {
        console.error("Erreur ré-inscription Supabase:", error);
        return {
          success: false,
          error: "Impossible d'enregistrer votre demande sur le serveur. Veuillez réessayer.",
        };
      }
    } else {
      const { error } = await supabase.from("profiles").insert([
        {
          id: newUser.id,
          full_name: newUser.fullName,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          status: newUser.status,
          filiere: newUser.filiere,
          center: newUser.center,
          offer: newUser.offer,
          notes: notesString,
        },
      ]);
      if (error) {
        console.error("Erreur inscription Supabase:", error);
        return {
          success: false,
          error: "Impossible d'enregistrer votre demande sur le serveur. Veuillez réessayer.",
        };
      }
    }
  }

  // Mettre à jour le cache local uniquement si admin, ou session active si admin
  if (status === "active") {
    const safeUser = sanitizeSessionUser(newUser);
    setCurrentSession(safeUser);
    return { success: true, user: safeUser };
  }

  return { success: true, user: sanitizeSessionUser(newUser) };
}

// ── Ajout Manuel d'un Étudiant par le Professeur (activé immédiatement dans Supabase) ──
export async function registerStudentAsync(data: {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  filiere?: "MP" | "MP*" | "TSI" | "Autre";
  center?: string;
  offer?: StudentOffer;
  notes?: string;
  resourceRequested?: string;
  activateImmediately?: boolean;
  approvedBy?: string;
}): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  const users = getUsersDB();
  const cleanEmail = data.email.trim().toLowerCase();
  const rawPhone = (data.phone || "").trim();
  const cleanPhone = rawPhone.length > 3 ? rawPhone : "+212600000000";

  const remoteExisting = await fetchSingleProfileByEmail(cleanEmail);
  const localExisting = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if ((remoteExisting && !isProfileDeleted(remoteExisting)) || (localExisting && !isProfileDeleted(localExisting))) {
    return {
      success: false,
      error: "Un compte actif existe déjà avec cette adresse email.",
    };
  }

  const admin = isAdminEmail(cleanEmail);
  const role: UserRole = admin ? "admin" : "student";
  const password = data.password?.trim() || "password123";
  const nowIso = new Date().toISOString();
  const status: StudentStatus = admin || data.activateImmediately ? "active" : "pending";

  const notesMeta: ProfileNotesMeta = {
    pwd: password,
    rawNotes: data.notes?.trim() || undefined,
    resourceRequested: data.resourceRequested || undefined,
  };
  const notesString = stringifyNotesMeta(notesMeta);
  const targetId = remoteExisting?.id || generateUUID();

  const newUser: UserProfile = {
    id: targetId,
    email: cleanEmail,
    fullName: data.fullName.trim(),
    password,
    phone: cleanPhone,
    role,
    filiere: data.filiere || "MP*",
    center: data.center?.trim() || "CPGE Maroc",
    offer: data.offer || "pc",
    status,
    createdAt: nowIso,
    approvedAt: status === "active" ? nowIso : undefined,
    approvedBy: status === "active" ? data.approvedBy || "Professeur CPGE" : undefined,
    notes: notesString,
  };

  if (supabase) {
    if (remoteExisting) {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: newUser.fullName,
          phone: newUser.phone,
          role: newUser.role,
          filiere: newUser.filiere,
          center: newUser.center,
          offer: newUser.offer,
          status: newUser.status,
          approved_at: newUser.approvedAt || null,
          approved_by: newUser.approvedBy || null,
          notes: notesString,
        })
        .eq("id", targetId);
      if (error) {
        console.error("Erreur ré-ajout étudiant Supabase:", error);
        return { success: false, error: `Erreur Supabase : ${error.message}` };
      }
    } else {
      const { error } = await supabase.from("profiles").insert([
        {
          id: newUser.id,
          full_name: newUser.fullName,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          filiere: newUser.filiere,
          center: newUser.center,
          offer: newUser.offer,
          status: newUser.status,
          approved_at: newUser.approvedAt || null,
          approved_by: newUser.approvedBy || null,
          notes: notesString,
        },
      ]);
      if (error) {
        console.error("Erreur insertion étudiant Supabase:", error);
        return { success: false, error: `Erreur Supabase : ${error.message}` };
      }
    }
  }

  const updatedUsers = [newUser, ...users.filter((u) => u.id !== newUser.id && u.email.toLowerCase() !== cleanEmail)];
  saveUsersDB(updatedUsers);
  return { success: true, user: newUser };
}

// ── Gestion Enseignants : Valider, Suspendre ou Réactiver un étudiant (avec vérification Cloud) ──
export async function updateStudentStatus(
  studentId: string,
  newStatus: StudentStatus,
  approvedBy?: string
): Promise<{ success: boolean; error?: string }> {
  const users = getUsersDB();
  const index = users.findIndex((u) => u.id === studentId);
  const nowIso = new Date().toISOString();

  if (index !== -1) {
    users[index].status = newStatus;
    if (newStatus === "active") {
      users[index].approvedAt = nowIso;
      if (approvedBy) users[index].approvedBy = approvedBy;
    }
    saveUsersDB(users);
  }

  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        status: newStatus,
        approved_at: newStatus === "active" ? nowIso : null,
        approved_by: newStatus === "active" ? approvedBy || null : null,
      })
      .eq("id", studentId)
      .select("id");

    if (error) {
      console.error("Supabase update student status error:", error);
      return { success: false, error: `Erreur Cloud : ${error.message}` };
    }
    if (!data || data.length === 0) {
      return {
        success: false,
        error: "Aucune ligne mise à jour dans Supabase (vérifiez les droits RLS UPDATE sur profiles).",
      };
    }
  }

  return { success: true };
}

// ── Validation Rapide ou Création Directe par Email (vérifie toujours Supabase en direct!) ──
export async function quickApproveOrAddStudent(data: {
  email: string;
  fullName?: string;
  phone?: string;
  offer?: StudentOffer;
  approvedBy?: string;
}): Promise<{ success: boolean; user?: UserProfile; message: string }> {
  const cleanEmail = data.email.trim().toLowerCase();
  const users = getUsersDB();
  const nowIso = new Date().toISOString();
  const approver = data.approvedBy || "Professeur CPGE";

  // Vérifier d'abord dans Supabase pour ne jamais manquer une inscription récente ni heurter UNIQUE(email)
  const remoteMatch = await fetchSingleProfileByEmail(cleanEmail);
  const localIndex = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
  const existing = remoteMatch || (localIndex !== -1 ? users[localIndex] : null);

  if (existing) {
    const meta = parseNotesMeta(existing.notes);
    delete meta.deleted;
    delete meta.deletedAt;
    if (!meta.pwd) {
      meta.pwd = existing.password || "password123";
    }
    const nextNotes = stringifyNotesMeta(meta);

    const updatedUser: UserProfile = {
      ...existing,
      status: "active",
      approvedAt: nowIso,
      approvedBy: approver,
      fullName:
        data.fullName?.trim() && (!existing.fullName || existing.fullName === cleanEmail)
          ? data.fullName.trim()
          : existing.fullName || cleanEmail.split("@")[0],
      phone:
        data.phone?.trim() && (!existing.phone || existing.phone === "+212600000000")
          ? data.phone.trim()
          : existing.phone || "+212600000000",
      offer: data.offer || existing.offer || "pc",
      notes: nextNotes,
      password: meta.pwd,
    };

    if (supabase) {
      const { error } = await supabase
        .from("profiles")
        .update({
          status: "active",
          approved_at: nowIso,
          approved_by: approver,
          full_name: updatedUser.fullName,
          phone: updatedUser.phone,
          offer: updatedUser.offer,
          notes: nextNotes,
        })
        .eq("id", updatedUser.id);
      if (error) {
        console.error("Supabase quickApprove update error:", error);
        return { success: false, message: `Erreur Cloud : ${error.message}` };
      }
    }

    const nextUsers = [
      updatedUser,
      ...users.filter((u) => u.id !== updatedUser.id && u.email.toLowerCase() !== cleanEmail),
    ];
    saveUsersDB(nextUsers);

    return {
      success: true,
      user: updatedUser,
      message: `Accès validé avec succès pour ${updatedUser.fullName} (${updatedUser.email}) !`,
    };
  }

  // Sinon créer et activer immédiatement le nouveau profil
  const cleanPhone = (data.phone || "").trim() || "+212600000000";
  const newUser: UserProfile = {
    id: generateUUID(),
    email: cleanEmail,
    fullName: data.fullName?.trim() || cleanEmail.split("@")[0],
    phone: cleanPhone,
    role: "student",
    filiere: "MP*",
    center: "CPGE Maroc",
    offer: data.offer || "pc",
    status: "active",
    createdAt: nowIso,
    approvedAt: nowIso,
    approvedBy: approver,
    password: "password123",
    notes: JSON.stringify({ pwd: "password123" }),
  };

  if (supabase) {
    const { error } = await supabase.from("profiles").insert([
      {
        id: newUser.id,
        full_name: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        status: newUser.status,
        filiere: newUser.filiere,
        center: newUser.center,
        offer: newUser.offer,
        approved_at: nowIso,
        approved_by: approver,
        notes: newUser.notes,
      },
    ]);
    if (error) {
      console.error("Supabase quickApprove insert error:", error);
      return { success: false, message: `Erreur Cloud : ${error.message}` };
    }
  }

  saveUsersDB([newUser, ...users]);

  return {
    success: true,
    user: newUser,
    message: `Compte créé et validé immédiatement pour ${newUser.fullName} (${newUser.email}) !`,
  };
}

// ── Récupération de Mot de Passe & Validation Sécurisée par WhatsApp ──
export async function requestPasswordReset(email: string): Promise<{
  success: boolean;
  code?: string;
  student?: UserProfile;
  error?: string;
}> {
  const cleanEmail = email.trim().toLowerCase();
  const remoteUser = await fetchSingleProfileByEmail(cleanEmail);
  const users = getUsersDB();
  const localUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
  const user = remoteUser && !isProfileDeleted(remoteUser)
    ? remoteUser
    : localUser && !isProfileDeleted(localUser)
    ? localUser
    : null;

  if (!user) {
    return {
      success: false,
      error: "Aucun compte trouvé avec cette adresse email. Vérifiez l'adresse ou créez un compte.",
    };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = Date.now() + 15 * 60 * 1000;

  const meta = parseNotesMeta(user.notes);
  meta.resetCode = code;
  meta.resetExpires = expires;
  user.notes = stringifyNotesMeta(meta);

  if (supabase) {
    const { error } = await supabase
      .from("profiles")
      .update({ notes: user.notes })
      .eq("id", user.id);
    if (error) {
      console.error("Erreur mise à jour code de réinitialisation Supabase:", error);
      return { success: false, error: "Erreur réseau lors de la génération du code." };
    }
  }

  return { success: true, code, student: sanitizeSessionUser(user) };
}

export async function resetPasswordWithCode(
  email: string,
  code: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();
  const cleanPass = newPassword.trim();

  if (cleanPass.length < 4) {
    return { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." };
  }

  const remoteUser = await fetchSingleProfileByEmail(cleanEmail);
  const users = getUsersDB();
  const localUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
  const user = remoteUser && !isProfileDeleted(remoteUser)
    ? remoteUser
    : localUser && !isProfileDeleted(localUser)
    ? localUser
    : null;

  if (!user) {
    return { success: false, error: "Utilisateur introuvable." };
  }

  const meta = parseNotesMeta(user.notes);

  if (!meta.resetCode || meta.resetCode !== cleanCode) {
    return {
      success: false,
      error: "Code de sécurité incorrect. Veuillez vérifier le code reçu ou renvoyer une demande.",
    };
  }

  if (meta.resetExpires && Date.now() > meta.resetExpires) {
    return {
      success: false,
      error: "Ce code de sécurité a expiré (validité 15 min). Veuillez générer un nouveau code.",
    };
  }

  user.password = cleanPass;
  meta.pwd = cleanPass;
  meta.resetCode = undefined;
  meta.resetExpires = undefined;
  user.notes = stringifyNotesMeta(meta);

  if (supabase) {
    const { error } = await supabase
      .from("profiles")
      .update({ notes: user.notes })
      .eq("id", user.id);
    if (error) {
      console.error("Erreur mise à jour nouveau mot de passe Supabase:", error);
      return { success: false, error: "Erreur serveur lors de l'enregistrement du mot de passe." };
    }
  }

  return { success: true };
}

// Réinitialisation directe d'un mot de passe par le professeur depuis son tableau de bord
export async function adminSetStudentPassword(
  studentId: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const cleanPass = newPassword.trim();
  if (cleanPass.length < 4) {
    return { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." };
  }

  const users = getUsersDB();
  const user = users.find((u) => u.id === studentId);
  if (!user) {
    return { success: false, error: "Étudiant introuvable." };
  }

  user.password = cleanPass;
  const meta = parseNotesMeta(user.notes);
  meta.pwd = cleanPass;
  meta.resetCode = undefined;
  meta.resetExpires = undefined;
  user.notes = stringifyNotesMeta(meta);

  saveUsersDB(users);

  if (supabase) {
    const { error } = await supabase
      .from("profiles")
      .update({ notes: user.notes })
      .eq("id", user.id);
    if (error) {
      console.error("Erreur modification mot de passe par le professeur Supabase:", error);
      return { success: false, error: `Erreur Cloud : ${error.message}` };
    }
  }

  return { success: true };
}

// ── Suppression définitive d'un étudiant (Hard DELETE Supabase + fallback archivage persistant si RLS DELETE absent) ──
export async function deleteStudent(
  studentId: string
): Promise<{ success: boolean; mode?: "hard" | "soft" | "local"; error?: string }> {
  const users = getUsersDB();
  const target = users.find((u) => u.id === studentId);
  // Empêcher toute suppression accidentelle d'un compte administrateur
  if (target && (target.role === "admin" || isAdminEmail(target.email))) {
    return { success: false, error: "Impossible de supprimer un compte administrateur." };
  }

  const filtered = users.filter((u) => u.id !== studentId);
  saveUsersDB(filtered);

  if (!supabase) {
    return { success: true, mode: "local" };
  }

  // 1. Tenter la suppression physique (Hard DELETE) avec vérification du nombre de lignes supprimées
  const { data: deletedRows, error: delError } = await supabase
    .from("profiles")
    .delete()
    .eq("id", studentId)
    .select("id");

  if (!delError && Array.isArray(deletedRows) && deletedRows.length > 0) {
    return { success: true, mode: "hard" };
  }

  // 2. Si Supabase RLS bloque le DELETE (0 ligne retournée), persister une suppression logique définitive
  // (statut suspendu + notes.deleted = true + effacement du mot de passe stocké) via UPDATE
  const { data: updatedRows, error: updError } = await supabase
    .from("profiles")
    .update({
      status: "suspended",
      approved_at: null,
      approved_by: null,
      notes: JSON.stringify({
        deleted: true,
        deletedAt: new Date().toISOString(),
      }),
    })
    .eq("id", studentId)
    .select("id");

  if (updError || !updatedRows || updatedRows.length === 0) {
    console.error("Supabase delete/archive student error:", delError || updError);
    return {
      success: false,
      error: "La suppression n'a pas pu être confirmée dans Supabase. Vérifiez votre connexion.",
    };
  }

  return { success: true, mode: "soft" };
}

// ── Synchronisation ascendante depuis Supabase (réservée aux Administrateurs / Professeurs) ──
export async function syncProfilesFromSupabase(): Promise<UserProfile[]> {
  if (!supabase) return getUsersDB();
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) return getUsersDB();

    // Filtrer strictement tous les comptes supprimés / archivés
    const activeRemote: UserProfile[] = (data as SupabaseProfileRow[])
      .map(mapSupabaseRowToProfile)
      .filter((u) => !isProfileDeleted(u));

    // Garantir uniquement la présence des 3 comptes administrateurs (jamais d'anciens étudiants supprimés)
    const merged: UserProfile[] = [...activeRemote];
    INITIAL_USERS.forEach((initAdmin) => {
      const exists = merged.some((u) => u.email.toLowerCase() === initAdmin.email.toLowerCase());
      if (!exists) {
        merged.unshift({ ...initAdmin });
      }
    });

    saveUsersDB(merged);
    return merged;
  } catch (err) {
    console.error("Error syncing profiles from Supabase:", err);
    return getUsersDB();
  }
}
