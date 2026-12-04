"use client";

import React, { useEffect, useId, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  Lock,
  Clock,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  MessageCircle,
  BookOpen,
} from "lucide-react";
import { CrestIcon } from "@/components/ui/AcademicIcons";

export type LockCategory =
  | "concours"
  | "classification"
  | "cours"
  | "td"
  | "video"
  | "annales";

export type LockStatus = "guest" | "pending" | "suspended" | "wrong_offer";

interface FreemiumLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  resourceTitle: string;
  category?: LockCategory;
  lockStatus?: LockStatus;
  /** Compatibilité legacy avec isPendingStudent */
  isPendingStudent?: boolean;
  studentName?: string;
  studentEmail?: string;
  defaultPole?: "pc" | "maths";
}

function getGuestCopy(category: LockCategory): {
  badge: string;
  title: string;
  description: string;
} {
  switch (category) {
    case "concours":
      return {
        badge: "Banque de Concours · Abonnés",
        title: "Concours & Corrections Verrouillés",
        description:
          "Pour voir les concours avec leurs corrections détaillées ainsi que leurs thèmes et notions, veuillez vous inscrire à notre plateforme et contacter notre support. Nous vous répondrons dans les plus brefs délais.",
      };
    case "classification":
      return {
        badge: "Classification Intelligente · Abonnés",
        title: "Filtrage par Thèmes & Notions Verrouillé",
        description:
          "Le classement intelligent des concours par modules, thèmes et notions du programme est réservé aux étudiants inscrits. Inscrivez-vous à notre plateforme et contactez notre support pour le déverrouiller rapidement.",
      };
    case "annales":
      return {
        badge: "Annales par Chapitre · Abonnés",
        title: "Annales Classées par Chapitre Verrouillées",
        description:
          "Le partage des annales de concours ciblées pour chaque chapitre est réservé aux abonnés. Inscrivez-vous à notre plateforme et contactez notre support pour débloquer l'accès complet.",
      };
    case "td":
      return {
        badge: "TD & Devoirs Libres · Abonnés",
        title: "TDs, Exercices & Devoirs Libres Verrouillés",
        description:
          "Pour accéder aux énoncés et corrigés détaillés des TDs, exercices ciblés et devoirs libres, veuillez vous inscrire à notre plateforme et contacter notre support. Nous vous répondrons dans les plus brefs délais.",
      };
    case "cours":
      return {
        badge: "Cours & Polycopiés · Abonnés",
        title: "Cours du Professeur Verrouillés",
        description:
          "Les polycopiés officiels rédigés par le professeur et les fiches de résumé sont réservés aux étudiants abonnés. Inscrivez-vous et contactez notre support pour activer votre accès dans les plus brefs délais.",
      };
    case "video":
    default:
      return {
        badge: "Replays HD · Abonnés",
        title: "Contenu Réservé aux Abonnés",
        description:
          "Pour accéder aux séances vidéo HD, cours du professeur, TDs, devoirs libres et concours corrigés, veuillez vous inscrire à notre plateforme et contacter notre support. Nous vous contacterons dans les plus brefs délais.",
      };
  }
}

