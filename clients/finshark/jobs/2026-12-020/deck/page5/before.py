"""../assets/plain.jpg -> ../assets/before.jpg, framed exactly like .me in after.html (screen 532x952, photo left 0, top 150, width 596).
The wall above the head is the photo's own top edge, stretched."""
from PIL import Image, ImageFilter
K = 2
W, H, TOP, PW = 532 * K, 952 * K, 150 * K, 596 * K
p = Image.open("../assets/plain.jpg").convert("RGB")
p = p.resize((PW, round(p.height * PW / p.width)), Image.LANCZOS)
im = Image.new("RGB", (W, H))
top = p.crop((0, 2, PW, 26)).resize((PW, 1), Image.BOX).filter(ImageFilter.GaussianBlur(14)).resize((PW, TOP + 24), Image.BICUBIC)   # smooth wall, no streaks
im.paste(top, (0, 0))
fade = Image.new("L", p.size, 255); fade.paste(Image.linear_gradient("L").resize((PW, 24)), (0, 0))
im.paste(p, (0, TOP), fade)
im.save("../assets/before.jpg", quality=90)
