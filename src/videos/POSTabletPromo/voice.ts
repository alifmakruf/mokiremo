import {VOICE, VO_MIN_GAP} from "./timeline";
import {VOICE_DURATIONS} from "./voice-durations";

export type VoiceSlot = {id: string; start: number; dur: number; end: number};

/**
 * Jadwal voice-over. Tiap klip mulai di `at`, tetapi tidak boleh kurang dari VO_MIN_GAP
 * setelah klip sebelumnya selesai -> selalu ada jeda antar kalimat, tidak pernah menumpuk.
 */
export const VOICE_SCHEDULE: VoiceSlot[] = (() => {
  let prevEnd = -Infinity;
  return VOICE.map((v) => {
    const dur = VOICE_DURATIONS[v.id] ?? v.est;
    const start = Math.max(v.at, prevEnd + VO_MIN_GAP);
    prevEnd = start + dur;
    return {id: v.id, start, dur, end: prevEnd};
  });
})();
