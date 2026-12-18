# PROGRESSION — Conformis hors ligne

Journal d'avancement. Règle d'honnêteté : une phase ne porte « fait » que si son contrôle CI (workflow `Vérifier`, `.github/workflows/verifier.yml`) est passé au VERT sur la PR concernée. Ce qui n'a pas été exécuté porte « écrit, non vérifié ». Point de reprise en cas de saturation du contexte : reprendre au premier point non marqué « fait (CI vert) ».

## Phases P14-P17 — barrière de validation et réparations (vérifiées CI)

- [fait (CI vert, PR #25)] P14 — Barrière de validation `.github/workflows/verifier.yml` (jobs `syntaxe` = `node --check` sur js/*.js + sw.js ; `intégrité` = aucune URL http(s) dans index.html/css/js/sw.js et chaque src/href local existe ; `chargement` = Playwright/Chromium, serveur local, `typeof CONFORMIS === "object"`, onglets rendus, zéro erreur console). La PR #25 ne contenait QUE le workflow : il a affiché syntaxe=ROUGE, chargement=ROUGE, intégrité=VERT — preuve que la barrière attrape les défauts.
- [fait (CI vert, PR #26)] P15 — Correction des défauts de syntaxe : spread `\...` → `...` (core.js:34), guillemets internes (grille.js:23), apostrophes échappées (matching.js:98,100, livrables.js:56, trace.js:46, referentiels.js:37), instruction `getElementById` dupliquée (referentiels.js), `forEach` [data-add] non refermé (referentiels.js), rustines `d'+"'"+'abord` nettoyées dans 7 fichiers. Un défaut supplémentaire révélé par la barrière : fetch `undefined<id>.json` (404) dans le contrôle d'évolution quand `src.base` est absent — corrigé (garde `if (!src.base)`). Critère de sortie atteint : tous les jobs VERT, page chargée sans aucune erreur console.
- [fait (CI vert, PR #26)] P16 — Parcours de bout en bout exécuté par Playwright dans la CI (job `parcours`, mode en-ligne) : création de mission → embarquement ISO 27001:2022 (JSON local) → ingestion `exemples/documents/cctp-anonyme.md` → correspondance → grille remplie (140 exigences) → tampon référentiel (version + date de récupération) → SOA exportée en PDF (vérifié : fichier produit, > 5 Ko). Échec du job si une étape échoue.
- [fait (CI vert, PR #26)] P17 — Test hors ligne réel (job `parcours`, mode hors-ligne) : toute requête non-localhost est bloquée (`route.abort()`), le parcours complet est rejoué à l'identique et aboutit ; 0 requête externe tentée. Preuve que l'outil fonctionne sans connexion internet et sans CDN.

## Phases P10-P13 — état réel

- [fait (CI vert P14-P17 pour la partie automatisable)] P10 — Vendorisation zéro CDN : `vendor/` committé (pdf.js, Tesseract + 6 cœurs wasm + `fra.traineddata.gz`, mammoth, xlsx, jsPDF + autotable, js-yaml). Les jobs `intégrité`, `chargement` et `parcours hors-ligne` prouvent qu'aucune ressource n'est chargée depuis un réseau externe. **Non vérifié : le test mode avion sur iPad réel reste manuel.**
- [fait (CI vert P14-P17)] P11 — Conversion des 6 YAML CISO Assistant en JSON committés dans `referentiels/` (index.json + sources.json + 6 JSON). Le job `parcours` embarque ISO 27001:2022 depuis le JSON local, hors ligne : conversion/figement vérifiés.
- [partiellement vérifié (exécuté localement 2026-12-18, hors CI)] P12 — `Lancer Conformis.command` (127.0.0.1), `Lancer Conformis (LAN).command` (jeton), `tools/serve_local.py` (stdlib). Exécuté : `bash -n` OK sur les deux `.command` ; serveur lancé pour de vrai — voie 127.0.0.1 : HTTP 200 (index.html + vendor/pdf.min.js) ; voie LAN : HTTP 403 sans jeton, HTTP 200 avec jeton (jeton généré à chaque lancement). `serve_local.py --help` OK. **Non exécuté : le double-clic macOS réel (caffeinate/.command) — simulation Linux uniquement.** Passage en PRIVÉ : action manuelle de Willy (Settings > General > Danger Zone > Change visibility) — le connecteur GitHub n'a pas cette permission. Tant que le dépôt est public, aucune donnée client ne doit y entrer.
- [partiellement vérifié (exécuté localement 2026-12-18, hors CI)] P13 — Outils Python exécutés un par un : `--help` OK pour `serve_local.py`, `convert_referentiels.py`, `convert_one.py`, `batch_ocr.py` ; `batch_pdf.py` signale proprement « Prérequis manquant : pip install pypdf » sans la dépendance (comportement prévu) ; `assemble_index.py`/`build_conformis.py`/`extract_conformis.py` n'ont pas de `--help` (usage par `sys.argv`, documenté en docstring). **Cycle de conversion exécuté** : YAML de test → `convert_lib.convert()` → JSON valide (1 exigence, traduction FR, chapitre, retrieved_at) — `convert_one.py --file` attend un NOM de fichier distant (BASE CISO Assistant), pas un chemin local. **Cycle bundle exécuté** : `build_conformis.py` plantait (`datetime.datetime.timezone` inexistant) — **bug corrigé** (PR #31), puis build → bundle `conformis-bundle` v1 (exportedAt UTC) → `extract_conformis.py` → dossier déplié complet. **Non exécuté : `batch_ocr.py` sur un vrai PDF scanné (binaire tesseract absent ici), LLM Ollama.**

## Phases P0-P9 (avant la barrière — écrit, non rejoué en CI)

P0-P9 (coquille, référentiels, ingestion, correspondance, grille, EBIOS, livrables, traçabilité, PWA) : le code existe et le parcours P16 les exerce de bout en bout (mission → référentiels → ingestion → correspondance → grille → livrables PDF), mais les phases individuelles n'ont pas de contrôle CI dédié chacune.

## Test « mode avion sur iPad » — procédure manuelle (NON EXÉCUTÉ)

- [ ] **Mode avion sur iPad réel — NON EXÉCUTÉ à ce jour (2026-12-18), ne pas marquer « fait » tant que non réalisé.** (Équivalent automatisé déjà vert en CI : job `parcours (hors-ligne)` de P17, 0 requête externe.)

  **Prérequis** : dépôt cloné sur le Mac, `chmod +x "Lancer Conformis.command"`, iPad et Mac sur le même réseau privé (ou voie Jump Desktop), dépôt passé en privé.

  **Étapes** :
  1. Sur le Mac : double-clic `Lancer Conformis.command` (127.0.0.1:8765). Noter l'URL.
  2. Sur l'iPad (Safari) : ouvrir l'app installée sur l'écran d'accueil (PWA) via Jump Desktop, ou la voie LAN `http://<ip>:8765/?t=<jeton>`.
  3. Couper le Wi-Fi et le Bluetooth sur l'iPad, activer le **mode avion**. Recharger l'app (gesture de rafraîchissement).
  4. Créer une mission (nom + client fictif, ex. « Test avion »).
  5. Onglet Référentiels → embarquer **ISO 27001:2022** (doit venir du JSON committé, aucune requête réseau).
  6. Onglet Documents → ingérer `exemples/documents/cctp-anonyme.md` copié dans Fichiers.
  7. Onglet Correspondance → lancer la correspondance.
  8. Onglet Grille → vérifier que la grille se remplit (statuts « à examiner »).
  9. Onglet Livrables → générer la **SOA en PDF** et vérifier le téléchargement.
  10. Tester portrait ET paysage ; vérifier cibles tactiles ≥ 44 px et champs ≥ 16 px (pas de zoom Safari à la saisie).
  11. Désactiver le mode avion. Noter tout écart ci-dessous.

  **Résultat attendu** : chaque étape 3 à 10 réussit sans aucune connexion internet, sans erreur console, sans appel réseau externe ; l'app reste utilisable en portrait et paysage.

  **Résultat constaté** : **non exécuté** (2026-12-18 — aucun iPad disponible dans l'environnement d'exécution ; test à faire manuellement par Willy). Case non cochée.

## Phases P21-P23 — fusionnées (PR #29, #30, #31, CI verte à la fusion)

- [fait (CI vert, PR #29 MERGED)] P21 — `verifier.yml` déclenché sur `push(main)` + `pull_request` uniquement : plus de double exécution sur les PR `vibe/**`. Preuve : 1 seul run `pull_request` sur la branche de la PR (run 50267073208, success).
- [fait (CI vert, PR #30 MERGED)] P22 — SPEC.md aligné sur le code : liste réelle de `vendor/` (19 fichiers, vérifiée `manifest.json` == disque), service local au lieu de GitHub Pages.
- [partiellement vérifié, PR #31 MERGED] P23 — vérification réelle des outils (Linux, 2026-12-18) : `bash -n` OK sur les deux `.command` ; `serve_local.py` lancé pour de vrai, sortie brute :
  ```
  voie 127.0.0.1:8765 -> curl index.html : HTTP 200, 2119 octets ; curl vendor/pdf.min.js : HTTP 200
  voie LAN:8766 -> sans jeton : HTTP 403 ; avec jeton (?t=...) : HTTP 200
  serve_local.py --help / convert_referentiels.py --help / convert_one.py --help / batch_ocr.py --help : OK
  batch_pdf.py sans pypdf : « Prérequis manquant : pip install pypdf » (comportement prévu)
  cycle conversion YAML->JSON via convert_lib : OK (1 exigence, traduction FR, chapitre, retrieved_at)
  cycle build_conformis.py -> .conformis -> extract_conformis.py : OK après correctif datetime (bug réel trouvé et corrigé)
  ```
  **Non exécuté : lancement réel sur macOS** (double-clic `.command`, `caffeinate`) — environnement Linux uniquement. P12 reste donc « partiellement vérifié », pas « fait » : l'app n'a pas été vue répondre sur 127.0.0.1 depuis macOS.

## Phases P24-P29 — en revue (PR ouvertes, état = CI de la PR)

- P24 (PR #32) — Retrait EBIOS RM de l'interface (archivé `archive/ebios-maquette/`, données mission conservées en lecture seule). État : écrit, CI en attente de revue.
- P25 (PR #33) — Fix « Load failed » Référentiels (message précis, détection file://, cache sw v11, job `referentiels-erreur`). État : écrit, CI en attente.
- P26 (PR #34) — Écran Documents vide (accueil + formats testés/non testés). État : écrit, CI en attente.
- P27 (PR #35) — Section Diagnostic repliable + « Copier le diagnostic ». État : écrit, CI en attente.
- P28 (PR #36) — `docs/MODE-EMPLOI.md` + `docs/GLOSSAIRE.md` + liens accueil. État : écrit, CI en attente.
- P29 (PR #37) — Job CI `ipad-safari` (scan Safari 15, cibles 44 px, contraste AA clair/sombre) + correctif contraste sombre. État : écrit, CI en attente.

## Test iPad hors ligne

Procédures documentées (PR #27 MERGED) ; **résultat : non exécuté** (2026-12-18, aucun iPad dans l'environnement d'exécution) — case non cochée, voir section « mode avion sur iPad » ci-dessus et `RECETTE_IPAD.md`. L'équivalent automatisé (job `parcours hors-ligne`, 0 requête externe) est vert en CI, mais ne vaut pas un test sur iPad réel.

## Reste à faire

- [ ] Test « mode avion sur iPad » ci-dessus (manuel, non exécuté).
- Test manuel sur iPad réel (portrait/paysage, cibles tactiles) — la CI couvre le navigateur, pas le tactile.
- Passage du dépôt en privé (action manuelle de Willy).
