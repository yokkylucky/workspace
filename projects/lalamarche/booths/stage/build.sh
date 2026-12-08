#!/usr/bin/env bash
# ステージブース動画：レンダリング → BGM（stage_festive、切り替えを小節の頭に同期）→ 圧縮
set -e
cd "$(dirname "$0")/../../../.."
export REMOTION_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx remotion render src/index.ts StageBooth out/lm/stage_raw.mp4 --concurrency=4 --crf=16 --muted --log=error
ACC=$(python3 -c "print(','.join(f'{3.8+i*1.9:.2f}' for i in range(15)))")
.venv/bin/python scripts/add_bgm.py out/lm/stage_raw.mp4 out/lm/stage_bgm.mp4 --mood stage_festive --accents "$ACC" --bgm-volume -10
ffmpeg -v error -y -i out/lm/stage_bgm.mp4 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a copy -movflags +faststart deliverables/lalamarche_stage_booth.mp4
echo BUILD_DONE
