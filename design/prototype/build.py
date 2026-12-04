"""Inline IMG_<name> placeholders as webp data URIs: build.py <src.html> <img dir> <out.html>"""
import base64, pathlib, re, sys

src, img_dir, out = sys.argv[1:4]
html = pathlib.Path(src).read_text()


def inline(m):
    data = (pathlib.Path(img_dir) / f"{m.group(1)}.webp").read_bytes()
    return "data:image/webp;base64," + base64.b64encode(data).decode()


pathlib.Path(out).write_text(re.sub(r"IMG_([a-z0-9-]+)", inline, html))
