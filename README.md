# Conformis

Outil d'audit d'écart de conformité pour consultant GRC/cyber freelance : **ISO/IEC 27001:2022, annexe NIS2, RGPD, guide hygiène ANSSI, Mon Aide Cyber**. Hors périmètre : l'analyse de risques EBIOS RM (dépôt séparé `ebios-atelier`), les avis juridiques, la certification.

Application web **statique, sans backend, sans build, sans base de données**, servie **en local** par un petit serveur Python (bibliothèque standard). Cible principale : **iPad Safari**. Toutes les données de mission restent **sur l'appareil** (localStorage + IndexedDB) : aucune donnée client ne transite vers le dépôt ni vers un serveur. **Fonctionne sans aucune connexion internet** : zéro CDN, bibliothèques vendorisées dans `vendor/`, référentiels committés dans `referentiels/`.

- Spécification : [SPEC.md](SPEC.md)
- Référentiels issus du projet ouvert [CISO Assistant](https://github.com/intuitem/ciso-assistant-community) (traductions FR officielles), convertis par script reproductible ([tools/convert_referentiels.py](tools/convert_referentiels.py)) et committés en JSON — jamais rédigés à la main.
- Journal d'avancement et règle d'honnêteté (une phase « fait » = contrôle CI vert) : [PROGRESSION.md](PROGRESSION.md)

## Installation et lancement (Mac)

1. `git clone https://github.com/wre-panda-cyber/conformis.git` puis `cd conformis`
2. Une seule fois : `chmod +x "Lancer Conformis.command" "Lancer Conformis (LAN).command"`
3. Double-clic sur **Lancer Conformis.command** → le Terminal affiche http://127.0.0.1:8765/

**Le Mac ne doit pas s'endormir pendant une mission** : Réglages Système > Batterie, ou `caffeinate -i` dans un autre Terminal.

## Accès depuis l'iPad (deux voies)

**Voie 1 (recommandée)** : le serveur écoute sur 127.0.0.1 (aucune exposition réseau). Depuis l'iPad, pilote l'écran du Mac avec **Jump Desktop**, puis ouvre http://127.0.0.1:8765/ dans Safari.

**Voie 2 (optionnelle)** : double-clic sur **Lancer Conformis (LAN).command** — le serveur écoute sur l'adresse LAN avec un **jeton obligatoire** (`http://<ip>:8765/?t=<jeton>`). Réseaux de confiance uniquement : le jeton circule en clair (pas de HTTPS). Jamais sur un Wi-Fi public.

L'app s'installe ensuite sur l'iPad : bouton Partager → **« Sur l'écran d'accueil »** (PWA, fonctionne hors ligne grâce au service worker).

## Parcours d'un audit

1. Onglet **Missions** → *Nouvelle mission* : nom, client (texte libre), date. Une mission = un dossier autonome ; on la duplique pour la suivante.
2. Onglet **Référentiels** → *Embarquer* : les référentiels choisis sont **figés dans la mission** avec version, date de publication, date de récupération et empreinte sha256. Le contrôle d'évolution (version publiée vs figée) ne tourne que si une source distante est configurée et jamais hors ligne.
3. Onglet **Documents** → *Ajouter des documents* : PDF texte, PDF scanné (OCR français embarqué), photos, DOCX, XLSX/CSV, Markdown/texte. Découpage en sections.
4. Onglet **Correspondance** → *Lancer la correspondance* : moteur **déterministe et hors ligne** (mots-clés + synonymes FR/EN). Score explicable, citation exacte. **Rien n'est validé automatiquement** : la grille est pré-remplie au statut « à examiner ».
5. Onglet **Grille** : statut par exigence (couvert / partiel / absent / non applicable / à examiner), justification obligatoire pour partiel et non applicable, taux global et par chapitre, matrice de chaleur.
6. *(Aucun onglet EBIOS RM : l'analyse de risques est hors périmètre de cet outil — voir dépôt séparé `ebios-atelier`. Les données EBIOS RM d'une mission ancienne restent conservées dans son fichier .conformis, en lecture seule.)*
7. Onglet **Livrables** : note de cadrage, SOA, analyse d'écart, plan d'action priorisé, trame de PSSI, rapport d'audit — en **Markdown** (frontmatter YAML, prêt pour Obsidian) et **PDF** (jsPDF, généré sur l'appareil). Chaque livrable porte le **tampon des référentiels appliqués**.
8. Onglet **Export** : la mission entière s'exporte en **un seul fichier .conformis** (référentiels figés, documents, grille, données EBIOS RM éventuelles (conservées), livrables, journal), dupliable dans Fichiers. Sur Mac : `python3 tools/extract_conformis.py mission.conformis` le déplie en dossier.

**Jeu d'essai complet** : [exemples/](exemples/README.md) (mission fictive Aparecio SARL, aucun document client réel).

## Vérification automatique (CI)

Le workflow [`.github/workflows/verifier.yml`](.github/workflows/verifier.yml) s'exécute sur chaque push/PR et échoue si :

- un fichier JS a une erreur de syntaxe (`node --check`) ;
- `index.html`, `css/`, `js/` ou `sw.js` contient une URL http(s) ou référence un fichier local absent ;
- la page ne se charge pas sans erreur console dans Chromium (`CONFORMIS` objet, onglets rendus) ;
- le **parcours de bout en bout** échoue (mission → ISO 27001:2022 → ingestion CCTP → correspondance → grille remplie → tampon → SOA PDF) ;
- le **même parcours rejoué hors ligne** (toute requête non-localhost bloquée) échoue ou tente une requête externe.

