import type { UserProfile } from "@/types/auth";

export const TRIAL_PRESET_DAYS = [2, 3, 5, 7, 14, 30] as const;
export const MIN_TRIAL_DAYS = 1;
export const MAX_TRIAL_DAYS = 365;

export function isValidTrialDays(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= MIN_TRIAL_DAYS &&
    value <= MAX_TRIAL_DAYS
  );
}

export function isTrialExpired(
  trialExpiresAt?: string | null,
  nowMs: number = Date.now()
): boolean {
  if (!trialExpiresAt) return false;
  const expiresMs = Date.parse(trialExpiresAt);
  if (!Number.isFinite(expiresMs)) return false;
  return expiresMs <= nowMs;
}

export function isActiveTrialStudent(
  user: Pick<UserProfile, "role" | "status" | "trialExpiresAt">,
  nowMs: number = Date.now()
): boolean {
  if (user.role !== "student") return false;
  if (user.status !== "active") return false;
  if (!user.trialExpiresAt) return false;
  const expiresMs = Date.parse(user.trialExpiresAt);
  return Number.isFinite(expiresMs) && expiresMs > nowMs;
}

export function isPermanentActiveStudent(
  user: Pick<UserProfile, "role" | "status" | "trialExpiresAt">
): boolean {
  if (user.role !== "student") return false;
  if (user.status !== "active") return false;
  return !user.trialExpiresAt;
}

export function hasActiveAccess(
  user: Pick<UserProfile, "role" | "status" | "trialExpiresAt"> | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!user) return false;
  if (user.role === "admin" || user.role === "teacher") return true;
  if (user.status !== "active") return false;
  return !isTrialExpired(user.trialExpiresAt, nowMs);
}

export function formatRemainingTrialTime(
  trialExpiresAt: string,
  nowMs: number = Date.now()
): { label: string; isUrgent: boolean; isExpired: boolean; remainingMs: number } {
  const expiresMs = Date.parse(trialExpiresAt);
  if (!Number.isFinite(expiresMs)) {
    return { label: "Date invalide", isUrgent: true, isExpired: true, remainingMs: 0 };
  }
  const remainingMs = expiresMs - nowMs;
  if (remainingMs <= 0) {
    return { label: "Expiré", isUrgent: true, isExpired: true, remainingMs: 0 };
  }

  const totalMinutes = Math.floor(remainingMs / (60 * 1000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const isUrgent = remainingMs < 24 * 60 * 60 * 1000;

  let label: string;
  if (days >= 1) {
    label = `${days}j ${hours}h restant${days > 1 ? "s" : ""}`;
  } else if (hours >= 1) {
    label = `${hours}h ${minutes}m restantes`;
  } else {
    label = `${Math.max(1, minutes)} min restante${minutes > 1 ? "s" : ""}`;
  }

  return { label, isUrgent, isExpired: false, remainingMs };
}

export function formatTrialDateTime(isoString?: string | null): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function computeTrialExpiryIso(days: number, fromMs: number = Date.now()): string {
  return new Date(fromMs + days * 24 * 60 * 60 * 1000).toISOString();
}

export function isMissingTrialColumnError(
  error: { code?: string; message?: string } | null | undefined
): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  const code = (error.code || "").toUpperCase();
  if (code === "42703" || code === "PGRST204") {
    return (
      msg.includes("trial_started_at") ||
      msg.includes("trial_expires_at") ||
      msg.includes("trial_days") ||
      msg.includes("revoked_at")
    );
  }
  return (
    (msg.includes("column") || msg.includes("schema cache")) &&
    (msg.includes("trial_started_at") ||
      msg.includes("trial_expires_at") ||
      msg.includes("trial_days") ||
      msg.includes("revoked_at"))
  );
}
