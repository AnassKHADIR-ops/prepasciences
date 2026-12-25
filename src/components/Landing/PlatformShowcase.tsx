"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import cours from "@/assets/apercu/cours.png";
import bibliotheque from "@/assets/apercu/bibliotheque.png";
import videos from "@/assets/apercu/videos.png";
import td from "@/assets/apercu/td.png";
import concours from "@/assets/apercu/concours.png";
import suivi from "@/assets/apercu/suivi.png";
import assistant from "@/assets/apercu/assistant.png";
import contact from "@/assets/apercu/contact.png";

type Screen = { img: StaticImageData; title: string; text: string };
type Pair = [Screen, Screen];

const GROUPS: { label: string; screens: Pair }[] = [
  {
    label: "Comprendre",
    screens: [
      { img: cours, title: "Cours & fiches", text: "Le cours complet. La fiche pour la veille du DS." },
      { img: bibliotheque, title: "Bibliothèque de références", text: "Les références de la prépa, à portée de clic." },
    ],
  },
  {
    label: "S'entraîner",
    screens: [
      { img: videos, title: "Vidéos & annales", text: "Revoyez la séance, attaquez le sujet." },
      { img: td, title: "TD & corrigés", text: "Cherchez d'abord. Comparez ensuite." },
    ],
  },
  {
    label: "Concours",
    screens: [
      { img: concours, title: "Concours CPGE", text: "CNC, Mines, Centrale, CCINP : triés par thème." },
      { img: suivi, title: "Mon suivi", text: "Sachez quoi retravailler avant le jour J." },
    ],
  },
  {
    label: "Entraide",
    screens: [
      { img: assistant, title: "Assistant IA", text: "Une photo de l'exercice, une piste tout de suite." },
      { img: contact, title: "Contact direct profs", text: "Votre essai, lu par votre professeur." },
    ],
  },
];

/** Deux écrans recto verso : un clic retourne la carte. */
function FlipCard({ screens, hint, onHinted }: { screens: Pair; hint: boolean; onHinted: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const shown = flipped ? 1 : 0;
  const card = useRef<HTMLDivElement>(null);

  // Une seule fois : 3 s après que la carte est à l'écran, elle se retourne d'elle-même
  // pour montrer qu'il y a un verso. Un clic avant annule.
  useEffect(() => {
    const el = card.current;
    if (!hint || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = window.setTimeout(() => {
          setFlipped(true);
          onHinted();
        }, 3000);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [hint, onHinted]);

  const flip = () => {
    setFlipped((f) => !f);
    onHinted(); // l'élève a la main : plus aucun retournement automatique
  };

  return (
    <>
      <div ref={card} className="perspective-distant">
        <div
          onClick={flip}
          className={`grid cursor-pointer transform-3d motion-safe:transition-transform motion-safe:duration-700 ${flipped ? "rotate-y-180" : ""}`}
        >
          {screens.map((s, i) => (
            <figure
              key={s.title}
              inert={shown !== i}
              className={`[grid-area:1/1] backface-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm ${i === 1 ? "rotate-y-180" : ""}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#F6F7FA]">
                <Image
                  src={s.img}
                  alt={`Écran « ${s.title} » de la plateforme PrépaSciences`}
                  fill
                  sizes="(min-width: 768px) 650px, 100vw"
                  className="object-contain"
                />
              </div>
              <figcaption className="px-2 pt-4 pb-2">
                <h3 className="font-display text-lg font-bold text-[#162A4A]">{s.title}</h3>
                <p className="mt-1 text-sm sm:text-base text-slate-600">{s.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={flip}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#5B21B6] cursor-pointer hover:border-[#5B21B6]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retourner : {screens[1 - shown].title}
        </button>
      </div>
    </>
  );
}

export function PlatformShowcase() {
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(true);
  const stopHint = useCallback(() => setHint(false), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + GROUPS.length) % GROUPS.length;
    setActive(next);
    document.getElementById(`apercu-tab-${next}`)?.focus();
  };

  return (
    <section
      id="apercu"
      aria-labelledby="apercu-titre"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1120px] mx-auto"
    >
      <h2
        id="apercu-titre"
        className="font-display text-center text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] text-balance"
      >
        Tout ce qu&apos;il faut entre le cours et le concours
      </h2>

      <div
        role="tablist"
        aria-label="Aperçu de la plateforme"
        onKeyDown={onKeyDown}
        className="relative mt-8 mx-auto grid max-w-xl grid-cols-4 rounded-full border border-slate-200 bg-white p-1"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full bg-[#5B21B6] motion-safe:transition-transform motion-safe:duration-300"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
        {GROUPS.map((g, i) => (
          <button
            key={g.label}
            id={`apercu-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls="apercu-panneau"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className="relative z-10 min-h-11 rounded-full px-1 text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer transition-colors aria-selected:text-white"
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* key : la carte revient sur sa face avant à chaque changement d'onglet */}
      <div
        key={active}
        id="apercu-panneau"
        role="tabpanel"
        aria-labelledby={`apercu-tab-${active}`}
        className="mt-8 mx-auto max-w-2xl motion-safe:animate-[apercu-in_0.4s_ease-out]"
      >
        <FlipCard screens={GROUPS[active].screens} hint={hint} onHinted={stopHint} />
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/inscription"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#162A4A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
        >
          Demander mon accès
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
