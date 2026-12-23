"""Brings Dot's action poses, walking frames and ship rooms into the game.
   python3 tools/new-poses.py <folder with the unpacked packs, p01 to p06> <unpacked walk cycle pack> <unpacked room plates pack>
   Writes avatars/<who>/<mood>.webp (run, land, leap, guard, surge, fall: coming down from a jump; sahab also hop: going up), avatars/<who>/walk.webp (six frames side by side, lined up on
   the shoulders and the feet) and worlds/rooms/*.jpg."""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS, WALK, ROOMS = sys.argv[1:4]
ROOT = {"essence": "p01/essence-asset-pack/sprites/hero-actions", "ennis": "p02/ennis-asset-pack/sprites/hero-actions",
        "coral": "p03/coral-asset-pack/sprites/dynamic-actions", "eden": "p04/eden-asset-pack/sprites/dynamic-power", "sahab": "p05/sahab-production/sprites/hero-action"}
# which picture of the sheet is which mood
SHEET = {"essence": "run land leap guard surge", "ennis": "run land guard - surge", "coral": "run land guard leap surge",
         "eden": "run land leap guard surge", "sahab": "dash leap land guard surge"}


def solid(im, least=6):
    """The box around the figure, without stray specks: rows and columns need a few solid pixels to count."""
    a = im.getchannel("A").point(lambda v: 1 if v > 60 else 0)
    w, h = a.size
    d = a.tobytes()
    cols = [sum(d[x::w]) for x in range(w)]
    # the widest run of filled columns is the figure, anything apart from it is a leftover from the next cell
    best, start = (0, 0, 0), None
    for x in range(w + 1):
        on = x < w and cols[x] >= least
        if on and start is None:
            start = x
        if not on and start is not None:
            best = max(best, (sum(cols[start:x]), start, x))
            start = None
    _, x0, x1 = best
    rows = [y for y in range(h) if sum(d[y * w + x0:y * w + x1]) >= least]
    return x0, rows[0], x1, rows[-1] + 1


def alone(im):
    """Only the figure: the startled pictures have little shock marks floating next to the head."""
    a = np.array(im)
    parts, n = ndimage.label(a[..., 3] > 40)
    big = 1 + int(np.argmax(ndimage.sum(parts > 0, parts, range(1, n + 1))))
    a[~ndimage.binary_dilation(parts == big, iterations=3)] = 0
    im = Image.fromarray(a)
    return im.crop(im.getbbox())


# coming down from a jump (Eden comes down with the ball overhead, which is the leap picture), and Sahab going up
AIR = {"ennis": ("fall", "p02/ennis-asset-pack/sprites/hero-actions/04", True), "essence": ("fall", "p01/essence-asset-pack/sprites/actions/08", False),
       "coral": ("fall", "p03/coral-asset-pack/sprites/actions/08", False), "eden": ("fall", "p04/eden-asset-pack/sprites/dynamic-power/03", False),
       "sahab": ("hop", "p05/sahab-production/sprites/actions/03", False)}
for who, (mood, path, flip) in AIR.items():
    im = alone(Image.open(glob.glob(f"{PACKS}/{path}-*.png")[0]).convert("RGBA"))
    im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
    im.thumbnail((640, 520), Image.LANCZOS)
    im.save(f"{HERE}/avatars/{who}/{mood}.webp", quality=82, method=6)
if "--air" in sys.argv:  # only these
    sys.exit()

for who, folder in ROOT.items():
    for n, mood in enumerate(SHEET[who].split(), 1):
        if mood == "-":
            continue
        im = Image.open(glob.glob(f"{PACKS}/{folder}/{n:02d}-*.png")[0]).convert("RGBA")
        im = im.crop(solid(im))
        im.thumbnail((640, 520), Image.LANCZOS)
        im.save(f"{HERE}/avatars/{who}/{mood}.webp", quality=82, method=6)
        if who == "ennis" and mood == "run":  # the mid-air picture floats in place, so the leap is the long stride, facing right
            im.transpose(Image.FLIP_LEFT_RIGHT).save(f"{HERE}/avatars/{who}/leap.webp", quality=82, method=6)
    frames = []
    for f in sorted(glob.glob(f"{WALK}/frames/{who}/*.png")):
        im = Image.open(f).convert("RGBA")
        im = im.crop(solid(im))
        top = im.crop((0, 0, im.width, int(im.height * .42))).getchannel("A").resize((im.width, 1), Image.BOX).tobytes()
        frames.append((im, sum(x * v for x, v in enumerate(top)) / sum(top)))
    tall = max(i.height for i, _ in frames)
    k = 400 / tall if who != "sahab" else 260 / tall
    ch = round(tall * k)
    cw = round(ch * (.86 if who != "sahab" else 1.32))  # the same shape as .av-walk in story.css
    strip = Image.new("RGBA", (cw * 6, ch))
    for n, (i, m) in enumerate(frames):
        s = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
        strip.paste(s, (round(n * cw + cw / 2 - m * k), ch - s.height))
    strip.save(f"{HERE}/avatars/{who}/walk.webp", quality=82, method=6)
    print(who, "walk cell", cw, ch)
os.makedirs(f"{HERE}/worlds/rooms", exist_ok=True)
for name, room in {"vault": "legacy-vault", "deck": "navigation-deck", "quarters": "family-quarters", "chamber": "simulation-chamber"}.items():
    im = Image.open(glob.glob(f"{ROOMS}/plates/awtj-{room}-*.png")[0]).convert("RGB")
    im.resize((1600, 900), Image.LANCZOS).save(f"{HERE}/worlds/rooms/{name}.jpg", quality=84)
