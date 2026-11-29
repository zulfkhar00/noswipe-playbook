"""Sound for "Inside Is Blank" (season 14), driven by the "audio" block of specs/stories/<id>.json.

    python3 generate_inside_audio.py inside-ep1

Silent story, no voices, numpy only. An ORIGINAL 8-bar tune at the spec bpm (100, 4/4): music box and toy piano trade the melody over an
upright bass and a sleigh-bell shaker; it ducks to store hum plus one music-box note for the shared moment. Foley: swipe ticks, pen-cap
clicks (chainRattle), marker scrawl, paper slides, marker taps, laugh sting, phone drops, rack squeaks (shuffles), PA ding-dong,
pen unclip (printer), gulp, card-fold whoosh (beamWhoosh), foil chip chimes (scannerBeeps), card pops, chip stings (stamps), end chime.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

import generate_bag_audio as g
from generate_bag_audio import RATE, Stem, bell, env, fft_bp, fft_lp, gulp, laugh_sting, midi, noise, pop, scrawl, slide, tick, tt, write

ROOT = Path(__file__).parent
g.rng = np.random.default_rng(1429)
rng = g.rng


def music_box(m, d=1.4):
    t, f = tt(d), midi(m)
    return (np.sin(2 * np.pi * f * t) * env(t, 0.001, 0.55) + 0.35 * np.sin(2 * np.pi * 3.0 * f * t) * env(t, 0.001, 0.18)
            + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * env(t, 0.001, 0.07))


def toy_piano(m, d=0.7):
    t, f = tt(d), midi(m)
    sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.18
    return (np.sin(2 * np.pi * f * t) * 0.8 + sq * np.exp(-t / 0.05) + 0.25 * np.sin(2 * np.pi * 2.01 * f * t)) * env(t, 0.001, 0.2) \
        + fft_bp(noise(d), 2500, 7000) * env(t, 0.0005, 0.008) * 0.25


def upright(m, d=0.6):
    t, f = tt(d), midi(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.08)) * env(t, 0.006, 0.22) + fft_lp(noise(d), 700) * env(t, 0.001, 0.02) * 0.3


def sleigh(vol=1.0, d=0.16):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((5200, 6100, 7300, 8400))) * 0.12
    return (s + fft_bp(noise(d), 5500, 11000) * 0.5) * env(t, 0.002, 0.045) * vol


def chip_sting(base=84, d=0.3):
    out = np.zeros(int(RATE * d))
    for k, m in enumerate((base, base + 4, base + 7, base + 12)):
        t = tt(0.07)
        sq = np.sign(np.sin(2 * np.pi * midi(m) * t)) * 0.3 * env(t, 0.001, 0.05)
        a = int(k * 0.05 * RATE); out[a:a + len(sq)] += sq[:len(out) - a]
    return out


def pen_cap():
    t = tt(0.1)
    return (np.sin(2 * np.pi * 1900 * t) * env(t, 0.0005, 0.012) + fft_bp(noise(0.1), 1800, 7000) * env(t, 0.0005, 0.008)) * 0.9


def cap_clicks(d=0.5):
    out = np.zeros(int(RATE * d))
    for off in (0.0, 0.11, 0.26):
        c = pen_cap(); a = int(off * RATE); out[a:a + len(c)] += c[:len(out) - a]
    return out


def unclip():
    t = tt(0.25)
    c = np.sin(2 * np.pi * 2300 * t) * env(t, 0.0004, 0.02) * 0.7 + fft_bp(noise(0.25), 1500, 6500) * env(t, 0.0005, 0.012)
    c2 = np.roll(c, int(0.08 * RATE)) * 0.6
    return c + c2


def marker_tap():
    t = tt(0.16)
    return fft_bp(noise(0.16), 500, 3000) * env(t, 0.0008, 0.02) * 0.8 + np.sin(2 * np.pi * 520 * t) * env(t, 0.001, 0.035) * 0.4


def phone_drop():
    t = tt(0.3)
    return fft_bp(noise(0.3), 150, 2000) * env(t, 0.001, 0.04) * 0.7 + np.sin(2 * np.pi * 170 * t) * env(t, 0.001, 0.06) * 0.5


def squeak(d=0.4):
    t = tt(d)
    f = 1300 + 600 * np.sin(2 * np.pi * 2.2 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / RATE) * np.sin(np.pi * np.clip(t / d, 0, 1)) * 0.12 + fft_bp(noise(d), 300, 2500) * (np.abs(np.sin(2 * np.pi * 6 * t)) ** 1.5) * np.sin(np.pi * np.clip(t / d, 0, 1)) * 0.5


def pa_ding():
    t = tt(1.4)
    a = np.sin(2 * np.pi * 988 * t) * env(t, 0.003, 0.5) + 0.3 * np.sin(2 * np.pi * 1976 * t) * env(t, 0.002, 0.2)
    u = np.maximum(t - 0.38, 0)
    b = (np.sin(2 * np.pi * 784 * u) * env(u, 0.003, 0.6) + 0.3 * np.sin(2 * np.pi * 1568 * u) * env(u, 0.002, 0.2)) * (t > 0.38)
    return (a + b) * 0.5


def fold_whoosh():
    t = tt(0.5)
    k = np.clip(t / 0.5, 0, 1)
    return fft_bp(noise(0.5), 700, 6000) * np.sin(np.pi * k) * 0.6 + np.sin(2 * np.pi * np.cumsum(900 + 1800 * k) / RATE) * 0.07 * np.sin(np.pi * k)


def foil_chime(f=2200, d=0.35):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.4 * t)) * env(t, 0.001, 0.12) * 0.35


def stamp_thud():
    t = tt(0.2)
    return np.sin(2 * np.pi * 110 * t) * env(t, 0.001, 0.05) * 0.6 + fft_lp(noise(0.2), 900) * env(t, 0.001, 0.02) * 0.5


def room(st: Stem, a):
    n = len(st.buf); tm = np.arange(n) / RATE
    hum = (np.sin(2 * np.pi * 60 * tm) * 0.5 + np.sin(2 * np.pi * 120 * tm) * 0.3 + np.sin(2 * np.pi * 180 * tm) * 0.06) * 0.012
    air = fft_bp(rng.uniform(-1, 1, n), 200, 1600) * 0.02 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * tm))
    st.buf += hum + air


# original 8-bar tune (C major-ish), (beat offset in bar, midi, length in beats); chords C C Am Am F G C C
MELODY = [
    [(0, 76, 1.5), (1.5, 79, 0.5), (2, 81, 1), (3, 79, 1)],
    [(0, 76, 1), (1, 72, 1), (2, 74, 2)],
    [(0, 81, 1.5), (1.5, 79, 0.5), (2, 76, 1), (3, 72, 1)],
    [(0, 74, 1), (1, 76, 1), (2, 72, 2)],
    [(0, 77, 1), (1, 81, 1), (2, 84, 2)],
    [(0, 83, 1.5), (1.5, 81, 0.5), (2, 79, 1), (3, 74, 1)],
    [(0, 76, 1), (1, 79, 1), (2, 84, 1), (3, 79, 1)],
    [(0, 72, 3)],
]
BASS = [36, 36, 33, 33, 41, 43, 36, 36]
FIFTH = [43, 43, 40, 40, 48, 50, 43, 43]
CHORD = [(60, 64, 67), (60, 64, 67), (57, 60, 64), (57, 60, 64), (57, 60, 65), (59, 62, 67), (60, 64, 67), (60, 64, 67)]


def music(st: Stem, a):
    beat = 60.0 / a["bpm"]
    bar = beat * 4
    for lo, hi in a["groove"]:
        k = int(np.ceil(lo / bar))
        while k * bar < hi - 0.01:
            t0, j = k * bar, k % 8
            box = (k // 8) % 2 == 0
            for off, m, ln in MELODY[j]:
                if box:
                    st.add(t0 + off * beat, music_box(m + 12, 1.2), 0.2)
                else:
                    st.add(t0 + off * beat, toy_piano(m, 0.8), 0.16)
            if j in (3, 7):
                for q, m in enumerate(CHORD[j]):
                    st.add(t0 + 3.0 * beat + q * 0.03, music_box(m + 12, 0.6), 0.05)
            st.add(t0, upright(BASS[j], beat * 1.5), 0.5)
            st.add(t0 + 2 * beat, upright(FIFTH[j] if j % 2 else BASS[j], beat * 1.4), 0.4)
            st.add(t0 + 3.5 * beat, upright(BASS[j] + 7, beat * 0.5), 0.2)
            for q in range(8):
                st.add(t0 + q * beat / 2 + rng.uniform(0, 0.006), sleigh(0.55 if q % 2 else 1.0), 0.07 if q % 2 else 0.1)
            k += 1
    for lo, hi in a["musicDuck"]:
        i0, i1 = int(lo * RATE), int(hi * RATE)
        fade = int(0.2 * RATE)
        gain = np.ones(len(st.buf)); gain[i0:i1] = 0.0
        gain[i0 - fade:i0] = np.linspace(1, 0, fade); gain[i1:i1 + fade] = np.linspace(0, 1, fade)
        st.buf *= gain
    for lo, hi in a["musicDuck"]:
        st.add(lo + 0.5, music_box(88, 2.4), 0.3)


def sfx(st: Stem, a):
    for t in a["swipeTicks"]: st.add(t, tick(), 0.6)
    for t in a["chainRattle"]: st.add(t, cap_clicks(), 0.6)
    for lo, hi in a["scrawl"]: st.add(lo, scrawl(hi - lo), 0.55)
    for t in a["paperSlides"]: st.add(t, slide(0.5), 0.55)
    for t in a["penTap"]: st.add(t, marker_tap(), 0.8)
    for t in a["laughSting"]: st.add(t, laugh_sting(), 0.4)
    for t in a["phoneDrops"]: st.add(t, phone_drop(), 0.8)
    for t in a["shuffles"]: st.add(t, squeak(), 0.55)
    for t in a["paDing"]: st.add(t, pa_ding(), 0.7)
    for t in a["printer"]: st.add(t, unclip(), 0.7)
    for t in a["gulp"]: st.add(t, gulp(), 0.8)
    for t in a["beamWhoosh"]: st.add(t - 0.05, fold_whoosh(), 0.8)
    for i, t in enumerate(a["scannerBeeps"]): st.add(t, foil_chime(1900 + 260 * i), 0.7)
    for i, t in enumerate(a["cardPops"]): st.add(t, pop(600 + 200 * i), 0.8)
    for i, t in enumerate(a["stamps"]):
        st.add(t, chip_sting(84 if i % 2 else 81), 0.45)
        st.add(t + 0.02, stamp_thud(), 0.15)
    for t in a["endChime"]:
        for k, m in enumerate([72, 76, 79, 84]): st.add(t + k * 0.1, music_box(m, 1.6), 0.3)


if __name__ == "__main__":
    ep = sys.argv[1] if len(sys.argv) > 1 else "inside-ep1"
    spec = json.loads((ROOT / "specs" / "stories" / f"{ep}.json").read_text())
    a, dur = spec["audio"], spec["duration"]
    r, m, s = Stem(dur), Stem(dur), Stem(dur)
    room(r, a); music(m, a); sfx(s, a)
    mix = r.buf * 1.0 + m.buf * 0.9 + s.buf * 1.0
    (ROOT / "public" / "audio").mkdir(parents=True, exist_ok=True)
    write(ROOT / f"public/audio/{ep}.wav", mix)
