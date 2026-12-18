# archive/ebios-maquette — module EBIOS RM retiré de Conformis (2026-12-18)

## Pourquoi

Décision de périmètre (validée par wre) : **Conformis est un outil d'audit d'écart de conformité** — référentiels (ISO 27001, NIS2, RGPD, ANSSI), documents client, correspondance, grille d'écart, livrables, traçabilité. Il ne fait **pas** d'analyse de risques EBIOS RM. Le module `ebios.js` était une maquette incomplète ; il est retiré de l'interface. Un EBIOS RM complet fera l'objet d'un **dépôt séparé (`ebios-atelier`)**, hors de ce dépôt.

## Contenu archivé ici (rien n'est supprimé)

- `ebios.js` — l'ancien module M6 (maquette), retiré du chargement (`index.html`, `sw.js`).
- `ebios-rm.json` — l'ancien référentiel EBIOS RM, retiré de la liste active (`referentiels/index.json`, `sources.json`, workflow `Référentiels`, `tools/convert_lib.py`).

## Données des missions existantes

**Aucune donnée n'est perdue** : si une mission contient un bloc `ebios`, il reste dans le fichier `.conformis`, intact, et l'interface affiche : « Données EBIOS RM présentes dans cette mission : non modifiables dans cet outil ». La collection `ebios` reste dans `CONFORMIS.COLLECTIONS` (export/import/duplication la conservent).
