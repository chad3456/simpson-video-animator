"""Om as A + U + M = Shiva, Shakti and their union, Shiva Purana Vidyeshvara Samhita 17.13-15.
Our own simple diagram for the reels, not a traditional artwork. Usage: python3 om_aum.py out.jpg"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, sys, os
F = os.path.join(os.path.dirname(__file__), "../../../reels/engine/fonts")
W, H = 1800, 2600; random.seed(17)
im = Image.new("RGB", (W, H), (226, 204, 160)); d = ImageDraw.Draw(im)
for _ in range(9000):
    x, y = random.randrange(W), random.randrange(H); c = random.randint(-18, 10); d.point((x, y), fill=(226 + c, 204 + c, 160 + c))
im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im)
ink = (70, 25, 10); red = (168, 30, 36)
big = ImageFont.truetype(os.path.join(F, "Tiro.ttf"), 540)
dev = ImageFont.truetype(os.path.join(F, "Tiro.ttf"), 150); lat = ImageFont.truetype(os.path.join(F, "Kalam.ttf"), 64)
d.ellipse([W/2 - 380, 380, W/2 + 380, 1140], outline=red, width=10)
d.text((W/2, 750), "ॐ", font=big, fill=red, anchor="mm")
parts = [("अ", "A", "Shiva"), ("उ", "U", "Shakti"), ("म्", "M", "milan")]
for i, (dn, rn, mean) in enumerate(parts):
    cx = 450 + i * 450; cy = 1940
    d.rounded_rectangle([cx - 195, cy - 160, cx + 195, cy + 330], radius=40, fill=(240, 226, 196), outline=ink, width=6)
    d.text((cx, cy - 20), dn, font=dev, fill=ink, anchor="mm")
    d.text((cx, cy + 130), rn, font=lat, fill=red, anchor="mm")
    d.text((cx, cy + 230), mean, font=lat, fill=ink, anchor="mm")
    if i < 2: d.text((cx + 225, cy + 40), "+", font=lat, fill=ink, anchor="mm")
im.save(sys.argv[1], quality=92)
