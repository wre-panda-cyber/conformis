#!/usr/bin/env python3
"""Serveur statique local pour Conformis — bibliothèque standard uniquement.

Voie 1 (par défaut) : --bind 127.0.0.1, accès depuis le Mac (ou l'iPad qui pilote
l'écran du Mac via Jump Desktop). Aucune exposition réseau.

Voie 2 : --lan, le serveur écoute sur l'adresse LAN avec un JETON obligatoire
(http://<ip>:<port>/?t=<jeton>). À réserver aux réseaux de confiance : le token
circule en clair (pas de HTTPS). Ne jamais utiliser sur un réseau public.

Le Mac ne doit pas s'endormir pendant une mission : System Settings > Battery
(ou caffeinate -i dans un autre Terminal).
"""
import argparse, functools, http.server, os, secrets, socket, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOKEN = None
LAN_MODE = False


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if TOKEN is not None:
            q = urllib.parse.urlparse(self.path).query
            params = urllib.parse.parse_qs(q)
            header = self.headers.get("X-Conformis-Token", "")
            if params.get("t", [None])[0] != TOKEN and header != TOKEN:
                self.send_response(403)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.end_headers()
                self.wfile.write("Acces refuse : jeton manquant ou invalide.".encode("utf-8"))
                return
        super().do_GET()

    def log_message(self, fmt, *args):
        sys.stderr.write("[%s] %s\n" % (self.log_date_time_string(), fmt % args))


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return "127.0.0.1"
    finally:
        s.close()


def main():
    global TOKEN, LAN_MODE
    ap = argparse.ArgumentParser(description="Serveur statique Conformis")
    ap.add_argument("--bind", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--lan", action="store_true", help="écouter sur l'adresse LAN avec jeton obligatoire")
    ap.add_argument("--token", default=None, help="jeton d'accès (généré aléatoirement si absent en mode LAN)")
    args = ap.parse_args()

    bind = "0.0.0.0" if args.lan else args.bind
    if args.lan:
        LAN_MODE = True
        TOKEN = args.token or secrets.token_urlsafe(16)
        ip = lan_ip()
        print("Conformis (LAN) : http://%s:%d/?t=%s" % (ip, args.port, TOKEN))
        print("ATTENTION : reseau de confiance uniquement, le jeton circule en clair.")
    else:
        print("Conformis (local) : http://%s:%d/" % (args.bind, args.port))
    print("Dossier servi :", ROOT)
    print("Le Mac ne doit pas s'endormir pendant une mission (Battery / caffeinate -i).")
    print("Ctrl+C pour arreter.")
    sys.stdout.flush()

    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer((bind, args.port), handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServeur arrete.")


if __name__ == "__main__":
    main()
