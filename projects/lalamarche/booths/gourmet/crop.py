# グルメブースの投稿画像から写真部分を切り出す（座標は 1170x2532 のスクリーンショット基準）
from PIL import Image
import os
S = "projects/lalamarche/booths/gourmet/src/"; O = "public/lalamarche/gourmet/"
CROPS = {  # 並びは全店まとめ画像の番号順
  "gm01": ("g01", (0, 1160, 1110, 1840)),    # fushigi_na? fico
  "gm02": ("g02", (400, 700, 1110, 1195)),   # ふくいなり
  "gm03": ("g03", (30, 1130, 1020, 1720)),   # Teto
  "gm04": ("g04", (20, 1250, 1110, 1790)),   # 自家焙煎coffee日和
  "gm05": ("g05", (560, 720, 1170, 1240)),   # Berceau
  "gm06": ("g06", (40, 1335, 1010, 1760)),   # 小さな菓子工房 えふ
  "gm07": ("g07", (40, 1110, 1110, 1480)),   # atelier 104
  "gm08": ("g08", (480, 1240, 1120, 1820)),  # 鯖江シホン
  "gm09": ("g09", (0, 1240, 1110, 1700)),    # 菓子屋セメル
  "gm10": ("g10", (80, 1140, 1110, 1680)),   # Mr.コシヒカリ
  "gm11": ("g11", (430, 650, 1110, 1620)),   # アサイー工房福井店
  "gm12": ("g12", (0, 1105, 1110, 1490)),    # MARE
}
os.makedirs(O, exist_ok=True)
for k, (src, box) in CROPS.items():
    Image.open(S + src + ".png").convert("RGB").crop(box).save(O + k + ".jpg", quality=94)
Image.open(S + "lineup.png").convert("RGB").save(O + "lineup.png")
print("CROP_OK")
