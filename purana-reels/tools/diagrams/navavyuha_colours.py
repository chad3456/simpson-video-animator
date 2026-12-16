"""Nine forms of Vishnu (Navavyuha) and their colours, Garuda Purana Achara Kanda 11.35-37 (Gita Press reading).
Our own simple diagram for the reels, not a traditional artwork. Usage: python3 navavyuha_colours.py out.jpg"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, sys, os
F = os.path.join(os.path.dirname(__file__), "../../../reels/engine/fonts")
W, H = 1800, 2600; random.seed(11)
im = Image.new("RGB", (W, H), (226, 204, 160)); d = ImageDraw.Draw(im)
for _ in range(9000):
    x, y = random.randrange(W), random.randrange(H); c = random.randint(-18, 10); d.point((x, y), fill=(226 + c, 204 + c, 160 + c))
im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im)
nine = [("वासुदेव", "Vasudeva", (246, 243, 234)), ("बल", "Bala", (226, 92, 52)), ("काम", "Kama", (232, 182, 40)),
        ("अनिरुद्ध", "Aniruddha", (42, 82, 172)), ("नारायण", "Narayana", (40, 44, 58)), ("ब्रह्मा", "Brahma", (168, 30, 36)),
        ("विष्णु", "Vishnu", (72, 84, 108)), ("नृसिंह", "Narasimha", (240, 132, 22)), ("वराह", "Varaha", (192, 132, 62))]
dev = ImageFont.truetype(os.path.join(F, "Tiro.ttf"), 64); lat = ImageFont.truetype(os.path.join(F, "Kalam.ttf"), 48)
cw = 440; ox = (W - 3 * cw) // 2; oy = 560
for i, (dn, rn, col) in enumerate(nine):
    cx = ox + (i % 3) * cw + cw // 2; cy = oy + (i // 3) * 520 + 170
    d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], fill=col, outline=(60, 30, 10), width=8)
    d.text((cx, cy + 215), dn, font=dev, fill=(70, 25, 10), anchor="mm")
    d.text((cx, cy + 285), rn, font=lat, fill=(70, 25, 10), anchor="mm")
im.save(sys.argv[1], quality=92)
