#!/usr/bin/env bash
# 円トランジション版：映像（out/lm/stage_raw.mp4）に A（シネマティック・ポップ）/ C（シティポップ）の2パターンの音を合わせる
set -e
cd "$(dirname "$0")/../../../.."
D=34.5
for k in ${ONLY:-A C}; do
  if [ $k = A ]; then SV=-3; else SV=-5; fi
  ffmpeg -v error -y -i out/lm/stage_raw.mp4 -i out/el/bed_$k.wav -i out/el/sfx_$k.wav -filter_complex \
   "[1:a]volume=-2dB,afade=t=out:st=$(python3 -c "print($D-1.8)"):d=1.8[bed];[2:a]volume=${SV}dB,asplit=2[sx][sc];\
    [bed][sc]sidechaincompress=threshold=0.06:ratio=2:attack=20:release=300[bd];\
    [bd][sx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
   -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
   deliverables/lalamarche_stage_booth_circle_$k.mp4
done
echo MIX_DONE
