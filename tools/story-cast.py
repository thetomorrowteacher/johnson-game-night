"""Cuts the figures that episodes.js uses out of Dot's packs, for the story shots, and the ones cast.js puts on stage.
   python3 tools/story-cast.py <folder with the unpacked packs, p00 to p06>
   Writes worlds/story/cast/<who>-<folder>-<number>.webp, trimmed, plus the ship backdrops the shots stand in front of."""
import glob, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = sys.argv[1]
OUT = os.path.join(HERE, "worlds/story/cast")
ROOT = {"essence": "p01/essence-asset-pack/sprites", "ennis": "p02/ennis-asset-pack/sprites", "coral": "p03/coral-asset-pack/sprites",
        "eden": "p04/eden-asset-pack/sprites", "sahab": "p05/sahab-production/sprites"}
BACK = {"fwd": "p01/essence-asset-pack/scenes/cockpit-backgrounds/01-forward-wide.png", "rev": "p01/essence-asset-pack/scenes/cockpit-backgrounds/02-reverse-wide.png",
        "side": "p01/essence-asset-pack/scenes/cockpit-backgrounds/03-side-three-quarter.png", "over": "p01/essence-asset-pack/scenes/cockpit-backgrounds/04-over-the-shoulder.png",
        "library": "p03/coral-asset-pack/scenes/coral-strategist.png", "cradle": "p05/sahab-production/scenes/sahab-core-hub-cradle.png"}

os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(HERE, "episodes.js")).read() + open(os.path.join(HERE, "tutorials.js")).read()
keys = set(re.findall(r'"((?:ennis|coral|essence|eden|sahab)/[\w-]+/\d\d)"', src))
for who, folder in re.findall(r'WHO\+"/([\w-]+/\d\d)"|c\+"/([\w-]+/\d\d)"', src):
    keys |= {w + "/" + (who or folder) for w in ("ennis", "coral", "essence", "eden")}
cast = open(os.path.join(HERE, "cast.js")).read()
keys |= {"/".join(m) for m in re.findall(r'"(ennis|coral|essence|eden|sahab)-([a-z-]+)-(\d\d)"', cast)}
total = 0
for key in sorted(keys):
    who, folder, n = key.split("/")
    found = glob.glob(f"{PACKS}/{ROOT[who]}/{folder}/{n}-*.png")
    if not found:
        sys.exit("no picture for " + key)
    im = Image.open(found[0]).convert("RGBA")
    # drop stray specks at the edge of a sheet: keep only columns that hold a real amount of figure
    a = im.split()[3].point(lambda v: 255 if v > 24 else 0)
    im = im.crop(a.getbbox())
    im.thumbnail((820, 720), Image.LANCZOS)
    f = f"{OUT}/{who}-{folder}-{n}.webp"
    im.save(f, quality=80, method=6)
    total += os.path.getsize(f)
im = Image.open(f"{PACKS}/p06/AWTJ-Game-Night-Experience/banniker-modes/03-banniker-long-range-transport.png").convert("RGBA")
im = im.crop(im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox()); im.thumbnail((700, 400), Image.LANCZOS)
im.save(f"{OUT}/ship-long.webp", quality=80)
for name, f in BACK.items():
    im = Image.open(f"{PACKS}/{f}").convert("RGB")
    im.thumbnail((1400, 900), Image.LANCZOS)
    im.save(f"{OUT}/bg-{name}.webp", quality=78, method=6)
print(len(keys), "figures,", total // 1024, "KB")
