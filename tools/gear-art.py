"""Makes the small pictures in gear/ from Dot's equipment packs.
   python3 -I tools/gear-art.py <folder with the unpacked packs> gear
   Signature equipment gives three pictures a piece: <piece>-off (not opened yet), <piece> and <piece>-up (the upgraded shell).
   Shared tools and rewards give one each: t-<tool> and r-<reward>. Nothing is redrawn, flipped or recolored: only trimmed and made smaller."""
import sys, pathlib
from PIL import Image
SIZE = 224
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

def save(p, name):
    im = Image.open(p).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    im = im.crop(box)
    im.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS)
    sq = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sq.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    sq.save(out / (name + ".webp"), quality=84, method=6)

n = 0
for p in sorted(src.rglob("sprites/**/*.png")):
    kind, stem = p.parent.name, p.stem
    if kind == "tools": save(p, "t-" + stem)
    elif kind == "rewards": save(p, "r-" + stem)
    elif stem.endswith("-inactive"): save(p, stem[:-9] + "-off")
    elif stem.endswith("-active"): save(p, stem[:-7])
    elif stem.endswith("-upgrade"): save(p, stem[:-8] + "-up")
    else: continue
    n += 1
print(n, "pictures")
