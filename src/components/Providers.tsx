"use client";

import React, { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { AiTutorLauncher } from "@/components/ai/AiTutorLauncher";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <AiTutorLauncher />
    </AuthProvider>
  );
}
