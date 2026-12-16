import type { Metadata } from "next";
import React from "react";
import { CoursesProvider } from "@/context/CoursesContext";

export const metadata: Metadata = {
  title: "Pôle Physique-Chimie CPGE — Pr. Hassan Eddams",
  description:
    "Cours complets, TD corrigés, fiches de synthèse, annales CNC et concours français (Centrale-Supélec, Mines-Ponts, CCINP, X-ENS, Banque PT) pour les filières MP/MP*, PSI, PC, TSI et PT.",
  alternates: {
    canonical: "/eddams",
  },
};

export default function EddamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CoursesProvider>{children}</CoursesProvider>;
}
