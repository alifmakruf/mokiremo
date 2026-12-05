"""Sintesis SFX + musik latar (tanpa internet, hanya numpy/scipy/ffmpeg)."""
import wave, subprocess, os, sys
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "public"
rng = np.random.default_rng(7)  # seed tetap -> hasil deterministik

def tt(d): return np.linspace(0, d, int(SR * d), endpoint=False)
def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak
def fade(x, a=0.004, b=0.02):
    n = len(x); na, nb = int(SR*a), int(SR*b)
    x = x.copy(); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x

def sweep_noise(d, f0, f1, passes=2):
    n = int(SR*d); x = rng.standard_normal(n)
    a = np.linspace(f0, f1, n); a = 1 - np.exp(-2*np.pi*a/SR)
    for _ in range(passes):
        y = np.zeros(n); p = 0.0
        for i in range(n):
            p += a[i]*(x[i]-p); y[i] = p
        x = y
    return x

def whoosh(d, up=True, lo=200, hi=5000):
    x = sweep_noise(d, lo, hi) if up else sweep_noise(d, hi, lo)
    t = tt(d); env = np.sin(np.pi * (t/d)) ** (1.6 if up else 1.2)
    if not up: env = np.sin(np.pi * np.clip(t/d*0.9+0.1, 0, 1)) ** 1.2
    return fade(norm(x) * env)

def pop(f0=520, f1=900, d=0.14):
    t = tt(d); f = f0 + (f1-f0)*np.minimum(t/0.05, 1)
    x = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*28)
    return fade(norm(x, 0.8))

def tick():
    t = tt(0.04); return fade(norm(np.sin(2*np.pi*2400*t) * np.exp(-t*180), 0.7), 0.001, 0.005)

def tap():
    t = tt(0.16)
    body = np.sin(2*np.pi*(150 - 60*np.minimum(t/0.08, 1))*t) * np.exp(-t*38)
    click = rng.standard_normal(len(t)) * np.exp(-t*600) * 0.5
    return fade(norm(body + click, 0.85), 0.001, 0.02)

def scribble():
    d = 0.95; t = tt(d); x = sweep_noise(d, 1800, 3800, 1)
    x = x - sweep_noise(d, 300, 300, 1) * 0.0
    env = np.zeros_like(t)
    for s, e in ((0.0, 0.45), (0.45, 0.93)):
        m = (t >= s) & (t < e); u = (t[m]-s)/(e-s)
        env[m] = np.sin(np.pi*u) ** 0.6 * (0.65 + 0.35*np.sin(2*np.pi*20*t[m]))
    return fade(norm(x*env, 0.85))

def success():
    d = 1.0; t = tt(d); y = np.zeros_like(t)
    for k, (f, off) in enumerate(((659.3, 0.0), (830.6, 0.09), (987.8, 0.18))):
        m = t >= off; tt_ = t[m]-off
        y[m] += (np.sin(2*np.pi*f*tt_) + 0.3*np.sin(2*np.pi*2*f*tt_)) * np.exp(-tt_*5.5)
    return fade(norm(y, 0.8), 0.002, 0.08)

def thud():
    d = 0.55; t = tt(d); f = 52 + 70*np.exp(-t*22)
    x = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*8)
    x += sweep_noise(d, 400, 400, 1) * np.exp(-t*30) * 2
    return fade(norm(x, 0.95), 0.001, 0.05)

def paper():
    # Satu gesekan kertas yang halus (tanpa "chopping" 35 Hz yang dulu terdengar seperti 2x krek-krek).
    d = 0.5; t = tt(d)
    x = sweep_noise(d, 1100, 3200, 1)
    env = np.minimum(t / 0.06, 1.0) ** 1.5 * np.exp(-t * 7.5)      # attack cepat, lalu meluruh
    env *= 0.85 + 0.15 * np.sin(2 * np.pi * 9 * t + 1.0)            # tekstur halus, bukan pulsa keras
    return fade(norm(x * env, 0.7), 0.004, 0.08)

