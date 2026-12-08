# 投稿画像から出演チームの写真部分を切り出す（座標は 1170x2532 のスクリーンショット基準）
from PIL import Image
S = "projects/lalamarche/booths/stage/src/"; O = "public/lalamarche/stage/"
CROPS = {
  "t01": ("s01", (264, 1074, 900, 1310)),   # 福井中高ダンス部
  "t02": ("s02", (80, 560, 1090, 1010)),    # vivi（写真なしのためロゴ）
  "t03": ("s03", (157, 930, 1003, 1570)),   # Legend of You
  "t04": ("s04", (114, 1132, 1058, 1568)),  # HighHopes
  "t05": ("s06", (72, 1012, 1093, 1598)),   # STUDIO REBEL
  "t06": ("s05", (88, 1007, 1078, 1328)),   # ADVANSTAR
  "t07": ("s07", (134, 1042, 985, 1356)),  # shiny kids
  "t08": ("s12", (88, 1017, 1078, 1348)),   # 棗OBAN太鼓
  "t09": ("s11", (92, 1087, 1078, 1353)),   # 和太鼓塾 天馬
  "t10": ("s08", (102, 1007, 1073, 1343)),  # 福井高校 芸能部
  "t11": ("s09", (147, 1067, 1023, 1413)),  # ふれんど
  "t12": ("s10", (92, 1027, 1073, 1363)),   # 雅夢舎楽
}
import os; os.makedirs(O, exist_ok=True)
for k, (src, box) in CROPS.items():
    Image.open(S + src + ".png").convert("RGB").crop(box).save(O + k + ".jpg", quality=94)
Image.open(S + "s00.png").convert("RGB").resize((1080, 1920), Image.LANCZOS).save(O + "lineup.jpg", quality=94)
print("CROP_OK")
