"use client";

import React, { useState, useEffect, Suspense, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Atom, MessageCircle, AlertTriangle, ArrowRight, CheckSquare } from "lucide-react";
import { GateCards3D, SectionType } from "@/components/eddams/GateCards3D";
import type { FiliereConcours } from "@/components/eddams/pcConcoursData";
import type { PdfDocOption } from "@/components/eddams/PdfViewerModal";
import type {
  LockCategory,
  LockStatus,
} from "@/components/video/FreemiumLockModal";
import { EddamsNavbar } from "@/components/eddams/EddamsNavbar";
import { useAuth } from "@/context/AuthContext";
import { useCourses } from "@/context/CoursesContext";
import { DEFAULT_TRACK, normalizeTrack } from "@/lib/tracks";
import { syncVideoProgressForUser } from "@/lib/videoProgress";

const SectionSkeleton = () => (
  <div className="max-w-5xl mx-auto py-16 px-4 text-center space-y-3">
    <div className="w-8 h-8 mx-auto rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
      Chargement de l&apos;espace…
    </p>
  </div>
);

const ConcoursWidget = dynamic(
  () => import("@/components/eddams/ConcoursWidget").then((m) => m.ConcoursWidget),
  { ssr: false, loading: SectionSkeleton }
);
const CoursesWidget = dynamic(
  () => import("@/components/eddams/CoursesWidget").then((m) => m.CoursesWidget),
  { ssr: false, loading: SectionSkeleton }
);
const ReferencesWidget = dynamic(
  () => import("@/components/eddams/ReferencesWidget").then((m) => m.ReferencesWidget),
  { ssr: false, loading: SectionSkeleton }
);
const PdfViewerModal = dynamic(
  () => import("@/components/eddams/PdfViewerModal").then((m) => m.PdfViewerModal),
  { ssr: false }
);
const VideoPlayerModal = dynamic(
  () => import("@/components/eddams/VideoPlayerModal").then((m) => m.VideoPlayerModal),
  { ssr: false }
);
const FreemiumLockModal = dynamic(
  () => import("@/components/video/FreemiumLockModal").then((m) => m.FreemiumLockModal),
  { ssr: false }
);

