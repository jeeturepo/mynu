"""Builds the site that GitHub Pages serves from shell/ (the game).

Run: python3 build.py                     rebuild ../docs/ (the site) with the saved password
     python3 build.py --password WORD     rebuild with a new shared password (kept only as a hash, in password.sha256)
     python3 build.py --same-as-code-bench ../code-bench-src/password.sha256
                                          use the same password as Code Bench, without ever seeing it
     python3 build.py --preview OUTDIR    a test copy whose password is "preview", shown on the door
"""
import hashlib, json, shutil, sys
from pathlib import Path
root = Path(__file__).parent
pw = root / "password.sha256"   # line 1: hash, line 2: the word put before the password ("mynu:" or Code Bench's "bench:")
args = sys.argv[1:]
out = root.parent / "docs"
hint = ""
if "--password" in args:
    word = args[args.index("--password") + 1].strip().lower()
    pw.write_text(hashlib.sha256(("mynu:" + word).encode()).hexdigest() + "\nmynu:\n")
if "--same-as-code-bench" in args:
    other = Path(args[args.index("--same-as-code-bench") + 1]).read_text().split()[0]
    pw.write_text(other + "\nbench:\n")
if "--preview" in args:
    out = Path(args[args.index("--preview") + 1])
    digest, prefix, hint = hashlib.sha256(b"mynu:preview").hexdigest(), "mynu:", "Test copy: the password is preview"
elif not pw.exists():
    sys.exit("Set a password first: python3 build.py --password WORD  (or --same-as-code-bench PATH)")
else:
    digest, prefix = pw.read_text().split()[:2]

shutil.rmtree(out, ignore_errors=True)
shutil.copytree(root / "shell", out)
version = hashlib.sha256(b"".join(p.read_bytes() for p in sorted((root / "shell").rglob("*")) if p.is_file())).hexdigest()[:8]
(out / "config.js").write_text("// Made by build.py. The password is kept only as a hash. It keeps casual visitors out; it isn't real security.\n"
                               "window.CONFIG = " + json.dumps({"hash": digest, "prefix": prefix, "hint": hint, "version": version}) + ";\n")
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
