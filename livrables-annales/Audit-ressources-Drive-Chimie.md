# Audit des ressources Drive « Chimie sup / Chimie spé / Added documents »

Date : 2026-12-12 · Périmètre : les 3 dossiers Google Drive fournis, confrontés au catalogue PrépaSciences (code source du dépôt, `main`).

Méthode : inventaire récursif exhaustif des 3 dossiers (26 fichiers), recherche des identifiants Drive dans tout le code, puis **comparaison de contenu** (texte intégral des PDF) pour les doublons suspects.

## 1. Inventaire des dossiers fournis

| Dossier | Contenu réel |
|---|---|
| **Chimie sup** | Polycopié « Chimie — Première année (TSI·MPSI·PCSI) » de Pr. Hassan Eddams (140 p., 4 parties : solutions aqueuses, cinétique/mécanismes, structure, cristallographie) + 10 TDs énoncé+corrigé (description, acido-basique, complexation, précipitation, oxydoréduction, cinétique formelle, mécanismes, atome quantique/classification, structure/géométrie, cristallographie) |
| **Chimie spé** | Polycopié « Chimie — Deuxième année (TSI·MP·PSI) » (60 p. : I. thermodynamique chimique, II. électrochimie). Le sous-dossier `TD` est **vide**. |
| **Added documents by Eddams** | 2 TDs d'électronique : TD3 « Systèmes asservis linéaires », TD4 « Oscillateurs auto-entretenus » (énoncé + corrigé chacun) |

Aucune vidéo dans ces dossiers : les vidéos liées sont celles de la banque E-Learning Physique déjà hébergée par le site.

## 2. Présence dans la plateforme (avant intervention)

| Ressource | Verdict |
|---|---|
| TD3 Asservissement + corrigé | **Déjà présents** dans le chapitre `elec-spe-ch2` (TD 3/TD 4 du catalogue). Contenu **identique au mot près** (comparaison intégrale des PDF), seuls les identifiants Drive diffèrent (double téléversement). Aucun ajout nécessaire — les ajouter aurait créé des doublons. |
| TD4 Oscillateurs + corrigé | **Déjà présents**, idem (même chapitre, texte intégral identique). |
| Polycopié Chimie sup + ses 10 TDs | **Absents.** Le catalogue ne contenait aucun module de chimie de première année : les chapitres de chimie spé existants n'avaient ni cours ni TD propre (6 exercices CCINP seulement). |
| Polycopié Chimie spé (`main.pdf`) | **Absent.** Les chapitres de chimie spé avaient `cours: []`. |
| Vidéos de cinétique chimique (6, banque E-Learning) | **Présentes mais orphelines** : aucun branchement ne les rattachait à un chapitre (et la filière TSI était exclue de leurs métadonnées). |
| Vidéos oscillateurs/asservissement (pont de Wien ×3, multivibrateur ×1) | **Présentes mais non rattachées** au chapitre `elec-spe-ch2`, faute de mots-clés dans le moteur de matching. |

## 3. Écart majeur découvert (partage chimie ↔ concours)

La banque d'annales compte 750 épreuves de chimie. Toutes référencent 8 chapitres de chimie, mais **4 n'existaient pas** dans le catalogue de cours :

- `chimie-cristallo-ch2` — 133 annales
- `chimie-solutions-ch5` — 183 annales
- `chimie-orga-ch7` — 109 annales
- `chimie-materiaux-ch8` — 25 annales

…et le catalogue de sous-thèmes (`concoursCorrespondances.ts`) pointait ces notions vers de mauvais chapitres de substitution. Résultat : un étudiant ne trouvait **aucune annale liée** depuis ces chapitres, contrairement à la physique de Sup où chaque chapitre est relié à ses annales par thèmes/sous-thèmes.

## 4. Actions réalisées

1. **Nouveau module « Chimie Sup »** (11 chapitres construits sur la table des matières du polycopié) dans le catalogue source, badge `Sup MPSI/PCSI/TSI` (même patron que la physique Sup) : polycopié en support de chaque chapitre + les 10 TDs rangés dans leur chapitre thématique. Repartition automatique MP/PC/TSI par `scripts/split-tracks.mjs` (régénération complète des catalogues par filière).
2. **Chimie Spé complétée selon le référentiel concours** : création des 4 chapitres manquants avec les identifiants exacts référencés par les annales (`chimie-cristallo-ch2`, `chimie-solutions-ch5`, `chimie-orga-ch7`, `chimie-materiaux-ch8`) ; renumérotation 1→8 ; polycopié spé rattaché aux chapitres thermodynamique, cinétique et électrochimie ; polycopié sup + TDs de révision rattachés aux chapitres cristallographie et solutions aqueuses.
3. **Correspondances thèmes ↔ chapitres corrigées** (`SOUS_THEMES_CATALOG`) : cristallographie → ch2 (+ Sup ch11), acides-bases/précipitation/complexation → ch5 (+ Sup ch2–ch4), organique/spectroscopies → ch7, polymères/matériaux → ch8, atomistique → ch1 (+ Sup ch9–ch10), cinétique → ch4 (+ Sup ch7–ch8), électrochimie → ch6 (+ Sup ch5–ch6). Vérification chiffrée : chaque chapitre de chimie affiche désormais ses annales liées (25 à 255 par chapitre), comme en physique Sup.
4. **Vidéos rattachées à leurs chapitres** (`CoursesWidget`) : les 6 vidéos de cinétique chimique s'affichent dans `chimie-sup-ch7` (cinétique formelle) et `chimie-cinetique-ch4` (spé) ; les vidéos pont de Wien (×3) et multivibrateur astable s'affichent dans `elec-spe-ch2`, aux côtés des TD3/TD4 asservissement/oscillateurs. Ajout de la filière TSI aux métadonnées des 6 vidéos de chimie (le polycopié sup couvre TSI·MPSI·PCSI).
5. **Validation** : `npm run test:isolation` ✅ (isolation des 5 filières), `tsc --noEmit` ✅, ESLint des fichiers touchés ✅ (0 erreur), `npm run build` ✅. Les catalogues statiques régénérés sont fusionnés automatiquement dans les catalogues cloud/locaux existants (`mergeStaticCatalogAdditions`), les étudiants reçoivent donc les ajouts sans action du professeur.

## 5. Limites et éléments restants (hors des dossiers fournis)

- **Chimie organique (ch7) et matériaux (ch8)** : aucun document dans les dossiers fournis → chapitres créés avec leurs annales liées (109 et 25), mais sans cours/TD propre pour l'instant.
- **Diagrammes potentiel-pH (Sup ch6)** : présent dans le polycopié, mais aucun TD dans le dossier → chapitre avec cours seul.
- **Vidéos de chimie** : la banque n'en contient que 6, toutes sur la cinétique. Il n'y a aucune vidéo « acides-bases / complexation / oxydoréduction » à rattacher pour le moment.
- **Hors chimie** : la banque d'annales référence aussi 3 chapitres inexistants côté cours (`tp-oraux-ch2` : 32 annales, `python-modelisation-ch1` : 31, `diffusion-particules-ch2` : 5). Non traités ici (hors périmètre demandé), à créer sur le même modèle si souhaité.
- Le sous-dossier `Chimie spé/TD` du Drive est vide : aucun TD spé supplémentaire n'était disponible.
