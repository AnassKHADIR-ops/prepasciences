"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle, ShieldCheck } from "lucide-react";
import { ShowcaseCube3D, type CubeScreen } from "@/components/Landing/ShowcaseCube3D";

// Captures Physique-Chimie (Pr. Hassan Eddams)
import pcPortail from "@/assets/apercu/portail.png";
import pcCours from "@/assets/apercu/cours.png";
import pcBibliotheque from "@/assets/apercu/bibliotheque.png";
import pcVideos from "@/assets/apercu/videos.png";
import pcTd from "@/assets/apercu/td.png";
import pcConcours from "@/assets/apercu/concours.png";
import pcProgramme from "@/assets/apercu/programme.png";
import pcSuivi from "@/assets/apercu/suivi.png";
import pcAssistant from "@/assets/apercu/assistant.png";
import pcContact from "@/assets/apercu/contact.png";

// Captures Mathématiques (Pr. Anass Khadir)
import mPortail from "@/assets/apercu-maths/portail.png";
import mParcours from "@/assets/apercu-maths/parcours.png";
import mProgramme from "@/assets/apercu-maths/programme.png";
import mFiches from "@/assets/apercu-maths/fiches.png";
import mVideos from "@/assets/apercu-maths/videos.png";
import mTd from "@/assets/apercu-maths/td.png";
import mBanque from "@/assets/apercu-maths/banque.png";
import mQcm from "@/assets/apercu-maths/qcm.png";
import mSuivi from "@/assets/apercu-maths/suivi.png";
import mMentor from "@/assets/apercu-maths/mentor.png";
import mContact from "@/assets/apercu-maths/contact.png";

const PC_SCREENS: CubeScreen[] = [
  { img: pcPortail, title: "Votre portail" },
  { img: pcCours, title: "Cours & fiches" },
  { img: pcBibliotheque, title: "Bibliothèque" },
  { img: pcVideos, title: "Vidéos & annales" },
  { img: pcTd, title: "TD & corrigés" },
  { img: pcConcours, title: "Concours CPGE" },
  { img: pcProgramme, title: "Programme officiel" },
  { img: pcSuivi, title: "Mon suivi" },
  { img: pcAssistant, title: "Assistant IA" },
  { img: pcContact, title: "Contact direct prof" },
];

// Le cube Maths montre les 4 premières dans l'ordre 1re, 4e, 3e, 2e, puis les suivantes dans l'ordre de la liste.
// Ce qu'on voit donc : Portail, QCM, Suivi, Replays, TD, Fiches, Annales, Programme, Parcours, Mentor, Contact.
const MATHS_SCREENS: CubeScreen[] = [
  { img: mPortail, title: "Portail Maths" },
  { img: mVideos, title: "Replays HD" },
  { img: mSuivi, title: "Suivi & maîtrise" },
  { img: mQcm, title: "Mode concours QCM" },
  { img: mTd, title: "TD & DL corrigés" },
  { img: mFiches, title: "Cours & fiches PDF" },
  { img: mBanque, title: "Banque d'annales" },
  { img: mProgramme, title: "Programme interactif" },
  { img: mParcours, title: "Parcours CPGE" },
  { img: mMentor, title: "Mentor IA Maths" },
  { img: mContact, title: "Contact Pr. Khadir" },
];

const PC_WHATSAPP =
  "https://wa.me/212721729799?text=Bonjour%20Professeur%20Hassan%20Eddams,%20je%20souhaite%20m'inscrire%20%C3%A0%20l'offre%20Ressources%20Physique%20sans%20Live%20(400%20DH%2Fan)";
const MATHS_WHATSAPP =
  "https://wa.me/212659041407?text=Bonjour%20Professeur%20Anass%20Khadir,%20je%20souhaite%20m'inscrire%20%C3%A0%20l'offre%20Ressources%20Maths%20sans%20Live%20(400%20DH%2Fan)";
const MATHS_PLATFORM_URL = "https://quiz.anasskhadir.com/";

const PC_FEATURES = [
  "Cours & polycopiés Pr. Eddams",
  "Replays vidéo & résumés PDF",
  "Annales CNC, Mines, Centrale, CCINP",
  "Suivi, IA & contact direct prof",
];

const MATHS_FEATURES = [
  "Cours, fiches & TD/DL corrigés",
  "Replays HD & programme interactif",
  "QCM chronométrés & annales concours",
  "Suivi, Mentor IA & Pr. Khadir",
];

