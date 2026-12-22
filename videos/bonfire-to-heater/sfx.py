"""Synthesize and mix synced 3D sound effects (50% SFX level) with bonfire-to-heater-audio.wav."""
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
VO_PATH = ROOT / 'bonfire-to-heater-audio.wav'
OUT_PATH = ROOT / 'bonfire-to-heater-mix.wav'

with wave.open(str(VO_PATH), 'rb') as w:
    RATE = w.getframerate()
    CHANNELS = w.getnchannels()
    N = w.getnframes()
    raw = w.readframes(N)

vo = np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768.0
if CHANNELS > 1:
    vo = vo.reshape(-1, CHANNELS).mean(axis=1)

rng = np.random.default_rng(42)
sfx = np.zeros(len(vo), dtype=np.float32)


def add(t0, sig, gain=1.0):
    i0 = int(round(t0 * RATE))
    if i0 >= len(sfx):
        return
    i1 = min(len(sfx), i0 + len(sig))
    if i1 > i0:
        sfx[i0:i1] += sig[: i1 - i0].astype(np.float32) * gain


def env_ad(n, a=0.01, d=0.2):
    t = np.arange(n, dtype=np.float32) / RATE
    att = np.minimum(1.0, t / max(1e-4, a))
    dec = np.exp(-np.maximum(0.0, t - a) / max(1e-4, d))
    return att * dec


def bp_noise(dur, lo, hi, seed=0):
    n = int(dur * RATE)
    x = np.random.default_rng(seed).standard_normal(n).astype(np.float32)
    f = np.fft.rfftfreq(n, 1.0 / RATE)
    spec = np.fft.rfft(x)
    mask = ((f >= lo) & (f <= hi)).astype(np.float32)
    return np.fft.irfft(spec * mask, n=n).astype(np.float32)


def whoosh(dur=0.45, f0=180, f1=900, gain=0.22):
    n = int(dur * RATE)
    t = np.linspace(0, 1, n, dtype=np.float32)
    noise = bp_noise(dur, f0, f1, seed=11)
    env = np.maximum(0.0, np.sin(np.pi * t)) ** 1.6
    return noise * env * gain


def thud(f0=145, f1=38, dur=0.32, gain=0.48):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    freq = f1 + (f0 - f1) * np.exp(-t / 0.045)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    return np.sin(phase) * env_ad(n, 0.003, dur * 0.36) * gain


def clang(freqs=(320, 510, 840), dur=0.38, gain=0.28):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    sig = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (0.12 / (i + 1))) for i, f in enumerate(freqs))
    return sig / len(freqs) * env_ad(n, 0.002, 0.16) * gain


def click(freq=2100, dur=0.055, gain=0.38):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    return (np.sin(2 * np.pi * freq * t) + 0.45 * bp_noise(dur, 1200, 6000, 7)) * env_ad(n, 0.001, 0.015) * gain


def bloop(f0=700, f1=1650, dur=0.09, gain=0.34):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    freq = f0 + (f1 - f0) * (t / dur) ** 1.4
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE) * env_ad(n, 0.004, 0.03) * gain


def zap(dur=0.24, gain=0.38):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    buzz = np.sign(np.sin(2 * np.pi * (120 + 280 * np.exp(-t / 0.06)) * t))
    crackle = bp_noise(dur, 900, 5800, 19)
    return (0.55 * buzz + 0.45 * crackle) * env_ad(n, 0.002, 0.08) * gain


def sweep(f0=520, f1=95, dur=0.38, gain=0.26):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    freq = f1 + (f0 - f1) * np.exp(-t / (dur * 0.35))
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE) * env_ad(n, 0.008, dur * 0.4) * gain


def chime(freqs=(587.3, 880.0, 1174.7), dur=0.55, gain=0.22):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    sig = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (0.24 / (1 + 0.3 * i))) for i, f in enumerate(freqs))
    return sig / len(freqs) * env_ad(n, 0.005, 0.28) * gain


def steam(dur=0.65, gain=0.28):
    n = int(dur * RATE)
    return bp_noise(dur, 2400, 9500, 23) * env_ad(n, 0.015, 0.24) * gain


def fire_bed(dur, gain=0.024):
    n = int(dur * RATE)
    rumble = bp_noise(dur, 320, 900, 31) * (gain * 0.45)
    crackle = bp_noise(dur, 2200, 7500, 37)
    pops = (rng.random(n) > 0.9993).astype(np.float32)
    pops = np.convolve(pops, env_ad(int(0.014 * RATE), 0.001, 0.004), mode='same') * 0.16
    return (rumble + crackle * 0.018 + pops) * np.maximum(0.0, np.sin(np.pi * np.linspace(0, 1, n, dtype=np.float32))) ** 0.3


def hum(freq=100, dur=1.2, gain=0.09):
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float32) / RATE
    sig = 0.7 * np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return sig * np.maximum(0.0, np.sin(np.pi * np.linspace(0, 1, n, dtype=np.float32))) ** 0.5 * gain


# 01–03: Light torch swing, crisp fire ignition, gentle bonfire crackle
add(0.15, whoosh(0.38, 320, 1100, 0.12))
add(0.95, whoosh(0.45, 280, 1400, 0.14))
add(1.05, fire_bed(4.1, 0.024))

# 05 (5.16s): Gust of wind blows out the fire
add(5.16, whoosh(1.30, 380, 1750, 0.26))
add(5.65, steam(0.45, 0.10))

