"""
Generate voice-over Bahasa Indonesia (Microsoft Edge TTS, gratis, butuh internet).

Pemakaian (dari root project Remotion):
    pip install edge-tts
    python scripts/gen-voice.py                          # suara pria (Ardi)
    python scripts/gen-voice.py --voice id-ID-GadisNeural   # suara wanita
    python scripts/gen-voice.py --rate -4%               # sedikit lebih santai

Yang dikerjakan skrip ini:
  1. Membaca daftar klip dari src/videos/POSTabletPromo/timeline.ts (VOICE) -> satu kalimat = satu klip.
  2. Membuat audio per klip, lalu MEMANGKAS hening di awal/akhir (supaya waktu mulai tepat dan
     jeda antar kalimat ditentukan oleh timeline, bukan oleh sisa hening TTS yang acak).
  3. Mempercepat klip HANYA bila lebih panjang dari `max`, dan paling cepat x1.15
     (dulu sampai x1.6 -> terdengar terburu-buru dan tanpa jeda).
  4. Menulis durasi nyata ke src/videos/POSTabletPromo/voice-durations.ts. Remotion memakainya untuk
     menjaga jeda minimal antar klip (VO_MIN_GAP) dan untuk ducking musik.
  5. Mencetak laporan: tiap klip mulai/selesai jam berapa, jeda ke klip berikutnya, dan peringatan
     bila ada klip yang kepanjangan.
"""
import argparse, asyncio, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIMELINE = os.path.join(ROOT, "src", "videos", "POSTabletPromo", "timeline.ts")
DURATIONS = os.path.join(ROOT, "src", "videos", "POSTabletPromo", "voice-durations.ts")
MAX_SPEEDUP = 1.15


def read_timeline():
    src = open(TIMELINE, encoding="utf-8").read()
    clips = []
    for m in re.finditer(
        r'\{id:\s*"(?P<id>[^"]+)",\s*at:\s*(?P<at>[\d.]+),\s*max:\s*(?P<max>[\d.]+),\s*est:\s*(?P<est>[\d.]+),\s*text:\s*"(?P<text>[^"]+)"\}',
        src,
    ):
        clips.append({"id": m["id"], "at": float(m["at"]), "max": float(m["max"]), "text": m["text"]})
    gap = re.search(r"VO_MIN_GAP\s*=\s*([\d.]+)", src)
    if not clips:
        sys.exit("Tidak menemukan VOICE di timeline.ts (format satu baris per klip harus dipertahankan).")
    return clips, float(gap.group(1)) if gap else 0.4


def duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path], text=True
    )
    return float(out.strip())


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


# Pangkas hening awal & akhir (balik -> pangkas -> balik).
TRIM = (
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,"
    "areverse,"
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,"
    "areverse"
)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="id-ID-ArdiNeural")
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--out", default=os.path.join(ROOT, "public", "voice"))
    args = ap.parse_args()

    try:
        import edge_tts
    except ImportError:
        sys.exit("Jalankan dulu: pip install edge-tts")

    clips, min_gap = read_timeline()
    os.makedirs(args.out, exist_ok=True)
    durs = {}
    for c in clips:
        cid = c["id"]
        raw = os.path.join(args.out, f"{cid}.raw.mp3")
        trimmed = os.path.join(args.out, f"{cid}.trim.wav")
        final = os.path.join(args.out, f"{cid}.mp3")

        await edge_tts.Communicate(c["text"], args.voice, rate=args.rate).save(raw)
        ff("-i", raw, "-af", TRIM, "-ar", "48000", "-ac", "1", trimmed)
        d = duration(trimmed)

        fade = lambda total: f"afade=t=in:st=0:d=0.02,afade=t=out:st={max(0.0, total - 0.06):.3f}:d=0.06"
        if d > c["max"]:
            ratio = min(d / c["max"], MAX_SPEEDUP)
            d2 = d / ratio
            ff("-i", trimmed, "-af", f"atempo={ratio:.3f},{fade(d2)}", "-ar", "48000", "-b:a", "192k", final)
            note = f"dipercepat x{ratio:.2f}" + ("  !! MASIH KEPANJANGAN, persingkat teksnya" if d2 > c["max"] + 0.05 else "")
        else:
            d2 = d
            ff("-i", trimmed, "-af", fade(d2), "-ar", "48000", "-b:a", "192k", final)
            note = "OK"
        durs[cid] = round(duration(final), 3)
        for tmp in (raw, trimmed):
            if os.path.exists(tmp):
                os.remove(tmp)
        print(f"{cid}: asli {d:.2f}s -> {durs[cid]:.2f}s (max {c['max']}s)  {note}")

    with open(DURATIONS, "w", encoding="utf-8") as f:
        f.write("// Dibuat otomatis oleh scripts/gen-voice.py (durasi nyata tiap klip, detik).\n")
        f.write("export const VOICE_DURATIONS: Record<string, number> = {\n")
        for k, v in durs.items():
            f.write(f'  "{k}": {v},\n')
        f.write("};\n")

    print("\nJadwal akhir (sama dengan rumus di voice.ts):")
    prev_end = -1e9
    for c in clips:
        start = max(c["at"], prev_end + min_gap)
        end = start + durs[c["id"]]
        shifted = f"  (digeser +{start - c['at']:.2f}s dari {c['at']}s)" if start - c["at"] > 0.01 else ""
        gap = f"{start - prev_end:.2f}s" if prev_end > -1e8 else "-"
        print(f"  {c['id']}  {start:6.2f} -> {end:6.2f}   jeda dari klip sebelumnya: {gap}{shifted}")
        prev_end = end
    print("\nSelesai. Voice-over siap; jalankan `npx remotion studio` untuk mengecek.")


asyncio.run(main())