export function PlatformShowcase() {
  return (
    <section
      id="apercu"
      aria-labelledby="apercu-titre"
      className="relative overflow-x-clip py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1380px] mx-auto scroll-mt-16"
    >
      {/* En-tête épuré */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <h2
          id="apercu-titre"
          className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-[#0F172A] text-balance"
        >
          Deux plateformes, un seul objectif
        </h2>
      </div>

      {/* ================================================================= */}
      {/* 1. PHYSIQUE-CHIMIE : CUBE À GAUCHE · TARIF À DROITE               */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7">
          <ShowcaseCube3D
            screens={PC_SCREENS}
            accent="violet"
            lightFrom="left"
            initialBagOffset={0}
            label="Aperçu interactif de la plateforme Physique-Chimie du Pr. Hassan Eddams"
          />
        </div>

        <article className="lg:col-span-5 rounded-[2rem] border border-purple-200/70 bg-white p-7 sm:p-9 shadow-[0_20px_60px_-24px_rgba(91,33,182,0.18)] flex flex-col justify-between gap-7">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-purple-50 border border-purple-200/80 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wide text-purple-800">
                Physique-Chimie · Pr. Eddams
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500">
                Sans Live
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                Ressources PC
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                MP · PSI · PC · TSI · PT
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl sm:text-[3.4rem] font-black tracking-tight text-[#0F172A]">
                400
              </span>
              <span className="font-mono text-xl font-bold text-[#5B21B6]">DH</span>
              <span className="font-mono text-sm font-semibold text-slate-400">/ an</span>
            </div>

            <ul className="space-y-3 pt-5 border-t border-slate-100 text-sm text-slate-700">
              {PC_FEATURES.map((feat) => (
                <li key={feat} className="flex items-center gap-3">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-purple-100 text-purple-700">
                    <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <a
              href={PC_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#162A4A] px-4 py-3.5 text-sm font-bold text-white whitespace-nowrap shadow-sm transition-colors hover:bg-[#5B21B6]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Accéder en PC · 400 DH/an
            </a>
            <Link
              href="/inscription"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-purple-50/70 px-4 py-3 text-sm font-semibold text-purple-900 whitespace-nowrap ring-1 ring-purple-200/80 transition-colors hover:bg-purple-100/80"
            >
              <span>Demander 3 jours d&apos;essai</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Satisfait ou remboursé (remboursement complet)
            </p>
          </div>
        </article>
      </div>

      {/* ================================================================= */}
      {/* 2. MATHÉMATIQUES : TARIF À GAUCHE · CUBE À DROITE (MIROIR)        */}
      {/* ================================================================= */}
      <div className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <article className="order-2 lg:order-1 lg:col-span-5 rounded-[2rem] border border-amber-200/80 bg-white p-7 sm:p-9 shadow-[0_20px_60px_-24px_rgba(22,42,74,0.16)] flex flex-col justify-between gap-7">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wide text-amber-900">
                Maths · Pr. Khadir
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500">
                Sans Live
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                Ressources Maths
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                MPSI · MP · PCSI · PSI · TSI · ECS · ECT
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl sm:text-[3.4rem] font-black tracking-tight text-[#0F172A]">
                400
              </span>
              <span className="font-mono text-xl font-bold text-amber-600">DH</span>
              <span className="font-mono text-sm font-semibold text-slate-400">/ an</span>
            </div>

            <ul className="space-y-3 pt-5 border-t border-slate-100 text-sm text-slate-700">
              {MATHS_FEATURES.map((feat) => (
                <li key={feat} className="flex items-center gap-3">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                    <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <a
              href={MATHS_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3.5 text-sm font-bold text-amber-950 whitespace-nowrap shadow-2xs transition-colors hover:bg-amber-100"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              Accéder en Maths · 400 DH/an
            </a>
            <a
              href={MATHS_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-50/70 px-4 py-3 text-sm font-semibold text-[#162A4A] whitespace-nowrap ring-1 ring-blue-200/80 transition-colors hover:bg-blue-100/80"
            >
              <span>Demander 3 jours d&apos;essai</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Satisfait ou remboursé (remboursement complet)
            </p>
          </div>
        </article>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <ShowcaseCube3D
            screens={MATHS_SCREENS}
            accent="sapphire"
            lightFrom="right"
            initialBagOffset={0}
            label="Aperçu interactif de la plateforme Mathématiques du Pr. Anass Khadir"
          />
        </div>
      </div>
    </section>
  );
}
