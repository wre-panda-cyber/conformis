#!/bin/bash
# Conformis — serveur LAN (voie 2, optionnelle, réseaux de confiance uniquement).
# Un jeton OBLIGATOIRE est généré à chaque lancement et affiché ci-dessous.
# Le jeton circule en clair (pas de HTTPS) : jamais sur un réseau public.
cd "$(dirname "$0")" || exit 1
echo "=== Conformis — serveur LAN (jeton obligatoire) ==="
exec python3 tools/serve_local.py --lan --port 8765
