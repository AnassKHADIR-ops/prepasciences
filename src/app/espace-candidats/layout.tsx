import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Espace Candidats CPGE",
  description:
    "Accès à votre espace personnel Prépasciences : suivi de votre filière CPGE, cours de Physique-Chimie et Mathématiques, annales corrigées et support pédagogique.",
  alternates: {
    canonical: "/espace-candidats",
  },
};

export default function EspaceCandidatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
