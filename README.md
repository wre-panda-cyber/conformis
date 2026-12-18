# Conformis

Outil d'audit d'écart de conformité pour consultant GRC/cyber : **ISO/IEC 27001:2022, annexe NIS2, RGPD, EBIOS RM, guide hygiène ANSSI, Mon Aide Cyber**.

Application web **statique, sans backend, sans build** servie par GitHub Pages. Cible principale : **iPad Safari**. Toutes les données de mission restent **sur l'appareil** (localStorage + IndexedDB) : aucune donnée client ne transite vers le dépôt ni vers un serveur.

- Spécification : [SPEC.md](SPEC.md)
- Référentiels importés du projet ouvert [CISO Assistant](https://github.com/intuitem/ciso-assistant-community) (plan des normes avec traductions FR) par un script reproductible ([tools/convert_referentiels.py](tools/convert_referentiels.py)), jamais rédigés à la main.

## Démarrer (iPad)

1. Ouvre https://wre-panda-cyber.github.io/conformis/
2. Bouton Partager → **« Sur l'écran d'accueil »** (l'app s'installe, fonctionne hors ligne).
3. Onglet **Missions** → *Nouvelle mission* : nom, client (texte libre), date.
4. Onglet **Référentiels** → *Embarquer* : les référentiels choisis sont **figés dans la mission** avec version, date de publication, date de récupération et empreinte sha256. Un bandeau signale toute évolution postérieure de la norme.
5. Onglet **Documents** → *Ajouter des documents* : PDF texte, PDF scanné (OCR français), photos, DOCX, XLSX/CSV, Markdown/texte. Découpage en sections, aucune perte.
6. Onglet **Correspondance** → *Lancer la correspondance* : moteur **déterministe, hors ligne** (mots-clés + synonymes FR/EN, bonus si l'identifiant d'exigence est cité). Score explicable, citation exacte (fichier, page/section, extrait). **Rien n'est validé automatiquement** : la grille est pré-remplie au statut « à examiner ».
7. Onglet **Grille** : statut par exigence (couvert / partiel / absent / non applicable / à examiner), **justification obligatoire** pour partiel et non applicable, taux global et par chapitre, matrice de chaleur.
8. Onglet **EBIOS RM** : les 5 ateliers (biens essentiels et supports, sources de risque, scénarios stratégiques, scénarios opérationnels, traitement), échelles paramétrables, matrice vraisemblance x gravité, registre de la mission.
9. Onglet **Livrables** : note de cadrage, SOA, analyse d'écart, plan d'action priorisé, trame de PSSI, rapport d'audit — en **Markdown** (frontmatter YAML, prêt pour Obsidian) et **PDF**. Chaque livrable porte le **tampon des référentiels appliqués** ; chaque écart cite la clause client **et** l'identifiant d'exigence.
10. Onglet **Export** : la mission entière (référentiels figés, documents, grille, EBIOS, livrables, journal) s'exporte en **un seul fichier .conformis** : il se duplique et se range dans Fichiers. Sur Mac : `python3 tools/extract_conformis.py mission.conformis` le déplie en dossier.

**Jeu d'essai complet** : [exemples/](exemples/README.md) (mission fictive Aparecio, aucun document client réel).

## Pour produire un audit sans poser de question

Créer la mission → embarquer ISO 27001:2022 → ingérer le CCTP du client → correspondance → passer chaque « à examiner » en statut motivé → EBIOS RM → livrables (SOA + analyse d'écart + plan d'action au minimum) → exporter .conformis (archivage) et les livrables Markdown vers Obsidian (dossier 01-project du coffre, format aaaammjj-sujet).

## Installation du dépôt

Pages : *Settings* → *Pages* → *Deploy from a branch* → `main` → `/ (root)`. Les référentiels sont COMMITÉS dans `referentiels/*.json` (régénérés par le workflow Actions, une tâche par source) : l'embarquement dans une mission se fait sans aucune connexion. Le bouton « Mettre à jour depuis la source » est le seul à toucher le réseau, sur clic explicite.

## État d'avancement

- [x] P0 — Coquille : navigation, création/ouverture/duplication de mission (M1)
- [x] P1 — Référentiels figés (M2) : conversion YAML -> JSON, embarquement, contrôle de version
- [x] P2 — Ingestion (M3) : PDF texte/scanné, DOCX, XLSX, Markdown, découpage en sections
- [x] P3 — Correspondance déterministe (M4) : score explicable, citations
- [x] P4 — Grille d'écart (M5) : statuts, taux, matrice de chaleur + jeu d'essai
- [x] P5 — EBIOS RM (M6) : 5 ateliers, matrice de risque
- [x] P6 — Livrables (M7) : cadrage, SOA, écart, plan d'action, PSSI, rapport, PDF + MD
- [x] P7 — Traçabilité (M8) : journal, empreinte, export/import .conformis
- [x] P8 — PWA : service worker, hors ligne, écran d'accueil

## Fonctionnement hors ligne (P10-P13 en cours)

- `vendor/` contient toutes les bibliothèques (pdf.js, Tesseract.js + modèle français, mammoth, SheetJS, jsPDF, js-yaml) : aucune ressource n'est chargée depuis un CDN.
- Test de référence à faire sur iPad/Mac : couper le Wi-Fi, activer le mode avion, recharger l'app : elle doit se charger et fonctionner (OCR inclus, modèle français embarqué).

## Ce qui reste à faire

- Le workflow Actions « Référentiels » n'a pas encore produit referentiels/*.json sur ce dépôt : l'app n'en dépend pas (conversion sur l'appareil), vérifier l'onglet Actions si tu veux la copie JSON dans le dépôt.
- Vérifier sur iPad réel (portrait, paysage, clavier virtuel ouvert) : cibles >= 44 px et 16 px appliquées partout.
- L'OCR PDF scanné et le premier chargement des CDN exigent un passage en ligne (ensuite en cache).
- Le mode LLM reste un point d'accès configurable, désactivé par défaut, avec avertissement que le document quitte l'appareil.
- Le plan d'action propose des actions génériques (« mettre en conformité ») : les intitulés fins restent à la plume du consultant.
