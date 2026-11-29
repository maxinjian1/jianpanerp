# 出品用画像：4x-UltraSharp（非商用ライセンス）を使わず、元画像＋Lanczos のみ
import os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(HERE, "..", "..", "docs", "nanatsugawa", "akasanpei"))
OUT = os.path.join(R, "listing"); os.makedirs(OUT, exist_ok=True)

front = Image.open(os.path.join(R, "round-front-solid.png")).convert("RGB")
front.crop((727 - 406, 0, 727 + 406, 812)).resize((1600, 1600), Image.LANCZOS).save(os.path.join(OUT, "01-front.jpg"), quality=93)

# キービジュアルの文字組みを流用し、拡大だけ Lanczos に差し替える
src = open(os.path.join(HERE, "akasanpei-hero.py"), encoding="utf-8").read()
src = src.replace("if not os.path.exists(UP): upscale()", "UP = SRC")
src = src.replace('out = os.path.join(R, "promo-medal", "00-key-visual-4k.jpg")', 'out = os.path.join(R, "listing", "05-scene.jpg")')
src = re.sub(r"c\.resize\(\(1920, 1080\).*\n", "", src)
exec(compile(src, "hero-lanczos", "exec"), {"__file__": os.path.join(HERE, "akasanpei-hero.py")})
