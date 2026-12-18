# MODE D'EMPLOI — Conformis

## Ce que fait l'outil

Conformis produit **un audit d'écart de conformité** et ses livrables, puis on archive la mission :
référentiels figés (ISO/IEC 27001:2022, annexe NIS2, RGPD, guide hygiène ANSSI, Mon Aide Cyber), ingestion
des documents du client, correspondance déterministe exigence ↔ document, grille d'écart, livrables
(note de cadrage, SOA, analyse d'écart, plan d'action, trame de PSSI, rapport d'audit en Markdown et PDF),
traçabilité (journal, empreintes sha256, export `.conformis`).

## Ce qu'il ne fait PAS

- **Pas d'analyse de risques EBIOS RM** (dépôt séparé `ebios-atelier`). Les données EBIOS d'une mission
  ancienne restent dans son `.conformis`, en lecture seule.
- **Pas d'avis juridique** : la correspondance est un moteur déterministe explicable, pas une interprétation du droit.
- **Pas de certification** : l'outil ne délivre aucun certificat.
- Pas de pilotage continu (pas de RSSI virtuel), pas de multi-utilisateur, pas de gestion de portefeuille clients.

## Ouvrir l'outil (obligatoire : serveur local, pas file://)

1. Mac : `git clone` le dépôt, `chmod +x "Lancer Conformis.command" "Lancer Conformis (LAN).command"`, puis
   double-clic sur **Lancer Conformis.command** → ouvrir http://127.0.0.1:8765/ dans Safari/Chrome.
2. iPad, voie 1 (recommandée) : Jump Desktop sur le Mac + Safari sur http://127.0.0.1:8765/.
3. iPad, voie 2 (réseau de confiance uniquement) : **Lancer Conformis (LAN).command** → URL avec jeton `?t=…`.
4. Installer la PWA : Partager → « Sur l'écran d'accueil ».

Si la page affiche un message « lanceur ou serveur local », c'est que l'outil a été ouvert en `file://` :
revenir à une des voies ci-dessus.

## Déroulé d'une mission

1. **Missions** → Nouvelle mission (nom, client, date).
2. **Référentiels** → Embarquer (ex. ISO 27001:2022) : figé avec version, date de publication, date de
   récupération, sha256. Chaque livrable porte ce tampon.
3. **Documents** → Ajouter des documents (PDF texte, PDF scanné OCR français, images, DOCX, XLSX/CSV, Markdown).
4. **Correspondance** → Lancer : propositions au statut « à examiner », jamais auto-validées.
5. **Grille** → statuer chaque exigence (couvert/partiel/absent/non applicable/à examiner) avec justification.
6. **Livrables** → Markdown (Obsidian) et PDF.
7. **Export** → `.conformis` (bundle auto-suffisant) à archiver ; sur Mac, `python3 tools/extract_conformis.py` le déplie.

## Sauvegarde et confidentialité

Toutes les données restent **sur l'appareil** (localStorage + IndexedDB). Rien n'est envoyé sur le réseau
à l'exécution (zéro CDN, bibliothèques dans `vendor/`). Exportez régulièrement le `.conformis`.
Aucune donnée de mission ne doit entrer dans le dépôt git.

## Usage hors ligne

Après le premier chargement (PWA + service worker), l'app fonctionne **sans internet** : l'onglet
Référentiels lit les JSON committés, la correspondance est hors ligne. Test automatisé en CI
(job `parcours hors-ligne`) ; recette manuelle iPad dans `RECETTE_IPAD.md`.

## Diagnostic

En bas de l'accueil, le bloc repliable **Diagnostic** (version, protocole, test de chargement des référentiels,
localStorage/IndexedDB, userAgent) avec bouton **Copier le diagnostic** à coller dans un message de support.
