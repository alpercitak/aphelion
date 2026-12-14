import type { LiveState, SceneParams, StateRef } from '../types';

export const SCENE_PARAMS = {
  polarization: 'circular',
  theta: 30,
  phi: 120,
  psi: 0,
  // GW150914
  chirpMass: 28,
  distance: 410,
  pattern: true,
  testRing: true,
  starField: true,
} satisfies SceneParams;

export const MPC_IN_M = 3.0857e22;
export const LIGO_ARM_M = 4000;
/** Signal frequency where the trace starts (Hz). */
export const START_FREQUENCY = 30;

// --- Display ---
export const MAX_FRAME_DT = 1 / 20;
export const LIVE_REFRESH_FRAMES = 6;
/** Seconds of screen time for the inspiral, then the pause before it repeats. */
export const SIGNAL_DURATION = 14;
export const SIGNAL_GAP = 2;
/** Strain that stretches an arm by STRETCH of its length. */
export const REFERENCE_STRAIN = 2e-21;
export const STRETCH = 0.1;
export const ARM_LENGTH = 10;
export const PATTERN_RADIUS = 8;
export const SOURCE_DISTANCE = 16;
export const RING_DISTANCE = 11;
export const RING_RADIUS = 1.6;
export const RING_POINTS = 32;
export const TRACE_SAMPLES = 1200;
export const TRACE_WIDTH = 28;
export const TRACE_Y = -8;
export const TRACE_SCALE = 1.5;
export const BEAM_COLOR = 0xff4060;
export const MIRROR_COLOR = 0xc0c8d8;
export const SOURCE_COLOR = 0xb080ff;
export const TRACE_COLOR = 0x60d0ff;

export const INITIAL_STATE: StateRef = { t: 0, frame: 0 };
export const INITIAL_LIVE: LiveState = { frequency: 0, strain: 0, timeLeft: 0 };
