import React from "react";
import Navbar from "@/components/Navbar";
import { CleanLightLanding } from "@/components/Landing/CleanLightLanding";
import Footer from "@/components/Footer";
import { QuickNavPill } from "@/components/ui/QuickNavPill";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F6F7FA] text-[#0F172A] selection:bg-purple-200 selection:text-purple-950 overflow-x-clip">
      {/* Sticky / Glass Navigation Bar (Light Theme) */}
      <Navbar />

      {/* Official Light Landing Experience:
          - Stage 1: Hero Section clair & épuré
          - Stage 2: Nos Professeurs Agrégés avec Contours de séances professionnels & Countdown
          - Stage 2.5: Carrousel continu du Syllabus Math & PC
          - Stage 3: Passer à l'entraînement (Maths & PC)
          - Stage 4: Tarifs & Inscriptions (Live Maths: 300 DH/mois · Ressources sans Live: 400/600 DH/an)
      */}
      <CleanLightLanding />

      {/* Pied de page académique & liens rapides */}
      <Footer variant="light" />

      {/* Floating Quick Action Pill */}
      <QuickNavPill />
    </main>
  );
}
