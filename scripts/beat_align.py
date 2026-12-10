#!/usr/bin/env python3
"""曲のテンポと拍の位置を測り、動画の切り替え（拍のグリッド）にぴったり合うよう伸縮・ずらして書き出す

  .venv/bin/python scripts/beat_align.py in.mp3 out.wav --bpm 126.3 --anchor 3.8 --duration 34.5
  --anchor: 小節の頭にしたい時刻（例：最初のチームが出る秒）。--analyze だけなら測定のみ
"""
import argparse, os, subprocess, numpy as np, librosa

def analyze(path):
    y, sr = librosa.load(path, sr=22050, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time", tightness=200)
    tempo = float(np.atleast_1d(tempo)[0])
    onset = librosa.onset.onset_strength(y=y, sr=sr)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(axis=1)
    names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    major = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    key = names[int(np.argmax([np.corrcoef(np.roll(major, k), chroma)[0, 1] for k in range(12)]))]
    return tempo, np.array(beats), key, y, sr

def comb_fit(y, sr, lo=110, hi=140, step=0.02, t0=0.0):
    """拍の候補（テンポ×位相）を総当たりし、音の立ち上がりの強さに一番重なるものを返す"""
    hop = 128
    env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    env = env / (env.max() + 1e-9); fps = sr / hop; T = len(env) / fps
    best = (-1, None, None)
    for bpm in np.arange(lo, hi, step):
        per = 60 / bpm; n = int((T - t0) / per)
        if n < 8: continue
        ks = np.arange(n)
        for ph in np.linspace(0, per, 48, endpoint=False):
            idx = ((t0 + ph + ks * per) * fps).astype(int); idx = idx[idx < len(env)]
            sc = env[idx].mean()
            if sc > best[0]: best = (sc, bpm, t0 + ph)
    # 細かく詰める
    sc0, bpm0, ph0 = best
    for bpm in np.arange(bpm0 - step, bpm0 + step, step / 20):
        per = 60 / bpm; n = int((T - t0) / per); ks = np.arange(n)
        for ph in np.linspace(ph0 - per / 48, ph0 + per / 48, 21):
            idx = ((ph + ks * per) * fps).astype(int); idx = idx[(idx >= 0) & (idx < len(env))]
            sc = env[idx].mean()
            if sc > best[0]: best = (sc, bpm, ph)
    return best  # score, bpm, 最初の拍の時刻

def precise_period(beats, guess):
    """拍の位置に直線を当てはめてテンポを細かく求める（取りこぼした拍は番号を飛ばして数える）"""
    if len(beats) < 4: return guess
    idx = np.round((beats - beats[0]) / guess)
    for _ in range(3):
        slope, icpt = np.polyfit(idx, beats, 1)
        idx = np.round((beats - icpt) / slope)
    return slope

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("input"); ap.add_argument("output", nargs="?")
    ap.add_argument("--bpm", type=float, default=126.3); ap.add_argument("--anchor", type=float, default=3.8)
    ap.add_argument("--duration", type=float); ap.add_argument("--analyze", action="store_true")
    a = ap.parse_args()
    tempo, beats, key, y, sr = analyze(a.input)
    ibi = precise_period(beats, 60 / tempo)
    print(f"detected tempo={60/ibi:.3f}bpm (librosa {tempo:.2f}) beats={len(beats)} key≈{key} major")
    if a.analyze or not a.output:
        return
    sc, det, ph0 = comb_fit(y, sr, a.bpm * 0.9, a.bpm * 1.1, t0=1.0)
    print(f"comb fit: {det:.3f}bpm first beat {ph0:.3f}s score {sc:.3f}")
    ratio = a.bpm / det
    if not 0.9 < ratio < 1.1:
        raise SystemExit(f"テンポの差が大きすぎます（{det:.1f} → {a.bpm}）。曲を作り直してください")
    period = 60 / a.bpm
    # 伸縮後の拍位置で、anchor の拍グリッドとのずれ（位相）を求める
    b0 = ph0 / ratio                                   # 伸縮後の拍の位置
    phase = ((b0 - a.anchor) / period) % 1.0
    shift = (1 - phase) * period if phase > 1e-6 else 0.0   # この秒数だけ後ろにずらすと合う
    if shift > period / 2: shift -= period
    print(f"stretch x{ratio:.4f}, shift {shift*1000:+.0f}ms")
    dur = a.duration or len(y) / sr / ratio
    pre = f"adelay={int(shift*1000)}:all=1," if shift > 0 else f"atrim=start={-shift},asetpts=PTS-STARTPTS,"
    af = f"atempo={ratio:.6f},{pre}apad=whole_dur={dur},atrim=0:{dur}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.input, "-af", af, "-ar", "48000", "-ac", "2", a.output], check=True)
    # 仕上げ：音の立ち上がりを拍のグリッドに折りたたみ、一番強い位置のずれを測って1回だけ補正する
    def grid_offset(path):
        y2, sr2 = librosa.load(path, sr=22050)
        env = librosa.onset.onset_strength(y=y2, sr=sr2, hop_length=128); fps = sr2 / 128
        t = np.arange(len(env)) / fps; m = t > a.anchor
        hist, edges = np.histogram(((t[m] - a.anchor) / period) % 1.0, bins=60, weights=env[m])
        hist = np.convolve(np.r_[hist[-2:], hist, hist[:2]], np.ones(5) / 5, "valid")
        pk = (np.argmax(hist) + 0.5) / 60
        return (pk if pk < 0.5 else pk - 1) * period
    off = grid_offset(a.output)
    if abs(off) > 0.012:
        tmp = a.output + ".tmp.wav"; os.replace(a.output, tmp)
        fix = f"adelay={int(-off*1000)}:all=1," if off < 0 else f"atrim=start={off},asetpts=PTS-STARTPTS,"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"{fix}apad=whole_dur={dur},atrim=0:{dur}",
                        "-ar", "48000", "-ac", "2", a.output], check=True)
        os.remove(tmp)
        print(f"refine {-off*1000:+.0f}ms")
        off = grid_offset(a.output)
    print(f"ALIGN_OK {a.output} grid offset {off*1000:+.0f}ms")

if __name__ == "__main__":
    main()
