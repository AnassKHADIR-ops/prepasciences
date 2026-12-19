"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import {
  UserProfile,
  StudentStatus,
  StudentOffer,
  ServerSecurityStatus,
} from "@/types/auth";
import {
  getCurrentSession,
  clearUsersCache,
  fetchServerSession,
  loginUserAsync,
  logoutUserAsync,
  registerUserAsync,
  registerStudentAsync,
  fetchAdminStudents,
  updateStudentStatus,
  grantStudentTrial,
  deleteStudent,
  getTeacherViewMode,
  setTeacherViewMode as persistTeacherViewMode,
  requestPasswordReset,
  resetPasswordWithCode,
  adminSetStudentPassword,
  quickApproveOrAddStudent,
} from "@/lib/authStore";
import { DEFAULT_TRACK, type TrackId } from "@/lib/tracks";
import { isTrialExpired } from "@/lib/trials";

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  teacherViewMode: "teacher" | "preview-student";
  students: UserProfile[];
  securityStatus: ServerSecurityStatus | null;
  login: (
    id: string,
    pass?: string
  ) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  register: (data: {
    fullName: string;
    email: string;
    password?: string;
    phone?: string;
    filiere?: TrackId;
    center?: string;
    offer?: StudentOffer;
    notes?: string;
    resourceRequested?: string;
    activateImmediately?: boolean;
    trialDays?: number;
  }) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  registerUser: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    offer?: StudentOffer;
    filiere?: TrackId;
    center?: string;
    resourceRequested?: string;
  }) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  logout: () => void;
  toggleTeacherViewMode: () => void;
  updateStatus: (
    studentId: string,
    status: StudentStatus
  ) => Promise<{ success: boolean; error?: string }>;
  grantTrial: (
    studentId: string,
    trialDays: number
  ) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  deleteStudentById: (
    studentId: string
  ) => Promise<{ success: boolean; mode?: "hard" | "soft" | "local"; error?: string }>;
  refreshUsers: () => void;
  refreshUsersFromCloud: () => Promise<UserProfile[]>;
  requestPasswordResetCode: (email: string) => Promise<{
    success: boolean;
    code?: string;
    student?: UserProfile;
    error?: string;
  }>;
  confirmPasswordReset: (
    email: string,
    code: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  adminResetPassword: (
    studentId: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  quickApprove: (data: {
    email: string;
    fullName?: string;
    phone?: string;
    offer?: StudentOffer;
    mode?: "permanent" | "trial";
    trialDays?: number;
  }) => Promise<{ success: boolean; user?: UserProfile; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCurrentSession());
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [securityStatus, setSecurityStatus] = useState<ServerSecurityStatus | null>(null);
  const [teacherViewMode, setTeacherViewModeState] = useState<"teacher" | "preview-student">(() =>
    getTeacherViewMode()
  );
  const [students, setStudents] = useState<UserProfile[]>([]);

  const isAdmin = currentUser?.role === "admin";
  const isTeacher = currentUser?.role === "teacher" || currentUser?.role === "admin";

  const refreshUsersFromCloud = useCallback(async (): Promise<UserProfile[]> => {
    const res = await fetchAdminStudents();
    if (res.securityStatus) {
      setSecurityStatus(res.securityStatus);
    }
    if (res.success) {
      setStudents(res.students);
      return res.students;
    }
    setStudents([]);
    return [];
  }, []);

  const refreshUsers = useCallback(() => {
    if (!isTeacher) {
      setStudents([]);
      return;
    }
    void refreshUsersFromCloud();
  }, [isTeacher, refreshUsersFromCloud]);

  // Validation cryptographique de la session via le cookie HttpOnly signé côté serveur (/api/auth/me)
  // Empêche toute usurpation de rôle via modification manuelle du localStorage
  useEffect(() => {
    clearUsersCache();
    let cancelled = false;

    (async () => {
      const { user, securityStatus: srvSec } = await fetchServerSession();
      if (cancelled) return;

      setCurrentUser(user);
      setSecurityStatus(srvSec || null);
      setIsAuthReady(true);

      if (user && (user.role === "admin" || user.role === "teacher")) {
        const res = await fetchAdminStudents();
        if (!cancelled) {
          if (res.securityStatus) setSecurityStatus(res.securityStatus);
          setStudents(res.success ? res.students : []);
        }
      } else {
        setStudents([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Minuteur temps réel : si un étudiant en période d'essai garde son onglet ouvert
  // au moment où la date d'expiration arrive, sa session est révoquée immédiatement.
  useEffect(() => {
    if (!currentUser || currentUser.role !== "student" || !currentUser.trialExpiresAt) {
      return;
    }

    const expireNow = () => {
      setCurrentUser(null);
      setSecurityStatus(null);
      setStudents([]);
      void logoutUserAsync();
    };

    const expiresMs = Date.parse(currentUser.trialExpiresAt);
    if (!Number.isFinite(expiresMs)) return;

    const remainingMs = expiresMs - Date.now();
    if (remainingMs <= 0 || isTrialExpired(currentUser.trialExpiresAt)) {
      const t = window.setTimeout(expireNow, 0);
      return () => window.clearTimeout(t);
    }

    // setTimeout max safe 32-bit delay (~24.8 jours)
    const maxDelay = 2_147_483_000;
    const delay = Math.min(remainingMs + 500, maxDelay);
    const timerId = window.setTimeout(() => {
      if (isTrialExpired(currentUser.trialExpiresAt)) {
        expireNow();
      } else {
        void fetchServerSession().then(({ user }) => {
          if (!user) expireNow();
        });
      }
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [currentUser]);

  const login = async (id: string, pass = "") => {
    const res = await loginUserAsync(id, pass);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setIsAuthReady(true);
      if (res.securityStatus) {
        setSecurityStatus(res.securityStatus);
      }
      if (res.user.role === "admin" || res.user.role === "teacher") {
        await refreshUsersFromCloud();
      } else {
        setStudents([]);
      }
    }
    return {
      success: res.success,
      user: res.user,
      error: res.error,
    };
  };

  const registerUserAction = async (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    offer?: StudentOffer;
    filiere?: TrackId;
    center?: string;
    resourceRequested?: string;
  }) => {
    const res = await registerUserAsync(data);
    if (res.success && isTeacher) {
      void refreshUsersFromCloud();
    }
    return res;
  };

  const register = async (data: {
    fullName: string;
    email: string;
    password?: string;
    phone?: string;
    filiere?: TrackId;
    center?: string;
    offer?: StudentOffer;
    notes?: string;
    resourceRequested?: string;
    activateImmediately?: boolean;
    trialDays?: number;
  }) => {
    const res = await registerStudentAsync({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || "",
      password: data.password,
      filiere: data.filiere || DEFAULT_TRACK,
      center: data.center || "CPGE Maroc",
      offer: data.offer || "pc",
      notes: data.notes,
      resourceRequested: data.resourceRequested,
      activateImmediately: data.activateImmediately,
      trialDays: data.trialDays,
    });
    if (res.success && res.user) {
      const created = res.user;
      setStudents((prev) => [
        created,
        ...prev.filter((s) => s.id !== created.id && s.email.toLowerCase() !== created.email.toLowerCase()),
      ]);
    }
    return res;
  };

  const logout = () => {
    setCurrentUser(null);
    setSecurityStatus(null);
    setStudents([]);
    setIsAuthReady(true);
    void logoutUserAsync();
  };

  const toggleTeacherViewMode = () => {
    const next = teacherViewMode === "teacher" ? "preview-student" : "teacher";
    setTeacherViewModeState(next);
    persistTeacherViewMode(next);
  };

  const updateStatus = async (studentId: string, status: StudentStatus) => {
    const approver = currentUser ? currentUser.fullName : "Professeur CPGE";
    // Mise à jour optimiste instantanée en conservant le compte dans la liste
    // afin qu'il bascule immédiatement vers l'onglet correspondant (Validés / Demandes / Révoqués).
    const nowIso = new Date().toISOString();
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              status,
              approvedAt: status === "active" ? nowIso : undefined,
              approvedBy: status === "active" ? approver : undefined,
              trialStartedAt: status === "active" ? undefined : s.trialStartedAt,
              trialExpiresAt: status === "active" ? undefined : s.trialExpiresAt,
              trialDays: status === "active" ? undefined : s.trialDays,
              revokedAt: status === "suspended" ? nowIso : undefined,
              isTrial: false,
            }
          : s
      )
    );
    const res = await updateStudentStatus(studentId, status);
    if (!res.success) {
      await refreshUsersFromCloud();
    } else if (res.user) {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? res.user! : s))
      );
    }
    return res;
  };

  const grantTrial = async (studentId: string, trialDays: number) => {
    const res = await grantStudentTrial(studentId, trialDays);
    if (res.success && res.user) {
      const updated = res.user;
      setStudents((prev) => [
        updated,
        ...prev.filter((s) => s.id !== updated.id && s.email.toLowerCase() !== updated.email.toLowerCase()),
      ]);
    } else if (!res.success) {
      await refreshUsersFromCloud();
    }
    return res;
  };

  const deleteStudentById = async (studentId: string) => {
    // Retrait optimiste instantané de la liste
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    const res = await deleteStudent(studentId);
    if (!res.success) {
      await refreshUsersFromCloud();
    }
    return res;
  };

  const requestPasswordResetCode = async (email: string) => {
    return await requestPasswordReset(email);
  };

  const confirmPasswordReset = async (email: string, code: string, newPass: string) => {
    return await resetPasswordWithCode(email, code, newPass);
  };

  const adminResetPassword = async (studentId: string, newPass: string) => {
    const res = await adminSetStudentPassword(studentId, newPass);
    if (res.success && isTeacher) {
      void refreshUsersFromCloud();
    }
    return res;
  };

  const quickApprove = async (data: {
    email: string;
    fullName?: string;
    phone?: string;
    offer?: StudentOffer;
    mode?: "permanent" | "trial";
    trialDays?: number;
  }) => {
    const res = await quickApproveOrAddStudent(data);
    if (res.success && res.user) {
      const approved = res.user;
      setStudents((prev) => [
        approved,
        ...prev.filter((s) => s.id !== approved.id && s.email.toLowerCase() !== approved.email.toLowerCase()),
      ]);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthReady,
        isAuthenticated: currentUser !== null,
        isAdmin,
        isTeacher,
        teacherViewMode,
        students,
        securityStatus,
        login,
        register,
        registerUser: registerUserAction,
        logout,
        toggleTeacherViewMode,
        updateStatus,
        grantTrial,
        deleteStudentById,
        refreshUsers,
        refreshUsersFromCloud,
        requestPasswordResetCode,
        confirmPasswordReset,
        adminResetPassword,
        quickApprove,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
