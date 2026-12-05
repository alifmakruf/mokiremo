// =============================================================================
// TIMELINE (semua dalam DETIK; frame = detik * fps dihitung di komponen)
// =============================================================================
export const DURATION_SEC = 41.5; // 41.5 dtk = 2490 frame @60fps; musik bed.mp3 panjangnya 41.5 dtk

export const INTRO_END = 9.3; // scene 1 selesai (fade out)
export const TABLET_IN = 8.9; // tablet mulai naik dari bawah
export const TABLET_OUT = 32.0; // tablet + teks geser turun & fade
export const OUTRO_IN = 32.6;
/** Waktu kubus brand muncul (acuan semua animasi outro). Dimajukan 0.3 dtk agar tidak ada layar kosong. */
export const OUTRO_T = 32.65;

/** Waktu mulai tiap halaman UI di tablet. */
export const SCREEN_START = [9.8, 14.0, 17.6, 21.2, 24.4, 28.2] as const;

/** Waktu sentuhan jari (detik). */
export const TAP = {
  login: 13.4,
  dash: 17.0,
  order: 20.6,
  search: 23.8,
  plus1: 25.9,
  plus2: 26.4,
  plus3: 26.9,
  next: 27.7,
  confirm: 31.3,
} as const;

/** Jalur jari di koordinat layar tablet 1366x896. t = waktu tiba. */
export const WAYPOINTS: {t: number; x: number; y: number}[] = [
  {t: 12.3, x: 1260, y: 1000},
  {t: 13.32, x: 965, y: 543},
  {t: 15.2, x: 230, y: 330},
  {t: 15.9, x: 620, y: 330},
  {t: 16.92, x: 1095, y: 548},
  {t: 18.4, x: 210, y: 305},
  {t: 20.52, x: 473, y: 494},
  {t: 22.3, x: 190, y: 227},
  {t: 23.72, x: 654, y: 570},
  {t: 25.82, x: 1271, y: 383},
  {t: 26.32, x: 1271, y: 383},
  {t: 26.82, x: 1271, y: 383},
  {t: 27.62, x: 1180, y: 792},
  {t: 29.7, x: 330, y: 600},
  {t: 30.4, x: 1060, y: 300},
  {t: 31.22, x: 1069, y: 808},
];

export const TAPS = [
  {t: TAP.login, x: 965, y: 543},
  {t: TAP.dash, x: 1095, y: 548},
  {t: TAP.order, x: 473, y: 494},
  {t: TAP.search, x: 654, y: 570},
  {t: TAP.plus1, x: 1271, y: 383},
  {t: TAP.plus2, x: 1271, y: 383},
  {t: TAP.plus3, x: 1271, y: 383},
  {t: TAP.next, x: 1180, y: 792},
  {t: TAP.confirm, x: 1069, y: 808},
];

/** Caption fitur di samping tablet. */
export const CAPTIONS = [
  {
    at: 9.6,
    tag: "POS UNTUK SALES",
    title: "Kenalkan POS Sales",
    desc: "Login sekali, langsung siap bekerja.",
    pill: "Tanpa ribet",
  },
  {
    at: 14.2,
    tag: "DASHBOARD",
    title: "Semua Angka, Satu Layar",
    desc: "Transaksi, target mingguan, dan pendapatan.",
    pill: "Realtime",
  },
  {
    at: 17.8,
    tag: "PESANAN BARU",
    title: "Pesanan Rapi & Terstruktur",
    desc: "Data customer dan barang tercatat sejak awal.",
    pill: "Tanpa nota kertas",
  },
  {
    at: 21.4,
    tag: "CARI BARANG",
    title: "Temukan Barang Kilat",
    desc: "Cari lewat nama, barcode, atau kode.",
    pill: "Pencarian cepat",
  },
  {
    at: 24.6,
    tag: "STOK REALTIME",
    title: "Stok Semua Cabang",
    desc: "Lihat stok toko & cabang, pilih varian sekali sentuh.",
    pill: "Stok akurat",
  },
  {
    at: 28.4,
    tag: "KONFIRMASI",
    title: "Tanpa Input Ulang",
    desc: "Pesanan langsung diterima kasir. Rapi dan akurat.",
    pill: "Kasir langsung tahu",
  },
] as const;

