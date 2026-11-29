# 赤三兵 チャート線版：出品用の正面（正方形）と裏面の刻印例（無地面にコードで合成）
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "nanatsugawa", "akasanpei", "chart"))
F = r"C:\Windows\Fonts"
def font(n, s): return ImageFont.truetype(os.path.join(F, n), s)

def engrave(base, cx, cy):
    """刻印：濃い金の文字＋下側ハイライトで彫り込み風"""
    W, H = base.size
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    r = 46
    d.ellipse((cx - r, cy - 150 - r, cx + r, cy - 150 + r), outline=255, width=6)
    d.line([(cx - 28, cy - 132), (cx - 6, cy - 152), (cx + 8, cy - 140), (cx + 30, cy - 172)], fill=255, width=6)
    d.text((cx, cy - 40), "YOUR LOGO", font=font("yumindb.ttf", 52), fill=255, anchor="mm")
    d.line((cx - 110, cy + 20, cx + 110, cy + 20), fill=255, width=3)
    d.text((cx, cy + 70), "2026.01.05", font=font("yumin.ttf", 34), fill=255, anchor="mm")
    d.text((cx, cy + 150), "K18  NANATSUGAWA", font=font("YuGothM.ttc", 22), fill=255, anchor="mm")
    m = m.filter(ImageFilter.GaussianBlur(0.8))
    out = base.copy()
    out.paste(Image.new("RGB", (W, H), (255, 240, 200)), (0, 0), ImageChops.offset(m, 0, 2).point(lambda v: v * 0.6))
    out.paste(Image.new("RGB", (W, H), (138, 104, 52)), (0, 0), m.point(lambda v: v * 0.85))
    return out

def square(im, name):
    im.crop((728 - 406, 0, 728 + 406, 812)).resize((1600, 1600), Image.LANCZOS).save(os.path.join(R, name), quality=93)

square(Image.open(os.path.join(R, "front.png")).convert("RGB"), "01-front.jpg")
square(engrave(Image.open(os.path.join(R, "back-blank.png")).convert("RGB"), 728, 465), "04-back.jpg")
print("ok")