État actuel : tous les jobs au **vert** (voir [PROGRESSION.md](PROGRESSION.md), phases P14-P17).

## Test hors ligne de référence (manuel)

Sur le Mac : couper le Wi-Fi / mode avion, lancer `Lancer Conformis.command`, ouvrir http://127.0.0.1:8765/ : l'app se charge (service worker + vendor/). Créer une mission, embarquer ISO 27001:2022 (JSON committé, zéro réseau), ingérer un document, lancer la correspondance, produire un livrable PDF. Même parcours sur iPad via Jump Desktop. Le équivalent automatisé tourne en CI (job `parcours hors-ligne`) ; documenter tout écart dans PROGRESSION.md.

## Poids et contenu de `vendor/`

**Taille totale : 33 Mo, 19 fichiers**, 100 % local (aucun CDN à l'exécution). Manifeste avec sha256 de chaque fichier : [vendor/manifest.json](vendor/manifest.json) (généré le 2026-12-18).

| Dépendance | Version | Fichiers | Poids |
|---|---|---|---|
| pdf.js | pdfjs-dist 3.11.174 | `pdf.min.js`, `pdf.worker.min.js` | ~1,4 Mo |
| Tesseract.js | tesseract.js 5.1.1 + tesseract.js-core 5.1.1 (6 cœurs wasm) | `tesseract/` | 29 Mo |
| Modèle OCR français | @tesseract.js-data/fra 1.0.0 (4.0.0_best_int) | `tessdata/fra.traineddata.gz` | 696 Ko |
| mammoth (DOCX) | 1.9.0 | `mammoth.browser.min.js` | 620 Ko |
| SheetJS (XLSX/CSV) | xlsx 0.18.5 | `xlsx.full.min.js` | 864 Ko |
| jsPDF + autotable | 2.5.1 + 3.8.2 | `jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js` | ~396 Ko |
| js-yaml | 4.1.0 | `js-yaml.min.js` | 40 Ko |

**Régénération** : le workflow [`.github/workflows/vendor.yml`](.github/workflows/vendor.yml) retélécharge chaque fichier depuis son URL source (jsdelivr/npm), vérifie le sha256 et committe `vendor/` + `manifest.json`. Déclenchement : push modifiant `vendor.yml`, ou manuellement via l'onglet **Actions → Vendor → Run workflow** (`workflow_dispatch`). Ne jamais éditer `vendor/` à la main.

**Politique de poids (mesuré le 2026-12-18)** : `vendor/` = **33 Mo (19 fichiers)** ; `.git` = **9,4 Mo** dont pack 8,68 MiB — le dépôt complet reste léger.

- **Restent dans git** : tout `vendor/` (l'app doit marcher hors ligne au premier chargement, sans passer par le réseau) + `vendor/manifest.json` (sha256 de contrôle) + `referentiels/*.json` (figés, versionnés).
- **Régénérables par workflow** (ne pas éditer à la main) : `vendor/` via le workflow `Vendor` ; `referentiels/*.json` via le workflow `Référentiels`. En cas de doute, supprimer et régénérer vaut mieux qu'un fichier édité à la main — mais **jamais de réécriture d'historique** pour alléger : on avance par de nouveaux commits.
- **Limite** : si le pack dépasse ~50 Mo (ou un fichier unique ~10 Mo, ex. gros modèles OCR), passer par **Git LFS** pour les artefacts régénérables, ou publier les très gros binaires en **release GitHub** référencée par le workflow — jamais de données de mission dans le dépôt, quelles que soient les tailles.

## Outils Mac (dossier tools/)

- `serve_local.py` : serveur local (voies 127.0.0.1 et LAN+jeton), bibliothèque standard uniquement.
- `convert_referentiels.py` / `convert_one.py` / `convert_lib.py` : conversion des YAML sources en JSON.
- `extract_conformis.py` / `build_conformis.py` : dépliage / reconstruction d'un bundle `.conformis`.
- `batch_pdf.py` : extraction de gros PDF par lots (prérequis : `pip install pypdf`).
- `batch_ocr.py` : OCR massif (prérequis : binaire tesseract + français, poppler).

## Mode LLM optionnel

Désactivé par défaut. Point d'accès proposé par défaut : **Ollama en local** (http://127.0.0.1:11434/api/chat) — le document reste sur la machine. Tout autre point d'accès fait sortir le document de l'appareil : l'avertissement reste affiché. La clé éventuelle reste stockée uniquement sur l'appareil.

## Limites connues

- Cibles tactiles ≥ 44 px et font-size ≥ 16 px appliquées, mais le **test sur iPad réel (portrait/paysage, clavier virtuel) reste à faire manuellement**.
- L'OCR de PDF scannés est embarqué (modèle français committé) mais reste coûteux sur iPad : prévoir du temps sur les gros scans.
- Le plan d'action génère des actions formulées de façon générique : les intitulés fins restent à la plume du consultant.
- Le dépôt doit être passé en **privé** (action manuelle de Willy : Settings > General > Danger Zone > Change visibility). Tant qu'il est public, **aucune donnée client réelle** ne doit y entrer.
- Le jeton de la voie LAN circule en clair (HTTP) : réseaux de confiance uniquement.

## Reste à faire

- Test manuel iPad réel (tactile, mode avion, portrait/paysage).
- Passage du dépôt en privé (action manuelle).
- `tools/batch_ocr.py` / `batch_pdf.py` non encore couverts par la CI.
