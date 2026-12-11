# Isolation des filières CPGE

Chaque **filière** (MP, MP\*, PSI, TSI, PC, PT) est un espace de contenu
totalement indépendant : chapitres, séances vidéo, TD, corrigés et fiches
appartiennent à une seule filière. Une modification faite dans une filière
n'affecte **jamais** les autres.

## Vocabulaire

| Notion | Valeur |
| --- | --- |
| Identifiant de filière (`TrackId`) | `MP`, `MP*`, `PSI`, `TSI`, `PC`, `PT` |
| Slug (URL / clé de stockage) | `mp`, `mp-star`, `psi`, `tsi`, `pc`, `pt` |
| Sélection dans l'URL | `/eddams?filiere=PSI` |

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

## Mise en place (une seule fois)

```bash
# 1. Sauvegarder la base Supabase (dump ou snapshot)
# 2. Appliquer la migration dans l'éditeur SQL Supabase
#    supabase_migration_tracks.sql  (BEGIN/COMMIT, crée des tables _backup_*)
# 3. Vérifier avec les requêtes de contrôle fournies en fin de fichier
```

La migration crée la table `tracks`, ajoute `track_id`, répartit les lignes
existantes (fonction `_ps_tracks_from_badge` basée sur le badge éditorial),
ajoute les clés composites et les index, puis crée `teacher_tracks`.

## Tests

```bash
npm run test:isolation   # vérifie qu'aucune écriture ne fuit entre filières
npm run tracks:split     # régénère src/data/tracks/*.ts (puis lint/commit)
npm run build
```

`scripts/test-tracks-isolation.mjs` compile les sources TypeScript à la volée et
simule un `localStorage` : il écrit dans MP, supprime, crée un chapitre dans
TSI, et vérifie que MP\*, PSI, TSI, PC et PT restent strictement inchangées
(y compris pour un chapitre portant le même identifiant dans plusieurs
filières).

## Ajouter ou retirer une ressource

Tout se fait depuis `/dashboard-prof` après avoir choisi la filière dans le
bandeau « Filière éditée ». Ajout unitaire, import par lot et gestion des
modules s'appliquent uniquement à la filière sélectionnée. Pour une nouvelle
filière : ajouter l'entrée dans `TRACKS`, compléter `scripts/split-tracks.mjs`,
régénérer, puis rejouer la migration (seed `tracks` + `track_id`).
