"""Builds the site that GitHub Pages serves from shell/ (the game) and site/ (pages for parents and search engines).

Run: python3 build.py              rebuild ../docs/ (the site)
     python3 build.py --out DIR    build a test copy somewhere else (add --site to include site/ too)
The game is open to anyone with the link. Grown-ups set a 4-digit PIN on each phone for the settings.
"""
import datetime, hashlib, json, re, shutil, sys
from pathlib import Path
root = Path(__file__).parent
args = sys.argv[1:]
out = Path(args[args.index("--out") + 1]) if "--out" in args else root.parent / "docs"
if "--preview" in args:  # older name for --out
    out = Path(args[args.index("--preview") + 1])

site = root.parent / "docs" / "config.js"
PREV = site.read_text() if site.exists() else ""  # read before docs/ is rebuilt
# The game's own address, and the old one that hands phones over to it (tests use their own)
HOME = args[args.index("--home") + 1] if "--home" in args else "https://mynu.in/"
OLD = args[args.index("--old") + 1] if "--old" in args else "jeeturepo.github.io"
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(root / "shell", out)
# site/ holds the parents' pages, the link preview pictures, robots.txt and sitemap.xml. They are for the website only:
# the apps don't get them, and phones don't save them for offline, so they add nothing to the game's download.
web = set()
if ("--out" not in args and "--preview" not in args) or "--site" in args:
    for p in sorted((root / "site").rglob("*")):
        if p.is_file() and p.suffix not in (".py", ".md"):
            rel = p.relative_to(root / "site").as_posix()
            assert not (out / rel).exists(), rel + " is in both shell/ and site/"
            (out / rel).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(p, out / rel); web.add(rel)
version = hashlib.sha256(b"".join(p.read_bytes() for p in sorted((root / "shell").rglob("*")) if p.is_file())).hexdigest()[:8]
# The date a version first went out: kept while the files stay the same, so rebuilding changes nothing
m = re.search(r'"version": "(\w+)", "date": "([\d-]+)"', PREV)
date = m.group(2) if m and m.group(1) == version else datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
(out / "config.js").write_text("// Made by build.py.\nwindow.CONFIG = " + json.dumps({"version": version, "date": date, "home": HOME, "old": OLD}) + ";\n")
(out / ".nojekyll").write_text("")
# The page's security policy lets the game ask its own address for config.js (the old address does this before it hands over)
index = out / "index.html"
home_origin = "/".join(HOME.split("/")[:3])
index.write_text(index.read_text().replace("connect-src 'self';", f"connect-src 'self' {home_origin};", 1))
# GitHub Pages serves the site at its own address: the CNAME file names it (only for the real site, not test copies)
if "--out" not in args and "--preview" not in args and HOME.startswith("https://"):
    (out / "CNAME").write_text(HOME.split("/")[2] + "\n")
files = {}
for p in sorted(out.rglob("*")):
    rel = p.relative_to(out).as_posix()
    if p.is_file() and rel not in ("sw.js", ".nojekyll", "CNAME") and rel not in web:
        files[rel] = [hashlib.sha256(p.read_bytes()).hexdigest()[:12], p.stat().st_size]
sw = (out / "sw.js").read_text()
assert "/*FILES*/{}" in sw
(out / "sw.js").write_text(sw.replace("/*FILES*/{}", json.dumps(files)))
print(f"Built {out} version {version}: {len(files)} files, {sum(f[1] for f in files.values()) / 1e3:.0f} KB to save for offline" + (f", and {len(web)} web-only files" if web else ""))
