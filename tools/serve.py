"""Local preview server for the website.

Run:  python3 tools/serve.py   then open http://localhost:8137/

- Pages are never cached, so every reload shows the latest version.
- Edit mode (press E on any page) saves changes back to the .html file.
  Saving only works through this server, only from this computer, and
  only for .html files inside the website folder.
"""
import functools
import http.server
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_BYTES = 2_000_000


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_PUT(self):
        if self.client_address[0] not in ("127.0.0.1", "::1"):
            return self.send_error(403, "Local saves only")
        rel = self.path.split("?", 1)[0].lstrip("/") or "index.html"
        target = (ROOT / rel).resolve()
        if ROOT not in target.parents or target.suffix != ".html" or not target.is_file():
            return self.send_error(400, "Can only save existing .html pages in the site")
        length = int(self.headers.get("Content-Length", 0))
        if not 0 < length <= MAX_BYTES:
            return self.send_error(413, "Bad size")
        target.write_bytes(self.rfile.read(length))
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    handler = functools.partial(Handler, directory=str(ROOT))
    http.server.ThreadingHTTPServer(("127.0.0.1", 8137), handler).serve_forever()