# 06–07 (7.24s): Heavy iron drum slams onto cobblestone (2 bounces) + metallic ring
add(7.66, thud(165, 38, 0.38, 0.72))
add(7.66, clang((145, 235, 385, 610), 0.65, 0.58))
add(7.66, bp_noise(0.18, 900, 3800, 41) * env_ad(int(0.18 * RATE), 0.002, 0.055) * 0.25)
add(7.92, thud(130, 48, 0.16, 0.32))
add(7.92, clang((160, 265, 420), 0.28, 0.28))
add(7.80, fire_bed(5.0, 0.020))
add(9.75, whoosh(0.9, 320, 1200, 0.15))

# 08 (12.82s): Indoors smoky drum + cough puffs
add(12.90, fire_bed(2.6, 0.016))
add(14.05, thud(180, 95, 0.12, 0.22))
add(14.22, thud(170, 90, 0.12, 0.20))

# 09 (15.60s): Chimney pipe drops & locks with metallic clang
add(16.05, clang((230, 395, 670), 0.45, 0.34))
add(16.05, thud(125, 45, 0.25, 0.32))

# 10 (18.60s): Wood pile logs vanishing (wooden knocks)
for dt in (0.15, 0.36, 0.58, 0.80):
    add(18.60 + dt, thud(260, 120, 0.09, 0.22))

# 11 (20.22s): CO danger low warning pulse
add(21.45, hum(62, 1.9, 0.22))
add(21.55, sweep(240, 68, 0.75, 0.22))

# 12 (23.78s): Plug inserted + switch snap + electric hum
add(24.51, click(2200, 0.06, 0.42))
add(24.54, zap(0.14, 0.24))

# 13 (26.04s): Current races along nichrome coil
add(26.15, hum(100, 2.8, 0.10))
add(26.20, sweep(140, 420, 0.65, 0.14))

# 14 (29.36s): Water drop bloop + sharp steam TSSS
add(29.68, bloop(680, 1750, 0.09, 0.36))
add(29.76, steam(0.65, 0.30))

# 15 (30.78s): Finger touches wire -> electric shock zap + sting!
add(32.06, zap(0.30, 0.45))
add(32.06, thud(140, 45, 0.20, 0.30))

# 16 (33.50s): Ceramic rods clink + wire winding clicks
add(34.00, clang((1100, 1850, 2400), 0.22, 0.28))
for dt in (0.70, 0.95, 1.20, 1.45):
    add(33.50 + dt, click(1650, 0.03, 0.18))

# 17 (36.04s): Reflector metallic slats snap
add(36.50, clang((760, 1280, 1920), 0.26, 0.30))

# 18 (37.44s): Red casing & chrome grille lock
add(37.79, thud(155, 50, 0.20, 0.34))
add(38.24, clang((660, 1180, 1820), 0.28, 0.30))

# 20–21 (40.10s): Fan snaps in + whirrs smoothly
add(40.50, click(1800, 0.055, 0.32))
add(40.55, hum(135, 2.8, 0.11))
add(40.60, whoosh(2.7, 170, 560, 0.16))

# 22 (43.66s): "Abhi nahi!" dramatic bass impact + sting
add(44.44, thud(135, 36, 0.36, 0.52))
add(44.44, zap(0.18, 0.26))

# 23 (45.28s): Towel drops + scorch sizzle + small flame lick
add(45.63, thud(100, 42, 0.22, 0.28))
add(46.50, steam(1.0, 0.18))
add(47.00, whoosh(0.45, 220, 880, 0.18))

# 24 (47.98s): Metal strip snaps inside
add(49.13, clang((920, 1560, 2250), 0.22, 0.28))

# 25 (50.82s): Bimetal snaps open + arc zap + power-down sweep
add(52.18, click(2500, 0.06, 0.44))
add(52.18, zap(0.18, 0.28))
add(52.22, sweep(480, 85, 0.42, 0.24))

# 26 (53.48s): Heater falls onto floor + tip-over switch clicks off
add(54.58, thud(135, 34, 0.38, 0.55))
add(54.58, clang((260, 440), 0.24, 0.24))
add(54.62, click(2300, 0.055, 0.38))

# 27 (57.10s): Rapid assembly clacks + hero power-on chime
for dt in (0.55, 0.72, 0.90, 1.08):
    add(57.10 + dt, clang((620, 1080), 0.16, 0.24))
add(58.20, thud(135, 48, 0.25, 0.34))
add(58.22, chime((587.3, 880.0, 1174.7), 0.55, 0.24))

# 28 (58.86s): 3-point checklist UI ticks
for dt in (0.45, 0.95, 1.45):
    add(58.86 + dt, bloop(880, 1320, 0.06, 0.20))

# 29 (61.10s): Loop torch swing
add(62.25, whoosh(0.45, 220, 950, 0.18))

# Normalize SFX bus and mix at 50% SFX volume under full voiceover
sfx_peak = float(np.max(np.abs(sfx))) or 1.0
sfx_norm = sfx / max(1.0, sfx_peak)
mix = np.tanh((vo * 1.0 + sfx_norm * 0.50) * 0.96)
pcm = (np.clip(mix, -1.0, 1.0) * 32767.0).astype('<i2')

with wave.open(str(OUT_PATH), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(pcm.tobytes())

print(f'Saved {OUT_PATH} ({len(pcm)/RATE:.2f}s, vo_peak={np.max(np.abs(vo)):.3f}, sfx_peak={sfx_peak:.3f}, mix_peak={np.max(np.abs(mix)):.3f})')
