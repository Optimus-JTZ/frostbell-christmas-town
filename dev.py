"""Run Frostbell with editable files in src/ and verified assets from packages 01–05.

Copyright (c) 2026 柱子AI. Released under the MIT License. See NOTICE.md for assets.
"""
import argparse
import hashlib
import json
import shutil
import tempfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"


def prepare(folder):
    """Extract only the game's static assets into a clean temporary location."""
    manifest = json.loads((ROOT / "PACKS.json").read_text(encoding="utf-8"))
    for name, spec in manifest.items():
        if name[:2] not in {"01", "02", "03", "04", "05"}:
            continue
        if Path(name).name != name or not name.endswith(".zip"):
            raise ValueError("Invalid package name")
        p = ROOT / name
        if not p.is_file():
            raise SystemExit(f"Missing {name}. Download all packages numbered 01–05.")
        with p.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != spec["sha256"]:
                raise SystemExit(f"Checksum failed for {name}. Download it again.")
        with ZipFile(p) as z:
            for item in z.infolist():
                if not item.filename.startswith("网页/") or item.is_dir():
                    continue
                rel = item.filename[len("网页/"):]
                path = folder / rel
                if not rel or "\\" in rel or ":" in rel or ".." in PurePosixPath(rel).parts or not path.resolve().is_relative_to(folder):
                    raise ValueError("Unsafe asset path")
                path.parent.mkdir(exist_ok=True, parents=True)
                with z.open(item) as a, path.open("xb") as b:
                    shutil.copyfileobj(a, b)
    (folder / "album.json").write_text("[]\n", encoding="utf-8")


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".wasm": "application/wasm",
        ".bin": "application/octet-stream",
    }

    def translate_path(self, path):
        relative = unquote(urlsplit(path).path).lstrip("/") or "index.html"
        if "\\" in relative or ":" in relative or ".." in PurePosixPath(relative).parts:
            return str(Path(self.directory) / "__invalid__")
        candidate = (SRC / relative).resolve()
        if candidate.is_relative_to(SRC) and candidate.is_file() and candidate.suffix.lower() in {".js", ".mjs", ".css", ".html"}:
            return str(candidate)
        return super().translate_path(path)

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8080)
    args = ap.parse_args()
    with tempfile.TemporaryDirectory(prefix="frostbell-") as tmp:
        folder = Path(tmp).resolve()
        prepare(folder)
        with ThreadingHTTPServer(("127.0.0.1", args.port), partial(Handler, directory=str(folder))) as server:
            print(f"http://127.0.0.1:{server.server_port}/", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
