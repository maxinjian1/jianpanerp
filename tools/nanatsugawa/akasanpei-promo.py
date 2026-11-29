# 赤三兵 宣伝画像：AI 画像（文字なし）＋ 日本語はコードで描く
import os, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = os.path.join(os.path.dirname(__file__), "..", "..", "docs", "nanatsugawa", "akasanpei")
R = os.path.abspath(R)
OUT = os.path.join(R, "promo"); os.makedirs(OUT, exist_ok=True)
F = r"C:\Windows\Fonts"
def font(name, size):
    for n in name:
        p = os.path.join(F, n)
        if os.path.exists(p): return ImageFont.truetype(p, size)
    raise FileNotFoundError(name)
MIN = ["yumindb.ttf", "yumin.ttf", "YuGothB.ttc"]
MINL = ["yuminl.ttf", "yumin.ttf", "YuGothM.ttc"]
GOT = ["YuGothM.ttc"]
GOTB = ["YuGothB.ttc"]
INK, GOLD, RED, IVORY = "#151515", "#B8925A", "#A3122A", "#F6F2EC"

PRICE = "¥288,000"
NOTE = "※ 縁起物です。投資の成果を保証するものではありません。画像はイメージです。"

def cover(im, w, h):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

def text(d, xy, s, f, fill, anchor="la", spacing=0):
    d.text(xy, s, font=f, fill=fill, anchor=anchor)

def logo(c, x, y, w):
    lg = Image.open(os.path.join(R, "..", "..", "..", "nanatukawa", "shop-assets", "logo-1.jpg")).convert("RGB")
    lg = lg.resize((w, round(lg.height * w / lg.width)), Image.LANCZOS)
    c.paste(lg, (x, y))

# 1) メイン：夫婦コンセプト（横 1600×1000）
def main_poster():
    W, H = 1600, 1000
    c = Image.new("RGB", (W, H), IVORY)
    ph = cover(Image.open(os.path.join(R, "scene-couple.png")).convert("RGB"), 1000, H)
    c.paste(ph, (W - 1000, 0))
    d = ImageDraw.Draw(c)
    x = 70
    text(d, (x, 90), "NANATSUGAWA", font(GOTB, 22), GOLD)
    text(d, (x, 150), "赤三兵", font(MIN, 112), INK)
    text(d, (x, 290), "AKA-SANPEI", font(GOT, 22), GOLD)
    d.line((x, 340, x + 80, 340), fill=RED, width=3)
    lines = ["妻の胸元に、", "夫の相場への願いを。"]
    for i, s in enumerate(lines):
        text(d, (x, 375 + i * 58), s, font(MIN, 40), INK)
    body = ["三本のルビーは、続けて上がる陽線「赤三兵」。",
            "金の曲線は、右肩上がりに流れる川。",
            "江戸・堂島の米相場で生まれた上昇のしるしを、",
            "毎日身につけるお守りに。"]
    for i, s in enumerate(body):
        text(d, (x, 520 + i * 38), s, font(GOT, 21), "#3a3a3a")
    text(d, (x, 720), "K18 × ルビー ／ 受注生産", font(GOT, 22), INK)
    text(d, (x, 770), PRICE, font(MIN, 64), RED)
    text(d, (x + 300, 800), "（税込）", font(GOT, 22), INK)
    text(d, (x, 915), "※ 縁起物です。投資の成果を保証するものではありません。", font(GOT, 15), "#777")
    text(d, (x, 940), "　 画像はイメージです。", font(GOT, 15), "#777")
    c.save(os.path.join(OUT, "01-main-couple.jpg"), quality=92)

