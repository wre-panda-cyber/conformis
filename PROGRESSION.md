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
- [fait (écrit, non vérifié en CI)] P12 — `Lancer Conformis.command` (127.0.0.1), `Lancer Conformis (LAN).command` (jeton), `tools/serve_local.py` (stdlib). **Passage en PRIVÉ : action manuelle de Willy (Settings > General > Danger Zone > Change visibility) — le connecteur GitHub n'a pas cette permission.** Tant que le dépôt est public, aucune donnée client ne doit y entrer.
- [fait (écrit, non vérifié)] P13 — `tools/batch_pdf.py`, `tools/batch_ocr.py`, `tools/build_conformis.py`, `tools/extract_conformis.py`, LLM par défaut Ollama local. Non exécutés en CI.

## Phases P0-P9 (avant la barrière — écrit, non rejoué en CI)

P0-P9 (coquille, référentiels, ingestion, correspondance, grille, EBIOS, livrables, traçabilité, PWA) : le code existe et le parcours P16 les exerce de bout en bout (mission → référentiels → ingestion → correspondance → grille → livrables PDF), mais les phases individuelles n'ont pas de contrôle CI dédié chacune.

## Reste à faire

- Test manuel sur iPad réel (portrait/paysage, mode avion, cibles tactiles) — la CI couvre le navigateur, pas le tactile.
- Passage du dépôt en privé (action manuelle de Willy).
