# RECETTE iPad — Conformis (préparation, NON EXÉCUTÉE)

État : **non exécutée** à ce jour (2026-12-18 — aucun iPad disponible dans l'environnement d'exécution).
Ne rien cocher sans résultat réel consigné (date, appareil, iPadOS, capture). Voir aussi la procédure
« mode avion sur iPad » dans `PROGRESSION.md`.

Prérequis : dépôt cloné sur le Mac (`iCloud Drive/Outils/conformis` ou équivalent), `chmod +x` fait,
Mac et iPad sur le même réseau privé (ou voie Jump Desktop), dépôt passé en privé.

| # | Étape | Résultat attendu | Résultat (à remplir) | Date | OK |
|---|---|---|---|---|---|
| 1 | Ouvrir l'app depuis le dossier local (iCloud Drive/Outils/conformis) via le lanceur (`Lancer Conformis.command`) | Safari ouvre http://127.0.0.1:8765/, page « ▲ Conformis » avec onglets, aucune erreur | | | ☐ |
| 2 | Activer le **mode avion** sur l'iPad, recharger l'app (PWA écran d'accueil) | L'app se recharge hors ligne (service worker) | | | ☐ |
| 3 | Créer une mission (nom, client fictif, date) | Badge mission affiché, mission dans la liste | | | ☐ |
| 4 | Importer un document de `exemples/` (ex. `cctp-anonyme.md` copié dans Fichiers) | Document ingéré, listé avec nb de sections | | | ☐ |
| 5 | Onglet **Référentiels** → embarquer ISO 27001:2022 | Tampon (version, date de publication, récupéré le, sha256) ; **pas de « Load failed »** | | | ☐ |
| 6 | Onglet **Correspondance** → lancer | Grille pré-remplie « à examiner » (140 exigences) | | | ☐ |
| 7 | Onglet **Livrables** → exporter la SOA en PDF | PDF téléchargé, lisible | | | ☐ |
| 8 | Onglet **Export** → exporter la mission `.conformis`, puis **réimporter** | Réimport OK, mission restaurée complète (docs, grille, refs) | | | ☐ |
| 9 | **Reset** : supprimer l'app de l'écran d'accueil, vider le cache Safari, rouvrir | L'app se réinstalle proprement ; ou test du bouton de reset si présent | | | ☐ |
| 10 | Portrait ET paysage ; saisie dans les champs | Pas de zoom Safari (font ≥ 16 px), cibles tactiles ≥ 44 px, contraste lisible | | | ☐ |

Notes / écarts constatés : _(à remplir)_
