"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Award, 
  MapPin, 
  MessageCircle, 
  Atom, 
  Check, 
  Star, 
  GraduationCap, 
  Phone,
  Crown,
  ArrowRight,
  BookOpen,
  Radio
} from "lucide-react";
import { SessionCountdown } from "@/components/ui/SessionCountdown";
import LogoMarquee from "@/components/LogoMarquee";

export function CleanLightLanding() {
  const [activeTeacherMobile, setActiveTeacherMobile] = useState<"pc" | "maths">("pc");
  const [pricingMode, setPricingMode] = useState<"live" | "ressources">("live");
  const [activePlanMobile, setActivePlanMobile] = useState<"double" | "maths" | "pc">("double");
  const livePanelRef = useRef<HTMLDivElement>(null);
  const ressourcesPanelRef = useRef<HTMLDivElement>(null);
  const liveTabRef = useRef<HTMLButtonElement>(null);
  const ressourcesTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const liveEl = livePanelRef.current;
    const resEl = ressourcesPanelRef.current;
    const handleLiveMatch = () => setPricingMode("live");
    const handleResMatch = () => setPricingMode("ressources");

    liveEl?.addEventListener("beforematch", handleLiveMatch);
    resEl?.addEventListener("beforematch", handleResMatch);
    return () => {
      liveEl?.removeEventListener("beforematch", handleLiveMatch);
      resEl?.removeEventListener("beforematch", handleResMatch);
    };
  }, []);

  const handlePricingTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const nextMode: "live" | "ressources" =
        e.key === "Home"
          ? "live"
          : e.key === "End"
            ? "ressources"
            : pricingMode === "live"
              ? "ressources"
              : "live";
      setPricingMode(nextMode);
      (nextMode === "live" ? liveTabRef : ressourcesTabRef).current?.focus();
    }
  };

  return (
    <div className="w-full bg-[#F6F7FA] text-[#0F172A]">

      {/* ========================================================================= */}
      {/* 1. HERO SECTION HAUTE ÉDITION MINIMALISTE                                 */}
      {/* ========================================================================= */}
      <section 
        id="hero"
        className="relative pt-8 sm:pt-14 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto"
      >
        {/* Lueur d'ambiance architecturale ultra-subtile (Indigo royal & Or champagne) */}
        <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[540px] bg-[radial-gradient(ellipse_65%_75%_at_30%_15%,rgba(91,33,182,0.065),transparent_70%),radial-gradient(ellipse_55%_65%_at_75%_20%,rgba(198,161,91,0.085),transparent_70%)] rounded-full blur-2xl -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* COLONNE GAUCHE (7 cols) : HERO HEADLINE, SUBTITLE, CTAS & FILIÈRES */}
          <motion.div 
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 text-left"
          >
            {/* Titre Principal Editorial Minimaliste */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold sm:font-extrabold tracking-[-0.03em] leading-[1.06] text-[#0F172A]">
              <span>L&apos;excellence en </span>
              <span className="text-[#5B21B6]">CPGE,</span>
              <br />
              <span>par la méthode </span>
              <span className="text-[#162A4A]">de nos experts.</span>
            </h1>

            {/* Sous-titre */}
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 font-normal max-w-xl leading-relaxed tracking-[-0.01em]">
              L&apos;accompagnement rigoureux de professeurs agrégés pour dominer les épreuves de Maths et de Physique-Chimie.
            </p>

            {/* Deux Boutons CTA */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <a
                href="#tarifs"
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-semibold text-white bg-[#162A4A] hover:bg-[#5B21B6] transition-all duration-200 shadow-[0_8px_22px_rgba(22,42,74,0.18)] hover:shadow-[0_12px_28px_rgba(91,33,182,0.25)] active:scale-98 text-sm sm:text-base group"
              >
                <span>Découvrir les formations</span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="#syllabus"
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-semibold text-[#162A4A] bg-white border border-slate-200/90 hover:border-[#5B21B6]/40 hover:bg-[#F3EEFD]/40 transition-all duration-200 shadow-2xs text-sm sm:text-base group"
              >
                <span>Explorer les ressources</span>
                <ArrowRight className="w-4 h-4 text-[#5B21B6] group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

            {/* Trait d'accentuation Or Prestige & Liste des Filières */}
            <div className="pt-2 space-y-2.5">
              <div className="w-16 h-1 bg-gradient-to-r from-[#9A7828] to-[#C6A15B] rounded-full" />
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-slate-700 font-mono tracking-wide">
                <span>MP</span>
                <span className="text-[#C6A15B] text-base leading-none">•</span>
                <span>PSI</span>
                <span className="text-[#C6A15B] text-base leading-none">•</span>
                <span>TSI</span>
                <span className="text-[#C6A15B] text-base leading-none">•</span>
                <span>MPSI</span>
                <span className="text-[#C6A15B] text-base leading-none">•</span>
                <span>PCSI</span>
              </div>
            </div>
          </motion.div>

          {/* COLONNE DROITE (5 cols) : PODIUM D'EXCELLENCE 3D AVEC LOGO OFFICIEL */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col items-center justify-center pt-4 lg:pt-0"
          >
            <div className="relative w-full max-w-md flex flex-col items-center">
              
              {/* CARTE / MONOLITHE FLOTTANT D'EXCELLENCE AVEC LE LOGO */}
              <div className="relative z-20 mb-4 px-6 py-4 rounded-3xl bg-white/95 border-2 border-slate-200/80 shadow-[0_20px_45px_rgba(15,23,42,0.12)] text-center backdrop-blur-md animate-floatBar">
                <div className="flex items-center justify-center gap-2.5 mb-1">
                  <Image
                    src="/logo-icon.png"
                    alt="Logo PrépaSciences"
                    width={28}
                    height={28}
                    className="w-7 h-7 object-contain"
                  />
                  <span className="text-xl sm:text-2xl font-black text-purple-900 tracking-tight">
                    PRÉPASCIENCES
                  </span>
                </div>
                <div className="text-[11px] font-mono font-bold text-purple-700 tracking-widest uppercase">
                  — EXCELLENCE CPGE —
                </div>
              </div>

              {/* LE PODIUM DES 3 MARCHES (Inspiré du mockup) */}
              <div className="relative z-10 w-full flex items-end justify-center gap-3 sm:gap-4 px-2">
                
                {/* Marche 2 : PHYSIQUE */}
                <div className="flex-1 max-w-[120px] flex flex-col items-center">
                  <div className="w-full h-28 sm:h-32 rounded-t-2xl bg-gradient-to-b from-white via-slate-50 to-slate-100 border-t-2 border-x-2 border-purple-200 shadow-md flex flex-col items-center justify-between py-3">
                    <span className="text-3xl sm:text-4xl font-black text-[#0F172A] font-mono">2</span>
                    <div className="text-center px-1">
                      <span className="block text-[11px] font-mono font-bold text-purple-800 uppercase leading-tight tracking-wider">
                        PHYSIQUE
                      </span>
                    </div>
                  </div>
                </div>

                {/* Marche 1 : 👑 1 MAJOR CNC (La plus haute, au centre) */}
                <div className="flex-1 max-w-[140px] flex flex-col items-center">
                  <div className="w-full h-36 sm:h-44 rounded-t-2xl bg-gradient-to-b from-white via-amber-50/40 to-slate-100 border-t-2 border-x-2 border-amber-300 shadow-lg flex flex-col items-center justify-between py-3">
                    <div className="flex flex-col items-center">
                      <Crown className="w-5 h-5 text-amber-500 mb-0.5" />
                      <span className="text-4xl sm:text-5xl font-black text-[#0F172A] font-mono">1</span>
                    </div>
                    <div className="text-center px-1">
                      <span className="block text-[11px] font-mono font-black text-amber-950 uppercase leading-tight tracking-wider">
                        MAJOR CNC
                      </span>
                    </div>
                  </div>
                </div>

                {/* Marche 3 : MATHS */}
                <div className="flex-1 max-w-[120px] flex flex-col items-center">
                  <div className="w-full h-20 sm:h-24 rounded-t-2xl bg-gradient-to-b from-white via-amber-50/30 to-slate-100 border-t-2 border-x-2 border-amber-300 shadow-md flex flex-col items-center justify-between py-2">
                    <span className="text-2xl sm:text-3xl font-black text-[#0F172A] font-mono">3</span>
                    <div className="text-center px-1">
                      <span className="block text-[11px] font-mono font-bold text-amber-900 uppercase leading-tight tracking-wider">
                        MATHS
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Ombre de sol du podium (Teinte prestigieuse violette et ambrée) */}
              <div className="w-full max-w-[340px] h-6 bg-gradient-to-r from-purple-200/40 via-amber-200/40 to-orange-200/40 rounded-full blur-md -mt-1" />

              {/* Signature sous le podium */}
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 font-mono">
                <Image
                  src="/logo-icon.png"
                  alt="PrépaSciences"
                  width={16}
                  height={16}
                  className="w-4 h-4 object-contain"
                />
                <span className="font-bold text-slate-700">PrépaSciences</span>
                <span className="text-slate-400">· L&apos;Excellence CPGE</span>
              </div>

            </div>
          </motion.div>

        </div>
      </section>

      {/* LIGNE DE TRANSITION FLUIDE ET RAFFINÉE ENTRE HERO ET PROFESSEURS */}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-slate-300/80 to-transparent" />
      </div>

      {/* ========================================================================= */}
      {/* 2. NOS PROFESSEURS AGRÉGÉS AVEC CONTOURS DE SÉANCES PROFESSIONNELS       */}
      {/* ========================================================================= */}
      <section 
        id="professeurs" 
        className="pt-8 sm:pt-12 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto"
      >
        {/* Section Header avec animation douce au défilement */}
        <motion.div 
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#162A4A] shadow-2xs">
            <Award className="h-3.5 w-3.5 text-[#9A7828]" />
            <span className="tracking-wide">Encadrement d&apos;Élite en CPGE</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            Nos Professeurs Agrégés
          </h2>
        </motion.div>

        {/* Sélecteur Mobile : Choix Enseignant */}
        <div className="flex md:hidden items-center justify-center p-1 rounded-xl bg-slate-100 border border-slate-200 mb-6 w-full max-w-xs mx-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTeacherMobile("pc")}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
              activeTeacherMobile === "pc"
                ? "bg-purple-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ⚛️ Pr. Eddams (PC)
          </button>
          <button
            type="button"
            onClick={() => setActiveTeacherMobile("maths")}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
              activeTeacherMobile === "maths"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📐 Pr. Khadir (Maths)
          </button>
        </div>

        {/* Conteneur des Profils Enseignants - Sans cadre, élégance pure Apple */}
        <div className="space-y-8 sm:space-y-12">
          
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* 1. PROFESSEUR PHYSIQUE-CHIMIE : PR. HASSAN EDDAMS                  */}
          {/*    PHOTO SANS CADRE NI FOND À GAUCHE — TEXTE — RÉSEAUX À DROITE (MAUVE) */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          <motion.div 
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full ${activeTeacherMobile === "pc" ? "block" : "hidden md:block"}`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              
              {/* COLONNE GAUCHE : PHOTO OFFICIELLE DÉTOURÉE SANS CADRE NI ARRIÈRE-PLAN */}
              <div className="lg:col-span-5 flex items-end justify-center lg:justify-start">
                <div className="relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[430px]">
                  <Image
                    src="/profs/prof-pc-hd.svg"
                    alt="Pr. Hassan Eddams - Professeur Agrégé de Physique-Chimie CPGE"
                    width={1023}
                    height={1312}
                    priority
                    unoptimized
                    className="w-full h-auto object-contain select-none pointer-events-none"
                  />
                </div>
              </div>

              {/* COLONNE CENTRALE : BIO, CITATION, SÉANCES & ACTIONS */}
              <div className="lg:col-span-6 space-y-5">
                {/* Badges d'En-tête */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-purple-100/90 text-purple-800 text-xs font-mono font-bold uppercase tracking-wider border border-purple-200">
                      Pôle Physique-Chimie
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-medium border border-slate-200">
                      <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      Centre CPGE Moulay Abdellah · Safi
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111827] tracking-tight">
                    Hassan Eddams
                  </h3>
                  <p className="text-purple-700 font-semibold text-sm sm:text-base">
                    Professeur Agrégé de Physique et Chimie
                  </p>
                </div>

                {/* Présentation / Bio (Style Apple épuré sans cadre) */}
                <div className="space-y-2.5 text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                  <p>
                    Je suis Professeur Agrégé de Physiques et chimie au Centre des Classes Préparatoires aux Grandes Écoles d’Ingénieurs Moulay Abdellah à Safi.
                  </p>
                  <p>
                    Depuis plusieurs années, j’accompagne des étudiants de classes préparatoires (MP, PSI, TSI), de prépas intégrées, d’écoles d’ingénieurs et d’universités dans leur parcours académique.
                  </p>
                </div>

                {/* Bloc Citation Épuré (Ligne d'accent gauche élégante, sans boîte) */}
                <div className="relative pl-4 sm:pl-5 border-l-2 border-purple-600 py-1 my-3">
                  <p className="text-xs sm:text-sm text-slate-700 italic font-medium leading-relaxed">
                    « Nous les profs, on a créé le portail PREPASCIENCES afin de mettre à disposition des ressources pédagogiques de qualité : cours, exercices corrigés, problèmes classiques, méthodes de résolution, vidéos et conseils de préparation aux concours. »
                  </p>
                </div>

                {/* Filières Préparées */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold">
                    Filières préparées :
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-800 text-xs font-mono font-bold shadow-2xs">
                    Toutes les filières CPGE
                  </span>
                </div>

                {/* Contour de Séance Professionnel */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-emerald-300" />
                      </span>
                      <span className="text-xs font-mono font-bold tracking-wide text-slate-800">
                        Prochaine séance Live
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-purple-700 bg-white border border-purple-200 px-2.5 py-0.5 rounded-full shadow-2xs">
                      Lundi &amp; Samedi 20h
                    </span>
                  </div>

                  <SessionCountdown 
                    targetDays={[1, 6]} 
                    targetHour={20} 
                    colorClass="text-purple-700" 
                    variant="light"
                  />
                </div>


                {/* Version Mobile des Réseaux Sociaux (Mauve) */}
                <div className="flex lg:hidden items-center justify-center gap-3 pt-3">
                  <span className="text-xs font-mono text-purple-700 font-bold">Réseaux &amp; Contact :</span>
                  <a
                    href="https://wa.me/212721729799?text=Bonjour%20Professeur%20Hassan%20Eddams,%20je%20souhaite%20des%20informations%20sur%20les%20cours%20de%20Physique-Chimie%20CPGE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center hover:bg-purple-200 transition-colors"
                    aria-label="WhatsApp Pr. Eddams"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <Link
                    href="/eddams"
                    className="w-9 h-9 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center hover:bg-purple-200 transition-colors"
                    aria-label="Espace PC"
                  >
                    <Atom className="w-4 h-4" />
                  </Link>
                  <a
                    href="tel:+212721729799"
                    className="w-9 h-9 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center hover:bg-purple-200 transition-colors"
                    aria-label="Téléphone Pr. Eddams"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>

              </div>

              {/* COLONNE DROITE : CODE DES RÉSEAUX SOCIAUX EN COULEURS MAUVES */}
              <aside className="hidden lg:flex lg:col-span-1 justify-center" aria-label="Réseaux sociaux Pr. Eddams">
                <div className="w-[54px] py-4 rounded-full bg-purple-50/80 border-2 border-purple-300/60 shadow-lg shadow-purple-950/5 flex flex-col items-center gap-3 backdrop-blur-md animate-floatBar">
                  {/* WhatsApp Pr. Eddams */}
                  <a
                    href="https://wa.me/212721729799?text=Bonjour%20Professeur%20Hassan%20Eddams,%20je%20souhaite%20des%20informations%20sur%20les%20cours%20de%20Physique-Chimie%20CPGE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-10 h-10 rounded-full bg-white border border-purple-200 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white hover:border-purple-700 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="WhatsApp Pr. Eddams"
                  >
                    <MessageCircle className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      WhatsApp Pr. Eddams
                    </span>
                  </a>

                  {/* Espace PC */}
                  <Link
                    href="/eddams"
                    className="group relative w-10 h-10 rounded-full bg-white border border-purple-200 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white hover:border-purple-700 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="Espace Physique-Chimie"
                  >
                    <Atom className="w-5 h-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-180" />
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      Espace PC &amp; Cours
                    </span>
                  </Link>

                  {/* Téléphone Direct */}
                  <a
                    href="tel:+212721729799"
                    className="group relative w-10 h-10 rounded-full bg-white border border-purple-200 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white hover:border-purple-700 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="Appeler Pr. Eddams"
                  >
                    <Phone className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      Appel : +212 721 729 799
                    </span>
                  </a>
                </div>
              </aside>

            </div>
          </motion.div>


          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* LIGNE DE SÉPARATION DISCRÈTE ENTRE LES DEUX PROFESSEURS             */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          <div className="hidden md:block my-4 sm:my-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent max-w-4xl mx-auto" />


          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* 2. PROFESSEUR MATHÉMATIQUES : PR. ANASS KHADIR                     */}
          {/*    TEXTE À GAUCHE — PHOTO SANS CADRE NI FOND — RÉSEAUX À DROITE (BLEU CIEL) */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          <motion.div 
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full ${activeTeacherMobile === "maths" ? "block" : "hidden md:block"}`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              
              {/* COLONNE GAUCHE (Desktop) : BIO, CITATION, SÉANCES & ACTIONS */}
              <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
                {/* Badges d'En-tête */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-100/90 text-amber-950 text-xs font-mono font-bold uppercase tracking-wider border border-amber-300/80">
                      Pôle Mathématiques
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-medium border border-slate-200">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      Centre CPGE ERRAZI · El Jadida
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111827] tracking-tight">
                    Anass Khadir
                  </h3>
                  <p className="text-amber-700 font-semibold text-sm sm:text-base">
                    Professeur Agrégé de Mathématiques
                  </p>
                </div>

                {/* Présentation / Bio (Style Apple épuré sans cadre) */}
                <div className="space-y-2.5 text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                  <p>
                    Je suis Professeur Agrégé de Mathématiques au Centre des Classes Préparatoires aux Grandes Écoles d’Ingénieurs ERRAZI à El Jadida.
                  </p>
                  <p>
                    Depuis plusieurs années, j’accompagne des étudiants de classes préparatoires (MP, PSI, TSI, ECS, ECT), de prépas intégrées, d’écoles d’ingénieurs et d’universités dans leur parcours académique.
                  </p>
                </div>

                {/* Bloc Citation Épuré (Ligne d'accent gauche élégante, sans boîte) */}
                <div className="relative pl-4 sm:pl-5 border-l-2 border-amber-500 py-1 my-3">
                  <p className="text-xs sm:text-sm text-slate-700 italic font-medium leading-relaxed">
                    « Nous les profs, on a créé le portail PREPASCIENCES afin de mettre à disposition des ressources pédagogiques de qualité : cours, exercices corrigés, problèmes classiques, méthodes de résolution, vidéos et conseils de préparation aux concours. »
                  </p>
                </div>

                {/* Filières Préparées */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold">
                    Filières préparées :
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs font-mono font-bold shadow-2xs">
                    Toutes les filières CPGE
                  </span>
                </div>

                {/* Contour de Séance Professionnel */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-emerald-300" />
                      </span>
                      <span className="text-xs font-mono font-bold tracking-wide text-slate-800">
                        Prochaine séance Live
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-amber-950 bg-white border border-amber-200 px-2.5 py-0.5 rounded-full shadow-2xs">
                      Mardi &amp; Jeudi 20h
                    </span>
                  </div>

                  <SessionCountdown 
                    targetDays={[2, 4]} 
                    targetHour={20} 
                    colorClass="text-amber-900" 
                    variant="light"
                  />
                </div>


                {/* Version Mobile des Réseaux Sociaux (Ambre & Orange) */}
                <div className="flex lg:hidden items-center justify-center gap-3 pt-3">
                  <span className="text-xs font-mono text-amber-950 font-bold">Réseaux &amp; Contact :</span>
                  <a
                    href="https://www.instagram.com/elearning.mathematics/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-amber-100/90 text-amber-900 border border-amber-200 flex items-center justify-center hover:bg-amber-200 transition-colors"
                    aria-label="Instagram Pr. Khadir"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                  <a
                    href="https://www.facebook.com/profile.php?id=100064798488374"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-amber-100/90 text-amber-900 border border-amber-200 flex items-center justify-center hover:bg-amber-200 transition-colors"
                    aria-label="Facebook Pr. Khadir"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                  <a
                    href="https://wa.me/212659041407?text=Bonjour%20Professeur%20Anass%20Khadir,%20je%20souhaite%20des%20informations%20sur%20les%20cours%20de%20Math%C3%A9matiques%20CPGE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-amber-100/90 text-amber-900 border border-amber-200 flex items-center justify-center hover:bg-amber-200 transition-colors"
                    aria-label="WhatsApp Pr. Khadir"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="https://quiz.anasskhadir.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white border border-amber-300 flex items-center justify-center overflow-hidden hover:bg-amber-50 transition-colors shadow-2xs"
                    aria-label="Espace de maths"
                    title="Espace de maths"
                  >
                    <div className="relative w-7 h-7 rounded-full overflow-hidden flex items-center justify-center">
                      <Image
                        src="/logo-espace-maths.png"
                        alt="Espace de maths"
                        width={28}
                        height={28}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </a>
                </div>

              </div>

              {/* COLONNE DROITE : PHOTO OFFICIELLE ÉTIRÉE TOUT À DROITE SANS CADRE NI ARRIÈRE-PLAN */}
              <div className="lg:col-span-5 flex items-end justify-center lg:justify-end order-1 lg:order-2">
                <div className="relative w-full max-w-[380px] sm:max-w-[460px] lg:max-w-none flex justify-center lg:justify-end items-end">
                  <Image
                    src="/profs/prof-maths.png"
                    alt="Pr. Anass Khadir - Professeur Agrégé de Mathématiques CPGE"
                    width={1085}
                    height={1450}
                    priority
                    className="w-full max-h-[560px] sm:max-h-[620px] object-contain object-bottom select-none pointer-events-none drop-shadow-sm"
                  />
                </div>
              </div>

              {/* COLONNE DROITE : CODE DES RÉSEAUX SOCIAUX EN COULEURS AMBRE & ORANGE */}
              <aside className="hidden lg:flex lg:col-span-1 justify-center order-3" aria-label="Réseaux sociaux Pr. Khadir">
                <div className="w-[54px] py-4 rounded-full bg-amber-50/80 border-2 border-amber-300/70 shadow-lg shadow-amber-950/5 flex flex-col items-center gap-3 backdrop-blur-md animate-floatBar">
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/elearning.mathematics/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-10 h-10 rounded-full bg-white border border-amber-200 flex items-center justify-center text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="Instagram Pr. Khadir"
                  >
                    <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      Instagram Maths
                    </span>
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/profile.php?id=100064798488374"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-10 h-10 rounded-full bg-white border border-amber-200 flex items-center justify-center text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="Facebook Pr. Khadir"
                  >
                    <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      Facebook Maths
                    </span>
                  </a>

                  {/* WhatsApp */}
                  <a
                    href="https://wa.me/212659041407?text=Bonjour%20Professeur%20Anass%20Khadir,%20je%20souhaite%20des%20informations%20sur%20les%20cours%20de%20Math%C3%A9matiques%20CPGE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-10 h-10 rounded-full bg-white border border-amber-200 flex items-center justify-center text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600 transition-all duration-300 shadow-2xs hover:scale-110"
                    aria-label="WhatsApp Pr. Khadir"
                  >
                    <MessageCircle className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      WhatsApp Pr. Khadir
                    </span>
                  </a>

                  {/* Espace de maths */}
                  <a
                    href="https://quiz.anasskhadir.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-10 h-10 rounded-full bg-white border-2 border-amber-400 flex items-center justify-center overflow-hidden hover:border-amber-600 hover:scale-110 transition-all duration-300 shadow-2xs"
                    aria-label="Espace de maths"
                  >
                    <div className="relative w-8 h-8 rounded-full overflow-hidden flex items-center justify-center">
                      <Image
                        src="/logo-espace-maths.png"
                        alt="Espace de maths"
                        width={32}
                        height={32}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      Espace de maths
                    </span>
                  </a>
                </div>
              </aside>

            </div>
          </motion.div>

        </div>
      </section>

      {/* Carrousel Continu du Syllabus en Direct */}
      <LogoMarquee variant="light" />

      {/* ========================================================================= */}
      {/* 3. TARIFS & INSCRIPTIONS (STAGE 3 ÉPURÉ)                                  */}
      {/* ========================================================================= */}
      <section 
        id="tarifs" 
        className="pt-10 sm:pt-16 pb-24 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto border-t border-slate-200/70"
      >
        <motion.div 
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 space-y-2"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#162A4A] shadow-2xs">
            <GraduationCap className="h-3.5 w-3.5 text-[#5B21B6]" />
            <span>Formules d&apos;Adhésion Spé 2026-2027</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            Tarifs &amp; Inscriptions
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal max-w-2xl mx-auto">
            Choisissez entre l&apos;<strong>accompagnement Live hebdomadaire</strong> (par mois) ou l&apos;<strong>accès annuel aux ressources de la plateforme</strong> sans assister aux Live (400 DH/an par matière, 600 DH/an pour les deux).
          </p>
        </motion.div>

        {/* Sélecteur Accessible de Mode d'Offre : Live (mensuel) vs Ressources (annuel) */}
        <div className="flex justify-center mb-7 sm:mb-9">
          <div
            role="tablist"
            aria-label="Type de formule tarifaire"
            onKeyDown={handlePricingTabKeyDown}
            {...({ focusgroup: "tablist nomemory" } as Record<string, string>)}
            className="inline-flex w-full max-w-3xl p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-x-auto gap-1"
          >
            <button
              ref={liveTabRef}
              id="tab-tarifs-live"
              type="button"
              role="tab"
              aria-selected={pricingMode === "live"}
              tabIndex={pricingMode === "live" ? 0 : -1}
              {...(pricingMode === "live" ? ({ focusgroupstart: "" } as Record<string, string>) : {})}
              onClick={() => setPricingMode("live")}
              className="relative flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer aria-selected:bg-[#162A4A] aria-selected:text-white text-slate-600 hover:text-slate-900 after:content-[''] after:absolute after:bottom-0 after:inset-x-4 after:border-b-[3px] after:border-transparent aria-selected:after:border-amber-400"
            >
              <span className="inline-flex items-center gap-1.5">
                <Radio className="h-4 w-4 shrink-0" />
                <span>Séances Live + Suivi</span>
              </span>
              <span className="text-[11px] font-mono opacity-90">
                300–600 DH/mois
              </span>
            </button>

            <button
              ref={ressourcesTabRef}
              id="tab-tarifs-ressources"
              type="button"
              role="tab"
              aria-selected={pricingMode === "ressources"}
              tabIndex={pricingMode === "ressources" ? 0 : -1}
              {...(pricingMode === "ressources" ? ({ focusgroupstart: "" } as Record<string, string>) : {})}
              onClick={() => setPricingMode("ressources")}
              className="relative flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer aria-selected:bg-[#5B21B6] aria-selected:text-white text-slate-600 hover:text-slate-900 after:content-[''] after:absolute after:bottom-0 after:inset-x-4 after:border-b-[3px] after:border-transparent aria-selected:after:border-amber-300"
            >
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Ressources (sans Live)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono opacity-95">
                <span>400–600 DH/an</span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-950 font-extrabold">
                  -200 DH
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Sélecteur Mobile : Choix Formule */}
        <div className="flex md:hidden items-center justify-center p-1 rounded-xl bg-slate-100 border border-slate-200 mb-6 w-full max-w-sm mx-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setActivePlanMobile("double")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activePlanMobile === "double"
                ? "bg-purple-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {pricingMode === "live" ? "★ Pack Double (600 DH)" : "★ 2 Matières (600 DH/an)"}
          </button>
          <button
            type="button"
            onClick={() => setActivePlanMobile("maths")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activePlanMobile === "maths"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {pricingMode === "live" ? "Maths (300 DH)" : "Maths (400 DH/an)"}
          </button>
          <button
            type="button"
            onClick={() => setActivePlanMobile("pc")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activePlanMobile === "pc"
                ? "bg-purple-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {pricingMode === "live" ? "Physique (300 DH)" : "PC (400 DH/an)"}
          </button>
        </div>

        {/* PANNEAU 1 : FORMULES SÉANCES LIVE + SUIVI (MENSUEL) */}
        <div
          ref={livePanelRef}
          role="tabpanel"
          aria-labelledby="tab-tarifs-live"
          hidden={pricingMode !== "live" ? ("until-found" as unknown as boolean) : undefined}
        >
        <div>
        {/* 3 Cartes Tarifaires Live */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          
          {/* Card 1 : Maths Seule */}
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex-col justify-between shadow-xs hover:shadow-md hover:border-amber-300 transition-all ${
              activePlanMobile === "maths" ? "flex" : "hidden md:flex"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-950 text-xs font-mono font-bold uppercase border border-amber-200">
                  Pôle Maths · Anass Khadir
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">Sans engagement</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">Formule Maths Seule</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Toutes les filières CPGE (MP, PC, PSI, TSI...).
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-slate-900 font-mono">
                    300 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ mois</span>
                </div>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>2 Séances Live / sem (Mardi &amp; Jeudi 20h)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Tous les modules Spé (Dunford, EVN, Séries)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Résolution annales CNC &amp; Concours Français</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Replays 4K &amp; fiches de lemmes téléchargeables</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Groupe WhatsApp 7j/7 avec Anass Khadir</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212659041407?text=Bonjour%20Professeur%20Anass%20Khadir,%20je%20souhaite%20m'inscrire%20%C3%A0%20la%20Formule%20Maths%20(300%20DH)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-xs bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 transition-all shadow-2xs"
              >
                <MessageCircle className="h-4 w-4 text-amber-700" />
                <span>S&apos;inscrire en Maths (300 DH)</span>
              </a>
            </div>
          </motion.div>

          {/* Card 2 : Pack Double Intégral (Recommandé) */}
          <motion.div 
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-3xl border-2 border-purple-500 bg-white p-6 sm:p-7 flex-col justify-between relative shadow-lg hover:shadow-xl transition-all ${
              activePlanMobile === "double" ? "flex" : "hidden md:flex"
            }`}
          >
            {/* Top Floating Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-700 text-white font-extrabold text-[11px] tracking-wide uppercase shadow-sm flex items-center gap-1.5 whitespace-nowrap">
              <Star className="h-3.5 w-3.5 fill-white" />
              <span>Formule Recommandée · 4 Séances / Semaine</span>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-mono font-bold uppercase border border-purple-200">
                  Pack Double Intégral (Maths + PC)
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900">Pack Double Excellence</h3>
                <p className="text-xs text-purple-800 font-semibold mt-0.5">
                  Préparation simultanée aux 2 matières clés des écrits et oraux.
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-purple-800 font-mono">
                    600 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ mois</span>
                </div>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-bold text-purple-900">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>4 Séances Live interactives / semaine</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Accompagnement direct par les 2 professeurs agrégés</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Maths (Khadir) + Physique-Chimie (Eddams)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Préparation écrits CNC + Mines-Ponts + CCINP + Centrale</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>2 Groupes WhatsApp d&apos;entraide 7j/7</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212716314673?text=Bonjour,%20je%20souhaite%20m'inscrire%20au%20Pack%20Double%20Int%C3%A9gral%20(Maths%20%2B%20PC%20%C3%A0%20600%20DH)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl font-bold text-xs bg-purple-700 hover:bg-purple-800 text-white shadow-xs transition-all"
              >
                <MessageCircle className="h-4 w-4 text-white" />
                <span>Rejoindre le Pack Double (600 DH)</span>
              </a>
            </div>
          </motion.div>

          {/* Card 3 : Physique Seule */}
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex-col justify-between shadow-xs hover:shadow-md hover:border-purple-300 transition-all ${
              activePlanMobile === "pc" ? "flex" : "hidden md:flex"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-xs font-mono font-bold uppercase border border-purple-200">
                  Pôle PC · Hassan Eddams
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">Sans engagement</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">Formule Physique Seule</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Toutes les filières CPGE (MP, PC, PSI, TSI...).
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-slate-900 font-mono">
                    300 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ mois</span>
                </div>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>2 Séances Live / sem (Lundi &amp; Samedi 20h)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Ondes, Quantique, Électromagnétisme, Thermodynamique</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Polycopiés officiels rédigés par Hassan Eddams</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Correction des devoirs surveillés et sessions CNC</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Groupe WhatsApp 7j/7 avec Hassan Eddams</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212721729799?text=Bonjour%20Professeur%20Hassan%20Eddams,%20je%20souhaite%20m'inscrire%20%C3%A0%20la%20Formule%20Physique%20(300%20DH)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-xs bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-all shadow-2xs"
              >
                <MessageCircle className="h-4 w-4 text-purple-700" />
                <span>S&apos;inscrire en Physique (300 DH)</span>
              </a>
            </div>
          </motion.div>

        </div>

        {/* Passerelle directe vers l'offre Ressources Annuelles */}
        <div className="mt-7 max-w-4xl mx-auto rounded-2xl border border-purple-200/80 bg-purple-50/60 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#162A4A]">
              Vous préférez bénéficier uniquement des ressources sans assister aux Live ?
            </p>
            <p className="text-xs text-slate-600">
              Accès annuel complet à la plateforme : <strong className="text-purple-800">400 DH / an</strong> par matière ou <strong className="text-purple-800">600 DH / an</strong> pour Maths + Physique-Chimie.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPricingMode("ressources")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold whitespace-nowrap transition-colors shadow-xs cursor-pointer"
          >
            <span>Voir les tarifs annuels</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        </div>
        </div>

        {/* PANNEAU 2 : FORMULES RESSOURCES PLATEFORME SANS LIVE (ANNUEL) */}
        <div
          ref={ressourcesPanelRef}
          role="tabpanel"
          aria-labelledby="tab-tarifs-ressources"
          hidden={pricingMode !== "ressources" ? ("until-found" as unknown as boolean) : undefined}
        >
        <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">

          {/* Card 1 Annuel : Ressources Maths Seule */}
          <div
            className={`rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex-col justify-between shadow-xs hover:shadow-md hover:border-amber-300 transition-all ${
              activePlanMobile === "maths" ? "flex" : "hidden md:flex"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-950 text-xs font-mono font-bold uppercase border border-amber-200">
                  Ressources Maths · Anass Khadir
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">Sans Live</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">Ressources Maths</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Accès complet à la plateforme Maths toute l&apos;année (MP, PSI, TSI…).
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-slate-900 font-mono">
                    400 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ an</span>
                </div>
                <p className="text-[11px] text-amber-800 font-medium mt-1">
                  Paiement unique pour toute l&apos;année scolaire
                </p>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Accès plateforme 24h/24 (sans séances Live)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Tous les cours &amp; fiches de synthèse PDF</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Replays vidéo 4K enregistrés illimités</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>TD, DL &amp; problèmes classiques corrigés</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Annales CNC &amp; concours français corrigées</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212659041407?text=Bonjour%20Professeur%20Anass%20Khadir,%20je%20souhaite%20m'inscrire%20%C3%A0%20l'offre%20Ressources%20Maths%20sans%20Live%20(400%20DH%2Fan)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-xs bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 transition-all shadow-2xs"
              >
                <MessageCircle className="h-4 w-4 text-amber-700" />
                <span>Accès Ressources Maths (400 DH/an)</span>
              </a>
            </div>
          </div>

          {/* Card 2 Annuel : Pack Double Ressources (Maths + PC) */}
          <div
            className={`rounded-3xl border-2 border-purple-500 bg-white p-6 sm:p-7 flex-col justify-between relative shadow-lg hover:shadow-xl transition-all ${
              activePlanMobile === "double" ? "flex" : "hidden md:flex"
            }`}
          >
            {/* Top Floating Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-700 text-white font-extrabold text-[11px] tracking-wide uppercase shadow-sm flex items-center gap-1.5 whitespace-nowrap">
              <Star className="h-3.5 w-3.5 fill-white" />
              <span>Meilleur Choix · Économisez 200 DH</span>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-mono font-bold uppercase border border-purple-200 whitespace-nowrap">
                  Pack Double (Maths + PC)
                </span>
                <span className="text-[10px] font-mono text-purple-700 font-bold whitespace-nowrap">Sans Live</span>
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900">Pack Annuel Intégral</h3>
                <p className="text-xs text-purple-800 font-semibold mt-0.5">
                  Toutes les ressources Maths &amp; Physique-Chimie toute l&apos;année en accès libre 24h/24.
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-purple-800 font-mono">
                    600 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ an</span>
                  <span className="text-xs font-mono text-slate-400 line-through">
                    800 DH
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  Soit 50 DH/mois pour les 2 matières clés des concours !
                </p>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-bold text-purple-900">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Accès intégral Maths + Physique-Chimie (sans Live)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Pôle Maths (Pr. Khadir) + Pôle PC (Pr. Eddams)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Replays vidéo 4K illimités, cours &amp; polycopiés</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Fiches de synthèse, TD/DL &amp; devoirs surveillés</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Banque d&apos;annales CNC, Mines-Ponts, Centrale &amp; CCINP</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212716314673?text=Bonjour,%20je%20souhaite%20m'inscrire%20au%20Pack%20Double%20Ressources%20annuel%20sans%20Live%20(Maths%20%2B%20PC%20%C3%A0%20600%20DH%2Fan)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl font-bold text-xs bg-purple-700 hover:bg-purple-800 text-white shadow-xs transition-all"
              >
                <MessageCircle className="h-4 w-4 text-white" />
                <span>Rejoindre le Pack Ressources (600 DH/an)</span>
              </a>
            </div>
          </div>

          {/* Card 3 Annuel : Ressources Physique-Chimie Seule */}
          <div
            className={`rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex-col justify-between shadow-xs hover:shadow-md hover:border-purple-300 transition-all ${
              activePlanMobile === "pc" ? "flex" : "hidden md:flex"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-xs font-mono font-bold uppercase border border-purple-200">
                  Ressources PC · Hassan Eddams
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">Sans Live</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">Ressources Physique</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Accès complet à la plateforme Physique-Chimie toute l&apos;année (MP, PSI, TSI…).
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-slate-900 font-mono">
                    400 DH
                  </span>
                  <span className="text-slate-500 text-xs font-mono font-bold">/ an</span>
                </div>
                <p className="text-[11px] text-purple-800 font-medium mt-1">
                  Paiement unique pour toute l&apos;année scolaire
                </p>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-slate-700 border-t border-slate-100">
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Accès plateforme 24h/24 (sans séances Live)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Polycopiés officiels rédigés par Hassan Eddams</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Replays vidéo 4K : Ondes, Quantique, Électromag, Thermo</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Devoirs surveillés &amp; sessions CNC corrigées</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-purple-600 shrink-0" />
                  <span>Fiches méthodes &amp; résumés téléchargeables</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212721729799?text=Bonjour%20Professeur%20Hassan%20Eddams,%20je%20souhaite%20m'inscrire%20%C3%A0%20l'offre%20Ressources%20Physique%20sans%20Live%20(400%20DH%2Fan)"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-xs bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-all shadow-2xs"
              >
                <MessageCircle className="h-4 w-4 text-purple-700" />
                <span>Accès Ressources PC (400 DH/an)</span>
              </a>
            </div>
          </div>

        </div>

        {/* Passerelle retour vers les Séances Live */}
        <div className="mt-7 max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-2xs">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#162A4A]">
              Envie d&apos;assister aux séances Live interactives + suivi WhatsApp 7j/7 ?
            </p>
            <p className="text-xs text-slate-600">
              Nos formules avec Live hebdomadaires sont disponibles à <strong className="text-[#162A4A]">300 DH / mois</strong> par matière ou <strong className="text-[#162A4A]">600 DH / mois</strong> (Pack Double).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPricingMode("live")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162A4A] hover:bg-purple-800 text-white text-xs font-bold whitespace-nowrap transition-colors shadow-xs cursor-pointer"
          >
            <span>Voir les formules Live</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        </div>
        </div>
      </section>

    </div>
  );
}
