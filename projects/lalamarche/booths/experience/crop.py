# 体験ブースの投稿画像から写真部分を切り出す（座標は 924x2000 表示基準 → 1170x2532 に換算）
from PIL import Image
import os
S = "projects/lalamarche/booths/experience/src/"; O = "public/lalamarche/experience/"
K = 1170 / 924
CROPS = {  # 1本目（体験・ワークショップ・癒し）ex1_*、2本目（アクセサリー・雑貨）ex2_*
  "ex1_01": ("01", (0, 590, 924, 1310)),     # SeraHapi
  "ex1_02": ("11", (20, 950, 910, 1420)),    # Lulu
  "ex1_03": ("06", (30, 900, 900, 1570)),    # iHANA
  "ex1_04": ("09", (30, 915, 790, 1440)),    # HANAMARU
  "ex1_05": ("13", (30, 1120, 640, 1475)),   # One's maaak..
  "ex1_06": ("04", (515, 805, 900, 1215)),   # LaQliss Crown+
  "ex1_07": ("12", (25, 895, 470, 1395)),    # LUCIArt
  "ex1_08": ("14", (15, 1010, 900, 1345)),   # Feel Calm Aroma 風和
  "ex1_09": ("17", (390, 1000, 924, 1520)),  # 占導師 英
  "ex2_01": ("07", (100, 1065, 545, 1440)),  # jiji oldress
  "ex2_02": ("10", (40, 840, 760, 1360)),    # studio mars
  "ex2_03": ("03", (30, 1095, 900, 1340)),   # Momicho
  "ex2_04": ("05", (495, 735, 915, 1115)),   # atelier-Bliss.
  "ex2_05": ("08", (40, 1020, 760, 1470)),   # M&E-
  "ex2_06": ("15", (20, 975, 910, 1490)),    # Amulu
  "ex2_07": ("16", (10, 960, 600, 1440)),    # Nomad World
  "ex2_08": ("02", (20, 760, 420, 1110)),    # 花と、ひかり
}
os.makedirs(O, exist_ok=True)
for k, (src, b) in CROPS.items():
    box = tuple(round(v * K) for v in b)
    Image.open(S + src + ".png").convert("RGB").crop(box).save(O + k + ".jpg", quality=94)
print("CROP_OK")
