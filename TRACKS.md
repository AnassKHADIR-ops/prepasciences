# Isolation des filières CPGE

Chaque **filière** (MP, MP\*, PSI, TSI, PC, PT) est un espace de contenu
totalement indépendant : chapitres, séances vidéo, TD, corrigés et fiches
appartiennent à une seule filière. Une modification faite dans une filière
n'affecte **jamais** les autres.

## Vocabulaire

| Notion | Valeur |
| --- | --- |
| Identifiant de filière (`TrackId`) | `MP`, `PSI`, `TSI`, `PC`, `PT` |
| Slug (URL / clé de stockage) | `mp`, `psi`, `tsi`, `pc`, `pt` |
| Sélection dans l'URL | `/eddams?filiere=PSI` |

**MP et MP\* sont une seule et même filière** (`MP`, libellé « MP / MP\* (MPSI) ») :
les alias `MPSI`, `MP2`, `MPSTAR`, `MP*` sont tous normalisés vers `MP` par
`normalizeTrack`, et la table `tracks` ne contient plus de ligne `MP*`.

Le registre est unique : `src/lib/tracks.ts` (`TRACKS`, `normalizeTrack`,
`trackSlug`, `activeTracks`, `getTrack`). Aucune filière ne doit être codée en
dur ailleurs.

## Où l'isolation est garantie

1. **Catalogue statique** — `src/data/tracks/<slug>.ts` est un bundle
   *généré* par `npm run tracks:split` (source : `pcCoursesData.ts`). Chaque
   filière importe uniquement son bundle via `getStaticModules(trackId)`
   (`src/data/tracks/index.ts`). Le catalogue global n'est plus utilisé par
   l'interface.
2. **Cache local** — `src/lib/coursesStore.ts` utilise une clé localStorage par
   filière : `prepasciences_courses_db_v9:<slug>` et
   `prepasciences_chapter_order_v2:<slug>`. Toutes les fonctions publiques
   reçoivent `trackId` en premier argument.
3. **Métadonnées de synchronisation** (suppressions, ordres, meta de chapitre)
   — une ligne `chapters` par filière, d'id `__ps_meta__:<slug>`. Les pierres
   tombales (`deletedSessionIds`, `hiddenVideoIds`…) ne peuvent donc pas
   traverser les filières.
4. **Base Supabase** — colonne `track_id` sur `chapters`, `sessions`,
   `exercises`, `exercise_corrections`, `fiches` ; clé primaire composite
   `(track_id, id)` et clés étrangères composites, ce qui rend impossible le
   rattachement d'une ressource à la mauvaise filière. Toutes les requêtes
   passent par `trackTable(table, trackId)` qui filtre `track_id`.
5. **Interface** — `CoursesContext` expose `trackId` / `setTrackId` et recharge
   atomiquement catalogue + ordres au changement. Le portail `/eddams` et le
   dashboard professeur affichent un sélecteur de filière ; le canal Realtime
   est filtré par `track_id` et ré-abonné à chaque changement.
6. **Écritures serveur uniquement** — le navigateur n'écrit plus jamais dans
   Supabase : `coursesStore`/`concoursStore` passent par `src/lib/contentClient.ts`
   → `POST /api/content` → `src/lib/server/contentSync.ts`. La route vérifie le
   rôle (professeur / admin), valide la filière et contrôle qu'elle fait partie
   des filières autorisées de l'utilisateur (`teacher_tracks`, à défaut son
   profil). Toute tentative hors périmètre est rejetée avant la base (403).
7. **Agent IA** — `src/lib/server/aiAgent.ts` + `aiKnowledge.ts` construisent,
   pour la SEULE filière de l'étudiant (`trackId` envoyé par le widget,
   `getStaticModules` en repli), l'index complet de ses documents : chapitres,
   séances, TD, corrigés, fiches, livres de référence, annales, plus toutes les
   rubriques du site. Une ressource recommandée porte `openDoc` : au clic, le
   PDF s'ouvre dans la visionneuse intégrée de la page concernée
   (`/eddams?...&focus=…&doc=corrige`), jamais en téléchargement.

## Mise en place (une seule fois)

```bash
# 1. Sauvegarder la base Supabase (dump ou snapshot)
# 2. Copier TOUT le contenu de supabase_migration_tracks.sql dans
#    Supabase → SQL Editor, puis Run (une seule transaction BEGIN/COMMIT)
# 3. Vérifier avec les requêtes de contrôle fournies en fin de fichier
```

La migration crée la table `tracks`, ajoute `track_id`, répartit les lignes
existantes (fonction `_ps_tracks_from_badge` basée sur le badge éditorial),
ajoute les clés composites et les index, puis crée `teacher_tracks`.

### Si la migration a déjà échoué

`ERROR: 23502: column "track_id" of relation "chapters" contains null values`
signifie qu'une exécution précédente s'est arrêtée **avant** que toutes les
lignes soient rattachées (tout est annulé partiellement, rien n'est perdu grâce
au `BEGIN`). Le script est désormais **idempotent** et reprenable :

1. Les blocs `DO` portent des délimiteurs nommés (`$ps_prepare$`,
   `$ps_diagnostic$`) : ils s'exécutent même si l'éditeur SQL découpe le texte.
2. La fonction `_ps_tracks_from_badge` est supprimée **avant** d'écrire, pour
   qu'une version antérieure référençant `'MP*'` ne bloque jamais la migration.
3. Une étape **3.4** rattache les restes : héritage du chapitre parent, puis
   filière du profil du professeur, puis `MP`.
4. Un diagnostic explicite s'affiche **avant** les contraintes : s'il reste des
   lignes sans filière, l'erreur nomme la table et le compte au lieu d'un
   message PostgreSQL nu.

Il suffit donc de relancer le script entier. Les lignes déjà rattachées à `MP*`
sont automatiquement ramenées vers `MP`.

## Tests

```bash
npm run test:isolation   # vérifie qu'aucune écriture ne fuit entre filières
npm run test:ai          # vérifie que l'agent IA propose les bons documents
npm run tracks:split     # régénère src/data/tracks/*.ts (puis lint/commit)
npm run build
```

`scripts/test-tracks-isolation.mjs` compile les sources TypeScript à la volée et
simule un `localStorage` : il écrit dans MP, supprime, crée un chapitre dans
TSI, et vérifie que PSI, TSI, PC et PT restent strictement inchangées (y
compris pour un chapitre portant le même identifiant dans plusieurs filières).

`scripts/test-ai-agent.mjs` interroge le moteur de recommandation pour chaque
filière (TD + corrigé, fiches, annales, livres, question de maths) et vérifie
que l'agent ne renvoie jamais le contenu d'une autre filière.

## Ajouter ou retirer une ressource

Tout se fait depuis `/dashboard-prof` après avoir choisi la filière dans le
bandeau « Filière éditée ». Ajout unitaire, import par lot et gestion des
modules s'appliquent uniquement à la filière sélectionnée. Pour une nouvelle
filière : ajouter l'entrée dans `TRACKS`, compléter `scripts/split-tracks.mjs`,
régénérer, puis rejouer la migration (seed `tracks` + `track_id`).
