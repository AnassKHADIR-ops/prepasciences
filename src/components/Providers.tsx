"use client";

import React, { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { CoursesProvider } from "@/context/CoursesContext";
import { AiTutorWidget } from "@/components/ai/AiTutorWidget";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CoursesProvider>
        {children}
        <AiTutorWidget />
      </CoursesProvider>
    </AuthProvider>
  );
}
