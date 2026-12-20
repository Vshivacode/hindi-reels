"""58-second timeline, ambient soundscape, and beat-synced SFX for Chintu Bhai & Samosa Oil."""
import wave
import numpy as np
from script import parts

RATE = 24000

def build(fps, offline=True, dry=False):
    shots = []
    start = 0
    for line_no, key, dur, phrases in parts():
        count = round(dur * fps)
        n_phrases = len(phrases)
        cues = []
        cursor = 0
        for j, text in enumerate(phrases):
            end = count if j == n_phrases - 1 else round((j + 1) * count / n_phrases)
            cues.append((cursor, end, text))
            cursor = end
        t = np.linspace(0, dur, count, endpoint=False)
        lip = np.clip(0.35 + 0.35 * np.sin(2 * np.pi * 4.2 * t) * np.sin(np.pi * np.clip(t / dur, 0, 1)), 0, 1)
        shots.append(dict(key=key, line=line_no, start=start, count=count, cues=cues, lip=lip.round(3).tolist()))
        start += count
    voice = np.zeros(start * (RATE // fps), dtype=np.float32)
    return shots, voice

def mix(voice, shots, fps, music=True):
    rng = np.random.default_rng(707)
    bed = np.zeros_like(voice)

    def sound(when, duration, freq, vol, decay=5, noise=0.0, bend=0.0):
        i = int(when * RATE)
        n = min(len(bed) - i, int(duration * RATE))
        if n <= 0:
            return
        t = np.arange(n) / RATE
        tone = np.sin(2 * np.pi * (freq * t + bend * t * t / 2)) + 0.25 * np.sin(2 * np.pi * freq * 2.01 * t)
        w = (tone * (1 - noise) + noise * rng.normal(size=n)) * np.exp(-decay * t / duration) * np.minimum(t * 700, 1)
        bed[i:i + n] += vol * w

    if music:
        # Original market-groove synth bed with 0.3s silence before each dog gag (4.6-4.9s and 53.6-53.9s)
        for j, when in enumerate(np.arange(0, len(bed) / RATE, 0.32)):
            if (4.55 <= when <= 4.90) or (53.55 <= when <= 53.90):
                continue
            if j % 2 == 0:
                sound(when, 0.18, 118 if j % 8 else 92, 0.032, 6, 0.08, -170)
            if j % 4 == 3:
                sound(when, 0.08, 640, 0.014, 6, 0.55)
            if j % 4 == 0:
                note = [293.66, 369.99, 440.0, 329.63, 493.88, 440.0, 369.99, 329.63][(j // 4) % 8]
                for ratio, gain in [(1, 0.019), (2, 0.008)]:
                    sound(when, 0.85, note * ratio, gain)

    for q in shots:
        k = q["key"]
        s = q["start"] / fps
        dur = q["count"] / fps
        sound(s, 0.14, 240, 0.028, 5, 0.65, 680)  # cut whoosh
        if k == "rush":
            sound(s + 0.2, 1.2, 950, 0.022, 2, 0.92, -100)  # sizzle
        elif k == "markCart":
            sound(s + 0.45 * dur, 0.20, 620, 0.055, 4, 0.7, -480)  # record scratch
        elif k == "collect":
            sound(s + 0.2, 0.32, 310, 0.045, 4, 0.15, 40)   # Ape horn
        elif k == "transit":
            sound(s + 1.4, 0.28, 280, 0.045, 4, 0.12)       # traffic horn
        elif k == "react":
            sound(s + 0.55 * dur, 0.18, 840, 0.045, 5, 0.4, -280)  # molecule crack
        elif k == "settle":
            sound(s + 0.6 * dur, 0.45, 1180, 0.042, 4, 0.02)       # reveal ding
        elif k == "drain":
            for i, hz in enumerate([880, 1320, 1760]):
                sound(s + 0.65 * dur + i * 0.06, 0.45, hz, 0.028, 4, 0.01)  # golden sparkle
        elif k == "blend":
            sound(s + 0.35, 0.18, 150, 0.05, 5, 0.45, -180)  # pump clunk
        elif k == "highway":
            sound(s + 0.4, 0.4, 210, 0.048, 3, 0.1, -30)     # bus horn
        elif k == "finale":
            sound(s + 0.45 * dur, 0.22, 620, 0.055, 4, 0.7, -480)  # record scratch
            sound(s + 0.70 * dur, 0.32, 230, 0.048, 4, 0.15, -90)  # comic stinger
            sound(s + 0.86 * dur, 0.15, 360, 0.04, 5, 0.3, 180)    # Chintu bark

    out = np.clip(voice + bed, -0.96, 0.96)
    out[-6000:] *= np.linspace(1, 0, 6000)
    return (out * 32767).astype("<i2")

def write_sound(folder, shots, voice, fps, music):
    audio = mix(voice, shots, fps, music)
    with wave.open(str(folder / "mix.wav"), "wb") as f:
        f.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        f.writeframes(audio.tobytes())

    def stamp(frame):
        ms = round(frame * 1000 / fps)
        return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

    cues = []
    for q in shots:
        for a, b, txt in q["cues"]:
            cues.append(f"{len(cues) + 1}\n{stamp(q['start'] + a)} --> {stamp(q['start'] + b)}\n{txt}\n")
    (folder / "episode.srt").write_text("\n".join(cues), encoding="utf-8-sig")
