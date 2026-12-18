# PROGRESSION — Conformis hors ligne

Journal d'avancement des phases P10-P13. Tient lieu de point de reprise en cas de saturation du contexte : reprendre au premier point non marqué « fait ».

- [fait] P10 — Vendorisation zéro CDN : vendor/ committé par le workflow Actions (18 fichiers, manifeste sha256, modèle OCR français inclus). index.html sans aucune URL http(s), Tesseract pointé sur vendor/. Test mode avion à faire sur iPad.
- [en cours] P11 — Référentiels : workflow matrice (1 tâche par source, assemblage index.json), embarquement par défaut depuis les JSON commités (sans réseau), bouton « Mettre à jour depuis la source » explicite. ATTENDRE le commit du bot dans referentiels/.
- [ ] P12 — Lancer Conformis.command (127.0.0.1), variante LAN à jeton, missions/, passage en privé (action manuelle de Willy, l'API ne le permet pas).
- [ ] P13 — Outils Mac lourds (extraction PDF par lots, OCR massif, build_conformis), LLM par défaut Ollama local, README final.
