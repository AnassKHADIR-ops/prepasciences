import type { Metadata } from "next";
import React from "react";
import { CoursesProvider } from "@/context/CoursesContext";

export const metadata: Metadata = {
  title: "Espace Professeur",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardProfLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CoursesProvider>{children}</CoursesProvider>;
}
