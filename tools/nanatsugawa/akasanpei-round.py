# 赤三兵 円形版：表（Gemini）＋ 裏（Gemini の無地面にロゴ刻印をコードで合成）
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "nanatsugawa", "akasanpei"))
F = r"C:\Windows\Fonts"
def font(n, s): return ImageFont.truetype(os.path.join(F, n), s)
LOGO_TEXT = sys.argv[1] if len(sys.argv) > 1 else "YOUR LOGO"
SUB = sys.argv[2] if len(sys.argv) > 2 else "2026.01.05"

def engrave(base, cx, cy):
    """刻印：濃い金の文字＋下側ハイライトで彫り込み風"""
    W, H = base.size
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    # 仮ロゴマーク（円の中に上昇線）
    r = 46
    d.ellipse((cx - r, cy - 150 - r, cx + r, cy - 150 + r), outline=255, width=6)
    d.line([(cx - 28, cy - 132), (cx - 6, cy - 152), (cx + 8, cy - 140), (cx + 30, cy - 172)], fill=255, width=6)
    fb = font("yumindb.ttf", 52)
    d.text((cx, cy - 40), LOGO_TEXT, font=fb, fill=255, anchor="mm")
    d.line((cx - 110, cy + 20, cx + 110, cy + 20), fill=255, width=3)
    d.text((cx, cy + 70), SUB, font=font("yumin.ttf", 34), fill=255, anchor="mm")
    d.text((cx, cy + 150), "K18  NANATSUGAWA", font=font("YuGothM.ttc", 22), fill=255, anchor="mm")
    m = m.filter(ImageFilter.GaussianBlur(0.8))
    dark = Image.new("RGB", (W, H), (138, 104, 52))
    light = Image.new("RGB", (W, H), (255, 240, 200))
    out = base.copy()
    hl = ImageChops.offset(m, 0, 2).point(lambda v: v * 0.6)
    out.paste(light, (0, 0), hl)
    out.paste(dark, (0, 0), m.point(lambda v: v * 0.85))
    return out

front = Image.open(os.path.join(R, "round-front-solid.png")).convert("RGB")
back = Image.open(os.path.join(R, "round-back-blank.png")).convert("RGB")
back_e = engrave(back, 727, 470)
back_e.save(os.path.join(R, "round-back-logo.png"))

# 表裏 並べ（1600×900）
W, H = 1600, 980
c = Image.new("RGB", (W, H), "white")
def crop(im): return im.crop((330, 0, 1126, 813)).resize((700, 715), Image.LANCZOS)
c.paste(crop(front), (60, 40)); c.paste(crop(back_e), (840, 40))
d = ImageDraw.Draw(c)
d.text((410, 790), "表　ルビー三本の陽線と、右肩上がりの川", font=font("yumin.ttf", 30), fill="#151515", anchor="mm")
d.text((1190, 790), "裏　ロゴ・記念日を刻印（オーダー）", font=font("yumin.ttf", 30), fill="#151515", anchor="mm")
d.text((W // 2, 870), "赤三兵 メダイユ ／ K18 × ルビー ／ 約 20mm", font=font("yumindb.ttf", 34), fill="#A3122A", anchor="mm")
d.text((W // 2, 930), "※ 画像はイメージです。他社のロゴ・商標の刻印は、権利者からのご注文・許諾がある場合に限ります。", font=font("YuGothM.ttc", 18), fill="#777", anchor="mm")
c.save(os.path.join(R, "round-front-back.jpg"), quality=92)
print("ok")
