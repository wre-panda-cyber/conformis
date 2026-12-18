# Grille attendue (extrait de contrôle) — jeu d'essai Aparecio (fictif)

Extrait de vérification après ingestion des 3 documents d'exemple et passage de la correspondance déterministe, sur le référentiel ISO/IEC 27001:2022. Les propositions ne valident rien : elles alimentent le statut « à examiner ».

| Exigence | Intitulé (fr) | Attendu raisonnable | Indices dans les documents |
|---|---|---|---|
| A.5.1 | Politiques de sécurité de l'information | à examiner puis partiel (PSSI sommaire) | pssi.md : engagement de direction sans périmètre ni approbation formelle |
| A.5.15 | Contrôle d'accès | à examiner puis partiel (comptes nominatifs, mais 8 caractères, délai RH) | cctp.md 2.4, questionnaire 11 |
| A.5.24 | Gestion de la relation fournisseur (sécurité) | absent probable (comptes partagés, pas de contrôle) | pssi.md Sous-traitance |
| A.6.3 | Sensibilisation à la sécurité | à examiner puis partiel | questionnaire 16, cctp.md 3.2 |
| A.8.2 | Droits d'accès privilégiés | absent probable (comptes génériques admin) | pssi.md Sous-traitance |
| A.8.6 | Gestion des vulnérabilités | absent probable (mises à jour manuelles trimestrielles) | cctp.md 2.5, questionnaire 7 |
| A.8.7 | Protection contre les logiciels malveillants | partiel (antivirus 2019, pas d'EDR précisé) | cctp.md 2.2 |
| A.8.13 | Sauvegarde des informations | partiel (sauvegarde locale même salle, pas de test) | cctp.md 2.3, questionnaire 8 |
| A.8.16 | Activités de surveillance | absent probable (journaux consultés après incident) | cctp.md 3.3, questionnaire 12 |
| A.8.24 | Utilisation de la cryptographie | partiel (Bitlocker mais clés dans un Excel non protégé) | pssi.md Chiffrement |

Taux attendu sur l'échantillon : majoritairement partiel/absent, cohérent avec un SI de PME non audité.
