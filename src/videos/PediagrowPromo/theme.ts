import {loadFont as loadBaloo} from '@remotion/google-fonts/Baloo2';
import {loadFont as loadLato} from '@remotion/google-fonts/Lato';

// Font yang sama dengan aplikasi Flutter (Baloo 2 untuk logo/judul, Lato untuk isi)
const baloo = loadBaloo('normal', {weights: ['700', '800'], subsets: ['latin']});
const lato = loadLato('normal', {weights: ['400', '700', '900'], subsets: ['latin']});

export const FONT_DISPLAY = `${baloo.fontFamily}, 'Trebuchet MS', sans-serif`;
export const FONT_BODY = `${lato.fontFamily}, 'Segoe UI', Arial, sans-serif`;

export const VIDEO = {
  id: 'PediagrowPromo',
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 420, // 14 detik
} as const;

// Palet diambil dari kode aplikasi (splash_page, beranda_page, header_sky_illustration)
export const C = {
  primary: '#3985E7',
  pediaBlue: '#4B83D6',
  growGreen: '#3CC3A6',
  gold: '#FFC837',
  navy: '#1E3A8A',
  ink: '#1A2228',
  slate: '#1E293B',
  muted: '#8696A0',
  menuBg: '#ECF6FF',
  navBg: '#F2EDED',
  navActive: '#72A9F4',
  pegoPeriwinkle: '#91ADD2',
  pegoBlue: '#0D72F8',
  pegoSlate: '#2D3748',
} as const;

export const SKY_GRADIENT =
  'linear-gradient(180deg, #5BA4F5 0%, #4592F0 35%, #6DA7F4 60%, #B5D7FA 80%, #EAF3FD 92%, #FFFFFF 100%)';
