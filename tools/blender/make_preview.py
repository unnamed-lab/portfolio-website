# Regenerate mascot preview sheets from the latest turnaround renders.
# Run (system python, needs Pillow) after every build + render:
#   python tools/blender/make_preview.py
# Outputs docs/mascot/turnaround/likeness-cropped.png (reference vs 3D front/3-4)
# and docs/mascot/turnaround/contact-sheet.png (all views + pose frames).
from PIL import Image, ImageDraw
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
TURN = os.path.join(REPO, "docs", "mascot", "turnaround")
BG = (245, 241, 232)


def load_ref():
    ref = Image.open(os.path.join(REPO, "public", "profile.png")).convert("RGBA")
    bg = Image.new("RGB", ref.size, BG)
    bg.paste(ref, mask=ref.split()[3])
    return bg.crop((380, 60, 800, 1200))


def fit(im, height):
    w, h = im.size
    return im.resize((max(1, int(w * height / h)), height))


def likeness():
    ref = load_ref()
    front = Image.open(os.path.join(TURN, "front.png")).convert("RGB").crop((180, 150, 470, 680))
    tq = Image.open(os.path.join(TURN, "three-quarter.png")).convert("RGB").crop((150, 120, 500, 680))
    H = 760
    a, b, c = fit(ref, H), fit(front, H), fit(tq, H)
    sheet = Image.new("RGB", (a.width + b.width + c.width + 24, H + 24), BG)
    d = ImageDraw.Draw(sheet)
    sheet.paste(a, (0, 24))
    sheet.paste(b, (a.width + 8, 24))
    sheet.paste(c, (a.width + b.width + 16, 24))
    d.text((6, 6), "REFERENCE (cropped)", fill=(20, 20, 20))
    d.text((a.width + 14, 6), "3D FRONT (cropped)", fill=(20, 20, 20))
    d.text((a.width + b.width + 22, 6), "3D THREE-QUARTER", fill=(20, 20, 20))
    out = os.path.join(TURN, "likeness-cropped.png")
    sheet.save(out)
    print("WROTE", out)


def contact():
    names = ["front", "three-quarter", "side", "back", "pose-run", "pose-jump",
             "pose-land", "pose-wave", "pose-inspect", "pose-point", "pose-slide", "pose-walk"]
    cols, tw, th = 4, 320, 400
    sheet = Image.new("RGB", (cols * tw, 3 * th), BG)
    d = ImageDraw.Draw(sheet)
    for i, n in enumerate(names):
        p = os.path.join(TURN, n + ".png")
        if not os.path.exists(p):
            continue
        im = Image.open(p)
        im.thumbnail((tw, th - 20))
        x, y = (i % cols) * tw, (i // cols) * th
        sheet.paste(im, (x, y + 18))
        d.text((x + 6, y + 4), n, fill=(20, 20, 20))
    out = os.path.join(TURN, "contact-sheet.png")
    sheet.save(out)
    print("WROTE", out)


if __name__ == "__main__":
    likeness()
    contact()
