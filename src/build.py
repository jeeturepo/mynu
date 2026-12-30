"""Builds the site that GitHub Pages serves from shell/ (the game).

Run: python3 build.py              rebuild ../docs/ (the site)
     python3 build.py --out DIR    build a test copy somewhere else
The game is open to anyone with the link. Grown-ups set a 4-digit PIN on each phone for the settings.
"""
import hashlib, json, shutil, sys
from pathlib import Path
root = Path(__file__).parent
args = sys.argv[1:]
out = Path(args[args.index("--out") + 1]) if "--out" in args else root.parent / "docs"
if "--preview" in args:  # older name for --out
    out = Path(args[args.index("--preview") + 1])

shutil.rmtree(out, ignore_errors=True)
shutil.copytree(root / "shell", out)
version = hashlib.sha256(b"".join(p.read_bytes() for p in sorted((root / "shell").rglob("*")) if p.is_file())).hexdigest()[:8]
(out / "config.js").write_text("// Made by build.py.\nwindow.CONFIG = " + json.dumps({"version": version}) + ";\n")
(out / ".nojekyll").write_text("")
files = {}
for p in sorted(out.rglob("*")):
    rel = p.relative_to(out).as_posix()
    if p.is_file() and rel not in ("sw.js", ".nojekyll"):
        files[rel] = [hashlib.sha256(p.read_bytes()).hexdigest()[:12], p.stat().st_size]
sw = (out / "sw.js").read_text()
assert "/*FILES*/{}" in sw
(out / "sw.js").write_text(sw.replace("/*FILES*/{}", json.dumps(files)))
print(f"Built {out} version {version}: {len(files)} files, {sum(f[1] for f in files.values()) / 1e3:.0f} KB to save for offline")
