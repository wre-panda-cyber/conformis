# Conformis

Outil d'audit d'écart de conformité pour consultant GRC/cyber : **ISO/IEC 27001:2022, annexe NIS2, RGPD, EBIOS RM, guide hygiène ANSSI, Mon Aide Cyber**.

Application web **statique, sans backend, sans build** servie par GitHub Pages. Cible principale : **iPad Safari**. Toutes les données de mission restent **sur l'appareil** (localStorage + IndexedDB) : aucune donnée client ne transite vers le dépôt ni vers un serveur.

- Spécification : [SPEC.md](SPEC.md)
- Référentiels importés du projet ouvert [CISO Assistant](https://github.com/intuitem/ciso-assistant-community) (plan des normes avec traductions FR) par un script reproductible ([tools/convert_referentiels.py](tools/convert_referentiels.py)), jamais rédigés à la main.

## Démarrer (Mac + iPad, sans internet)

L'app est servie en local par un petit serveur Python (bibliothèque standard uniquement). GitHub Pages n'est plus utilisé : le dépôt passe en privé et l'outil doit fonctionner sans aucune connexion.

1. `git clone https://github.com/wre-panda-cyber/conformis.git` puis `cd conformis`
2. Une seule fois : `chmod +x "Lancer Conformis.command" "Lancer Conformis (LAN).command"`
3. Double-clic sur **Lancer Conformis.command** → le Terminal affiche http://127.0.0.1:8765/

**Voie 1 (recommandée, par défaut)** : le serveur écoute sur 127.0.0.1, aucune exposition réseau. Depuis l'iPad, pilote l'écran du Mac avec Jump Desktop.

**Voie 2 (optionnelle)** : double-clic sur **Lancer Conformis (LAN).command** : le serveur écoute sur l'adresse LAN avec un **jeton obligatoire** (`http://<ip>:8765/?t=<jeton>`). Réseaux de confiance uniquement : le jeton circule en clair (pas de HTTPS). Jamais sur un Wi-Fi public.

**Le Mac ne doit pas s'endormir pendant une mission** : System Settings > Battery, ou `caffeinate -i` dans un autre Terminal.

Chaque mission est un dossier réel dans `missions/` (ex. `missions/20261218-bras-panon/` dupliqué en `missions/20270112-saint-paul/`) : l'ancienne mission conserve à jamais ses référentiels d'origine.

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

## Test hors ligne de référence

Sur le Mac : couper le Wi-Fi, activer le mode avion, lancer "Lancer Conformis.command", ouvrir http://127.0.0.1:8765/ : l'app se charge. Créer une mission, embarquer ISO 27001:2022 (JSON committé, zéro réseau), ingérer un PDF texte, lancer la correspondance, produire un livrable PDF. Sur l'iPad via Jump Desktop : même parcours. Documenter tout échec dans PROGRESSION.md.

## Outils Mac (dossier tools/)

- serve_local.py : serveur local (voies 1 et 2), bibliothèque standard uniquement.
- convert_referentiels.py / convert_one.py / convert_lib.py : conversion des YAML sources en JSON (exécution locale possible).
- extract_conformis.py : dépliage d'un bundle .conformis en dossier de fichiers.
- build_conformis.py : reconstruction inverse (dossier -> .conformis importable).
- batch_pdf.py : extraction de gros PDF par lots (prérequis : pip install pypdf).
- batch_ocr.py : OCR massif (prérequis : binaire tesseract avec le français, pdftoppm/poppler).

## Mode LLM optionnel

Désactivé par défaut. Point d'accès par défaut proposé : Ollama en local (http://127.0.0.1:11434/api/chat) — le document reste sur la machine. Tout point d'accès distant fait sortir le document de l'appareil : l'avertissement reste affiché. La clé reste stockée uniquement sur l'appareil.

## Ce qui reste à faire

- Le workflow Actions « Référentiels » n'a pas encore produit referentiels/*.json sur ce dépôt : l'app n'en dépend pas (conversion sur l'appareil), vérifier l'onglet Actions si tu veux la copie JSON dans le dépôt.
- Vérifier sur iPad réel (portrait, paysage, clavier virtuel ouvert) : cibles >= 44 px et 16 px appliquées partout.
- L'OCR PDF scanné et le premier chargement des CDN exigent un passage en ligne (ensuite en cache).
- Le mode LLM reste un point d'accès configurable, désactivé par défaut, avec avertissement que le document quitte l'appareil.
- Le plan d'action propose des actions génériques (« mettre en conformité ») : les intitulés fins restent à la plume du consultant.
