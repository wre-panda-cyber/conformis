# PROGRESSION — Conformis hors ligne

Journal d'avancement des phases P10-P13. Tient lieu de point de reprise en cas de saturation du contexte : reprendre au premier point non marqué « fait ».

- [fait] P10 — Vendorisation zéro CDN : vendor/ committé par le workflow Actions (18 fichiers, manifeste sha256, modèle OCR français inclus). index.html sans aucune URL http(s), Tesseract pointé sur vendor/. Test mode avion à faire sur iPad.
- [en cours] P11 — Correctif phase-11b défectueux (étape upload absorbée dans un bloc run, dict Python invalide dans le heredoc, find -exec mal terminé) : réécriture complète phase-11c, assemblage dans tools/assemble_index.py (testé localement), stderr de conversion capturé dans erreur-<id>.txt, échecs listés dans index.json. En attente du commit du bot.
- [fait] P12 — Lancer Conformis.command (127.0.0.1), Lancer Conformis (LAN).command (jeton obligatoire), tools/serve_local.py (stdlib), missions/.gitkeep + README. Passage en PRIVÉ : ACTION MANUELLE de Willy requise (Settings > General > Danger Zone > Change visibility) : le connecteur GitHub n'a pas la permission de changer la visibilité d'un dépôt.
- [fait] P13 — tools/batch_pdf.py (lots PDF -> Markdown, requiert pypdf), tools/batch_ocr.py (OCR massif via binaire tesseract + poppler), tools/build_conformis.py (dossier -> .conformis, reconstruction inverse), LLM par défaut Ollama local, README final.
