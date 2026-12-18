# Conformis

Audit d'écart de conformité pour consultant GRC/cyber : ISO/IEC 27001:2022, NIS2, RGPD, EBIOS RM, guide hygiène ANSSI, Mon Aide Cyber.

Application web **statique, sans backend, sans build**, servie par GitHub Pages. Cible principale : iPad Safari. Les données de mission ne quittent jamais l'appareil (localStorage + IndexedDB).

- Spécification complète : [SPEC.md](SPEC.md)
- Référentiels importés du projet ouvert [CISO Assistant](https://github.com/intuitem/ciso-assistant-community) (plan des normes avec traductions FR), convertis par un script reproductible, jamais rédigés à la main.

## Installation

1. GitHub → *Settings* → *Pages* → *Deploy from a branch* → branche `main`, dossier `/ (root)`.
2. Ouvre https://wre-panda-cyber.github.io/conformis/ sur l'iPad.
3. « Ajouter à l'écran d'accueil » (PWA, phase 8).

## Usage

Crée une mission (nom, client, date), embarque les référentiels (figés avec leur version), ingère les documents client, génère la correspondance déterministe, remplis la grille d'écart, pilote EBIOS RM, exporte les livrables (PDF + Markdown Obsidian), exporte la mission en fichier .conformis.

## État d'avancement

- [x] P0 — Coquille : navigation, création/ouverture/duplication de mission (M1)
- [x] P1 — Référentiels figés (M2) : conversion YAML -> JSON, embarquement, contrôle de version
- [x] P2 — Ingestion (M3) : PDF texte/scanné, DOCX, XLSX, Markdown, découpage en sections
- [x] P3 — Correspondance déterministe (M4) : score explicable, citations
- [x] P4 — Grille d'écart (M5) : statuts, taux, matrice de chaleur + jeu d'essai
- [x] P5 — EBIOS RM (M6) : 5 ateliers, matrice de risque
- [ ] P6 — Livrables (M7) : cadrage, SOA, écart, plan d'action, PSSI, rapport, PDF + MD
- [ ] P7 — Traçabilité (M8) : journal, empreinte, export/import .conformis
- [ ] P8 — PWA : service worker, hors ligne, finitions

## Ce qui reste à faire
- P1 : vérifier que le workflow Actions « Référentiels » a bien commis referentiels/*.json après la fusion.
- P4 : jouer le jeu d'essai exemples/ pour vérifier la chaîne complète.
- P3 : le mode LLM optionnel appelle un point d'accès configurable avec la clé stockée sur l'appareil ; il reste désactivé par défaut et avertit que le document quitte l'appareil.
- P2 : l'OCR (PDF scanné, photos) nécessite un premier passage en ligne pour charger Tesseract.js et le modèle français (mis en cache ensuite par la PWA).

- Activer GitHub Pages (Settings → Pages → main / root) : action manuelle, l'intégration GitHub ne peut pas.
- Vérifier sur iPad (portrait, paysage, clavier virtuel ouvert) à chaque phase.
