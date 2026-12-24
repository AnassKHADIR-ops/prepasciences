"use client";

import React, { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/AuthContext";
import { useCourses } from "@/context/CoursesContext";
import { StudentOffer, UserProfile } from "@/types/auth";
import { parseNotesMeta } from "@/lib/authStore";
import {
  TRIAL_PRESET_DAYS,
  MIN_TRIAL_DAYS,
  MAX_TRIAL_DAYS,
  isValidTrialDays,
  isActiveTrialStudent,
  isPermanentActiveStudent,
  formatRemainingTrialTime,
  formatTrialDateTime,
  computeTrialExpiryIso,
} from "@/lib/trials";
import { BatchDocumentEntry } from "@/types/courses";
import { EddamsNavbar } from "@/components/eddams/EddamsNavbar";
import { DEFAULT_TRACK, activeTracks, getTrack, type TrackId } from "@/lib/tracks";
import {
  addSessionToChapter,
  addExerciseToChapter,
  addFicheToChapter,
  addBatchChapter,
  addModule,
  addChapterToModule,
  ensureModuleExistsInTrack,
  loadTrackModulesForEditor,
  copyChapterToTracks,
} from "@/lib/coursesStore";
import { TrackSelectorCheckboxes } from "@/components/eddams/TrackSelectorCheckboxes";
import {
  Users,
  PlusCircle,
  FolderPlus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageCircle,
  Trash2,
  FileText,
  PlayCircle,
  Layers,
  Search,
  Check,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  KeyRound,
  Inbox,
  Clock,
  Timer,
  Ban,
} from "lucide-react";
import { CrestIcon } from "@/components/ui/AcademicIcons";

const ProfessorInboxPanel = dynamic(
  () => import("@/components/dashboard/ProfessorInboxPanel").then((m) => m.ProfessorInboxPanel),
  { ssr: false }
);

export default function DashboardProfPage() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const {
    currentUser,
    isAuthReady,
    isAdmin,
    isTeacher,
    students,
    updateStatus,
    grantTrial,
    deleteStudentById,
    register,
    refreshUsersFromCloud,
    adminResetPassword,
    quickApprove,
  } = useAuth();

  const {
    courses,
    trackId,
    setTrackId,
    createSession,
    createExercise,
    createFiche,
    createBatchChapter,
    createModule,
    editModule,
    removeModule,
    createChapter,
    editChapter,
    removeChapter,
    refreshCourses,
  } = useCourses();

  const activeTrack = getTrack(trackId);
  const [selectedTargetTracks, setSelectedTargetTracks] = useState<TrackId[]>([trackId]);
  const [copyChapterModal, setCopyChapterModal] = useState<{
    moduleId: string;
    chapterId: string;
    chapterTitle: string;
    targets: TrackId[];
    isCopying: boolean;
  } | null>(null);

  // Navigation par onglets
  const [activeTab, setActiveTab] = useState<
    "students" | "inbox" | "single_add" | "batch_add" | "modules_mgmt"
  >("students");
  const [inboxUnreadCount, setInboxUnreadCount] = useState(0);

  // Ouvrir directement l'onglet Boîte de réception via ?tab=inbox (depuis Telegram) + charger le badge non-lus
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "inbox") {
        setActiveTab("inbox");
      }
    }
  }, []);

  React.useEffect(() => {
    if (!isAuthReady || (!isAdmin && !isTeacher)) return;
    let cancelled = false;
    fetch("/api/admin/inbox", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && typeof data.unreadCount === "number") {
          setInboxUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthReady, isAdmin, isTeacher]);

  // Thème Sombre / Mode Naturel
  const [theme, setTheme] = useState<"light" | "dark">("light");

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("eddams_theme");
      if (saved === "dark" || saved === "light") {
        const timer = setTimeout(() => {
          setTheme(saved);
        }, 0);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem("eddams_theme", next);
    } catch {}
  };

  // Notifications
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 5000);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 1 : GESTION DES ÉTUDIANTS ACTIFS (PERMANENTS VS ESSAI)
  // ══════════════════════════════════════════════════════════════════════════
  const [studentSearch, setStudentSearch] = useState("");
  const [activeAccessTab, setActiveAccessTab] = useState<
    "permanent" | "trial" | "pending" | "suspended"
  >("permanent");
  const [offerFilter, setOfferFilter] = useState<"all" | StudentOffer>("all");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // Rafraîchit le compte à rebours des périodes d'essai et les demandes toutes les 60 secondes
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowTick(Date.now());
      if (document.visibilityState === "visible" && (isAdmin || isTeacher)) {
        void refreshUsersFromCloud();
      }
    }, 60_000);
    const handleFocus = () => {
      if (document.visibilityState === "visible" && (isAdmin || isTeacher)) {
        void refreshUsersFromCloud();
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [isAdmin, isTeacher, refreshUsersFromCloud]);

  const permanentStudents = useMemo(
    () => students.filter((s) => isPermanentActiveStudent(s)),
    [students]
  );

  const trialStudents = useMemo(
    () =>
      students
        .filter((s) => isActiveTrialStudent(s, nowTick))
        .sort((a, b) => Date.parse(a.trialExpiresAt || "") - Date.parse(b.trialExpiresAt || "")),
    [students, nowTick]
  );

  const pendingStudents = useMemo(
    () =>
      students
        .filter((s) => s.role === "student" && s.status === "pending")
        .sort((a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || "")),
    [students]
  );

  const suspendedStudents = useMemo(
    () =>
      students
        .filter(
          (s) =>
            s.role === "student" &&
            (s.status === "suspended" ||
              (s.status === "active" &&
                Boolean(s.trialExpiresAt) &&
                !isActiveTrialStudent(s, nowTick)))
        )
        .sort((a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || "")),
    [students, nowTick]
  );

  const activeTotalCount = permanentStudents.length + trialStudents.length;

  const urgentTrialCount = useMemo(
    () =>
      trialStudents.filter((s) =>
        s.trialExpiresAt ? formatRemainingTrialTime(s.trialExpiresAt, nowTick).isUrgent : false
      ).length,
    [trialStudents, nowTick]
  );

  const currentTabStudents = useMemo(
    () =>
      activeAccessTab === "pending"
        ? pendingStudents
        : activeAccessTab === "suspended"
        ? suspendedStudents
        : activeAccessTab === "trial"
        ? trialStudents
        : permanentStudents,
    [activeAccessTab, pendingStudents, suspendedStudents, trialStudents, permanentStudents]
  );

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    // Si une recherche (2+ caractères) est saisie, chercher dans TOUS les étudiants
    // afin qu'aucune demande ou compte révoqué ne soit jamais introuvable.
    const pool = q.length >= 2 ? students : currentTabStudents;
    return pool.filter((s) => {
      const matchOffer = offerFilter === "all" || s.offer === offerFilter;
      const matchQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.center.toLowerCase().includes(q) ||
        s.filiere.toLowerCase().includes(q);
      return matchOffer && matchQuery;
    });
  }, [students, currentTabStudents, offerFilter, studentSearch]);

  const handlePromotePermanent = async (student: UserProfile) => {
    const res = await updateStatus(student.id, "active");
    if (res.success) {
      showToast("success", `${student.fullName} est désormais validé en accès permanent !`);
      setActiveAccessTab("permanent");
    } else {
      showToast("error", res.error || "Erreur lors de la validation permanente.");
    }
  };

  const handleRevokeImmediately = async (student: UserProfile) => {
    if (
      !confirm(
        `Révoquer immédiatement l'accès de ${student.fullName} ? L'étudiant sera retiré de la liste active.`
      )
    ) {
      return;
    }
    const res = await updateStatus(student.id, "suspended");
    if (res.success) {
      showToast("success", `Accès révoqué immédiatement pour ${student.fullName}.`);
    } else {
      showToast("error", res.error || "Erreur lors de la révocation.");
    }
  };

  // Modale "Passer en essai" / "Modifier la durée d'essai"
  const [trialModal, setTrialModal] = useState<{
    isOpen: boolean;
    student: UserProfile | null;
    days: string;
    isSubmitting: boolean;
  }>({
    isOpen: false,
    student: null,
    days: "7",
    isSubmitting: false,
  });

  const openTrialModal = (student: UserProfile) => {
    const initialDays =
      student.trialDays && isValidTrialDays(student.trialDays) ? String(student.trialDays) : "7";
    setTrialModal({
      isOpen: true,
      student,
      days: initialDays,
      isSubmitting: false,
    });
  };

  const parsedTrialModalDays = Number(trialModal.days);
  const isTrialModalDaysValid = isValidTrialDays(parsedTrialModalDays);
  const trialModalPreviewIso = isTrialModalDaysValid
    ? computeTrialExpiryIso(parsedTrialModalDays, nowTick)
    : null;

  const handleConfirmTrialModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trialModal.student) return;
    if (!isTrialModalDaysValid) {
      showToast("error", `La durée doit être un entier entre ${MIN_TRIAL_DAYS} et ${MAX_TRIAL_DAYS} jours.`);
      return;
    }
    setTrialModal((prev) => ({ ...prev, isSubmitting: true }));
    const res = await grantTrial(trialModal.student.id, parsedTrialModalDays);
    if (res.success) {
      showToast(
        "success",
        `${trialModal.student.fullName} est en période d'essai pour ${parsedTrialModalDays} jour(s).`
      );
      setTrialModal({ isOpen: false, student: null, days: "7", isSubmitting: false });
      setActiveAccessTab("trial");
    } else {
      setTrialModal((prev) => ({ ...prev, isSubmitting: false }));
      showToast("error", res.error || "Impossible d'appliquer la période d'essai.");
    }
  };

  const handleDelete = async (student: UserProfile) => {
    if (confirm(`Confirmez-vous la suppression définitive du compte de ${student.fullName} ?`)) {
      const res = await deleteStudentById(student.id);
      if (res.success) {
        showToast("success", `Compte de ${student.fullName} supprimé définitivement.`);
      } else {
        showToast("error", res.error || "Impossible de supprimer cet étudiant.");
      }
    }
  };

  // Formulaire d'ajout manuel rapide d'un étudiant par le professeur
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualFiliere, setManualFiliere] = useState<TrackId>(DEFAULT_TRACK);
  const [manualCenter, setManualCenter] = useState("");
  const [manualOffer, setManualOffer] = useState<StudentOffer>("pc");

  const handleManualAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualEmail.trim()) {
      showToast("error", "Nom et email obligatoires.");
      return;
    }
    const res = await register({
      fullName: manualName.trim(),
      email: manualEmail.trim(),
      phone: manualPhone.trim() || "+212600000000",
      filiere: manualFiliere,
      center: manualCenter.trim() || "CPGE Maroc",
      offer: manualOffer,
      activateImmediately: true,
    });
    if (res.success && res.user) {
      showToast("success", `Étudiant ${res.user.fullName} inscrit et activé immédiatement.`);
      setShowAddStudentModal(false);
      setManualName("");
      setManualEmail("");
      setManualPhone("");
      setManualCenter("");
    } else {
      showToast("error", res.error || "Erreur lors de l'ajout.");
    }
  };

  // ── Actualisation manuelle de la liste des étudiants ──
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const handleCloudSync = async () => {
    setIsSyncingCloud(true);
    try {
      await refreshUsersFromCloud();
      showToast("success", "Liste des étudiants actualisée.");
    } catch {
      showToast("error", "Impossible d'actualiser la liste pour le moment.");
    } finally {
      setIsSyncingCloud(false);
    }
  };

  // ── Activation Rapide par Email (Accès Permanent ou Période d'essai) ──
  const [quickApproveEmail, setQuickApproveEmail] = useState("");
  const [quickTrialDays, setQuickTrialDays] = useState("7");
  const [isQuickApproving, setIsQuickApproving] = useState(false);

  const handleQuickActivate = async (mode: "permanent" | "trial") => {
    const cleanEmail = quickApproveEmail.trim();
    if (!cleanEmail) {
      showToast("error", "Veuillez saisir une adresse e-mail.");
      return;
    }
    let trialDays: number | undefined;
    if (mode === "trial") {
      const parsed = Number(quickTrialDays);
      if (!isValidTrialDays(parsed)) {
        showToast("error", `Choisissez une durée d'essai entre ${MIN_TRIAL_DAYS} et ${MAX_TRIAL_DAYS} jours.`);
        return;
      }
      trialDays = parsed;
    }

    setIsQuickApproving(true);
    try {
      const res = await quickApprove({
        email: cleanEmail,
        mode,
        trialDays,
      });
      if (res.success) {
        showToast("success", res.message);
        setQuickApproveEmail("");
        setActiveAccessTab(mode === "trial" ? "trial" : "permanent");
      } else {
        showToast("error", res.message || "Erreur lors de l'activation rapide.");
      }
    } catch {
      showToast("error", "Erreur lors de l'activation.");
    } finally {
      setIsQuickApproving(false);
    }
  };

  const handleQuickApproveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleQuickActivate("permanent");
  };

  // ── Modale de Réinitialisation / Changement de mot de passe par le Professeur ──
  const [resetPasswordModal, setResetPasswordModal] = useState<{
    isOpen: boolean;
    student: UserProfile | null;
    newPassword: string;
    showPassword: boolean;
  }>({
    isOpen: false,
    student: null,
    newPassword: "",
    showPassword: false,
  });

  const handleOpenResetPasswordModal = (student: UserProfile) => {
    // Générer par défaut un mot de passe mémorisable ex: Prepa2026!
    const defaultPass = `Prepa${Math.floor(1000 + Math.random() * 9000)}!`;
    setResetPasswordModal({
      isOpen: true,
      student,
      newPassword: defaultPass,
      showPassword: true,
    });
  };

  const handleAdminResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordModal.student) return;
    if (!resetPasswordModal.newPassword || resetPasswordModal.newPassword.length < 4) {
      showToast("error", "Le mot de passe doit comporter au moins 4 caractères.");
      return;
    }
    try {
      const res = await adminResetPassword(resetPasswordModal.student.id, resetPasswordModal.newPassword);
      if (res.success) {
        showToast("success", `Mot de passe mis à jour avec succès pour ${resetPasswordModal.student.fullName} !`);
        setResetPasswordModal((prev) => ({ ...prev, isOpen: false }));
      } else {
        showToast("error", res.error || "Erreur lors de la mise à jour.");
      }
    } catch {
      showToast("error", "Erreur lors de la réinitialisation.");
    }
  };

  const handleAdminResetAndSendWhatsApp = async () => {
    if (!resetPasswordModal.student) return;
    const student = resetPasswordModal.student;
    const pass = resetPasswordModal.newPassword;
    if (!pass || pass.length < 4) {
      showToast("error", "Le mot de passe doit comporter au moins 4 caractères.");
      return;
    }

    try {
      const res = await adminResetPassword(student.id, pass);
      if (res.success) {
        showToast("success", `Mot de passe enregistré pour ${student.fullName}. Ouverture de WhatsApp...`);
        setResetPasswordModal((prev) => ({ ...prev, isOpen: false }));

        const cleanPhone = student.phone.replace(/[^0-9]/g, "");
        const waText = `Bonjour ${student.fullName},\n\nVotre mot de passe pour la plateforme Prépasciences CPGE a été réinitialisé par votre professeur :\n\n🔑 Nouveau mot de passe : ${pass}\n📧 Email : ${student.email}\n🌐 Connexion : https://www.prepasciences.com/connexion\n\nBonne continuation dans vos révisions !`;
        window.open(`https://wa.me/${cleanPhone || "212600000000"}?text=${encodeURIComponent(waText)}`, "_blank");
      } else {
        showToast("error", res.error || "Erreur lors de la sauvegarde.");
      }
    } catch {
      showToast("error", "Erreur lors de la validation.");
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 2 : INSERTION UNITAIRE (TD avec MULTI-CORRIGÉS, SÉANCES, FICHES)
  // ══════════════════════════════════════════════════════════════════════════
  const [singleType, setSingleType] = useState<"td" | "session" | "fiche">("td");
  const [selectedModuleId, setSelectedModuleId] = useState<string>(courses[0]?.id || "em");
  const currentModule = useMemo(() => courses.find((m) => m.id === selectedModuleId), [courses, selectedModuleId]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(courses[0]?.chapitres[0]?.id || "");
  const [batchModuleId, setBatchModuleId] = useState<string>(courses[0]?.id || "");

  // Changement de filière : les sélections module/chapitre de l'ancienne filière
  // deviennent invalides (les identifiants n'existent que dans leur filière).
  const [selectionTrack, setSelectionTrack] = useState(trackId);
  if (selectionTrack !== trackId) {
    setSelectionTrack(trackId);
    setSelectedModuleId(courses[0]?.id || "");
    setSelectedChapterId(courses[0]?.chapitres[0]?.id || "");
    setBatchModuleId(courses[0]?.id || "");
    setSelectedTargetTracks([trackId]);
  }

  const handleModuleSelect = (modId: string) => {
    setSelectedModuleId(modId);
    const mod = courses.find((m) => m.id === modId);
    if (mod && mod.chapitres.length > 0) {
      setSelectedChapterId(mod.chapitres[0].id);
    }
  };

  // Formulaire TD
  const [tdTitle, setTdTitle] = useState("");
  const [tdSous, setTdSous] = useState("Problème type Concours");
  const [tdEnonceUrl, setTdEnonceUrl] = useState("");
  const [tdCorriges, setTdCorriges] = useState<Array<{ titre: string; url: string; type: "pdf" | "video" }>>([
    { titre: "Corrigé officiel rédigé", url: "", type: "pdf" },
  ]);
  const [tdVideoUrl, setTdVideoUrl] = useState("");

  const handleAddCorrigeRow = () => {
    setTdCorriges((prev) => [
      ...prev,
      { titre: `Corrigé méthode ${prev.length + 1}`, url: "", type: "pdf" },
    ]);
  };

  const handleRemoveCorrigeRow = (index: number) => {
    if (tdCorriges.length <= 1) return;
    setTdCorriges((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateCorrigeRow = (index: number, field: "titre" | "url" | "type", val: string) => {
    setTdCorriges((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: val } : c))
    );
  };

  const handleSubmitExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tdTitle.trim()) {
      showToast("error", "Veuillez renseigner le titre du TD.");
      return;
    }
    const cleanCorriges = tdCorriges.filter((c) => c.url.trim() !== "");
    const srcMod = courses.find((m) => m.id === selectedModuleId);
    const srcChap = srcMod?.chapitres.find((c) => c.id === selectedChapterId);
    const done: TrackId[] = [];

    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        if (
          createExercise(selectedModuleId, selectedChapterId, {
            titre: tdTitle.trim(),
            sous: tdSous.trim(),
            enonceUrl: tdEnonceUrl.trim() || undefined,
            corriges: cleanCorriges,
            videoUrl: tdVideoUrl.trim() || undefined,
          })
        ) {
          done.push(t);
        }
      } else {
        await loadTrackModulesForEditor(t);
        if (srcMod) {
          ensureModuleExistsInTrack(t, {
            id: srcMod.id,
            titre: srcMod.titre,
            icon: srcMod.icon,
            description: srcMod.description,
            niveau: srcMod.niveau,
          });
        }
        let ok = addExerciseToChapter(t, selectedModuleId, selectedChapterId, {
          titre: tdTitle.trim(),
          sous: tdSous.trim(),
          enonceUrl: tdEnonceUrl.trim() || undefined,
          corriges: cleanCorriges,
          videoUrl: tdVideoUrl.trim() || undefined,
        });
        if (!ok && srcChap) {
          const newCh = addChapterToModule(t, selectedModuleId, {
            id: srcChap.id,
            num: srcChap.num,
            titre: srcChap.titre,
            description: srcChap.description || "",
            badge: `Spé ${t}`,
          });
          if (newCh) {
            ok = addExerciseToChapter(t, selectedModuleId, newCh.id, {
              titre: tdTitle.trim(),
              sous: tdSous.trim(),
              enonceUrl: tdEnonceUrl.trim() || undefined,
              corriges: cleanCorriges,
              videoUrl: tdVideoUrl.trim() || undefined,
            });
          }
        }
        if (ok) done.push(t);
      }
    }

    if (done.length > 0) {
      refreshCourses();
      showToast("success", `TD "${tdTitle}" ajouté dans ${done.join(", ")} !`);
      setTdTitle("");
      setTdEnonceUrl("");
      setTdCorriges([{ titre: "Corrigé officiel rédigé", url: "", type: "pdf" }]);
      setTdVideoUrl("");
    } else {
      showToast("error", "Impossible d'ajouter le TD. Vérifiez le module et chapitre.");
    }
  };

  // Formulaire Séance
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionSous, setSessionSous] = useState("Séance théorique & Replay");
  const [sessionSupportUrl, setSessionSupportUrl] = useState("");
  const [sessionVideoUrl, setSessionVideoUrl] = useState("");

  const handleSubmitSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim()) {
      showToast("error", "Veuillez renseigner le titre de la séance.");
      return;
    }
    const srcMod = courses.find((m) => m.id === selectedModuleId);
    const srcChap = srcMod?.chapitres.find((c) => c.id === selectedChapterId);
    const done: TrackId[] = [];

    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        if (
          createSession(selectedModuleId, selectedChapterId, {
            titre: sessionTitle.trim(),
            sous: sessionSous.trim(),
            supportUrl: sessionSupportUrl.trim() || undefined,
            videoUrl: sessionVideoUrl.trim() || undefined,
          })
        ) {
          done.push(t);
        }
      } else {
        await loadTrackModulesForEditor(t);
        if (srcMod) {
          ensureModuleExistsInTrack(t, {
            id: srcMod.id,
            titre: srcMod.titre,
            icon: srcMod.icon,
            description: srcMod.description,
            niveau: srcMod.niveau,
          });
        }
        let ok = addSessionToChapter(t, selectedModuleId, selectedChapterId, {
          titre: sessionTitle.trim(),
          sous: sessionSous.trim(),
          supportUrl: sessionSupportUrl.trim() || undefined,
          videoUrl: sessionVideoUrl.trim() || undefined,
        });
        if (!ok && srcChap) {
          const newCh = addChapterToModule(t, selectedModuleId, {
            id: srcChap.id,
            num: srcChap.num,
            titre: srcChap.titre,
            description: srcChap.description || "",
            badge: `Spé ${t}`,
          });
          if (newCh) {
            ok = addSessionToChapter(t, selectedModuleId, newCh.id, {
              titre: sessionTitle.trim(),
              sous: sessionSous.trim(),
              supportUrl: sessionSupportUrl.trim() || undefined,
              videoUrl: sessionVideoUrl.trim() || undefined,
            });
          }
        }
        if (ok) done.push(t);
      }
    }

    if (done.length > 0) {
      refreshCourses();
      showToast("success", `Séance "${sessionTitle}" ajoutée dans ${done.join(", ")} !`);
      setSessionTitle("");
      setSessionSupportUrl("");
      setSessionVideoUrl("");
    } else {
      showToast("error", "Erreur lors de l'ajout de la séance.");
    }
  };

  // Formulaire Fiche
  const [ficheTitle, setFicheTitle] = useState("");
  const [ficheSous, setFicheSous] = useState("Fiche formulaire & réflexes");
  const [ficheDriveUrl, setFicheDriveUrl] = useState("");

  const handleSubmitFiche = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ficheTitle.trim() || !ficheDriveUrl.trim()) {
      showToast("error", "Veuillez renseigner le titre et l'URL Drive de la fiche.");
      return;
    }
    const srcMod = courses.find((m) => m.id === selectedModuleId);
    const srcChap = srcMod?.chapitres.find((c) => c.id === selectedChapterId);
    const done: TrackId[] = [];

    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        if (
          createFiche(selectedModuleId, selectedChapterId, {
            titre: ficheTitle.trim(),
            sous: ficheSous.trim(),
            drivePdfUrl: ficheDriveUrl.trim(),
          })
        ) {
          done.push(t);
        }
      } else {
        await loadTrackModulesForEditor(t);
        if (srcMod) {
          ensureModuleExistsInTrack(t, {
            id: srcMod.id,
            titre: srcMod.titre,
            icon: srcMod.icon,
            description: srcMod.description,
            niveau: srcMod.niveau,
          });
        }
        let ok = addFicheToChapter(t, selectedModuleId, selectedChapterId, {
          titre: ficheTitle.trim(),
          sous: ficheSous.trim(),
          drivePdfUrl: ficheDriveUrl.trim(),
        });
        if (!ok && srcChap) {
          const newCh = addChapterToModule(t, selectedModuleId, {
            id: srcChap.id,
            num: srcChap.num,
            titre: srcChap.titre,
            description: srcChap.description || "",
            badge: `Spé ${t}`,
          });
          if (newCh) {
            ok = addFicheToChapter(t, selectedModuleId, newCh.id, {
              titre: ficheTitle.trim(),
              sous: ficheSous.trim(),
              drivePdfUrl: ficheDriveUrl.trim(),
            });
          }
        }
        if (ok) done.push(t);
      }
    }

    if (done.length > 0) {
      refreshCourses();
      showToast("success", `Fiche "${ficheTitle}" ajoutée dans ${done.join(", ")} !`);
      setFicheTitle("");
      setFicheDriveUrl("");
    } else {
      showToast("error", "Erreur lors de l'ajout de la fiche.");
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 3 : IMPORTATION GROUPÉE DE CHAPITRE (BATCH DRIVE UPLOAD)
  // ══════════════════════════════════════════════════════════════════════════
  const [batchChapterNum, setBatchChapterNum] = useState<number>(5);
  const [batchChapterTitle, setBatchChapterTitle] = useState("");
  const [batchChapterDesc, setBatchChapterDesc] = useState("");
  const [batchBadge, setBatchBadge] = useState("Spé MP / MP*");

  const [batchDocs, setBatchDocs] = useState<BatchDocumentEntry[]>([
    {
      type: "session",
      titre: "Séance 1 : Fondements & Replay interactif",
      driveSupportUrl: "",
      videoUrl: "",
    },
    {
      type: "td",
      titre: "TD 1 : Entraînement Concours & Applications directes",
      driveSupportUrl: "",
      driveCorrigeUrl1: "",
      corrige1Title: "Corrigé officiel rédigé (PDF)",
      driveCorrigeUrl2: "",
      corrige2Title: "Corrigé méthode 2 (Alternative)",
    },
    {
      type: "td",
      titre: "TD 2 : Problème d'annales Mines-Ponts / CNC",
      driveSupportUrl: "",
      driveCorrigeUrl1: "",
      corrige1Title: "Corrigé détaillé pas à pas",
    },
    {
      type: "fiche",
      titre: "Fiche Synthèse : Formulaire & Réflexes essentiels",
      driveSupportUrl: "",
    },
  ]);

  const handleAddBatchDoc = () => {
    setBatchDocs((prev) => [
      ...prev,
      {
        type: "td",
        titre: `Nouveau document ${prev.length + 1}`,
        driveSupportUrl: "",
        driveCorrigeUrl1: "",
        corrige1Title: "Corrigé rédigé",
      },
    ]);
  };

  const handleRemoveBatchDoc = (index: number) => {
    setBatchDocs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateBatchDoc = (index: number, field: keyof BatchDocumentEntry, value: string) => {
    setBatchDocs((prev) =>
      prev.map((d, i) => (i === index ? { ...d, [field]: value } : d))
    );
  };

  const handlePresetFullChapter = () => {
    setBatchChapterTitle("Ondes Électromagnétiques & Énergie");
    setBatchChapterDesc("Équations de Maxwell dans le vide, onde plane progressive harmonique, vecteur de Poynting et bilan de puissance.");
    setBatchDocs([
      {
        type: "session",
        titre: "Séance 1 : Équations de Maxwell & Onde plane",
        driveSupportUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      },
      {
        type: "td",
        titre: "TD 1 : Réflexion sur conducteur parfait (Mines MP)",
        driveSupportUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        driveCorrigeUrl1: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        corrige1Title: "Corrigé 1 : Méthode des potentiels",
        driveCorrigeUrl2: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        corrige2Title: "Corrigé 2 : Méthode énergétique",
      },
      {
        type: "td",
        titre: "TD 2 : Propagation en milieu dispersif & Effet Doppler (CNC)",
        driveSupportUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        driveCorrigeUrl1: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
        corrige1Title: "Corrigé officiel rédigé",
      },
      {
        type: "fiche",
        titre: "Fiche Synthèse : Réflexes & Formulaire Poynting",
        driveSupportUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OGvE2upms/view",
      },
    ]);
    showToast("success", "Modèle complet de chapitre pré-rempli ! Vous pouvez ajuster les liens Drive.");
  };

  const handleSubmitBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchChapterTitle.trim()) {
      showToast("error", "Veuillez renseigner le titre du chapitre.");
      return;
    }
    const srcMod = courses.find((m) => m.id === batchModuleId);
    const done: TrackId[] = [];
    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        if (
          createBatchChapter(
            batchModuleId,
            {
              num: Number(batchChapterNum) || 1,
              titre: batchChapterTitle.trim(),
              description: batchChapterDesc.trim(),
              badge: batchBadge.trim(),
            },
            batchDocs
          )
        ) {
          done.push(t);
        }
      } else {
        await loadTrackModulesForEditor(t);
        if (srcMod) {
          ensureModuleExistsInTrack(t, {
            id: srcMod.id,
            titre: srcMod.titre,
            icon: srcMod.icon,
            description: srcMod.description,
            niveau: srcMod.niveau,
          });
        }
        const ok = addBatchChapter(
          t,
          batchModuleId,
          {
            num: Number(batchChapterNum) || 1,
            titre: batchChapterTitle.trim(),
            description: batchChapterDesc.trim(),
            badge: batchBadge.trim() || `Spé ${t}`,
          },
          batchDocs
        );
        if (ok) done.push(t);
      }
    }
    if (done.length > 0) {
      refreshCourses();
      showToast(
        "success",
        `Chapitre "${batchChapterTitle}" et ses ${batchDocs.length} documents publiés dans ${done.join(", ")} !`
      );
      setBatchChapterTitle("");
      setBatchChapterDesc("");
    } else {
      showToast("error", "Erreur lors de la création groupée du chapitre.");
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // GESTION DES MODULES ET SOUS-CHAPITRES (TAB 4)
  // ══════════════════════════════════════════════════════════════════════════
  const [showCreateModModal, setShowCreateModModal] = useState(false);
  const [newModTitre, setNewModTitre] = useState("");
  const [newModIcon, setNewModIcon] = useState("📚");
  const [newModDesc, setNewModDesc] = useState("");

  const [editingMod, setEditingMod] = useState<{ id: string; titre: string; icon: string; description: string } | null>(null);

  const [targetModForNewChap, setTargetModForNewChap] = useState<string>("");
  const [newChapNum, setNewChapNum] = useState<number>(1);
  const [newChapTitle, setNewChapTitle] = useState("");
  const [newChapDesc, setNewChapDesc] = useState("");
  const [newChapBadge, setNewChapBadge] = useState("Spé MP / MP*");

  const [editingChap, setEditingChap] = useState<{
    moduleId: string;
    chapterId: string;
    num: number;
    titre: string;
    description: string;
    badge: string;
  } | null>(null);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitre.trim()) {
      showToast("error", "Le titre du module est requis.");
      return;
    }
    const sharedModId = `mod-${Date.now()}`;
    const done: TrackId[] = [];
    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        createModule({
          id: sharedModId,
          titre: newModTitre.trim(),
          icon: newModIcon.trim() || "📚",
          description: newModDesc.trim() || "Module de cours CPGE",
        });
        done.push(t);
      } else {
        await loadTrackModulesForEditor(t);
        addModule(t, {
          id: sharedModId,
          titre: newModTitre.trim(),
          icon: newModIcon.trim() || "📚",
          description: newModDesc.trim() || "Module de cours CPGE",
        });
        done.push(t);
      }
    }
    refreshCourses();
    showToast("success", `Module "${newModTitre}" créé dans ${done.join(", ")} !`);
    setShowCreateModModal(false);
    setNewModTitre("");
    setNewModDesc("");
  };

  const handleUpdateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMod || !editingMod.titre.trim()) return;
    editModule(editingMod.id, {
      titre: editingMod.titre.trim(),
      icon: editingMod.icon.trim() || "📚",
      description: editingMod.description.trim(),
    });
    showToast("success", `Module "${editingMod.titre}" mis à jour avec succès !`);
    setEditingMod(null);
  };

  const handleDeleteModule = (modId: string, titre: string) => {
    if (confirm(`Confirmez-vous la suppression du module "${titre}" et de tous ses chapitres ?`)) {
      removeModule(modId);
      showToast("success", `Module "${titre}" supprimé.`);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModForNewChap || !newChapTitle.trim()) {
      showToast("error", "Le titre du chapitre est requis.");
      return;
    }
    const srcMod = courses.find((m) => m.id === targetModForNewChap);
    const sharedChapId = `${targetModForNewChap}-ch${Date.now()}`;
    const done: TrackId[] = [];
    for (const t of selectedTargetTracks) {
      if (t === trackId) {
        createChapter(targetModForNewChap, {
          id: sharedChapId,
          num: Number(newChapNum) || 1,
          titre: newChapTitle.trim(),
          description: newChapDesc.trim(),
          badge: newChapBadge.trim(),
        });
        done.push(t);
      } else {
        await loadTrackModulesForEditor(t);
        if (srcMod) {
          ensureModuleExistsInTrack(t, {
            id: srcMod.id,
            titre: srcMod.titre,
            icon: srcMod.icon,
            description: srcMod.description,
            niveau: srcMod.niveau,
          });
        }
        const created = addChapterToModule(t, targetModForNewChap, {
          id: sharedChapId,
          num: Number(newChapNum) || 1,
          titre: newChapTitle.trim(),
          description: newChapDesc.trim(),
          badge: newChapBadge.trim() || `Spé ${t}`,
        });
        if (created) done.push(t);
      }
    }
    refreshCourses();
    showToast("success", `Chapitre "${newChapTitle}" créé dans ${done.join(", ")} !`);
    setTargetModForNewChap("");
    setNewChapTitle("");
    setNewChapDesc("");
  };

  const handleConfirmCopyChapter = async () => {
    if (!copyChapterModal || copyChapterModal.targets.length === 0) return;
    setCopyChapterModal((prev) => (prev ? { ...prev, isCopying: true } : null));
    try {
      for (const t of copyChapterModal.targets) {
        await loadTrackModulesForEditor(t);
      }
      const { succeeded, skipped } = copyChapterToTracks(
        trackId,
        copyChapterModal.moduleId,
        copyChapterModal.chapterId,
        copyChapterModal.targets
      );
      if (succeeded.length > 0) {
        showToast(
          "success",
          `Chapitre « ${copyChapterModal.chapterTitle} » copié vers ${succeeded.join(", ")} !`
        );
      } else if (skipped.length > 0) {
        showToast("error", `Ce chapitre existe déjà dans ${skipped.join(", ")}.`);
      }
      setCopyChapterModal(null);
    } finally {
      setCopyChapterModal((prev) => (prev ? { ...prev, isCopying: false } : null));
    }
  };

  const handleUpdateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChap || !editingChap.titre.trim()) return;
    editChapter(editingChap.moduleId, editingChap.chapterId, {
      num: Number(editingChap.num) || 1,
      titre: editingChap.titre.trim(),
      description: editingChap.description.trim(),
      badge: editingChap.badge.trim(),
    });
    showToast("success", `Chapitre "${editingChap.titre}" mis à jour avec succès !`);
    setEditingChap(null);
  };

  const handleDeleteChapter = (moduleId: string, chapterId: string, titre: string) => {
    if (confirm(`Confirmez-vous la suppression du chapitre "${titre}" ?`)) {
      removeChapter(moduleId, chapterId);
      showToast("success", `Chapitre "${titre}" supprimé.`);
    }
  };

  if (!isMounted || !isAuthReady) {
    return <div className="min-h-screen bg-[#F6F7FA] dark:bg-[#070B14]" />;
  }

  // Contrôle d'accès strict : réservé exclusivement aux administrateurs et professeurs
  if (!isAdmin && !isTeacher) {
    return (
      <div className="min-h-screen bg-[#F6F7FA] dark:bg-[#070B14] flex flex-col">
        <EddamsNavbar activeTab="dashboard" theme={theme} onToggleTheme={toggleTheme} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-white/10 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <XCircle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              Accès réservé aux administrateurs
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Ce tableau de bord est strictement réservé aux professeurs et administrateurs de la plateforme Prépasciences.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/connexion"
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-sm transition-colors"
              >
                Se connecter
              </Link>
              <Link
                href="/eddams"
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                Retour au portail
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans flex flex-col transition-colors duration-200 ${
        theme === "dark" ? "dark bg-[#070B14] text-white" : "bg-[#F6F7FA] text-[#0F172A]"
      }`}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-2xl border shadow-2xl flex items-center gap-3 animate-fadeIn ${
            toastMessage.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200 shadow-emerald-950/50"
              : "bg-red-950/90 border-red-500/50 text-red-200 shadow-red-950/50"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toastMessage.text}</span>
        </div>
      )}

      {/* 1. Navbar Officielle (Logo H. Eddams, Thème Naturel/Sombre, Nom Enseignant/Étudiant, Déconnexion) */}
      <EddamsNavbar
        activeTab="dashboard"
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* ══════════════════════════════════════════════════════════════════
            SÉLECTEUR DE FILIÈRE — ISOLATION STRICTE
            Tout ce qui est créé/modifié ici appartient UNIQUEMENT à la
            filière sélectionnée : les autres filières ne sont jamais touchées.
            ══════════════════════════════════════════════════════════════════ */}
        <div
          className={`rounded-2xl border p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
            theme === "dark" ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-black uppercase tracking-wider font-mono text-slate-500 dark:text-slate-400">
              Filière éditée
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                theme === "dark" ? "bg-purple-600 text-white" : "bg-[#162A4A] text-white"
              }`}
            >
              {activeTrack.label}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            {activeTracks().map((track) => {
              const isSel = track.id === trackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isSel}
                  onClick={() => {
                    if (isSel) return;
                    setTrackId(track.id);
                    setSelectedChapterId("");
                    showToast("success", `Filière ${track.shortLabel} — espace indépendant chargé.`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSel
                      ? "bg-emerald-600 border-emerald-500 text-white shadow-xs"
                      : theme === "dark"
                      ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {track.shortLabel}
                </button>
              );
            })}
          </div>

          <p className="flex-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400 min-w-[220px]">
            🔒 Chaque filière possède ses propres chapitres, séances, TD et fiches. Ajouter ou retirer
            une ressource ici ne modifie <strong>jamais</strong> les autres filières.
          </p>
        </div>

        {/* Titre & Sous-titre officiels du Tableau de bord (Conforme à la maquette) */}
        <div className="pt-2 pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider font-mono shadow-2xs border ${
                theme === "dark"
                  ? "bg-purple-950/60 border-purple-500/30 text-purple-300"
                  : "bg-blue-50 border-blue-200 text-blue-700"
              }`}
            >
              <span>⏱ ESPACE PROFESSEUR / ADMIN</span>
            </div>
            <h1
              className={`text-2xl sm:text-4xl font-black tracking-tight ${
                theme === "dark" ? "text-white" : "text-slate-900"
              }`}
            >
              Tableau de bord
            </h1>
            <p
              className={`text-xs sm:text-sm ${
                theme === "dark" ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Gestion des accès à la plateforme privée, suivi des inscriptions et organisation des modules & cours
            </p>
          </div>
        </div>

        {/* Navigation des Onglets du Dashboard */}
        <div
          className={`flex p-1.5 rounded-2xl overflow-x-auto gap-1 border transition-colors ${
            theme === "dark"
              ? "bg-white/[0.04] border-white/10"
              : "bg-slate-200/70 border-slate-300/80 shadow-xs"
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab("students")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === "students"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : theme === "dark"
                ? "text-slate-400 hover:text-white"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/80"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Étudiants &amp; Accès</span>
            {pendingStudents.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white font-black text-[10px]">
                {pendingStudents.length} demande{pendingStudents.length > 1 ? "s" : ""}
              </span>
            )}
            {trialStudents.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px]">
                {trialStudents.length} en essai
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === "inbox"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : theme === "dark"
                ? "text-slate-400 hover:text-white"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/80"
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Boîte de réception IA</span>
            {inboxUnreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white font-black text-[10px]">
                {inboxUnreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("single_add")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === "single_add"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : theme === "dark"
                ? "text-slate-400 hover:text-white"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/80"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Insertion Rapide (TD Multi-corrigés / Séance)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("batch_add")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === "batch_add"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : theme === "dark"
                ? "text-slate-400 hover:text-white"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/80"
            }`}
          >
            <FolderPlus className="w-4 h-4" />
            <span>Importation Groupée de Chapitre</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("modules_mgmt")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === "modules_mgmt"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : theme === "dark"
                ? "text-slate-400 hover:text-white"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/80"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Gérer Modules & Chapitres</span>
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ONGLET 1 BIS : BOÎTE DE RÉCEPTION IA (ESSAIS, PHOTOS & SIGNALEMENTS) */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "inbox" && (
          <ProfessorInboxPanel
            theme={theme}
            onUnreadCountChange={setInboxUnreadCount}
            onToast={showToast}
          />
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ONGLET 1 : ÉTUDIANTS ACTIFS (PERMANENTS VS EN ESSAI)               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "students" && (
          <div className="space-y-6 animate-fadeIn">
            {/* BARRE D'ACTIVATION RAPIDE EN 1 CLIC PAR EMAIL */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                    Activation Rapide par Email
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Collez l&apos;e-mail d&apos;un nouvel étudiant, en attente ou de retour pour activer un accès permanent ou un essai
                  </p>
                </div>
              </div>

              <form onSubmit={handleQuickApproveSubmit} className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                <input
                  type="email"
                  placeholder="Saisissez l'e-mail de l'étudiant..."
                  value={quickApproveEmail}
                  onChange={(e) => setQuickApproveEmail(e.target.value)}
                  className="px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 outline-hidden flex-1 min-w-[210px] sm:w-64"
                />
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
                  <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <input
                    type="number"
                    min={MIN_TRIAL_DAYS}
                    max={MAX_TRIAL_DAYS}
                    value={quickTrialDays}
                    onChange={(e) => setQuickTrialDays(e.target.value)}
                    aria-label="Durée d'essai en jours"
                    className="w-12 text-xs font-bold bg-transparent text-amber-900 dark:text-amber-200 text-center outline-hidden"
                  />
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">j</span>
                </div>
                <button
                  type="button"
                  disabled={isQuickApproving}
                  onClick={() => handleQuickActivate("trial")}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shrink-0 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{isQuickApproving ? "..." : "Accès Essai"}</span>
                </button>
                <button
                  type="submit"
                  disabled={isQuickApproving}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shrink-0 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isQuickApproving ? "Activation..." : "Accès Permanent"}</span>
                </button>
              </form>
            </div>

            {/* Statistiques en cartes (Actifs, Validés, Essais & Demandes en attente) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 shadow-xs">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                  Total Accès Actifs
                </span>
                <span className="text-3xl font-black text-slate-900 dark:text-white mt-1.5 block">
                  {activeTotalCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveAccessTab("pending")}
                className={`text-left p-4 sm:p-5 rounded-2xl border shadow-xs transition-all cursor-pointer ${
                  activeAccessTab === "pending"
                    ? "bg-blue-50 dark:bg-blue-500/15 border-blue-400 dark:border-blue-400/60 ring-2 ring-blue-500/20"
                    : "bg-blue-50/60 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 hover:border-blue-400"
                }`}
              >
                <span className="text-xs font-bold text-blue-800 dark:text-blue-300 block uppercase tracking-wider">
                  Demandes en attente
                </span>
                <span className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1.5 block">
                  {pendingStudents.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveAccessTab("permanent")}
                className={`text-left p-4 sm:p-5 rounded-2xl border shadow-xs transition-all cursor-pointer ${
                  activeAccessTab === "permanent"
                    ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-400/60 ring-2 ring-emerald-500/20"
                    : "bg-emerald-50/60 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-400"
                }`}
              >
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block uppercase tracking-wider">
                  Étudiants validés (Permanent)
                </span>
                <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 block">
                  {permanentStudents.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveAccessTab("trial")}
                className={`text-left p-4 sm:p-5 rounded-2xl border shadow-xs transition-all cursor-pointer ${
                  activeAccessTab === "trial"
                    ? "bg-amber-50 dark:bg-amber-500/15 border-amber-400 dark:border-amber-400/60 ring-2 ring-amber-500/20"
                    : "bg-amber-50/60 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 hover:border-amber-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                    Étudiants en essai
                  </span>
                  {urgentTrialCount > 0 && (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                      {urgentTrialCount} &lt; 24h
                    </span>
                  )}
                </div>
                <span className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1.5 block">
                  {trialStudents.length}
                </span>
              </button>
            </div>

            {/* Bandeau d'alerte si des demandes d'accès sont en attente */}
            {pendingStudents.length > 0 && activeAccessTab !== "pending" && (
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Inbox className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <div className="text-xs">
                    <strong className="text-blue-900 dark:text-blue-200">
                      {pendingStudents.length} demande{pendingStudents.length > 1 ? "s" : ""} d&apos;accès en attente
                    </strong>
                    <div className="text-blue-700 dark:text-blue-300 mt-0.5">
                      Dernière demande : <strong>{pendingStudents[0]?.fullName}</strong> ({pendingStudents[0]?.email})
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAccessTab("pending")}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs"
                >
                  Voir les demandes ({pendingStudents.length}) →
                </button>
              </div>
            )}

            {/* Onglets Demandes / Validés / Essai / Révoqués + Filtres + Recherche */}
            <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 text-xs font-bold flex-wrap">
                  <button
                    type="button"
                    onClick={() => setActiveAccessTab("pending")}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeAccessTab === "pending"
                        ? "bg-blue-600 text-white shadow-xs font-bold"
                        : "text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-white"
                    }`}
                  >
                    <Inbox className="w-3.5 h-3.5" />
                    <span>Demandes ({pendingStudents.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAccessTab("permanent")}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeAccessTab === "permanent"
                        ? "bg-emerald-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Étudiants validés ({permanentStudents.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAccessTab("trial")}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeAccessTab === "trial"
                        ? "bg-amber-500 text-slate-950 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>Étudiants en essai ({trialStudents.length})</span>
                  </button>
                  {(suspendedStudents.length > 0 || activeAccessTab === "suspended") && (
                    <button
                      type="button"
                      onClick={() => setActiveAccessTab("suspended")}
                      className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                        activeAccessTab === "suspended"
                          ? "bg-rose-600 text-white shadow-xs font-bold"
                          : "text-rose-700 hover:text-rose-900 dark:text-rose-300 dark:hover:text-white"
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Révoqués ({suspendedStudents.length})</span>
                    </button>
                  )}
                </div>

                {/* Filtre Offre */}
                <select
                  value={offerFilter}
                  onChange={(e) => setOfferFilter(e.target.value as "all" | StudentOffer)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white outline-hidden cursor-pointer focus:border-purple-500 shadow-2xs"
                >
                  <option value="all">Toutes les offres</option>
                  <option value="pc">Physique-Chimie</option>
                  <option value="maths">Mathématiques</option>
                  <option value="integral">Pack Intégral MP</option>
                </select>
              </div>

              <div className="flex items-center gap-2 flex-1 sm:max-w-md justify-end">
                <div className="relative w-full max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder="Chercher nom, email, filière..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-500 focus:bg-white outline-hidden shadow-2xs"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCloudSync}
                  disabled={isSyncingCloud}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/10 shrink-0 transition-colors cursor-pointer flex items-center gap-1.5"
                  title="Actualiser la liste des étudiants"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? "animate-spin" : ""}`} />
                  <span className="hidden md:inline">Actualiser</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(true)}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ajout Manuel</span>
                </button>
              </div>
            </div>

            {/* Liste des Étudiants (Demandes, Validés, En essai ou Révoqués) */}
            <div className="space-y-3">
              {filteredStudents.map((std) => {
                const isPending = std.status === "pending";
                const isTrial = isActiveTrialStudent(std, nowTick);
                const isSuspended =
                  std.status === "suspended" ||
                  (std.status === "active" && Boolean(std.trialExpiresAt) && !isTrial);
                const trialInfo =
                  isTrial && std.trialExpiresAt
                    ? formatRemainingTrialTime(std.trialExpiresAt, nowTick)
                    : null;
                const meta = parseNotesMeta(std.notes);

                return (
                  <div
                    key={std.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs ${
                      isPending
                        ? "bg-blue-50/50 border-blue-300/80 hover:border-blue-400 dark:bg-blue-950/20 dark:border-blue-500/40"
                        : isSuspended
                        ? "bg-rose-50/40 border-rose-200/80 hover:border-rose-300 dark:bg-rose-950/15 dark:border-rose-500/30"
                        : isTrial
                        ? trialInfo?.isUrgent
                          ? "bg-rose-50/60 border-rose-300/80 hover:border-rose-400 dark:bg-rose-950/20 dark:border-rose-500/40"
                          : "bg-amber-50/60 border-amber-300/80 hover:border-amber-400 dark:bg-amber-950/20 dark:border-amber-500/40"
                        : "bg-white border-slate-200/90 hover:border-purple-300 dark:bg-white/[0.02] dark:border-white/10 dark:hover:border-purple-500/30"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow-2xs ${
                          isPending
                            ? "bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/40"
                            : isSuspended
                            ? "bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40"
                            : isTrial
                            ? trialInfo?.isUrgent
                              ? "bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40"
                              : "bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40"
                            : "bg-purple-100 text-purple-800 border border-purple-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40"
                        }`}
                      >
                        {std.fullName.slice(0, 2).toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{std.fullName}</h4>
                          {isPending ? (
                            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/40">
                              ⏳ En attente d&apos;approbation
                            </span>
                          ) : isSuspended ? (
                            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40">
                              Accès révoqué / expiré
                            </span>
                          ) : isTrial && trialInfo ? (
                            <span
                              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border ${
                                trialInfo.isUrgent
                                  ? "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40 animate-pulse"
                                  : "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40"
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              <span>{trialInfo.label}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300/80 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                              ✓ Accès Permanent
                            </span>
                          )}

                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30">
                            {std.offer === "pc"
                              ? "Offre PC"
                              : std.offer === "maths"
                              ? "Offre Maths"
                              : "Pack Intégral"}
                          </span>
                        </div>

                        <div className="flex items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex-wrap font-medium">
                          <span>📧 {std.email}</span>
                          <span>📱 {std.phone}</span>
                          <span>🎓 Filière {std.filiere}</span>
                          <span>🏛️ {std.center}</span>
                        </div>

                        {isTrial && std.trialExpiresAt && (
                          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/80 dark:bg-slate-900/70 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200">
                            <Timer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>
                              Révocation automatique le{" "}
                              <strong>{formatTrialDateTime(std.trialExpiresAt)}</strong>
                              {std.trialDays ? ` (essai de ${std.trialDays} j)` : ""}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-2 flex-wrap mt-2">
                          {meta.resourceRequested && (
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 inline-flex items-center gap-1.5">
                              <CrestIcon className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                              <span>Ressource : <strong>{meta.resourceRequested}</strong></span>
                            </span>
                          )}

                          {meta.resetCode && (
                            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-500/30 inline-flex items-center gap-1.5 animate-pulse">
                              <KeyRound className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              <span>Code reset actif : <strong>{meta.resetCode}</strong></span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions sur l'étudiant */}
                    <div className="flex items-center gap-2 shrink-0 flex-wrap pt-2 lg:pt-0">
                      <a
                        href={`https://wa.me/${std.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                          `Bonjour ${std.fullName}, ici ${currentUser?.fullName || "votre professeur"} de Prépasciences CPGE.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                        title="Ouvrir WhatsApp avec cet étudiant"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      {isPending || isSuspended ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePromotePermanent(std)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
                            title="Valider définitivement l'accès de cet étudiant"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approuver</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openTrialModal(std)}
                            className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 dark:text-amber-200 dark:border-amber-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                            title="Accorder une période d'essai automatique"
                          >
                            <Timer className="w-3.5 h-3.5" />
                            <span>Essai</span>
                          </button>
                        </>
                      ) : isTrial ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePromotePermanent(std)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
                            title="Passer cet étudiant en accès permanent"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Valider définitivement</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openTrialModal(std)}
                            className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 dark:text-amber-200 dark:border-amber-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                            title="Modifier ou prolonger la durée d'essai"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Modifier durée</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openTrialModal(std)}
                          className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                          title="Transférer cet étudiant vers une période d'essai limitée"
                        >
                          <Timer className="w-3.5 h-3.5" />
                          <span>Passer en essai</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenResetPasswordModal(std)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Modifier ou réinitialiser le mot de passe de cet étudiant"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                        <span>Mot de passe</span>
                      </button>

                      {!isSuspended && (
                        <button
                          type="button"
                          onClick={() => handleRevokeImmediately(std)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-300 hover:border-rose-300 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-300 dark:border-red-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          title={isPending ? "Refuser / retirer cette demande" : "Révoquer immédiatement l'accès"}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>{isPending ? "Refuser" : "Révoquer"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(std)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Supprimer cet étudiant"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredStudents.length === 0 && (
                <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-white/10 text-slate-500 dark:text-slate-400 text-xs bg-white dark:bg-transparent">
                  {activeAccessTab === "pending"
                    ? "Aucune demande d'accès en attente."
                    : activeAccessTab === "suspended"
                    ? "Aucun compte révoqué ou expiré."
                    : activeAccessTab === "trial"
                    ? "Aucun étudiant en période d'essai active pour le moment."
                    : "Aucun étudiant validé permanent ne correspond à votre recherche."}
                </div>
              )}
            </div>

            {/* Modal Passer en essai / Modifier la durée d'essai */}
            {trialModal.isOpen && trialModal.student && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-md bg-white dark:bg-[#0c1224] border border-slate-200 dark:border-white/20 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Timer className="w-5 h-5 text-amber-500" />
                        <span>
                          {trialModal.student.trialExpiresAt
                            ? "Modifier la durée d'essai"
                            : "Passer en période d'essai"}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {trialModal.student.fullName} ({trialModal.student.email})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTrialModal({ isOpen: false, student: null, days: "7", isSubmitting: false })
                      }
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleConfirmTrialModal} className="space-y-4">
                    <div>
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                        Durées rapides
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {TRIAL_PRESET_DAYS.map((preset) => {
                          const selected = Number(trialModal.days) === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setTrialModal((prev) => ({ ...prev, days: String(preset) }))}
                              className={`py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                                selected
                                  ? "bg-amber-500 border-amber-500 text-slate-950 shadow-sm"
                                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-amber-400"
                              }`}
                            >
                              {preset} j
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ou saisir une durée personnalisée ({MIN_TRIAL_DAYS}–{MAX_TRIAL_DAYS} jours)
                      </label>
                      <input
                        type="number"
                        min={MIN_TRIAL_DAYS}
                        max={MAX_TRIAL_DAYS}
                        value={trialModal.days}
                        onChange={(e) => setTrialModal((prev) => ({ ...prev, days: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm font-bold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-amber-500"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
                      {trialModalPreviewIso ? (
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>
                            Révocation automatique prévue le{" "}
                            <strong>{formatTrialDateTime(trialModalPreviewIso)}</strong>. Après cette
                            échéance, l&apos;accès sera coupé automatiquement sans intervention manuelle.
                          </span>
                        </div>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-semibold">
                          Veuillez entrer un nombre entier entre {MIN_TRIAL_DAYS} et {MAX_TRIAL_DAYS} jours.
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setTrialModal({ isOpen: false, student: null, days: "7", isSubmitting: false })
                        }
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={!isTrialModalDaysValid || trialModal.isSubmitting}
                        className="px-5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {trialModal.isSubmitting ? "Application..." : "Confirmer l'essai"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Modal Ajout Manuel d'un Étudiant */}
            {showAddStudentModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-lg bg-white dark:bg-[#0c1224] border border-slate-200 dark:border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Inscrire un étudiant manuellement
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddStudentModal(false)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleManualAddStudent} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nom et prénom de l'étudiant"
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="Adresse e-mail de l'étudiant"
                          value={manualEmail}
                          onChange={(e) => setManualEmail(e.target.value)}
                          className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Téléphone WhatsApp
                        </label>
                        <input
                          type="tel"
                          placeholder="+212 6..."
                          value={manualPhone}
                          onChange={(e) => setManualPhone(e.target.value)}
                          className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Filière
                        </label>
                        <select
                          value={manualFiliere}
                          onChange={(e) => setManualFiliere(e.target.value as TrackId)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white"
                        >
                          {/* Une option par filière réelle (MP et MP* = une seule filière) */}
                          {activeTracks().map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Offre
                        </label>
                        <select
                          value={manualOffer}
                          onChange={(e) => setManualOffer(e.target.value as StudentOffer)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white"
                        >
                          <option value="pc">Physique-Chimie</option>
                          <option value="maths">Mathématiques</option>
                          <option value="integral">Pack Intégral</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Lycée / Centre CPGE
                      </label>
                      <input
                        type="text"
                        placeholder="ex: Moulay Abdellah Safi"
                        value={manualCenter}
                        onChange={(e) => setManualCenter(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddStudentModal(false)}
                        className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-black rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-sm"
                      >
                        Inscrire & Activer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ONGLET 2 : INSERTION UNITAIRE (TD MULTI-CORRIGÉS, SÉANCE, FICHE)    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "single_add" && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-6">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Ajout d&apos;une ressource à un chapitre existant
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Donnez simplement le lien Google Drive du document (ou YouTube). Il sera immédiatement accessible aux étudiants.
                </p>
              </div>

              {/* Sélection Module & Chapitre */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 font-mono">
                    Module cible
                  </label>
                  <select
                    value={selectedModuleId}
                    onChange={(e) => handleModuleSelect(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden cursor-pointer focus:border-purple-600 focus:bg-white shadow-2xs"
                  >
                    {courses.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.icon} {m.titre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 font-mono">
                    Chapitre
                  </label>
                  <select
                    value={selectedChapterId}
                    onChange={(e) => setSelectedChapterId(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden cursor-pointer focus:border-purple-600 focus:bg-white shadow-2xs"
                  >
                    {currentModule?.chapitres.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        Ch {ch.num} : {ch.titre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sélection multi-filières */}
              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={trackId}
                label="Publier dans les filières"
                helperText="Cochez MP, PC, PSI, TSI ou PT pour éviter de ressaisir la même ressource."
              />

              {/* Choix du type de ressource */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 font-mono">
                  Type de document à ajouter
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSingleType("td")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      singleType === "td"
                        ? "bg-purple-600 border-purple-400 text-white shadow-md shadow-purple-600/30"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <FileText className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs font-bold block">TD & Exercices</span>
                    <span className="text-[10px] opacity-75 font-mono">Multi-corrigés</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSingleType("session")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      singleType === "session"
                        ? "bg-purple-600 border-purple-400 text-white shadow-md shadow-purple-600/30"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <PlayCircle className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs font-bold block">Séance de cours</span>
                    <span className="text-[10px] opacity-75 font-mono">Support & Replay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSingleType("fiche")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      singleType === "fiche"
                        ? "bg-purple-600 border-purple-400 text-white shadow-md shadow-purple-600/30"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <Layers className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs font-bold block">Fiche Synthèse</span>
                    <span className="text-[10px] opacity-75 font-mono">Formulaire Drive</span>
                  </button>
                </div>
              </div>

              {/* SOUS-FORMULAIRE : TD avec MULTI-CORRIGÉS */}
              {singleType === "td" && (
                <form onSubmit={handleSubmitExercise} className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Titre du TD / Exercice *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ex: TD 03 — Induction dans un conducteur en mouvement"
                      value={tdTitle}
                      onChange={(e) => setTdTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Sous-titre / Concours ciblé
                    </label>
                    <input
                      type="text"
                      placeholder="ex: Écrit Mines-Ponts MP / Centrale-Supélec"
                      value={tdSous}
                      onChange={(e) => setTdSous(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lien Google Drive de l&apos;Énoncé (PDF)
                    </label>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/file/d/.../view"
                      value={tdEnonceUrl}
                      onChange={(e) => setTdEnonceUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  {/* SECTION MULTI-CORRIGÉS DYNAMIQUE */}
                  <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-purple-900 dark:text-purple-300 flex items-center gap-1.5 uppercase font-mono">
                        <FileText className="w-3.5 h-3.5" />
                        Corrigés du TD (Multi-méthodes possibles)
                      </span>
                      <button
                        type="button"
                        onClick={handleAddCorrigeRow}
                        className="text-[11px] font-bold text-purple-700 dark:text-purple-400 hover:text-purple-900 dark:hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                      >
                        + Ajouter un autre corrigé
                      </button>
                    </div>

                    {tdCorriges.map((corr, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-purple-200/80 dark:border-white/10 space-y-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Titre du corrigé (ex: Corrigé 1 : Méthode énergétique)"
                            value={corr.titre}
                            onChange={(e) => handleUpdateCorrigeRow(idx, "titre", e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                          />
                          {tdCorriges.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCorrigeRow(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Retirer ce corrigé"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            placeholder="Lien Drive du corrigé PDF ou lien vidéo"
                            value={corr.url}
                            onChange={(e) => handleUpdateCorrigeRow(idx, "url", e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                          />
                          <select
                            value={corr.type}
                            onChange={(e) => handleUpdateCorrigeRow(idx, "type", e.target.value as "pdf" | "video")}
                            className="px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-slate-300 outline-hidden"
                          >
                            <option value="pdf">PDF</option>
                            <option value="video">Vidéo</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lien Vidéo de résolution (optionnel — YouTube ou Drive)
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={tdVideoUrl}
                      onChange={(e) => setTdVideoUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-black text-xs bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 cursor-pointer active:scale-98 transition-all"
                  >
                    Publier ce TD dans le chapitre
                  </button>
                </form>
              )}

              {/* SOUS-FORMULAIRE : SÉANCE DE COURS */}
              {singleType === "session" && (
                <form onSubmit={handleSubmitSession} className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Titre de la Séance *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Séance 04 — Théorème de Gauss & Potentiel électrostatique"
                      value={sessionTitle}
                      onChange={(e) => setSessionTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Sous-titre
                    </label>
                    <input
                      type="text"
                      placeholder="ex: Théorie, démonstrations et calculs de champs"
                      value={sessionSous}
                      onChange={(e) => setSessionSous(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lien Google Drive du Support de cours (PDF)
                    </label>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/file/d/.../view"
                      value={sessionSupportUrl}
                      onChange={(e) => setSessionSupportUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lien Vidéo (YouTube ou Google Drive)
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={sessionVideoUrl}
                      onChange={(e) => setSessionVideoUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-black text-xs bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 cursor-pointer active:scale-98 transition-all"
                  >
                    Publier cette Séance
                  </button>
                </form>
              )}

              {/* SOUS-FORMULAIRE : FICHE SYNTHÈSE */}
              {singleType === "fiche" && (
                <form onSubmit={handleSubmitFiche} className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Titre de la Fiche de Synthèse *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Formulaire & Réflexes — Équations de Maxwell"
                      value={ficheTitle}
                      onChange={(e) => setFicheTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Sous-titre
                    </label>
                    <input
                      type="text"
                      placeholder="ex: Synthèse des relations de passage et bilans énergétiques"
                      value={ficheSous}
                      onChange={(e) => setFicheSous(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lien Google Drive du document PDF *
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://drive.google.com/file/d/.../view"
                      value={ficheDriveUrl}
                      onChange={(e) => setFicheDriveUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-black text-xs bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 cursor-pointer active:scale-98 transition-all"
                  >
                    Publier cette Fiche
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ONGLET 3 : IMPORTATION GROUPÉE DE CHAPITRE (BATCH DRIVE UPLOAD)     */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "batch_add" && (
          <div className="space-y-6 animate-fadeIn">
            <form onSubmit={handleSubmitBatch} className="space-y-6">
              {/* En-tête Chapitre */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      Créer un Chapitre Entier avec tous ses Documents Drive
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Insérez en une seule fois le cours, les séries de TD (avec énoncés et multi-corrigés) et la fiche de synthèse.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handlePresetFullChapter}
                    className="px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 dark:bg-purple-500/15 dark:hover:bg-purple-500/25 dark:border-purple-500/40 dark:text-purple-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Pré-remplir avec un modèle type</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Module
                    </label>
                    <select
                      value={batchModuleId}
                      onChange={(e) => setBatchModuleId(e.target.value)}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden cursor-pointer focus:border-purple-600 focus:bg-white shadow-2xs"
                    >
                      {courses.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.icon} {m.titre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      N° du Chapitre
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={batchChapterNum}
                      onChange={(e) => setBatchChapterNum(Number(e.target.value))}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Titre du Chapitre *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Ondes Électromagnétiques & Énergie"
                      value={batchChapterTitle}
                      onChange={(e) => setBatchChapterTitle(e.target.value)}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Description du syllabus
                    </label>
                    <input
                      type="text"
                      placeholder="ex: Équations de d'Alembert, vecteur de Poynting, réflexion sous incidence normale..."
                      value={batchChapterDesc}
                      onChange={(e) => setBatchChapterDesc(e.target.value)}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Badge / Niveau
                    </label>
                    <input
                      type="text"
                      value={batchBadge}
                      onChange={(e) => setBatchBadge(e.target.value)}
                      className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 focus:bg-white shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Liste des Documents à inclure */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Documents Drive & Vidéos du Chapitre</span>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 text-xs font-mono font-bold">
                      {batchDocs.length} fichiers
                    </span>
                  </h4>

                  <button
                    type="button"
                    onClick={handleAddBatchDoc}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Ajouter une ligne de document</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {batchDocs.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                          <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center font-bold text-xs">
                            {idx + 1}
                          </span>
                          <select
                            value={doc.type}
                            onChange={(e) => handleUpdateBatchDoc(idx, "type", e.target.value)}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-purple-950/70 border border-slate-300 dark:border-purple-500/40 text-slate-900 dark:text-purple-300 outline-hidden"
                          >
                            <option value="session">🎥 Séance de Cours</option>
                            <option value="td">📝 TD / Exercice (Multi-corrigés)</option>
                            <option value="fiche">📑 Fiche Synthèse</option>
                          </select>
                          <input
                            type="text"
                            required
                            placeholder="Titre du document..."
                            value={doc.titre}
                            onChange={(e) => handleUpdateBatchDoc(idx, "titre", e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveBatchDoc(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Supprimer cette ligne"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Liens Drive selon le type */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            {doc.type === "td" ? "Lien Drive Énoncé (PDF)" : "Lien Drive Support (PDF)"}
                          </label>
                          <input
                            type="url"
                            placeholder="https://drive.google.com/file/d/..."
                            value={doc.driveSupportUrl || ""}
                            onChange={(e) => handleUpdateBatchDoc(idx, "driveSupportUrl", e.target.value)}
                            className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                          />
                        </div>

                        {doc.type === "session" && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Lien Vidéo Replay (YouTube ou Drive)
                            </label>
                            <input
                              type="url"
                              placeholder="https://www.youtube.com/watch?v=..."
                              value={doc.videoUrl || ""}
                              onChange={(e) => handleUpdateBatchDoc(idx, "videoUrl", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                            />
                          </div>
                        )}

                        {doc.type === "td" && (
                          <div>
                            <label className="block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                              Lien Drive Corrigé 1 (Officiel)
                            </label>
                            <input
                              type="url"
                              placeholder="https://drive.google.com/file/d/..."
                              value={doc.driveCorrigeUrl1 || ""}
                              onChange={(e) => handleUpdateBatchDoc(idx, "driveCorrigeUrl1", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-500/30 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                            />
                          </div>
                        )}
                      </div>

                      {/* Si TD : Corrigé 2 facultatif (Deuxième méthode) */}
                      {doc.type === "td" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1 border-t border-slate-200 dark:border-white/5">
                          <div>
                            <label className="block text-[11px] font-semibold text-purple-700 dark:text-purple-300 mb-1">
                              Lien Drive Corrigé 2 (Méthode alternative - optionnel)
                            </label>
                            <input
                              type="url"
                              placeholder="https://drive.google.com/file/d/..."
                              value={doc.driveCorrigeUrl2 || ""}
                              onChange={(e) => handleUpdateBatchDoc(idx, "driveCorrigeUrl2", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-500/30 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              Lien Vidéo de résolution (optionnel)
                            </label>
                            <input
                              type="url"
                              placeholder="https://www.youtube.com/watch?v=..."
                              value={doc.videoUrl || ""}
                              onChange={(e) => handleUpdateBatchDoc(idx, "videoUrl", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Tous les documents seront organisés automatiquement dans le syllabus de l&apos;étudiant.
                  </span>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl font-black text-xs bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:brightness-110 text-white shadow-lg shadow-purple-600/30 cursor-pointer active:scale-98 transition-all flex items-center gap-2"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>Créer et Publier Tout le Chapitre</span>
                  </button>
                </div>

                <TrackSelectorCheckboxes
                  selected={selectedTargetTracks}
                  onChange={setSelectedTargetTracks}
                  currentTrackId={trackId}
                  label="Insérer ce chapitre dans les filières"
                  helperText="Cochez toutes les branches concernées : le chapitre et ses documents seront créés partout en une seule fois."
                />
              </div>
            </form>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ONGLET 4 : GESTION DES MODULES ET SOUS-CHAPITRES                    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "modules_mgmt" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header de l'onglet */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  <span>Organisation des Modules & Sous-Chapitres</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Créez de nouveaux modules, rectifiez les titres ou icônes, et organisez vos sous-chapitres en toute liberté.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModModal(true)}
                className="px-4 py-2.5 rounded-xl font-bold text-xs bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-lg shadow-purple-950/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Créer un Nouveau Module</span>
              </button>
            </div>

            {/* Liste des Modules avec leurs Sous-Chapitres */}
            <div className="space-y-6">
              {courses.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-3xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 overflow-hidden shadow-xs"
                >
                  {/* Header du module */}
                  <div className="p-5 sm:p-6 bg-slate-50/80 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                        {mod.icon || "📚"}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {mod.titre}
                          </h4>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                            {mod.chapitres.length} sous-chapitre{mod.chapitres.length > 1 ? "s" : ""}
                          </span>
                        </div>
                        {mod.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {mod.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetModForNewChap(mod.id);
                          setNewChapNum(mod.chapitres.length + 1);
                          setNewChapTitle("");
                          setNewChapDesc("");
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600/10 hover:bg-purple-600/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>+ Sous-chapitre</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingMod({
                            id: mod.id,
                            titre: mod.titre,
                            icon: mod.icon || "📚",
                            description: mod.description || "",
                          })
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Rectifier le module"
                      >
                        <span>✏️ Rectifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteModule(mod.id, mod.titre)}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Supprimer ce module"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Formulaire d'ajout rapide de sous-chapitre (si ce module est ciblé) */}
                  {targetModForNewChap === mod.id && (
                    <div className="p-5 bg-purple-50/80 dark:bg-purple-950/30 border-b border-purple-200 dark:border-purple-500/30 animate-fadeIn">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-purple-900 dark:text-purple-300">
                          Nouveau sous-chapitre dans {mod.titre}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTargetModForNewChap("")}
                          className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                          ✕ Annuler
                        </button>
                      </div>

                      <form onSubmit={handleCreateChapter} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-1">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Numéro
                          </label>
                          <input
                            type="number"
                            value={newChapNum}
                            onChange={(e) => setNewChapNum(Number(e.target.value))}
                            className="w-full px-2.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white outline-hidden focus:border-purple-600 shadow-2xs"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Titre du sous-chapitre *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ex: Dipôles et développements multipolaires"
                            value={newChapTitle}
                            onChange={(e) => setNewChapTitle(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 shadow-2xs"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Description
                          </label>
                          <input
                            type="text"
                            placeholder="ex: Calculs de potentiels"
                            value={newChapDesc}
                            onChange={(e) => setNewChapDesc(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden focus:border-purple-600 shadow-2xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Badge
                          </label>
                          <input
                            type="text"
                            placeholder="Spé MP / MP*"
                            value={newChapBadge}
                            onChange={(e) => setNewChapBadge(e.target.value)}
                            className="w-full px-2.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white outline-hidden focus:border-purple-600 shadow-2xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <button
                            type="submit"
                            className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-xs cursor-pointer"
                          >
                            Ajouter
                          </button>
                        </div>
                        <div className="sm:col-span-12">
                          <TrackSelectorCheckboxes
                            selected={selectedTargetTracks}
                            onChange={setSelectedTargetTracks}
                            currentTrackId={trackId}
                            label="Créer ce chapitre dans les filières"
                            compact
                          />
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Liste des sous-chapitres */}
                  <div className="p-4 sm:p-6 space-y-3">
                    {mod.chapitres.length > 0 ? (
                      mod.chapitres.map((ch) => (
                        <div
                          key={ch.id}
                          className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 hover:border-purple-300 dark:hover:border-white/15 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="w-8 h-8 rounded-lg bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20 dark:border-purple-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                              {ch.num}
                            </span>
                            <div className="min-w-0 flex-1">
                              <h5 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {ch.titre}
                              </h5>
                              {ch.description && (
                                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                                  {ch.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className="text-[10px] text-blue-600 dark:text-blue-300 font-semibold">
                                  📘 {(ch.cours || []).length} séance{(ch.cours || []).length > 1 ? "s" : ""}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-[10px] text-amber-600 dark:text-amber-300 font-semibold">
                                  📑 {(ch.fiches || []).length} fiche{(ch.fiches || []).length > 1 ? "s" : ""}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-300 font-semibold">
                                  ✍️ {(ch.tds || []).length} TD{(ch.tds || []).length > 1 ? "s" : ""}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => {
                                const others = activeTracks()
                                  .map((t) => t.id)
                                  .filter((id) => id !== trackId);
                                setCopyChapterModal({
                                  moduleId: mod.id,
                                  chapterId: ch.id,
                                  chapterTitle: ch.titre,
                                  targets: others.length > 0 ? [others[0]] : [],
                                  isCopying: false,
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                              title="Copier ce chapitre et tout son contenu vers d'autres filières"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copier vers…</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setEditingChap({
                                  moduleId: mod.id,
                                  chapterId: ch.id,
                                  num: ch.num,
                                  titre: ch.titre,
                                  description: ch.description || "",
                                  badge: ch.badge || "Spé MP / MP*",
                                })
                              }
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200/80 hover:bg-slate-300/80 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 transition-colors"
                            >
                              ✏️ Modifier
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteChapter(mod.id, ch.id, ch.titre)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                              title="Supprimer ce chapitre"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                        Ce module ne contient pas encore de sous-chapitres.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-white/10 text-center text-xs text-slate-500 font-mono">
        Dashboard Enseignant Prépasciences © 2026 · Pr. Hassan EDDAMS & Pr. Anass KHADIR
      </footer>

      {/* MODAL CRÉER UN MODULE */}
      {showCreateModModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Créer un Nouveau Module
              </h3>
              <button onClick={() => setShowCreateModModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateModule} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Icône Émoticône / Emoji
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-600/20 border border-purple-200 dark:border-purple-500/40 text-2xl flex items-center justify-center shrink-0">
                    {newModIcon || "📚"}
                  </span>
                  <input
                    type="text"
                    value={newModIcon}
                    onChange={(e) => setNewModIcon(e.target.value)}
                    placeholder="Emoji"
                    className="w-20 px-3 py-2 text-center text-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white font-mono outline-hidden focus:border-purple-600"
                  />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Cliquez sur un émoticône ou collez le vôtre.
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 flex-wrap max-h-28 overflow-y-auto">
                  {["⚡", "🔥", "🌊", "🌈", "🧪", "⚛️", "💡", "📐", "🔬", "🧲", "📊", "🚀", "🎯", "💻", "📈", "📚", "⚙️", "🌟", "📝", "🎓", "🔭", "📡", "🪐", "🗂️"].map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      onClick={() => setNewModIcon(emoji)}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all cursor-pointer ${
                        newModIcon === emoji
                          ? "bg-purple-600 text-white scale-110 shadow-md shadow-purple-600/40"
                          : "bg-white hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-2xs"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du Module *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Mécanique Quantique"
                  value={newModTitre}
                  onChange={(e) => setNewModTitre(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description du Module
                </label>
                <textarea
                  rows={2}
                  placeholder="ex: Notions fondamentales, puits de potentiel, oscillateur harmonique"
                  value={newModDesc}
                  onChange={(e) => setNewModDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={trackId}
                label="Créer ce module dans les filières"
                compact
              />

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateModModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-xs"
                >
                  Créer le Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MODIFIER UN MODULE */}
      {editingMod && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Rectifier le Module & son Émoticône
              </h3>
              <button onClick={() => setEditingMod(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateModule} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Icône Émoticône / Emoji
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-600/20 border border-purple-200 dark:border-purple-500/40 text-2xl flex items-center justify-center shrink-0">
                    {editingMod.icon || "📚"}
                  </span>
                  <input
                    type="text"
                    value={editingMod.icon}
                    onChange={(e) => setEditingMod({ ...editingMod, icon: e.target.value })}
                    placeholder="Emoji"
                    className="w-20 px-3 py-2 text-center text-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white font-mono outline-hidden focus:border-purple-600"
                  />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Cliquez sur un émoticône ci-dessous.
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 flex-wrap max-h-28 overflow-y-auto">
                  {["⚡", "🔥", "🌊", "🌈", "🧪", "⚛️", "💡", "📐", "🔬", "🧲", "📊", "🚀", "🎯", "💻", "📈", "📚", "⚙️", "🌟", "📝", "🎓", "🔭", "📡", "🪐", "🗂️"].map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      onClick={() => setEditingMod({ ...editingMod, icon: emoji })}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all cursor-pointer ${
                        editingMod.icon === emoji
                          ? "bg-purple-600 text-white scale-110 shadow-md shadow-purple-600/40"
                          : "bg-white hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-2xs"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du Module *
                </label>
                <input
                  type="text"
                  required
                  value={editingMod.titre}
                  onChange={(e) => setEditingMod({ ...editingMod, titre: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingMod.description}
                  onChange={(e) => setEditingMod({ ...editingMod, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingMod(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-xs"
                >
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MODIFIER UN SOUS-CHAPITRE */}
      {editingChap && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Rectifier le Sous-Chapitre
              </h3>
              <button onClick={() => setEditingChap(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateChapter} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Numéro d&apos;ordre
                </label>
                <input
                  type="number"
                  value={editingChap.num}
                  onChange={(e) => setEditingChap({ ...editingChap, num: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du Chapitre *
                </label>
                <input
                  type="text"
                  required
                  value={editingChap.titre}
                  onChange={(e) => setEditingChap({ ...editingChap, titre: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingChap.description}
                  onChange={(e) => setEditingChap({ ...editingChap, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Badge filière
                </label>
                <input
                  type="text"
                  value={editingChap.badge}
                  onChange={(e) => setEditingChap({ ...editingChap, badge: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingChap(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-xs"
                >
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL RÉINITIALISATION DU MOT DE PASSE PAR LE PROFESSEUR */}
      {resetPasswordModal.isOpen && resetPasswordModal.student && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Réinitialiser le mot de passe
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {resetPasswordModal.student.fullName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetPasswordModal((prev) => ({ ...prev, isOpen: false }))}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <div><strong>Email :</strong> {resetPasswordModal.student.email}</div>
              <div><strong>Téléphone :</strong> {resetPasswordModal.student.phone}</div>
            </div>

            <form onSubmit={handleAdminResetSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Nouveau mot de passe
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const rand = `Prepa${Math.floor(1000 + Math.random() * 9000)}!`;
                      setResetPasswordModal((prev) => ({
                        ...prev,
                        newPassword: rand,
                        showPassword: true,
                      }));
                    }}
                    className="text-[11px] text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer"
                  >
                    Générer un mot de passe
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={resetPasswordModal.showPassword ? "text" : "password"}
                    required
                    value={resetPasswordModal.newPassword}
                    onChange={(e) =>
                      setResetPasswordModal((prev) => ({ ...prev, newPassword: e.target.value }))
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-white/10 rounded-xl text-slate-900 dark:text-white outline-hidden focus:border-purple-600 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setResetPasswordModal((prev) => ({
                        ...prev,
                        showPassword: !prev.showPassword,
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    {resetPasswordModal.showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-950 text-white font-bold text-xs hover:brightness-110 transition-all cursor-pointer text-center"
                >
                  Enregistrer
                </button>

                <button
                  type="button"
                  onClick={handleAdminResetAndSendWhatsApp}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-emerald-950/40 text-center"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Envoyer par WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL COPIER UN CHAPITRE VERS D'AUTRES FILIÈRES */}
      {copyChapterModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                  <Copy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Copier ce chapitre vers d&apos;autres filières
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copyChapterModal.chapterTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCopyChapterModal(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Le chapitre, son module parent (si absent), ainsi que ses polycopiés, séances, vidéos, TDs et fiches seront copiés indépendamment dans les branches sélectionnées.
            </p>

            <div className="flex flex-wrap gap-2">
              {activeTracks()
                .filter((t) => t.id !== trackId)
                .map((t) => {
                  const checked = copyChapterModal.targets.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setCopyChapterModal((prev) => {
                          if (!prev) return null;
                          const next = checked
                            ? prev.targets.filter((x) => x !== t.id)
                            : [...prev.targets, t.id];
                          return { ...prev, targets: next };
                        })
                      }
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        checked
                          ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                      <span>{t.shortLabel}</span>
                    </button>
                  );
                })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setCopyChapterModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={copyChapterModal.targets.length === 0 || copyChapterModal.isCopying}
                onClick={handleConfirmCopyChapter}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-xs disabled:opacity-50"
              >
                {copyChapterModal.isCopying ? "Copie en cours..." : "Copier le chapitre"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
