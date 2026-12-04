"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { UserProfile, StudentStatus, StudentOffer } from "@/types/auth";
import {
  getCurrentSession,
  setCurrentSession,
  getUsersDB,
  clearUsersCache,
  loginUserAsync,
  registerUserAsync,
  registerStudentAsync,
  updateStudentStatus,
  deleteStudent,
  getTeacherViewMode,
  setTeacherViewMode as persistTeacherViewMode,
  syncProfilesFromSupabase,
  requestPasswordReset,
  resetPasswordWithCode,
  adminSetStudentPassword,
  quickApproveOrAddStudent,
} from "@/lib/authStore";

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  teacherViewMode: "teacher" | "preview-student";
  students: UserProfile[];
  login: (id: string, pass?: string) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  register: (data: {
    fullName: string;
    email: string;
    password?: string;
    phone?: string;
    filiere?: "MP" | "MP*" | "TSI" | "Autre";
    center?: string;
    offer?: StudentOffer;
    notes?: string;
    resourceRequested?: string;
    activateImmediately?: boolean;
  }) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  registerUser: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    offer?: StudentOffer;
    filiere?: "MP" | "MP*" | "TSI" | "Autre";
    center?: string;
    resourceRequested?: string;
  }) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  logout: () => void;
  toggleTeacherViewMode: () => void;
  updateStatus: (studentId: string, status: StudentStatus) => Promise<{ success: boolean; error?: string }>;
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
  }) => Promise<{ success: boolean; user?: UserProfile; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCurrentSession());
  const [teacherViewMode, setTeacherViewModeState] = useState<"teacher" | "preview-student">(() =>
    getTeacherViewMode()
  );

  const isAdmin = currentUser?.role === "admin";
  const isTeacher = currentUser?.role === "teacher" || currentUser?.role === "admin";

  // Confidentialité : ne jamais exposer la liste des étudiants aux invités ou aux autres élèves
  const [students, setStudents] = useState<UserProfile[]>(() => {
    const sess = getCurrentSession();
    if (!sess || (sess.role !== "admin" && sess.role !== "teacher")) {
      return [];
    }
    return getUsersDB().filter((u) => u.role === "student");
  });

  const refreshUsers = useCallback(() => {
    if (!isTeacher) {
      setStudents([]);
      return;
    }
    const all = getUsersDB();
    setStudents(all.filter((u) => u.role === "student"));
  }, [isTeacher]);

  const refreshUsersFromCloud = useCallback(async () => {
    if (!isTeacher) {
      setStudents([]);
      return [];
    }
    const all = await syncProfilesFromSupabase();
    setStudents(all.filter((u) => u.role === "student"));
    return all;
  }, [isTeacher]);

  // Synchronisation Cloud des profils UNIQUEMENT lorsqu'un administrateur/professeur est connecté
  // (évite à la fois la fuite de données étudiants vers les invités ET une requête réseau inutile sur la page d'accueil)
  useEffect(() => {
    if (!isTeacher) return;
    let cancelled = false;
    (async () => {
      const all = await syncProfilesFromSupabase();
      if (!cancelled) {
        setStudents(all.filter((u) => u.role === "student"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isTeacher]);

  const login = async (id: string, pass = "") => {
    const res = await loginUserAsync(id, pass);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      if (res.user.role === "admin" || res.user.role === "teacher") {
        const all = await syncProfilesFromSupabase();
        setStudents(all.filter((u) => u.role === "student"));
      } else {
        setStudents([]);
      }
    }
    return res;
  };

  const registerUserAction = async (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    offer?: StudentOffer;
    filiere?: "MP" | "MP*" | "TSI" | "Autre";
    center?: string;
    resourceRequested?: string;
  }) => {
    const res = await registerUserAsync(data);
    if (res.success && res.user && res.user.status === "active") {
      setCurrentUser(res.user);
    }
    if (isTeacher) {
      refreshUsers();
    }
    return res;
  };

  const register = async (data: {
    fullName: string;
    email: string;
    password?: string;
    phone?: string;
    filiere?: "MP" | "MP*" | "TSI" | "Autre";
    center?: string;
    offer?: StudentOffer;
    notes?: string;
    resourceRequested?: string;
    activateImmediately?: boolean;
  }) => {
    const approver = currentUser ? currentUser.fullName : "Professeur CPGE";
    const res = await registerStudentAsync({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || "",
      password: data.password,
      filiere: data.filiere || "MP*",
      center: data.center || "CPGE Maroc",
      offer: data.offer || "pc",
      notes: data.notes,
      resourceRequested: data.resourceRequested,
      activateImmediately: data.activateImmediately,
      approvedBy: approver,
    });
    if (isTeacher) {
      refreshUsers();
    }
    return res;
  };

  const logout = () => {
    setCurrentSession(null);
    clearUsersCache();
    setCurrentUser(null);
    setStudents([]);
  };

  const toggleTeacherViewMode = () => {
    const next = teacherViewMode === "teacher" ? "preview-student" : "teacher";
    setTeacherViewModeState(next);
    persistTeacherViewMode(next);
  };

  const updateStatus = async (studentId: string, status: StudentStatus) => {
    const approver = currentUser ? currentUser.fullName : "Professeur CPGE";
    // Mise à jour optimiste instantanée
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              status,
              approvedAt: status === "active" ? new Date().toISOString() : s.approvedAt,
              approvedBy: status === "active" ? approver : s.approvedBy,
            }
          : s
      )
    );
    const res = await updateStudentStatus(studentId, status, approver);
    if (!res.success) {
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
    if (isTeacher) refreshUsers();
    return res;
  };

  const quickApprove = async (data: {
    email: string;
    fullName?: string;
    phone?: string;
    offer?: StudentOffer;
  }) => {
    const approver = currentUser ? currentUser.fullName : "Professeur CPGE";
    const res = await quickApproveOrAddStudent({ ...data, approvedBy: approver });
    if (isTeacher) refreshUsers();
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: currentUser !== null,
        isAdmin,
        isTeacher,
        teacherViewMode,
        students,
        login,
        register,
        registerUser: registerUserAction,
        logout,
        toggleTeacherViewMode,
        updateStatus,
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
