# missions/ — une mission = un dossier réel

Chaque mission est un dossier autonome, dupliqué pour chaque nouvelle mission, qui ne
bouge plus ensuite. L'ancienne mission conserve à jamais ses référentiels d'origine
(version, date de publication, date de récupération, empreinte figées).

Exemples :

    missions/20261218-bras-panon/     -> mission auditée en décembre 2026
    missions/20270112-saint-paul/     -> duplication puis nouvelle mission en janvier 2027

Convention de nommage : aaaammjj-client.

Contenu type d'un dossier de mission : le fichier .conformis exporté depuis l'app
(bundle auto-suffisant), les livrables Markdown et PDF, et le journal. Pour déplier
un .conformis en dossier de fichiers lisibles : python3 tools/extract_conformis.py.
