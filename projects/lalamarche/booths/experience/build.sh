#!/usr/bin/env bash
# チャペル体験ブース動画（1本目=9店舗 / 2本目=8店舗）× A（光のチャペル）/ D（招待状めくり）
# 映像 → 拍に合わせた曲 → 全店まとめの画像にだけ効果音 → 合成
# 使い方：ONLY="1A 1D" projects/lalamarche/booths/experience/build.sh
set -e
cd "$(dirname "$0")/../../../.."
export REMOTION_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
E=projects/lalamarche/booths/experience
for pk in ${ONLY:-1A 1D}; do
  p=${pk:0:1}; k=${pk:1:1}
  if [ $p = 1 ]; then N=9; else N=8; fi
  D=$(python3 -c "print((120+$N*60+120+60+66)/30)"); LINEUP=$(python3 -c "print((120+$N*60)/30)")
  if [ $k = A ]; then BPM=120; else BPM=90; fi
  MUS=$E/elevenlabs_$pk.mp3; [ -f $MUS ] || MUS=$E/elevenlabs_1$k.mp3
  npx remotion render src/index.ts Experience$pk out/lm/ex_raw_$pk.mp4 --concurrency=4 --crf=16 --muted --log=error
  .venv/bin/python -I scripts/beat_align.py $MUS out/el/ex_bed_$pk.wav --bpm $BPM --anchor 4.0 --duration $D
  .venv/bin/python scripts/transition_sfx.py out/el/ex_sfx_$pk.wav --duration $D --style harp --times "" --big $LINEUP
  ffmpeg -v error -y -i out/lm/ex_raw_$pk.mp4 -i out/el/ex_bed_$pk.wav -i out/el/ex_sfx_$pk.wav -filter_complex \
   "[1:a]volume=-2dB,afade=t=out:st=$(python3 -c "print($D-1.8)"):d=1.8[bed];[2:a]volume=-4dB[sx];\
    [bed][sx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
   -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
   deliverables/lalamarche_experience${p}_$k.mp4
  echo "DONE_$pk"
done
echo BUILD_DONE
