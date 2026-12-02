"""Local preview server that never lets the browser cache pages.

Run:  python3 tools/serve.py   then open http://localhost:8137/
"""
import functools
import http.server
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCache, directory=str(ROOT))
    http.server.ThreadingHTTPServer(("127.0.0.1", 8137), handler).serve_forever()
