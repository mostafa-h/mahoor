"""Turns the PNG files from shoot.mjs into webp: python3 tools/images.py <folder with the png files>"""
import glob, os, sys
from multiprocessing import Pool
from PIL import Image
raw, root = sys.argv[1], os.path.join(os.path.dirname(__file__), "..")
def save(im, path, width=None, q=88):
    if width and im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(root, path), "WEBP", quality=q, method=4)
def one(f):
    n, im = os.path.basename(f)[:-4], Image.open(f)
    if n.startswith("cut-"):
        im = im.crop(im.getbbox())
        _, lang, kind, no, name = n.split("-", 4)
        save(im, f"screenshots/cutouts/{kind}-{lang}-{no}-{name}.webp")
        if (kind, lang) == ("desktop", "en"): save(im, f"public/nexus/{no}-desktop.webp", 1800)
        if (kind, lang) == ("phone", "fa"): save(im, f"public/nexus/{no}-phone.webp", 640)
    else:
        lang, kind, no, name = n.split("-", 3)
        im = im.convert("RGB"); save(im, f"screenshots/{kind}/{lang}-{no}-{name}.webp")
        if (kind, lang) == ("desktop", "en") and "01" <= no <= "08" and name != "calendar": save(im, f"public/nexus/{no}-page.webp", 1440, 82)
if __name__ == "__main__":
    Pool().map(one, sorted(glob.glob(raw + "/*.png")))
