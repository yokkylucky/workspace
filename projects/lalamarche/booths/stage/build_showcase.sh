#!/usr/bin/env bash
# ステージブース「ご紹介します！」版：映像 → ElevenLabs曲を切り替えの拍に合わせる → デデーン決め音 → ミックス
set -e
cd "$(dirname "$0")/../../../.."
export REMOTION_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
D=34.5
npx remotion render src/index.ts StageBooth out/lm/stage_raw.mp4 --concurrency=4 --crf=16 --muted --log=error
# 曲：場面ごとに盛り上がる構成（projects/lalamarche/booths/stage/elevenlabs_plan.json）で作った曲を、拍のグリッド（3.8秒起点・126.3BPM）に合わせる
.venv/bin/python -I scripts/beat_align.py projects/lalamarche/booths/stage/elevenlabs_plan_v1.mp3 out/el/bed.wav --bpm 126.3 --anchor 3.8 --duration $D
HITS=$(python3 -c "print(','.join(f'{3.8+i*1.9:.2f}' for i in range(12)))")
.venv/bin/python scripts/stingers.py out/el/stingers.wav --duration $D --hits $HITS --levels 0,0,0,0,1,1,1,1,2,2,2,2 --big 26.6
ffmpeg -v error -y -i out/lm/stage_raw.mp4 -i out/el/bed.wav -i out/el/stingers.wav -filter_complex \
 "[1:a]volume=-3dB,afade=t=out:st=$(python3 -c "print($D-1.6)"):d=1.6[bed];[2:a]asplit=2[st][sc];\
  [bed][sc]sidechaincompress=threshold=0.04:ratio=5:attack=5:release=260[bd];\
  [st]volume=-4dB[st2];[bd][st2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
 deliverables/lalamarche_stage_booth_showcase.mp4
echo BUILD_DONE
