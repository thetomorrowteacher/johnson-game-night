"""Brings Dot's December 24 packs into the game: movement, Run It Back bosses and bots, dragons, driving, close-ups and story pictures.
   python3 -I tools/dot-art.py <folder with the unpacked packs in 09 to 25> [moves bosses dragons drive faces story feelings guests fight]
   Pack numbers: 11 walk left and stop, 12 dash and slide, 14 turn and hit, 15 the Chair and Blip, 16 powers, 17 close-ups, 18 dragons,
   19 and 20 bosses and bots, 21 driving, 24 choice plates, 25 big reactions, 26 pairs, 30 feelings in three poses, 31 the Run It Back pack of December 25 (guests), 27 the Square Up poses (fight), and photo.png beside them.
   Nothing is ever mirrored here: left and right are always Dot's own two drawings. Frames keep the place they have on their
   512 canvas, so a strip lines up with run-r and jump-r, and a blink lines up with the open eyes."""
import glob, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = sys.argv[1]
ONLY = sys.argv[2:] or ["moves", "bosses", "dragons", "drive", "faces", "story", "feelings"]
FAMILY = ["ennis", "coral", "essence", "eden"]
total = 0


def find(pattern):
    f = sorted(glob.glob(os.path.join(PACKS, pattern)))
    if not f:
        sys.exit("no picture for " + pattern)
    return f


def load(f):
    """Opens a drawing and clears the faint haze some of them carry in the see-through part."""
    im = Image.open(f).convert("RGBA")
    im.putalpha(im.getchannel("A").point(lambda v: 0 if v < 14 else v))
    return im


def save(im, name, q=84):
    global total
    f = os.path.join(HERE, name)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    im.save(f, quality=q, method=6)
    total += os.path.getsize(f)


def strip(files, name, cell=256):
    out = Image.new("RGBA", (cell * len(files), cell))
    for i, f in enumerate(files):
        im = load(f)
        out.paste(im if cell == im.width else im.resize((cell, cell), Image.LANCZOS), (i * cell, 0))
    save(out, name)


def walk_left(who):
    """The same shape as walk.webp: six cells, lined up on the shoulders, feet on the bottom edge."""
    frames = []
    for f in find(f"11/AWTJ-Left-Walk-v1/frames/{who}/*.png"):
        im = load(f)
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox())
        top = im.crop((0, 0, im.width, int(im.height * .42))).getchannel("A").resize((im.width, 1), Image.BOX).tobytes()
        frames.append((im, sum(x * v for x, v in enumerate(top)) / sum(top)))
    ch, tall = 260 if who == "sahab" else 400, max(i.height for i, _ in frames)
    k, cw = ch / tall, round(ch * (1.32 if who == "sahab" else .86))
    out = Image.new("RGBA", (cw * 6, ch))
    for n, (i, m) in enumerate(frames):
        s = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
        cell = Image.new("RGBA", (cw, ch))
        cell.paste(s, (round(cw / 2 - m * k), ch - s.height))
        out.paste(cell, (n * cw, 0))
    save(out, f"avatars/{who}/walk-l.webp")


if "moves" in ONLY:
    for who in FAMILY + ["sahab"]:
        walk_left(who)
        for side in ("right", "left"):
            s = side[0]
            strip(find(f"11/AWTJ-Stop-Cycle-v1/frames/{who}/{who}-stop-{side}-*.png"), f"avatars/{who}/stop-{s}.webp")
            strip(find(f"12/AWTJ-Dash-Slide-v1/frames/{who}/{who}-dash-{side}-*.png") + find(f"12/AWTJ-Dash-Slide-v1/frames/{who}/{who}-slide-{side}-*.png"), f"avatars/{who}/dash-{s}.webp")
            strip(find(f"14/AWTJ-Turn-Hit-Recovery-v1/frames/{who}/{who}-hit-{side}-*.png") + find(f"14/AWTJ-Turn-Hit-Recovery-v1/frames/{who}/{who}-turn-{side}-*.png"), f"avatars/{who}/hit-{s}.webp")
            if who != "sahab":
                strip([find(f"16/AWTJ-Powers-v1/frames/{who}/{who}-{p}-{side}-*.png")[0] for p in ("platform", "shield", "slam", "bounce")], f"avatars/{who}/use-{s}.webp")

if "bosses" in ONLY:
    ID = {"clamp": "big-clamp", "feedback": "dj-feedback", "conch": "king-conch", "frost": "big-frosty", "claws": "sandy-claws", "macaw": "mama-macaw",
          "skillet": "hot-skillet", "cyclone": "auntie-cyclone", "lag": "sir-lagsalot", "mane": "mane-frame"}
    for k, name in ID.items():
        strip([find(f"[12][09]/*/sprites/boss-{name}-{p}.png")[0] for p in ("wait", "attack", "beaten")], f"games/art/boss-{k}.webp", 512)
    strip([find(f"20/*/sprites/enemy-{e}.png")[0] for e in ("walker", "flyer", "roller", "hides")], "games/art/bots.webp")

