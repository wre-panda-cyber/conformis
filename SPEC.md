# SPEC — Conformis

Outil d'analyse d'écart de conformité pour Willy Repusseau, consultant GRC/cyber freelance (panda-cybersec.fr, La Réunion).

## Identité du produit

- Application web statique servie EN LOCAL par tools/serve_local.py (Lancer Conformis.command : 127.0.0.1 ; Lancer Conformis (LAN).command : LAN + jeton). Passage du dépôt en privé : action manuelle du propriétaire.
- Cible principale : iPad Safari (portrait et paysage). Secondaire : Mac.
- Aucun backend, aucun serveur, aucun Docker, aucun build, aucun bundler.
- Bibliothèques 100 % locales dans `vendor/` (19 fichiers, 33 Mo, aucun CDN ; manifeste sha256 dans vendor/manifest.json), liste exacte vérifiée dans vendor/manifest.json :
  - vendor/pdf.min.js, vendor/pdf.worker.min.js (pdf.js 3.11.174)
  - vendor/tesseract/tesseract.min.js, vendor/tesseract/worker.min.js (tesseract.js 5.1.1)
  - vendor/tesseract/tesseract-core{,-simd,-lstm,-simd-lstm}.wasm{,.js} (tesseract.js-core 5.1.1, 6 cœurs)
  - vendor/tessdata/fra.traineddata.gz (modèle OCR français)
  - vendor/mammoth.browser.min.js (DOCX, 1.9.0), vendor/xlsx.full.min.js (XLSX, 0.18.5)
  - vendor/jspdf.umd.min.js (2.5.1), vendor/jspdf.plugin.autotable.min.js (3.8.2), vendor/js-yaml.min.js (4.1.0)
- Un seul utilisateur. Pas de multi-utilisateur, pas de portefeuille clients, pas de module DPO.
- L'outil sert à PRODUIRE UN AUDIT et ses livrables, puis on archive. Pas de pilotage continu.
- Une mission = un dossier autonome, dupliqué pour chaque nouvelle mission, qui ne bouge plus.
- Le LLM est OPTIONNEL et DÉSACTIVÉ par défaut : la correspondance marche en déterministe, hors ligne.
- PWA : manifest.webmanifest + service worker, écran d'accueil et hors ligne.

## Règle architecturale centrale

Les référentiels sont FIGÉS DANS LA MISSION avec version, date de publication, URL source et date de récupération. Ils ne sont JAMAIS rechargés à la volée pour un audit en cours. Chaque livrable porte le tampon des référentiels appliqués. Au démarrage d'une mission, l'app compare la version figée à la version publiée la plus récente et signale toute évolution.

## Référentiels

Importés depuis le dépôt CISO Assistant (intuitem/ciso-assistant-community, backend/library/libraries), jamais rédigés à la main. Convertis en JSON dans referentiels/ par un script reproductible (tools/convert_referentiels.py, exécuté par GitHub Actions). Le manifeste referentiels/index.json liste chaque référentiel avec version et date. Aucune invention de texte, d'article ou d'intitulé.

Fichiers sources (noms exacts relevés dans le dossier) :
- iso27001-2022.yaml (ISO/IEC 27001:2022, 93 mesures, traductions fr)
- annex-nis2-regulation--2024-2690-with-technical-implementation-guidance-by-enisa.yaml (annexe NIS2)
- gdpr.yaml (RGPD)
- label-ebios-risk-manager.yaml (EBIOS RM) — archivé dans archive/ebios-maquette/, plus dans la liste active
- anssi-guide-hygiene.yaml
- anssi-mon-aide-cyber.yaml

## Modules

- M1 Mission — créer, ouvrir, dupliquer, exporter une mission (nom, date, client en champ texte).
- M2 Référentiels figés — embarquement, version, contrôle d'évolution au démarrage.
- M3 Ingestion — PDF texte (pdf.js), PDF scanné et photos (Tesseract.js fr), DOCX, XLSX, Markdown. Découpage en sections (fichier, page, section, texte brut), zéro perte.
- M4 Correspondance — mots-clés, synonymes, preuves attendues confrontés aux sections ; score explicable, citation exacte. Déterministe hors ligne. Mode LLM optionnel derrière avertissement explicite. Rien d'auto-validé.
- M5 Grille d'écart — couvert / partiel / absent / non applicable / à examiner ; justification obligatoire pour partiel et non applicable ; preuves ; taux global et par chapitre ; matrice de chaleur.
- M6 EBIOS RM — **RETIRÉ du périmètre (2026-12-18)** : Conformis ne fait pas d'analyse de risques. La maquette est archivée dans `archive/ebios-maquette/` ; un EBIOS RM complet vivra dans un dépôt séparé (`ebios-atelier`). Les données `ebios` d'une mission restent dans le .conformis, intactes, non modifiables ici.
- M7 Livrables — note de cadrage, SOA, analyse d'écart, plan d'action priorisé (criticité x effort x échéance), trame de PSSI, rapport d'audit. PDF et Markdown avec frontmatter YAML (date, domaine: cyber, client, etat, tags kebab-case). Tampon des référentiels sur chaque livrable. Chaque écart cite la clause client ET l'identifiant d'exigence.
- M8 Traçabilité — journal horodaté, empreinte des référentiels, export/import .conformis (bundle JSON unique), contrôle d'évolution des normes.

## Contraintes iPad

- Pas de File System Access API : import via input type=file, export via Blob + URL.createObjectURL.
- localStorage plafonné ~5 Mo : documents et extractions dans IndexedDB.
- Cibles tactiles >= 44 px, aucun contrôle réservé au survol.
- font-size >= 16px sur tous les champs.
- Mode sombre via prefers-color-scheme.

## Phases

P0 Coquille ; P1 Référentiels ; P2 Ingestion ; P3 Correspondance ; P4 Grille ; P5 EBIOS RM (retiré P24, archivé) ; P6 Livrables ; P7 Traçabilité ; P8 PWA. Une branche et une pull request par phase, jamais de poussée directe sur main hors bootstrap SPEC.md.

## Données

AUCUNE donnée de mission dans le dépôt. Les données vivent dans localStorage + IndexedDB sur l'appareil. Une mission s'exporte/importe en un fichier unique .conformis (bundle JSON auto-suffisant), dépliable en dossier sur Mac. Le dossier exemples/ ne contient que des documents fictifs.
