"""Checks the QR code on the "Tell another family" screen (shell/share.js) opens https://mynu.in/.
Draws the code from its SVG path and reads it back with OpenCV.   Needs: pip install opencv-python-headless numpy
python3 test/share.py
"""
import re
import sys
from pathlib import Path

import cv2
import numpy as np

js = (Path(__file__).resolve().parent.parent / "shell" / "share.js").read_text()
url = re.search(r"const URL = '([^']+)'", js).group(1)
size = int(re.search(r'viewBox="0 0 (\d+) \d+"', js).group(1))
img = np.full((size, size), 255, np.uint8)
for x, y, w in re.findall(r"M(\d+) (\d+)h(\d+)v1h-\d+z", js):
    img[int(y), int(x):int(x) + int(w)] = 0
big = cv2.resize(img, (size * 10, size * 10), interpolation=cv2.INTER_NEAREST)
got, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.cvtColor(big, cv2.COLOR_GRAY2BGR))
bad = []
if url != "https://mynu.in/": bad.append(f"share.js gives {url}, not https://mynu.in/")
if got != url: bad.append(f"the QR code reads {got!r}, not {url}")
for lang in ("en", "hi"):
    text = (Path(__file__).resolve().parent.parent / "shell" / "lang" / f"{lang}.js").read_text()
    m = re.search(r"shareText: (['\"])(.*?)\1,", text)
    if not m or "{url}" not in m.group(2): bad.append(f"{lang}: shareText needs {{url}}")
print("\n".join("✗ " + b for b in bad) if bad else f"share: all checks pass (the QR code reads {got})")
sys.exit(1 if bad else 0)
