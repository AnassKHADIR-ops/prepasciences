import type { Metadata } from "next";
import React from "react";
import { CoursesProvider } from "@/context/CoursesContext";

export const metadata: Metadata = {
  title: "Mon tableau de bord — Programme PC Sup & Spé | Prépasciences",
  description:
    "Suivez votre avancement chapitre par chapitre sur le programme officiel de Physique-Chimie CPGE (Sup & Spé) avec coche et auto-évaluation de niveau.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CoursesProvider>{children}</CoursesProvider>;
}
