import {Easing, interpolate, spring} from 'remotion';

export const clampOpts = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Progres 0..1 antara dua frame dengan easing. */
export const prog = (
  frame: number,
  from: number,
  to: number,
  easing: (t: number) => number = easeOut,
) => interpolate(frame, [from, to], [0, 1], {...clampOpts, easing});

/** Spring membal (untuk pop-in). */
export const pop = (frame: number, fps: number, delay = 0, damping = 13) =>
  spring({
    frame: frame - delay,
    fps,
    config: {damping, mass: 0.7, stiffness: 120},
  });

/** Spring halus tanpa membal. */
export const smooth = (frame: number, fps: number, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 200}});
