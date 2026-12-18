#!/bin/bash
# Conformis — serveur local (voie 1, recommandée).
# Le serveur écoute sur 127.0.0.1 : aucune exposition réseau.
# L'iPad pilote l'écran du Mac via Jump Desktop ; le Mac ne doit pas s'endormir
# pendant une mission (System Settings > Battery, ou caffeinate -i à côté).
cd "$(dirname "$0")" || exit 1
echo "=== Conformis — serveur local ==="
echo "Ouvre http://127.0.0.1:8765/ dans le navigateur."
echo "Ctrl+C pour arreter."
exec python3 tools/serve_local.py --bind 127.0.0.1 --port 8765