def shimmer():
    d = 1.1; t = tt(d); y = np.zeros_like(t)
    for f in (2093, 2637, 3136, 3951):
        y += np.sin(2*np.pi*f*t) * (0.6 + 0.4*np.sin(2*np.pi*(5+f/1000)*t))
    return fade(norm(y * np.exp(-t*3.2), 0.6), 0.01, 0.2)

def save(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(OUT, "sfx", name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x*32767).astype(np.int16).tobytes())

for name, fn in {
    "whoosh-up.wav": lambda: whoosh(0.8, True), "whoosh-down.wav": lambda: whoosh(0.7, False),
    "swipe.wav": lambda: whoosh(0.28, True, 600, 6000), "pop.wav": pop, "tick.wav": tick,
    "tap.wav": tap, "scribble.wav": scribble, "success.wav": success, "thud.wav": thud,
    "paper.wav": paper, "shimmer.wav": shimmer,
}.items():
    save(name, fn())

# ---------- Musik latar (Am-F-C-G, 104 bpm, 41 detik) ----------
bpm = 104; beat = 60/bpm; bars = 18; total = bars*4*beat
mt = tt(total); mix = np.zeros_like(mt)
chords = [(45, [57, 64, 69, 72]), (41, [53, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [50, 55, 59, 62])]
mf = lambda m: 440*2**((m-69)/12)
def note(f, d, a=0.01, dec=3.0, harm=(1, .5, .25)):
    t = tt(d); y = sum(h*np.sin(2*np.pi*f*(k+1)*t) for k, h in enumerate(harm))
    return y * np.minimum(t/a, 1) * np.exp(-t*dec)
def put(buf, x, at):
    i = int(at*SR); j = min(len(buf), i+len(x))
    if i < len(buf): buf[i:j] += x[:j-i]
for b in range(bars):
    root, ch = chords[b % 4]; t0 = b*4*beat
    for m in ch:  # pad
        t = tt(4*beat); pad = (np.sin(2*np.pi*mf(m)*t) + 0.4*np.sin(2*np.pi*mf(m)*1.003*t)) * np.minimum(t/0.8, 1) * np.minimum((4*beat-t)/0.6, 1)
        put(mix, pad*0.09, t0)
    for h in range(2):  # bass
        put(mix, note(mf(root), 2*beat, 0.01, 1.6, (1, .3))*0.34, t0 + h*2*beat)
    for k in range(8):  # arp 8th
        m = ch[[0, 1, 2, 3, 2, 1, 3, 2][k]] + 12
        put(mix, note(mf(m), beat, 0.004, 7, (1, .35, .15))*0.12, t0 + k*beat/2)
    if t0 >= 8.4:  # kick + hat setelah intro
        for q in range(4):
            tk = tt(0.25); kick = np.sin(2*np.pi*np.cumsum(48+90*np.exp(-tk*28))/SR) * np.exp(-tk*11)
            put(mix, kick*0.42, t0 + q*beat)
            hat = rng.standard_normal(int(SR*0.05)) * np.exp(-tt(0.05)*90)
            put(mix, np.diff(hat, prepend=0)*0.11, t0 + q*beat + beat/2)
mix *= np.minimum(mt/0.8, 1) * np.minimum((total-mt)/2.0, 1)
mix = norm(mix, 0.8)
with wave.open("/tmp/bed.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix*32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/bed.wav", "-b:a", "192k", os.path.join(OUT, "music", "bed.mp3")], check=True)

# placeholder VO senyap (ditimpa oleh scripts/gen-voice.py)
for i in range(1, 11):
    p = os.path.join(OUT, "voice", f"vo-{i:02d}.mp3")
    if not os.path.exists(p):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "1", "-b:a", "64k", p], check=True)
print("OK", total)