function EddamsPortal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rubriqueParam = searchParams.get("rubrique") as SectionType | null;
  const rawNiveau = searchParams.get("niveau");
  const niveauParam: "sup" | "spe" | null =
    rawNiveau === "sup" || rawNiveau === "spe" ? rawNiveau : null;
  const chapitreParam = searchParams.get("chapitre");
  const tdParam = searchParams.get("td");
  const sousThemeParam = searchParams.get("sousTheme");
  const livreParam = searchParams.get("livre");
  // Document à ouvrir directement (recommandation de l'agent IA)
  const docParam = searchParams.get("doc");
  const docIdParam = searchParams.get("docId");
  // Page précise du document (l'agent a localisé la notion dans le PDF)
  const rawPageParam = Number(searchParams.get("page"));
  const pageParam =
    Number.isFinite(rawPageParam) && rawPageParam >= 1 ? Math.floor(rawPageParam) : null;
  const focusToken =
    searchParams.get("focus") ||
    `${chapitreParam || ""}|${tdParam || ""}|${sousThemeParam || ""}|${livreParam || ""}`;
  const rawFiliere = searchParams.get("filiere");
  const filiereParam: FiliereConcours | null = normalizeTrack(rawFiliere) as FiliereConcours | null;
  const { currentUser } = useAuth();
  const { trackId, setTrackId } = useCourses();

  // La filière fait partie de l'écran : URL → contexte → catalogue affiché.
  // Changer de filière remplace TOUT le contenu (aucun mélange entre filières).
  const changeTrack = (track: string | null) => {
    const next = normalizeTrack(track);
    if (!next) return;
    setTrackId(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("filiere", next);
    // On repart du début du parcours de la filière (chapitre/TD précédents invalides)
    params.delete("chapitre");
    params.delete("td");
    params.delete("sousTheme");
    params.delete("livre");
    router.replace(`/eddams?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const fromUrl = normalizeTrack(rawFiliere);
    const fromProfile = normalizeTrack((currentUser as { filiere?: string } | null)?.filiere);
    if (fromUrl) {
      setTrackId(fromUrl);
    } else if (fromProfile) {
      setTrackId(fromProfile);
    } else if (!trackId) {
      setTrackId(DEFAULT_TRACK);
    }
  }, [rawFiliere, currentUser, setTrackId, trackId]);

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const activeCurrentUser = isMounted ? currentUser : null;

  useEffect(() => {
    if (!isMounted) return;
    void syncVideoProgressForUser(activeCurrentUser?.email ?? null);
  }, [isMounted, activeCurrentUser?.email]);

  const activeSection =
    rubriqueParam && ["cours", "concours", "references"].includes(rubriqueParam)
      ? rubriqueParam
      : null;

  // Thème Sombre optionnel (Mode Clair conservé par défaut)
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("eddams_theme");
      if (saved === "dark" || saved === "light") {
        const timer = setTimeout(() => {
          setTheme(saved);
        }, 0);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore if localStorage unavailable
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("eddams_theme", nextTheme);
    } catch {
      // Ignore
    }
  };

  // Modales universelles
  const [pdfModal, setPdfModal] = useState<{
    isOpen: boolean;
    url: string | null;
    title: string;
    docs?: PdfDocOption[];
    initialIndex?: number;
    initialPage?: number;
  }>({
    isOpen: false,
    url: null,
    title: "",
  });

  const [videoModal, setVideoModal] = useState<{ isOpen: boolean; url: string | null; title: string }>({
    isOpen: false,
    url: null,
    title: "",
  });

  const handleSelectSection = (sec: SectionType) => {
    router.push(`/eddams?rubrique=${sec}`);
  };

  // Droit d'accès complet à la plateforme (Cours, TDs, Vidéos, Concours & Classification) :
  // Administrateurs, Professeurs, ou Étudiants actifs (Offre PC, Offre Maths ou Pack Intégral).
  // (Les livres PDF & programmes officiels de la rubrique Références restent 100% gratuits pour tous.)
  const hasPcAccess = Boolean(
    activeCurrentUser &&
      (activeCurrentUser.role === "admin" ||
        activeCurrentUser.role === "teacher" ||
        (activeCurrentUser.role === "student" &&
          activeCurrentUser.status === "active" &&
          (activeCurrentUser.offer === "pc" ||
            activeCurrentUser.offer === "maths" ||
            activeCurrentUser.offer === "integral")))
  );

  const lockStatus: LockStatus = !activeCurrentUser
    ? "guest"
    : activeCurrentUser.role === "student" && activeCurrentUser.status === "pending"
    ? "pending"
    : activeCurrentUser.role === "student" && activeCurrentUser.status === "suspended"
    ? "suspended"
    : "guest";

  // État de la modale de verrouillage Abonnés / Inscription & Support WhatsApp
  const [freemiumModal, setFreemiumModal] = useState<{
    isOpen: boolean;
    resourceTitle: string;
    category: LockCategory;
  }>({
    isOpen: false,
    resourceTitle: "",
    category: "video",
  });

  const handleRequireAccess = (resourceTitle: string, category: LockCategory = "cours") => {
    setFreemiumModal({
      isOpen: true,
      resourceTitle,
      category,
    });
  };

  // Ouverture libre (Références : livres PDF, formulaires & programmes officiels CPGE)
  const handleOpenFreePdf = (
    url: string,
    title: string,
    docs?: PdfDocOption[],
    initialIndex?: number,
    page?: number
  ) => {
    setPdfModal({ isOpen: true, url, title, docs, initialIndex, initialPage: page });
  };

  // Ouverture protégée (Cours du prof, Résumés, TDs/DL, Annales & Concours)
  const handleOpenProtectedPdf = (
    url: string,
    title: string,
    docs?: PdfDocOption[],
    initialIndex?: number,
    category: LockCategory = "cours",
    page?: number
  ) => {
    if (hasPcAccess) {
      setPdfModal({ isOpen: true, url, title, docs, initialIndex, initialPage: page });
    } else {
      handleRequireAccess(title, category);
    }
  };

  const handleOpenVideo = (url: string, title: string) => {
    if (hasPcAccess) {
      setVideoModal({ isOpen: true, url, title });
    } else {
      handleRequireAccess(title, "video");
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans flex flex-col relative ${
        theme === "dark"
          ? "dark bg-[#070B14] text-slate-100 selection:bg-purple-900 selection:text-purple-100"
          : "bg-[#F6F7FA] text-[#0F172A] selection:bg-purple-100 selection:text-purple-950"
      }`}
    >

      {/* 0 bis. Notification Étudiant En Attente (Option A) */}
      {activeCurrentUser && activeCurrentUser.role === "student" && activeCurrentUser.status === "pending" && (
        <div className="sticky top-0 z-50 bg-amber-950/95 border-b border-amber-500/40 text-amber-200 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Bonjour <strong>{activeCurrentUser.fullName}</strong>. Votre compte est en cours de validation par vos professeurs.
            </span>
          </div>
          <a
            href="https://wa.me/212721729799?text=Bonjour%20Professeur,%20je%20viens%20de%20m'inscrire%20sur%20Pr%C3%A9pasciences%20et%20souhaite%20activer%20mon%20compte."
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1.5 transition-colors shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Activer sur WhatsApp</span>
          </a>
        </div>
      )}

      {/* Halos cosmiques élégants en mode sombre pour l'immersion physique/chimie */}
      {theme === "dark" && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-purple-900/15 blur-[120px]" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-indigo-900/15 blur-[120px]" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-cyan-950/15 blur-[120px]" />
        </div>
      )}

      {/* 1. Navbar Professionnelle (Logo H. Eddams, Switch 1ère/2ème année, Mode Nuit, Profil) */}
      <EddamsNavbar
        activeTab={activeSection || "portail"}
        theme={theme}
        onToggleTheme={toggleTheme}
        activeNiveau={niveauParam}
        onSelectNiveau={(lvl) => {
          router.push(`/eddams?rubrique=cours&niveau=${lvl}`);
        }}
      />

      {/* 2. Contenu Dynamique */}
      {/* CAS A : Page d'accueil avec les 3 Cartes 3D */}
      {activeSection === null && (
        <div className="relative z-10 flex-1 flex flex-col justify-center items-center px-4 py-12 sm:py-16 animate-fadeIn">
          {/* En-tête Noble & Épuré du Professeur */}
          <div className="text-center max-w-3xl mx-auto mb-6 flex flex-col items-center">
            {/* Logo Officiel Physique-Chimie (Atome 3D) */}
            <div className="relative mb-4 w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden shadow-2xl shadow-purple-500/30 border-2 border-purple-500/40 ring-4 ring-purple-500/10 hover:scale-105 transition-transform duration-300 bg-white dark:bg-slate-900 flex items-center justify-center p-1">
              <Image
                src="/logo-pc.webp"
                alt="Logo Physique-Chimie CPGE Pr. Hassan EDDAMS"
                width={96}
                height={96}
                className="w-full h-full object-cover rounded-full"
                priority
              />
            </div>

            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-purple-700 dark:text-purple-300 bg-purple-100/70 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-500/30 px-4 py-1.5 rounded-full mb-3 shadow-2xs">
              <Atom className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Pôle Physique-Chimie CPGE
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2.5 transition-colors">
              Pr. Hassan EDDAMS
            </h1>

            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium transition-colors">
              Professeur Agrégé de Physique-Chimie · Toutes Filières CPGE (MPSI, PCSI, TSI · MP, PSI, PC, TSI, PT)
            </p>

            {/* Accès minimaliste façon Apple au Tableau de bord Sup & Spé personnalisé */}
            <Link
              href="/dashboard"
              className="mt-5 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white dark:bg-[#0E1525] border border-black/[0.08] dark:border-white/[0.12] text-[#1D1D1F] dark:text-white text-[13px] font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:border-[#0071E3]/50 hover:shadow-[0_4px_16px_rgba(0,113,227,0.12)] transition-all group"
            >
              <CheckSquare className="w-4 h-4 text-[#0071E3] dark:text-sky-400" />
              <span>Mon tableau de bord Sup &amp; Spé</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0071E3] group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>

          {/* Les 3 Cartes 3D Fondamentales */}
          <div className="w-full">
            <GateCards3D onSelectSection={handleSelectSection} hasAccess={hasPcAccess} />
          </div>
        </div>
      )}

      {/* CAS B : Contenu de la section sélectionnée (Historique navigateur natif) */}
      {activeSection !== null && (
        <main
          className={`relative z-10 flex-1 animate-fadeIn ${
            activeSection === "cours"
              ? "pb-10"
              : "px-4 sm:px-6 lg:px-8 py-5"
          }`}
        >
          {activeSection === "concours" && (
            <ConcoursWidget
              hasAccess={hasPcAccess}
              onRequireAccess={handleRequireAccess}
              onOpenPdf={(url, title, docs, idx, page) =>
                handleOpenProtectedPdf(url, title, docs, idx, "concours", page)
              }
              onOpenVideo={handleOpenVideo}
              initialFiliere={filiereParam}
              initialSousTheme={sousThemeParam}
              focusToken={focusToken}
              onSelectFiliere={(fil) => {
                changeTrack(fil);
              }}
            />
          )}

          {activeSection === "cours" && (
            <CoursesWidget
              hasAccess={hasPcAccess}
              onRequireAccess={handleRequireAccess}
              onOpenPdf={(url, title, docs, idx, page) =>
                handleOpenProtectedPdf(url, title, docs, idx, "cours", page)
              }
              onOpenFreePdf={handleOpenFreePdf}
              onOpenVideo={handleOpenVideo}
              initialNiveau={niveauParam}
              initialChapterId={chapitreParam}
              initialTdId={tdParam}
              /* Recommandation de l'agent IA : le document demandé s'ouvre
                 immédiatement dans la visionneuse intégrée (lecture seule). */
              initialDocKind={
                docParam === "enonce" ||
                docParam === "corrige" ||
                docParam === "fiche" ||
                docParam === "session"
                  ? docParam
                  : null
              }
              initialDocId={docIdParam}
              initialDocPage={pageParam}
              focusToken={focusToken}
              onSelectNiveau={(lvl) => {
                if (lvl) {
                  router.push(`/eddams?rubrique=cours&niveau=${lvl}`);
                } else {
                  router.push(`/eddams?rubrique=cours`);
                }
              }}
            />
          )}

          {activeSection === "references" && (
            <ReferencesWidget
              onOpenPdf={handleOpenFreePdf}
              initialBookId={livreParam}
              focusToken={focusToken}
            />
          )}
        </main>
      )}

      {/* 4. Modales Universelles Drive PDF, YouTube & Verrouillage Abonnés (chargées à la demande) */}
      {pdfModal.isOpen && (
        <PdfViewerModal
          isOpen={pdfModal.isOpen}
          onClose={() => setPdfModal({ isOpen: false, url: null, title: "", docs: undefined, initialIndex: 0, initialPage: undefined })}
          url={pdfModal.url}
          title={pdfModal.title}
          docs={pdfModal.docs}
          initialIndex={pdfModal.initialIndex}
          initialPage={pdfModal.initialPage}
        />
      )}

      {videoModal.isOpen && (
        <VideoPlayerModal
          isOpen={videoModal.isOpen}
          onClose={() => setVideoModal({ isOpen: false, url: null, title: "" })}
          url={videoModal.url}
          title={videoModal.title}
        />
      )}

      {freemiumModal.isOpen && (
        <FreemiumLockModal
          isOpen={freemiumModal.isOpen}
          onClose={() =>
            setFreemiumModal((prev) => ({ ...prev, isOpen: false }))
          }
          resourceTitle={freemiumModal.resourceTitle}
          category={freemiumModal.category}
          lockStatus={lockStatus}
          studentName={activeCurrentUser?.fullName || ""}
          studentEmail={activeCurrentUser?.email || ""}
          defaultPole="pc"
        />
      )}
    </div>
  );
}

export default function EddamsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F7FA] dark:bg-[#070B14]" />}>
      <EddamsPortal />
    </Suspense>
  );
}