if "dragons" in ONLY:
    for k, name in {"dragon": "tiny", "frost": "ice", "thunder": "storm", "chrome": "clockwork", "moss": "river", "nana": "library"}.items():
        strip([find(f"18/*/sprites/dragon-{name}-{p}.png")[0] for p in ("wait", "breath", "giveup")], f"games/art/dragon-{k}.webp", 512)

if "drive" in ONLY:
    for who in FAMILY + ["sahab"]:
        f = "esse" if who == "essence" else who
        strip([find(f"21/*/sprites/{f}-drive-{v}-{p}.png")[0] for v in ("back", "side") for p in ("left", "straight", "right", "cheer")], f"avatars/{who}/drive.webp")

if "faces" in ONLY:
    for f in find("17/*/frames/*/*.png"):
        save(load(f), "worlds/story/cast/" + os.path.basename(f)[:-4] + ".webp", 82)

if "story" in ONLY:
    for f in find("25/*/cutouts/*.png"):
        im = load(f)
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
        im.thumbnail((1200, 1080), Image.LANCZOS)
        save(im, "worlds/story/cast/" + os.path.basename(f)[:-4] + "-big.webp", 80)
    for name, f in {"destination": "01-destination-vote", "equipment": "02-equipment-selection", "anomaly": "03-mid-episode-anomaly"}.items():
        save(Image.open(find(f"24/*/{f}.png")[0]).convert("RGB"), f"worlds/story/choice-{name}.webp", 80)
    # the flags on both walls are stand-ins for an emblem that isn't drawn yet, so the picture is cut inside them
    im = Image.open(find("15/chair-eagle-v2.png")[0]).convert("RGB")
    w, h = im.size
    save(im.crop((round(w * .14), round(h * .08), round(w * .89), round(h * .83))), "worlds/story/chair-room.webp", 84)
    im = load(find("15/*/blip-happy-CONCEPT.png")[0])
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((760, 760), Image.LANCZOS)
    save(im, "worlds/story/cast/blip-happy.webp")

if "guests" in ONLY:
    # four frames each way: both feet down, push, stride, jump
    for who in ("smooth", "auntie", "unc", "puffs", "locs", "fro", "cap", "queen"):
        for side in ("right", "left"):
            strip(find(f"31/*/frames/guests/{who}/{who}-run-{side}-*.png") + find(f"31/*/frames/guests/{who}/{who}-jump-{side}-*.png"), f"avatars/{who}/moves-{side[0]}.webp")

if "fight" in ONLY:
    for who in FAMILY:
        for side in ("right", "left"):
            strip([find(f"27/*/sprites/{who}-{p}-{side}-01.png")[0] for p in ("guard", "punch", "kick", "knockback")], f"avatars/{who}/fight-{side[0]}.webp")

if "feelings" in ONLY:
    # Each feeling is three poses: before, the big one, after. Dot drew them in the columns of a sheet, and each column sits a little further to the
    # side. SHIFT brings the body back to one place (measured on the lower half of the jacket), so only the person moves and not the picture.
    SHIFT = {"ennis": ((-5, -2, -3), (-10, 4, 6)), "coral": ((-22, -7, -3), (-22, -2, 8)), "essence": ((-17, -21, -11), (-16, -9, -17)),
             "eden": ((-16, -18, -2), (-14, -7, -11)), "sahab": ((0, -2, -1), (-19, -9, 2))}
    SHEET = (("stress", "startle", "joy", "sadness"), ("frustration", "curiosity", "relief", "comedy"))
    W, H = 400, 344
    for who in FAMILY + ["sahab"]:
        for n, names in enumerate(SHEET):
            for feel in names:
                out = Image.new("RGBA", (W * 3, H))
                for i, phase in enumerate(("anticipate", "action", "settle")):
                    im = load(find(f"30/*/frames/{who}/{who}-{feel}-{phase}.png")[0])
                    x0, y0, x1, y1 = im.getchannel("A").point(lambda v: 255 if v > 90 else 0).getbbox()
                    im = im.crop((0, max(0, y1 - H), im.width, y1))
                    out.paste(im, (i * W + (W - im.width) // 2 + SHIFT[who][n][i], H - im.height))
                save(out, f"worlds/story/feel/{who}-{feel}.webp", 86)
    for f in find("26/*/source/*.png"):
        im = load(f)
        x0, y0, x1, y1 = im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox()
        save(im.crop((x0, y0, x1, y1)), "worlds/story/cast/pair-" + os.path.basename(f)[:-4] + ".webp", 82)
    f = os.path.join(PACKS, "photo.png")
    if os.path.exists(f):
        save(Image.open(f).convert("RGB"), "worlds/story/photo.webp", 82)
print(total // 1024, "KB")
