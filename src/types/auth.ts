import type { TrackId } from "@/lib/tracks";

export type UserRole = "student" | "teacher" | "admin";

export type StudentStatus = "pending" | "active" | "suspended";

export type StudentOffer = "pc" | "maths" | "integral";

export interface ProfileNotesMeta {
  pwd?: string;
  resetCode?: string;
  resetExpires?: number;
  resourceRequested?: string;
  rawNotes?: string;
  deleted?: boolean;
  deletedAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  password?: string;
  phone: string;
  role: UserRole;
  /** Filière CPGE = espace de contenu indépendant (voir src/lib/tracks.ts). */
  filiere: TrackId;
  center: string; // Lycée / Centre CPGE
  offer: StudentOffer; // Offre souscrite
  status: StudentStatus;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  trialStartedAt?: string;
  trialExpiresAt?: string;
  trialDays?: number;
  revokedAt?: string;
  isTrial?: boolean;
  notes?: string;
}

export interface ServerSecurityStatus {
  httpOnlyCookie: true;
  scryptHashing: true;
  serviceRoleConfigured: boolean;
  sessionSecretConfigured: boolean;
  customAdminPasswordsConfigured: boolean;
}

export interface AuthState {
  currentUser: UserProfile | null;
  teacherViewMode: "teacher" | "preview-student"; // Permet aux professeurs de prévisualiser comme un étudiant
}

