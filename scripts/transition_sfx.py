#!/usr/bin/env python3
"""円が広がるトランジションに合わせた効果音を、指定した時刻に並べたWAVを作る

  .venv/bin/python scripts/transition_sfx.py out.wav --duration 34.5 --style harp  --times 3.8,5.7 --big 26.6,30.4
  .venv/bin/python scripts/transition_sfx.py out.wav --duration 34.5 --style whoosh --times 3.8,5.7

  --style harp   ハープの上昇グリッサンド「シャラーン」＋鉄琴の「キラン」（上品・きらめき）
  --style whoosh 空気が広がる「フワッ」（おしゃれ・軽やか）
  --times        トランジションが始まる時刻（円が広がり始める瞬間）
  --spread       円が広がりきるまでの秒数（既定 0.9）
  --key          ハープの調の主音（MIDI番号。62 = D）
"""
import argparse, os, subprocess, tempfile
import numpy as np, mido, wave

SR = 48000
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
MAJOR = [0, 2, 4, 5, 7, 9, 11]

def harp_midi(times, big, spread, key, bpm=120.0):
    PPQ = 960; spb = 60 / bpm
    tb = lambda s: int(round(s / spb * PPQ))
    ev = []
    def prog(ch, p, vol=110, rev=100):
        ev.extend([(0, mido.Message("program_change", channel=ch, program=p)),
                   (0, mido.Message("control_change", channel=ch, control=7, value=vol)),
                   (0, mido.Message("control_change", channel=ch, control=91, value=rev))])
    prog(0, 46); prog(1, 9, 96); prog(2, 8, 90)
    def note(ch, t, d, n, v):
        ev.append((tb(t), mido.Message("note_on", channel=ch, note=n, velocity=v)))
        ev.append((tb(t + d), mido.Message("note_off", channel=ch, note=n, velocity=0)))
    scale = [key - 12 + 12 * o + s for o in range(3) for s in MAJOR] + [key + 24]
    for t in list(times) + list(big):
        isbig = t in big
        notes = scale if isbig else scale[4:]
        g = spread * 0.62 / len(notes)
        for k, n in enumerate(notes):                       # シャラーン（円の広がりと一緒に上がる）
            note(0, t + k * g, 1.6, n, 62 + int(40 * k / len(notes)))
        tip = t + spread * 0.62
        for n in (key + 24, key + 28, key + 31):            # キラン（広がりきる手前）
            note(1, tip, 1.2, n, 92 if isbig else 78)
        if isbig:
            for n in (key + 12, key + 16, key + 19, key + 24):
                note(2, tip, 2.0, n, 80)
    mid = mido.MidiFile(ticks_per_beat=PPQ)
    m = mido.MidiTrack(); m.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm), time=0)); mid.tracks.append(m)
    tr = mido.MidiTrack(); last = 0
    for tick, msg in sorted(ev, key=lambda x: (x[0], x[1].type == "note_on")):
        tr.append(msg.copy(time=tick - last)); last = tick
    mid.tracks.append(tr)
    return mid

def whoosh(spread, big=False, seed=0):
    """帯域が下から上へ動くノイズの「フワッ」。ピークは円が半分ほど広がったところ"""
    rng = np.random.default_rng(seed)
    dur = spread + 0.5; n = int(dur * SR)
    t = np.arange(n) / SR
    peak = spread * 0.55
    env = np.where(t < peak, (t / peak) ** 2.2, np.exp(-(t - peak) / (0.16 if not big else 0.3)))
    out = np.zeros((n, 2))
    for ch in range(2):
        x = rng.standard_normal(n)
        F = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
        x = np.fft.irfft(F / np.sqrt(np.maximum(f, 20)), n)   # ピンクノイズ寄り（耳に優しい）
        # 短い区間ごとに通す帯域を下→上へ動かす
        hop = 512; win = np.hanning(2048); y = np.zeros(n + 2048)
        for s in range(0, n - 2048, hop):
            seg = x[s:s + 2048] * win
            c = 250 * (16 ** min(1.0, (s / SR) / (peak * 1.1)))      # 250Hz → 4kHz
            S = np.fft.rfft(seg); ff = np.fft.rfftfreq(2048, 1 / SR)
            S *= np.exp(-0.5 * (np.log2(np.maximum(ff, 1) / c) / 0.9) ** 2)
            y[s:s + 2048] += np.fft.irfft(S, 2048) * win
        y = y[:n]
        out[:, ch] = y / (np.abs(y).max() + 1e-9) * env
    # 左右に少し広げる
    out[:, 0] *= np.linspace(1.0, 0.8, n); out[:, 1] *= np.linspace(0.8, 1.0, n)
    return out * (0.55 if not big else 0.75)

def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("output"); ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--style", choices=["harp", "whoosh"], required=True)
    ap.add_argument("--times", required=True); ap.add_argument("--big", default="")
    ap.add_argument("--spread", type=float, default=0.9); ap.add_argument("--key", type=int, default=62)
    a = ap.parse_args()
    times = [float(x) for x in a.times.split(",") if x]; big = [float(x) for x in a.big.split(",") if x]
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "raw.wav")
        if a.style == "harp":
            mp = os.path.join(td, "h.mid"); harp_midi(times, big, a.spread, a.key).save(mp)
            subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.8", "-r", str(SR), "-F", raw,
                            "-o", "synth.reverb.room-size=0.85", "-o", "synth.reverb.level=0.8", SF2, mp], check=True)
        else:
            n = int(a.duration * SR); buf = np.zeros((n + SR * 2, 2))
            for k, t in enumerate(times + big):
                w = whoosh(a.spread, t in big, seed=k); s = int(t * SR)
                buf[s:s + len(w)] += w
            write_wav(raw, buf[:n] * 0.9)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        f"apad=whole_dur={a.duration},atrim=0:{a.duration},highpass=f=60,alimiter=limit=0.85",
                        "-ar", str(SR), "-ac", "2", a.output], check=True)
    print(f"SFX_OK {a.output} style={a.style} n={len(times)} big={len(big)}")

if __name__ == "__main__":
    main()