export function FreemiumLockModal({
  isOpen,
  onClose,
  resourceTitle,
  category = "video",
  lockStatus,
  isPendingStudent = false,
  studentName = "",
  studentEmail = "",
}: FreemiumLockModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const effectiveStatus: LockStatus =
    lockStatus || (isPendingStudent ? "pending" : "guest");

  // Ouverture / fermeture native via HTMLDialogElement.showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss pour Safari (absence de closedBy natif)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const guestCopy = getGuestCopy(category);
  const safeResource = resourceTitle || "Ressource PrépaSciences CPGE";

  const whatsappSupportMessage =
    effectiveStatus === "pending"
      ? `Bonjour Pr. Hassan Eddams,\n\nJe suis l'étudiant(e) : ${studentName || "Étudiant CPGE"}\nEmail : ${studentEmail || "Non renseigné"}\n\nJe me suis inscrit(e) sur PrépaSciences et mon compte est en attente de validation. Pourriez-vous activer mon accès ?\n(Ressource : ${safeResource})\n\nMerci d'avance !`
      : effectiveStatus === "wrong_offer"
      ? `Bonjour Pr. Hassan Eddams,\n\nJe suis l'étudiant(e) : ${studentName || "Étudiant CPGE"} (${studentEmail || ""}).\nMon compte actuel est activé sur l'offre Mathématiques et je souhaite ajouter l'accès à la plateforme Physique-Chimie (ou Pack Intégral).\n(Ressource : ${safeResource})\n\nMerci !`
      : `Bonjour Pr. Hassan Eddams,\n\nJe souhaite m'inscrire à la plateforme PrépaSciences (Physique-Chimie CPGE) afin de débloquer l'accès complet aux cours, TDs, vidéos et concours classés par thèmes.\n(Ressource consultée : ${safeResource})\n\nMerci de me contacter !`;

  const whatsappKhadirMessage = `Bonjour Pr. Anass Khadir,\n\nJe suis l'étudiant(e) : ${studentName || "Étudiant CPGE"}\nEmail : ${studentEmail || "Non renseigné"}\n\nJe souhaite activer mon accès à la plateforme PrépaSciences.\n(Ressource : ${safeResource})\n\nMerci d'avance !`;

  const headingText =
    effectiveStatus === "pending"
      ? "Validation en cours"
      : effectiveStatus === "suspended"
      ? "Accès temporairement suspendu"
      : effectiveStatus === "wrong_offer"
      ? "Offre Physique-Chimie requise"
      : guestCopy.title;

  const badgeText =
    effectiveStatus === "pending"
      ? "Compte en attente d'activation"
      : effectiveStatus === "suspended"
      ? "Support PrépaSciences"
      : effectiveStatus === "wrong_offer"
      ? "Mise à niveau d'abonnement"
      : guestCopy.badge;

  const bodyText =
    effectiveStatus === "pending"
      ? `Bonjour ${studentName || ""} ! Votre demande d'inscription est enregistrée. Contactez votre professeur sur WhatsApp pour activer votre accès prioritairement dans les plus brefs délais.`
      : effectiveStatus === "suspended"
      ? "Votre accès à la plateforme a été suspendu. Contactez notre support sur WhatsApp pour régulariser votre situation."
      : effectiveStatus === "wrong_offer"
      ? `Bonjour ${studentName || ""} ! Votre compte actif couvre actuellement l'offre Mathématiques. Contactez notre support sur WhatsApp pour activer l'offre Physique-Chimie ou le Pack Intégral.`
      : guestCopy.description;

  const closedByProps = { closedby: "any" } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      {...closedByProps}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        if (isOpen) {
          onClose();
        }
      }}
      className="ps-lock-dialog"
    >
      <div className="bg-[#0b1228] text-white rounded-3xl shadow-2xl w-full overflow-hidden border border-white/12 relative">
        {/* Ligne d'accent lumineuse supérieure */}
        <div className="h-1 bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-400" />

        {/* Bouton de fermeture accessible */}
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="absolute top-3.5 right-3.5 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer z-10"
          aria-label="Fermer la fenêtre"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-7 space-y-5 max-h-[88dvh] overflow-y-auto">
          {/* En-tête Icône & Titre */}
          <div className="text-center space-y-3">
            <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden shadow-xl shadow-purple-950/60 border-2 border-purple-500/40 p-0.5 bg-slate-900 flex items-center justify-center">
              <Image
                src="/logo-pc.webp"
                alt="Logo Physique-Chimie CPGE"
                width={64}
                height={64}
                className="w-full h-full object-cover rounded-full"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center border-2 border-[#0b1228] shadow-sm">
                {effectiveStatus === "pending" ? (
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10.5px] font-mono font-bold uppercase tracking-wider mb-2">
                <CrestIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>{badgeText}</span>
              </div>
              <h1 id={titleId} className="text-lg sm:text-xl font-black text-white tracking-tight">
                {headingText}
              </h1>
            </div>

            <p className="text-xs sm:text-[13px] text-slate-300/95 max-w-sm mx-auto leading-relaxed">
              {bodyText}
            </p>
          </div>

          {/* Badge Ressource demandée */}
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-300 mb-1">
              <Lock className="w-3 h-3" />
              <span>Élément verrouillé</span>
            </div>
            <p className="text-xs font-bold text-white line-clamp-2">{safeResource}</p>
          </div>

          {/* Actions selon le statut */}
          <div className="space-y-2.5">
            {effectiveStatus === "guest" ? (
              <>
                <Link
                  href="/inscription"
                  onClick={() => dialogRef.current?.close()}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-center bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:brightness-110 text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-950/60 transition-all cursor-pointer"
                >
                  <span>S&apos;inscrire à la plateforme</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={`https://wa.me/212721729799?text=${encodeURIComponent(whatsappSupportMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-center bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-950/50 transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contacter notre support (WhatsApp)</span>
                </a>

                <Link
                  href="/connexion"
                  onClick={() => dialogRef.current?.close()}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm text-center bg-white/[0.05] hover:bg-white/10 text-slate-200 border border-white/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Déjà abonné ? Se connecter</span>
                </Link>
              </>
            ) : (
              <div className="space-y-3">
                {effectiveStatus === "pending" && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-center justify-center gap-2 font-mono">
                    <Clock className="w-4 h-4 text-amber-300" />
                    <span>Activation en attente de validation</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block text-center font-bold">
                    Contacter notre support sur WhatsApp :
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href={`https://wa.me/212721729799?text=${encodeURIComponent(whatsappSupportMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Pr. Eddams (PC)</span>
                    </a>

                    <a
                      href={`https://wa.me/212659041407?text=${encodeURIComponent(whatsappKhadirMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Pr. Khadir (Maths)</span>
                    </a>
                  </div>
                </div>

                <Link
                  href="/connexion"
                  onClick={() => dialogRef.current?.close()}
                  className="w-full py-2 px-4 rounded-xl font-semibold text-xs text-center text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Changer de compte / Se reconnecter</span>
                </Link>
              </div>
            )}

            {/* Rappel bibliothèque gratuite */}
            <div className="pt-2 border-t border-white/10 space-y-1.5 text-center">
              <Link
                href="/eddams?rubrique=references"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Les livres PDF &amp; Références restent en accès libre gratuit →</span>
              </Link>
              <p className="text-[10.5px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Réponse rapide et activation immédiate après validation</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
