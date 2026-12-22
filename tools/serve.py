"""Serveur de développement local : sert le dossier du projet SANS cache.

Pourquoi : `python -m http.server` laisse le navigateur garder les modules JS
en cache, et une modification n'apparaît alors pas toujours après un
rafraîchissement. Ici, chaque réponse porte `Cache-Control: no-store`.

Usage (depuis la racine du projet) :
    python tools/serve.py [port]        # port 8765 par défaut, cet ordinateur seulement
    python tools/serve.py [port] --lan  # aussi les appareils du même réseau (téléphone)
"""

import http.server
import os
import sys

ARGS = [a for a in sys.argv[1:] if a != "--lan"]
PORT = int(ARGS[0]) if ARGS else 8765
HOST = "0.0.0.0" if "--lan" in sys.argv else "127.0.0.1"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # Les dossiers cachés (.git, .claude) ne sont jamais servis
    def send_head(self):
        path = self.translate_path(self.path)
        if any(part.startswith(".") and part != "." for part in os.path.relpath(path, ROOT).split(os.sep)):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer((HOST, PORT), NoCacheHandler)
    print(f"http://localhost:{PORT}/  (Ctrl+C pour arrêter)")
    server.serve_forever()