# 2) 正方形 1200×1200 ×4（EC・SNS 用）
def square(src, out, head, sub, dark=False, price=True):
    W = 1200
    c = Image.new("RGB", (W, W), "#111" if dark else "white")
    ph = cover(Image.open(os.path.join(R, src)).convert("RGB"), W, 900)
    c.paste(ph, (0, 0))
    d = ImageDraw.Draw(c)
    fg = IVORY if dark else INK
    text(d, (60, 940), head, font(MIN, 54), fg)
    text(d, (60, 1020), sub, font(GOT, 26), "#bbb" if dark else "#444")
    if price:
        text(d, (W - 60, 945), PRICE, font(MIN, 50), RED if not dark else "#E0566B", anchor="ra")
        text(d, (W - 60, 1010), "税込 ／ K18 × ルビー", font(GOT, 20), "#bbb" if dark else "#444", anchor="ra")
    text(d, (60, 1140), "NANATSUGAWA", font(GOTB, 20), GOLD)
    text(d, (W - 60, 1145), "画像はイメージです", font(GOT, 16), "#888", anchor="ra")
    c.save(os.path.join(OUT, out), quality=92)

import sys
if len(sys.argv) > 1 and sys.argv[1] == "medal":
    # 円形メダイユ版（2026-11-29 用户「用实心圆牌」）
    OUT = os.path.join(R, "promo-medal"); os.makedirs(OUT, exist_ok=True)
    _orig_main = main_poster
    def main_poster():
        W, H = 1600, 1000
        c = Image.new("RGB", (W, H), IVORY)
        c.paste(cover(Image.open(os.path.join(R, "medal-couple.png")).convert("RGB"), 1000, H), (W - 1000, 0))
        d = ImageDraw.Draw(c); x = 70
        text(d, (x, 90), "NANATSUGAWA", font(GOTB, 22), GOLD)
        text(d, (x, 150), "赤三兵", font(MIN, 112), INK)
        text(d, (x, 290), "AKA-SANPEI  MÉDAILLE", font(GOT, 22), GOLD)
        d.line((x, 340, x + 80, 340), fill=RED, width=3)
        for i, s in enumerate(["妻の胸元に、", "夫の相場への願いを。"]):
            text(d, (x, 375 + i * 58), s, font(MIN, 40), INK)
        for i, s in enumerate(["円は、円満と、ご縁と、お金のめぐり。",
                               "三本のルビーは、続けて上がる陽線「赤三兵」。",
                               "金の曲線は、右肩上がりに流れる川。",
                               "裏面には、ロゴや記念日を刻めます。"]):
            text(d, (x, 520 + i * 38), s, font(GOT, 21), "#3a3a3a")
        text(d, (x, 720), "K18 × ルビー ／ 約 20mm ／ 受注生産", font(GOT, 22), INK)
        text(d, (x, 770), PRICE, font(MIN, 64), RED)
        text(d, (x + 300, 800), "（税込）", font(GOT, 22), INK)
        text(d, (x, 915), "※ 縁起物です。投資の成果を保証するものではありません。", font(GOT, 15), "#777")
        text(d, (x, 940), "　 画像はイメージです。", font(GOT, 15), "#777")
        c.save(os.path.join(OUT, "01-main-couple.jpg"), quality=92)
    main_poster()
    square("round-front-solid.png", "02-product.jpg", "赤三兵 メダイユ", "円の中に、三本のルビーと右肩上がりの川。")
    square("medal-worn.png", "03-worn.jpg", "毎日の胸元に、上昇のしるし", "約 20mm、ブラウスにもスーツにも。")
    square("medal-gift.png", "04-gift.jpg", "大切な人への、縁起の贈り物", "大発会・正月・記念日に。", dark=True)
    square("round-back-logo.png", "05-back-engrave.jpg", "裏面に、ロゴと記念日を", "法人記念品・投資クラブ・ご夫婦の記念日に。", price=False)
    print("ok", sorted(os.listdir(OUT))); sys.exit()

main_poster()
square("akasanpei-v3-full.png", "02-product.jpg", "赤三兵 ネックレス", "三本のルビーの陽線と、右肩上がりの川。")
square("scene-worn.png", "03-worn.jpg", "毎日の胸元に、上昇のしるし", "細いチェーンで、スーツにもブラウスにも。")
square("scene-giftbox.png", "04-gift.jpg", "大切な人への、縁起の贈り物", "大発会・正月・記念日に。", dark=True)
square("scene-macro.png", "05-detail.jpg", "ルビーのチャネルセッティング", "K18 の枠に、角形ルビーを一列に。", price=False)
print("ok", sorted(os.listdir(OUT)))
