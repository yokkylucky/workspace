#!/usr/bin/env bash
# グルメブース動画 A（冬の屋台めぐり）/ B（ジャズ・ビストロ）：映像 → 拍に合わせた曲 → 全店まとめの画像にだけ効果音 → 合成
set -e
cd "$(dirname "$0")/../../../.."
export REMOTION_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
D=36.2; LINEUP=28.0
for k in ${ONLY:-A B}; do
  npx remotion render src/index.ts Gourmet$k out/lm/gm_raw_$k.mp4 --concurrency=4 --crf=16 --muted --log=error
  .venv/bin/python -I scripts/beat_align.py projects/lalamarche/booths/gourmet/elevenlabs_$k.mp3 out/el/gm_bed_$k.wav --bpm 120 --anchor 4.0 --duration $D
  if [ $k = A ]; then ST=harp; else ST=whoosh; fi
  .venv/bin/python scripts/transition_sfx.py out/el/gm_sfx_$k.wav --duration $D --style $ST --times "" --big $LINEUP
  ffmpeg -v error -y -i out/lm/gm_raw_$k.mp4 -i out/el/gm_bed_$k.wav -i out/el/gm_sfx_$k.wav -filter_complex \
   "[1:a]volume=-2dB,afade=t=out:st=$(python3 -c "print($D-1.8)"):d=1.8[bed];[2:a]volume=-4dB[sx];\
    [bed][sx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
   -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
   deliverables/lalamarche_gourmet_$k.mp4
done
echo BUILD_DONE
