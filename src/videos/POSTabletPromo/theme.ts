import type {SpringCfg} from "./helpers";

// Satu tema untuk semua scene (aturan A8). Palet: dasar gelap AMOLED-safe,
// 1 aksen utama (cyan, selaras tombol aplikasi) + 1 aksen pendukung (hijau kubus).
export const theme = {
  c: {
    bg: "#070D12",
    bg2: "#0D1820",
    panel: "#101D27",
    ink: "#E8ECF4",
    mute: "#93A4B5",
    line: "rgba(232,236,244,0.10)",
    accent: "#22B8D0",
    accent2: "#3DDC97",
    danger: "#F0455A",
    paper: "#F1EEE4",
    paperInk: "#2B3440",
    pen: "#1F3A8A",
    gold: "#F4C430",
  },
  // Konfigurasi spring bervariasi (aturan D1/D4)
  spring: {
    soft: {damping: 18, stiffness: 90, mass: 1},
    snappy: {damping: 14, stiffness: 170, mass: 0.8},
    bouncy: {damping: 9, stiffness: 140, mass: 0.9},
    heavy: {damping: 13, stiffness: 60, mass: 1.5},
    pop: {damping: 8, stiffness: 220, mass: 0.6},
    slow: {damping: 20, stiffness: 55, mass: 1.2},
  } satisfies Record<string, SpringCfg>,
  // Warna UI aplikasi (mockup tablet, mode terang)
  app: {
    bg: "#F7F9F8",
    card: "#FFFFFF",
    border: "#E3E8E6",
    ink: "#101828",
    mute: "#6B7280",
    dark: "#06302B",
    teal: "#22AEC6",
    red: "#D32F2F",
    yellow: "#FACC15",
    soft: "#F4F7F6",
  },
};
