"""../assets/plain.jpg -> ../assets/before.jpg, framed exactly like .me in after.html (screen 532x952, photo left 0, top 150, width 596).
The wall above the head is the photo's own top edge, stretched."""
from PIL import Image
K = 2
W, H, TOP, PW = 532 * K, 952 * K, 150 * K, 596 * K
p = Image.open("../assets/plain.jpg").convert("RGB")
p = p.resize((PW, round(p.height * PW / p.width)), Image.LANCZOS)
im = Image.new("RGB", (W, H))
im.paste(p.crop((0, 2, PW, 26)).resize((PW, TOP), Image.BICUBIC), (0, 0))
im.paste(p, (0, TOP))
im.save("../assets/before.jpg", quality=90)
