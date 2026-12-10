# キッチンカーの投稿画像から写真部分を切り出す（座標は 1170x2532 のスクリーンショット基準）
from PIL import Image
import os
S = "projects/lalamarche/booths/kitchencar/src/"; O = "public/lalamarche/kitchencar/"
CROPS = {   # 並びは全店まとめ画像の順
  "kc1": ("k1", (10, 1250, 705, 1795)),     # ふくらく〜福味楽園〜
  "kc2": ("k3", (20, 1060, 975, 1460)),    # GOONIES
  "kc3": ("k7", (90, 1250, 1110, 1840)),    # ティボニータ・コーヒー
  "kc4": ("k6", (20, 1160, 1110, 1760)),    # キッチンたみこや
  "kc5": ("k2", (40, 880, 1110, 1330)),     # CREZELE
  "kc6": ("k4", (60, 1080, 1110, 1560)),    # りんごのおもい
  "kc7": ("k5", (70, 1180, 1110, 1780)),    # K&K FOOD'S
}
os.makedirs(O, exist_ok=True)
for k, (src, box) in CROPS.items():
    Image.open(S + src + ".png").convert("RGB").crop(box).save(O + k + ".jpg", quality=94)
im = Image.open(S + "lineup.png").convert("RGB")
W, H = 1080, 1920; bg = Image.new("RGB", (W, H), (250, 242, 228))
fit = im.resize((W, int(im.height * W / im.width)), Image.LANCZOS)
bg.paste(fit, (0, (H - fit.height) // 2)); bg.save(O + "lineup.jpg", quality=94)
print("CROP_OK", fit.size)
