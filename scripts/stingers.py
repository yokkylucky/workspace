#!/usr/bin/env python3
"""「デデーン！」の決め音（ブラス＋ティンパニ＋シンバル）を、指定した時刻ぴったりに鳴らすWAVを作る

  .venv/bin/python scripts/stingers.py out.wav --duration 34.5 --bpm 126.3 --key 62 \
      --hits 3.8,5.7,7.6 --levels 0,0,1 --big 26.6

  --hits   「ーン！」が鳴る時刻（＝チームの写真が出る瞬間）。「デ・デ・」は16分音符2つ分前から入る
  --levels 各ヒットの豪華さ 0=ブラス 1=＋オーケストラヒット 2=＋1オクターブ上＋ティンパニロール
  --big    特大の「ジャジャーン！」を鳴らす時刻（大集合など）
FluidR3_GM（MITライセンス）を FluidSynth で鳴らす。
"""
import argparse, os, subprocess, tempfile
import mido

SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
PPQ = 960

def build(duration, bpm, key, hits, levels, big):
    spb = 60 / bpm; s16 = spb / 4
    tb = lambda sec: int(round(sec / spb * PPQ))
    tracks = {}
    def tr(ch, prog, vol=110, rev=40):
        if ch not in tracks:
            tracks[ch] = [(0, mido.Message("program_change", channel=ch, program=prog)),
                          (0, mido.Message("control_change", channel=ch, control=7, value=vol)),
                          (0, mido.Message("control_change", channel=ch, control=91, value=rev))]
        return tracks[ch]
    def note(ch, prog, t, dur, n, vel, vol=110, rev=40):
        if t < 0: return
        e = tr(ch, prog, vol, rev)
        e.append((tb(t), mido.Message("note_on", channel=ch, note=n, velocity=vel)))
        e.append((tb(t + dur), mido.Message("note_off", channel=ch, note=n, velocity=0)))
    chord = [key - 12, key - 5, key, key + 4, key + 7]          # ニ長調の主和音（D A D F# A）
    pick = [key - 5, key + 2, key + 7]                           # 「デ・デ」はドミナント寄り（A E A）
    for t, lv in zip(hits, levels):
        up = 12 if lv >= 2 else 0
        for i, k in enumerate((2, 1)):                            # 「デ・デ・」
            tt = t - k * s16
            for n in pick: note(0, 61, tt, s16 * 0.8, n + up, 92 + 8 * i)       # ブラスセクション
            note(9, 0, tt, 0.1, 38, 96)                                            # スネア
            if lv >= 1:
                for n in pick: note(1, 55, tt, s16 * 0.7, n + 12, 80)             # オーケストラヒット
        for n in chord: note(0, 61, t, 0.9, n + up, 118)                         # 「ーン！」
        note(2, 47, t, 1.0, key - 12, 120)                                         # ティンパニ
        note(9, 0, t, 1.2, 49, 112); note(9, 0, t, 0.3, 36, 120)                  # シンバル＋キック
        if lv >= 1:
            for n in chord[2:]: note(1, 55, t, 0.5, n + 12, 104)
        if lv >= 2:
            for k in range(6): note(2, 47, t - 0.5 + k * 0.06, 0.06, key - 12, 70 + k * 8)  # ティンパニのロール
            note(9, 0, t, 1.5, 57, 100)
    for t in big:                                                  # 特大「ジャジャーン！」
        for k, d in enumerate((3, 2, 1)):
            for n in pick: note(0, 61, t - d * s16, s16 * 0.8, n + 12, 100 + 6 * k)
            for n in pick: note(1, 55, t - d * s16, s16 * 0.7, n + 12, 96)
            note(9, 0, t - d * s16, 0.1, 38, 110)
        for n in chord + [key + 12, key + 16]: note(0, 61, t, 1.8, n + 12, 124)
        for n in chord[2:]: note(1, 55, t, 0.8, n + 12, 120)
        for k in range(10): note(2, 47, t - 0.8 + k * 0.08, 0.08, key - 12, 60 + k * 6)
        note(2, 47, t, 1.5, key - 12, 127)
        for c in (49, 57): note(9, 0, t, 2.0, c, 122)
        note(9, 0, t, 0.3, 36, 127)
    mid = mido.MidiFile(ticks_per_beat=PPQ)
    meta = mido.MidiTrack(); meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm), time=0)); mid.tracks.append(meta)
    for ev in tracks.values():
        t = mido.MidiTrack(); last = 0
        for tick, m in sorted(ev, key=lambda x: (x[0], x[1].type == "note_on")):
            t.append(m.copy(time=tick - last)); last = tick
        mid.tracks.append(t)
    return mid

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("output"); ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--bpm", type=float, default=126.3); ap.add_argument("--key", type=int, default=62)
    ap.add_argument("--hits", required=True); ap.add_argument("--levels", default=""); ap.add_argument("--big", default="")
    a = ap.parse_args()
    hits = [float(x) for x in a.hits.split(",")]
    levels = [int(x) for x in a.levels.split(",")] if a.levels else [0] * len(hits)
    big = [float(x) for x in a.big.split(",") if x]
    mid = build(a.duration, a.bpm, a.key, hits, levels, big)
    with tempfile.TemporaryDirectory() as td:
        mp, raw = os.path.join(td, "s.mid"), os.path.join(td, "s.wav")
        mid.save(mp)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.9", "-r", "48000", "-F", raw,
                        "-o", "synth.reverb.room-size=0.6", "-o", "synth.reverb.level=0.5", SF2, mp], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        f"atrim=start=0.042,asetpts=PTS-STARTPTS,apad=whole_dur={a.duration},atrim=0:{a.duration},highpass=f=35,"
                        "acompressor=threshold=0.25:ratio=3:attack=2:release=120,alimiter=limit=0.89",
                        "-ar", "48000", "-ac", "2", a.output], check=True)
    print(f"STINGERS_OK {a.output} hits={len(hits)} big={len(big)}")

if __name__ == "__main__":
    main()
