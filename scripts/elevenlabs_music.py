#!/usr/bin/env python3
"""ElevenLabs Music で動画用のBGMを作る（ボーカルなし）

  .venv/bin/python scripts/elevenlabs_music.py --duration 34.5 --prompt "明るいクリスマスのポップ…" --out out/bgm.wav
  .venv/bin/python scripts/elevenlabs_music.py --duration 30 --preset stage_pop --out out/bgm.wav

- APIキーは環境のネットワーク設定（api.elevenlabs.io 向け）に保存済みで、通信時に自動で付く。
  このスクリプトやファイルにキーは書かない。
- 同じ注文（曲調・長さ・seed）は保存済みの曲を使い回し、クレジットを無駄にしない（out/el/cache/）。
- 料金：Starter は月のクレジット内で作る。30秒前後の曲1本 ≒ 0.5分ぶん。
"""
import argparse, hashlib, json, os, subprocess, sys
import requests

API = "https://api.elevenlabs.io/v1/music"
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out", "el", "cache")

# 曲調のひな形（英語のほうが生成の精度が高い）
PRESETS = {
    "stage_pop": "Bright, upbeat Christmas pop instrumental for a dance and music stage event: four-on-the-floor kick, "
                 "handclaps on 2 and 4, glockenspiel and sleigh bells, warm synth bass, 126 BPM, joyful, festive and family-friendly.",
    "christmas_elegant": "Elegant, warm Christmas instrumental for a wedding venue promotion: music box, soft piano, "
                         "strings and gentle sleigh bells, 80 BPM, cosy golden evening mood, refined and heartwarming.",
    "wedding_romantic": "Romantic wedding instrumental: piano, harp and lush strings, 72 BPM, tender and luminous.",
    "gourmet_cafe": "Cheerful acoustic Christmas cafe instrumental: ukulele, light jazz piano, upright bass, brushes and bells, "
                    "105 BPM, cosy, tasty and friendly.",
    "craft_workshop": "Gentle, playful instrumental for a handmade workshop: pizzicato strings, celesta, acoustic guitar, "
                      "soft percussion, 96 BPM, warm, creative and family-friendly Christmas mood.",
}

def generate(duration, prompt, out, seed=None):
    """duration 秒の曲を作って out（wav/mp3）に保存。保存済みなら使い回す。生成した mp3 のパスを返す"""
    ms = int(round(max(10.0, duration) * 1000))
    body = {"prompt": prompt + " No vocals.", "music_length_ms": ms, "model_id": "music_v1", "force_instrumental": True}
    if seed is not None:
        body["seed"] = seed
    key = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    os.makedirs(CACHE, exist_ok=True)
    mp3 = os.path.join(CACHE, f"{key}.mp3")
    if not os.path.exists(mp3):
        try:
            r = requests.post(API, params={"output_format": "mp3_44100_128"}, json=body, timeout=600,
                              headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
        except requests.exceptions.ProxyError:
            sys.exit("ElevenLabs に接続できません（api.elevenlabs.io 向けのAPIキーが環境に保存されていない可能性）")
        if r.status_code != 200 or not r.headers.get("content-type", "").startswith("audio"):
            sys.exit(f"ElevenLabs エラー {r.status_code}: {r.text[:300]}")
        open(mp3, "wb").write(r.content)
        json.dump(body, open(mp3[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
        print(f"ELEVENLABS_GENERATED {mp3} ({ms/1000:.1f}s)")
    else:
        print(f"ELEVENLABS_CACHED {mp3}")
    if out:
        # 長さを動画にぴったり合わせ、最後を自然に消す
        fo = max(0.0, duration - 1.6)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af",
                        f"atrim=0:{duration},apad=whole_dur={duration},afade=t=in:d=0.05,afade=t=out:st={fo}:d=1.6,"
                        "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", out], check=True)
    return mp3

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--duration", type=float, required=True)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--prompt"); g.add_argument("--preset", choices=sorted(PRESETS))
    ap.add_argument("--seed", type=int); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    generate(a.duration, a.prompt or PRESETS[a.preset], a.out, a.seed)
    print(f"ELEVENLABS_OK {a.out}")

if __name__ == "__main__":
    main()
