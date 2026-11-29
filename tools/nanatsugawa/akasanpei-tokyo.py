# 赤三兵 宣伝画像（東京の夜景）：背景＝Pixabay H（実写）、ペンダント＝切り抜き、日本語はコードで描く
#   apps/image-service/venv/Scripts/python.exe tools/nanatsugawa/akasanpei-tokyo.py
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from rembg import remove, new_session

D = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "nanatsugawa"))
R = os.path.join(D, "akasanpei")
OUT = os.path.join(R, "promo-tokyo"); os.makedirs(OUT, exist_ok=True)
BG = os.path.join(D, "pixabay", "originals", "H-pixabay-8650941.jpg")
CUT = os.path.join(OUT, "medal-cutout.png")
F = r"C:\Windows\Fonts"
def font(n, s): return ImageFont.truetype(os.path.join(F, n), s)
MIN, MINR, GOT = "yumindb.ttf", "yumin.ttf", "YuGothM.ttc"
IVORY, GOLD, RED, GREY = "#F6F2EC", "#D4AE72", "#FF5C74", "#C4C0B8"
NOTE = "※ 縁起物です。投資の成果を保証するものではありません。画像はイメージです。"

if not os.path.exists(CUT):
    remove(Image.open(os.path.join(R, "round-front-solid.png")).convert("RGB"), session=new_session("birefnet-general")).save(CUT)
med = Image.open(CUT).convert("RGBA")

def background(w, h, focus_x, focus_y):
    im = Image.open(BG).convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = round((im.width - w) * focus_x), round((im.height - h) * focus_y)
    im = im.crop((x, y, x + w, y + h)).filter(ImageFilter.GaussianBlur(2.2))
    return ImageEnhance.Brightness(im).enhance(0.62)

def shade(c, fn, horizontal):
    w, h = c.size
    n = w if horizontal else h
    g = Image.new("L", (n, 1) if horizontal else (1, n))
    g.putdata([int(255 * max(0, min(1, fn(i)))) for i in range(n)])
    c.paste(Image.new("RGB", c.size, (5, 8, 14)), (0, 0), g.resize(c.size))

def pendant(c, cx, k):
    # 画像上端＝鎖がキャンバス上端から下がる。cx はメダルの中心 x
    p = med.resize((round(med.width * k), round(med.height * k)), Image.LANCZOS)
    box = p.getchannel("A").point(lambda a: 255 if a > 128 else 0).crop((0, p.height // 2, p.width, p.height)).getbbox()
    x = cx - (box[0] + box[2]) // 2
    cy = p.height // 2 + box[3] - (box[2] - box[0]) // 2   # メダル中心 y
    r = (box[2] - box[0]) // 2
    glow = Image.new("L", c.size, 0)
    ImageDraw.Draw(glow).ellipse((cx - r * 1.25, cy - r * 1.25, cx + r * 1.25, cy + r * 1.25), fill=150)
    c.paste(Image.new("RGB", c.size, (255, 196, 120)), (0, 0), glow.filter(ImageFilter.GaussianBlur(r * 0.45)).point(lambda v: v * 0.55))
    sh = Image.new("L", c.size, 0)
    sh.paste(p.getchannel("A"), (x + 10, 22))
    c.paste(Image.new("RGB", c.size, (0, 0, 0)), (0, 0), sh.filter(ImageFilter.GaussianBlur(16)).point(lambda v: v * 0.55))
    c.paste(p, (x, 0), p)

def save(c, name):
    c.save(os.path.join(OUT, name), quality=93)
    print(name, c.size)

# 横 1920×1080
c = background(1920, 1080, 0.5, 0.25)
shade(c, lambda x: 0.86 * (1250 - x) / 800, True)
shade(c, lambda y: 0.75 * (y - 880) / 180, False)
pendant(c, 1410, 1.22)
d = ImageDraw.Draw(c); x = 96
d.text((x, 96), "NANATSUGAWA", font=font("YuGothB.ttc", 30), fill=GOLD)
d.text((x, 160), "赤三兵 メダイユ", font=font(MIN, 92), fill=IVORY)
d.line((x, 298, x + 110, 298), fill=RED, width=5)
d.text((x, 340), "今夜は、右肩上がりに乾杯。", font=font(MIN, 56), fill=IVORY)
d.text((x, 436), "日本のハイテク株に、追い風を願って。", font=font(MINR, 34), fill=IVORY)
d.text((x, 590), "K18 × ルビー ／ 約 20mm ／ 受注生産", font=font(MINR, 30), fill=IVORY)
d.text((x, 660), "¥288,000", font=font(MIN, 112), fill=RED)
d.text((x, 815), "（税込）　裏面にロゴ・記念日の刻印を承ります", font=font(MINR, 28), fill=IVORY)
d.text((x, 1020), NOTE, font=font(GOT, 19), fill=GREY)
save(c, "01-wide-1920x1080.jpg")

# 正方形 1200×1200（SNS 用）
c = background(1200, 1200, 0.12, 0.0)
shade(c, lambda y: 0.9 * (y - 600) / 300, False)
pendant(c, 600, 1.02)
d = ImageDraw.Draw(c)
d.text((60, 56), "NANATSUGAWA", font=font("YuGothB.ttc", 26), fill=GOLD)
d.text((600, 820), "今夜は、右肩上がりに乾杯。", font=font(MIN, 58), fill=IVORY, anchor="ma")
d.text((600, 918), "赤三兵 メダイユ ／ K18 × ルビー ／ 約 20mm ／ 受注生産", font=font(MINR, 28), fill=IVORY, anchor="ma")
d.text((600, 975), "¥288,000", font=font(MIN, 92), fill=RED, anchor="ma")
d.text((600, 1095), "（税込）", font=font(MINR, 24), fill=IVORY, anchor="ma")
d.text((600, 1150), NOTE, font=font(GOT, 18), fill=GREY, anchor="ma")
save(c, "02-square-1200.jpg")
