# GLOSSAIRE — Conformis

Définitions en français des termes utilisés dans l'outil. Sources : textes officiels et référentiels embarqués
(voir `referentiels/sources.json`).

| Terme | Définition | Source |
|---|---|---|
| **Audit d'écart (gap analysis)** | Comparaison systématique entre les exigences d'un référentiel et les pratiques/ documents constatés chez le client, produisant une grille d'écart. | Pratique d'audit, ISO/IEC 27001:2022 (clause 9.2 « Audit interne ») |
| **ISO/IEC 27001:2022** | Norme internationale de management de la sécurité de l'information (SMSI) : exigences (clauses 4–10) et mesures de l'annexe A. | ISO/IEC 27001:2022 — https://www.iso.org/standard/27001 ; référentiel embarqué `referentiels/iso27001-2022.json` |
| **NIS2** | Directive (UE) 2022/2555 sur la cybersécurité des entités essentielles/importantes, et son annexe de mesures. | EUR-Lex — directive (UE) 2022/2555 ; référentiel embarqué `referentiels/nis2-annexe.json` |
| **RGPD** | Règlement (UE) 2016/679 général sur la protection des données. | EUR-Lex — règlement (UE) 2016/679 ; référentiel embarqué `referentiels/rgpd.json` |
| **Guide d'hygiène ANSSI** | 42 mesures de sécurité de base de l'ANSSI pour les systèmes d'information. | ANSSI — https://www.ssi.gouv.fr/guide/guide-dhygiene-informatique/ ; référentiel embarqué `referentiels/anssi-guide-hygiene.json` |
| **Mon Aide Cyber** | Dispositif ANSSI d'accompagnement des TPE/PME en cybersécurité. | ANSSI — https://www.monaidecyber.fr/ ; référentiel embarqué `referentiels/anssi-mon-aide-cyber.json` |
| **EBIOS RM** | Méthode ANSSI d'appréciation et de traitement des risques. **Hors périmètre de Conformis** (dépôt séparé `ebios-atelier`). | ANSSI — https://www.ssi.gouv.fr/guide/ebios-risk-manager/ |
| **SOA (Statement of Applicability / Déclaration d'applicabilité)** | Document listant les mesures de l'annexe A de l'ISO 27001 retenues (applicables) ou non, avec justification. | ISO/IEC 27001:2022, annexe A |
| **Référentiel figé** | Copie datée et empreintée (sha256) d'un référentiel, embarquée dans la mission ; jamais rechargée à la volée pour un audit en cours. | Règle interne Conformis (SPEC.md) |
| **Tampon** | Mention portée sur chaque livrable : référentiel, version, date de publication, date de récupération, empreinte. | Règle interne Conformis (SPEC.md) |
| **Correspondance déterministe** | Mise en relation hors ligne d'une exigence (mots-clés, synonymes FR/EN) avec les sections des documents ingérés ; score explicable, citation exacte. Aucune auto-validation. | Règle interne Conformis (SPEC.md) |
| **Grille d'écart** | Tableau exigence ↔ statut (couvert, partiel, absent, non applicable, à examiner) avec justification obligatoire pour « partiel » et « non applicable ». | Règle interne Conformis (SPEC.md) |
| **.conformis** | Fichier unique auto-suffisant contenant toute une mission (référentiels figés, documents, grille, données EBIOS éventuelles, livrables, journal). | Règle interne Conformis (SPEC.md) |
| **PWA** | Application web progressive (manifest + service worker) : installable sur l'écran d'accueil, fonctionne hors ligne après le premier chargement. | W3C — Progressive Web Apps |
| **OCR** | Reconnaissance optique de caractères (ici : Tesseract, modèle français embarqué) pour extraire le texte des PDF scannés et images. | tesseract.js — https://github.com/tesseract.js/tesseract.js |
| **WCAG AA** | Niveau de conformité accessibilité (contraste ≥ 4,5:1 pour le texte normal) visé par l'interface. | W3C — https://www.w3.org/WAI/WCAG21/quickref/ |
| **CISO Assistant** | Projet ouvert (intuitem/ciso-assistant-community) dont sont issus les YAML des référentiels convertis en JSON embarqués. | https://github.com/intuitem/ciso-assistant-community |
