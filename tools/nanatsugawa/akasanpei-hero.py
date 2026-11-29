# 赤三兵 キービジュアル（港区タワー・シャンパン）：4x-UltraSharp で拡大 → 3840×2160 に日本語と価格を描画
import json, os, shutil, time, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "nanatsugawa", "akasanpei"))
SRC = os.path.join(R, "hero-tokyo-src.png")
UP = os.path.join(R, "..", "..", "..", "nanatukawa", "akasanpei", "hero-tokyo-4x.png")
F = r"C:\Windows\Fonts"
def font(n, s): return ImageFont.truetype(os.path.join(F, n), s)
API = "http://127.0.0.1:8188"

def upscale():
    shutil.copy(SRC, r"C:\ComfyUI\input\nana_hero.png")
    wf = {"1": {"class_type": "LoadImage", "inputs": {"image": "nana_hero.png"}},
          "2": {"class_type": "UpscaleModelLoader", "inputs": {"model_name": "4x-UltraSharp.pth"}},
          "3": {"class_type": "ImageUpscaleWithModel", "inputs": {"upscale_model": ["2", 0], "image": ["1", 0]}},
          "4": {"class_type": "SaveImage", "inputs": {"images": ["3", 0], "filename_prefix": "nana_hero4x"}}}
    req = urllib.request.Request(API + "/prompt", json.dumps({"prompt": wf}).encode(), {"Content-Type": "application/json"})
    pid = json.load(urllib.request.urlopen(req))["prompt_id"]
    for _ in range(200):
        h = json.load(urllib.request.urlopen(API + "/history/" + pid))
        if pid in h:
            o = h[pid]["outputs"]["4"]["images"][0]
            os.makedirs(os.path.dirname(UP), exist_ok=True)
            shutil.copy(os.path.join(r"C:\ComfyUI\output", o.get("subfolder", ""), o["filename"]), UP)
            return
        time.sleep(1)
    raise RuntimeError("upscale timeout")

if not os.path.exists(UP): upscale()
W, H = 3840, 2160
im = Image.open(UP).convert("RGB")
s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
x0, y0 = (im.width - W) // 2, (im.height - H) // 2
c = im.crop((x0, y0, x0 + W, y0 + H))

# 左側を暗くして文字を読ませる
g = Image.new("L", (W, 1))
g.putdata([int(215 * max(0, min(1, (1500 - x) / 800))) for x in range(W)])
c.paste(Image.new("RGB", (W, H), (6, 6, 10)), (0, 0), g.resize((W, H)))

# 実物（設計画像）の拡大インセット
p = Image.open(os.path.join(R, "round-front-solid.png")).convert("RGB")
p = p.crop((727 - 262, 466 - 262, 727 + 262, 466 + 262)).resize((500, 500), Image.LANCZOS)
m = Image.new("L", (2000, 2000), 0); ImageDraw.Draw(m).ellipse((0, 0, 1999, 1999), fill=255)
m = m.resize((500, 500), Image.LANCZOS)
c.paste(p, (170, 900), m)
d = ImageDraw.Draw(c)
d.ellipse((164, 894, 676, 1406), outline="#C9A266", width=6)

IVORY, GOLD, RED, GREY = "#F6F2EC", "#C9A266", "#F0566E", "#B9B4AC"
x = 170
d.text((x, 150), "NANATSUGAWA", font=font("YuGothB.ttc", 54), fill=GOLD)
d.text((x, 250), "赤三兵 メダイユ", font=font("yumindb.ttf", 150), fill=IVORY)
d.line((x, 470, x + 200, 470), fill=RED, width=8)
d.text((x, 530), "今夜は、右肩上がりに乾杯。", font=font("yumindb.ttf", 96), fill=IVORY)
d.text((x, 690), "日本のハイテク株に、追い風を願って。", font=font("yumin.ttf", 60), fill=IVORY)
d.text((720, 1080), "K18 × ルビー", font=font("yumin.ttf", 54), fill=IVORY)
d.text((720, 1160), "約 20mm ／ 受注生産", font=font("yumin.ttf", 44), fill=GREY)
d.text((x, 1510), "¥288,000", font=font("yumindb.ttf", 190), fill=RED)
d.text((x, 1760), "（税込）　裏面にロゴ・記念日の刻印を承ります", font=font("yumin.ttf", 50), fill=IVORY)
d.text((x, 2020), "※ 縁起物です。投資の成果を保証するものではありません。画像はイメージです。", font=font("YuGothM.ttc", 32), fill=GREY)

os.makedirs(os.path.join(R, "promo-medal"), exist_ok=True)
out = os.path.join(R, "promo-medal", "00-key-visual-4k.jpg")
c.save(out, quality=93)
c.resize((1920, 1080), Image.LANCZOS).save(os.path.join(R, "promo-medal", "00-key-visual-1080.jpg"), quality=90)
print("ok", c.size, os.path.getsize(out))