/**
 * Voice-over: SATU KALIMAT = SATU KLIP (file di public/voice).
 *  at   : waktu mulai yang diinginkan (detik)
 *  max  : durasi maksimum klip (dipakai gen-voice.py untuk mempercepat <= x1.15 bila perlu)
 *  est  : perkiraan durasi sebelum audio asli dibuat (dipakai kalau belum menjalankan gen-voice.py)
 *  text : teks yang diucapkan (dibaca oleh scripts/gen-voice.py, JANGAN ubah format satu baris per klip)
 * Jeda minimal antar klip dijaga otomatis oleh voice.ts (MIN_GAP) memakai durasi asli dari voice-durations.ts.
 */
export const VOICE = [
  {id: "vo-01", at: 0.9, max: 4.8, est: 4.5, text: "Masih menggunakan nota penjualan sebagai bukti pemesanan barang?"},
  {id: "vo-02", at: 6.6, max: 1.5, est: 1.1, text: "Ribet banget."},
  {id: "vo-03", at: 9.2, max: 2.6, est: 2.5, text: "Kenalkan, aplikasi POS untuk sales."},
  {id: "vo-04", at: 12.2, max: 2.6, est: 2.5, text: "Login sekali, langsung siap bekerja."},
  {id: "vo-05", at: 15.2, max: 2.7, est: 2.6, text: "Pantau semua angka dalam satu layar."},
  {id: "vo-06", at: 18.3, max: 2.4, est: 2.3, text: "Pesanan tercatat rapi sejak awal."},
  {id: "vo-07", at: 21.6, max: 2.6, est: 2.5, text: "Cari barang lewat nama atau barcode."},
  {id: "vo-08", at: 24.9, max: 2.7, est: 2.5, text: "Stok semua cabang langsung terlihat."},
  {id: "vo-09", at: 28.7, max: 2.7, est: 2.6, text: "Konfirmasi, dan kasir langsung menerima."},
  {id: "vo-10", at: 33.1, max: 4.2, est: 3.9, text: "Upgrade sistem tokomu, agar lebih terstruktur dan jelas."},
  {id: "vo-11", at: 37.8, max: 2.6, est: 2.3, text: "Hubungi kami di website berikut."},
] as const;

/** Jeda minimal (detik) antar klip voice-over. */
export const VO_MIN_GAP = 0.4;

/**
 * Sound effect: waktu, file, volume relatif.
 * Aturan: satu kejadian visual = SATU suara. Jangan menaruh file yang sama (atau suara yang mirip)
 * kurang dari ~0.6 dtk satu sama lain, karena terdengar seperti terplay 2 kali.
 */
export const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0.2, file: "paper.wav", vol: 0.7}, // nota naik
  {at: 4.4, file: "scribble.wav", vol: 0.85}, // coretan silang (2 goresan sudah ada di dalam file)
  {at: 5.9, file: "swipe.wav", vol: 0.6}, // grup naik
  {at: 6.62, file: "thud.wav", vol: 0.8}, // "Ribettt"
  {at: 8.6, file: "whoosh-up.wav", vol: 0.8}, // tablet naik (SATU kali; sebelumnya 8.45 + 8.9)
  {at: 9.7, file: "pop.wav", vol: 0.45}, // caption pertama
  ...TAPS.map((tp) => ({at: tp.t, file: "tap.wav", vol: 0.7})),
  ...SCREEN_START.slice(1).map((s) => ({at: s, file: "swipe.wav", vol: 0.55})), // pergantian halaman (tanpa pop tambahan)
  {at: 31.55, file: "success.wav", vol: 0.9}, // 0.25 dtk setelah tap konfirmasi
  {at: 32.0, file: "whoosh-down.wav", vol: 0.8}, // tablet turun
  {at: OUTRO_T + 0.05, file: "thud.wav", vol: 0.9}, // kubus muncul
  {at: OUTRO_T + 0.3, file: "shimmer.wav", vol: 0.5},
  {at: OUTRO_T + 3.4, file: "pop.wav", vol: 0.6}, // CTA
];

/** Durasi nyata tiap file SFX (detik) -> dipakai agar jendela Sequence pas, bukan 2 dtk untuk semua. */
export const SFX_LEN: Record<string, number> = {
  "paper.wav": 0.5,
  "scribble.wav": 0.95,
  "swipe.wav": 0.28,
  "thud.wav": 0.55,
  "whoosh-up.wav": 0.8,
  "whoosh-down.wav": 0.7,
  "pop.wav": 0.14,
  "tap.wav": 0.16,
  "success.wav": 1.0,
  "shimmer.wav": 1.1,
};
