import type { LiveState, SceneParams, StateRef } from '../types';

export const SCENE_PARAMS = {
  // Gravity Probe B
  altitude: 642,
  spin: 1,
  magnification: 5,
  timeRate: 0.1,
  dragField: true,
  trail: true,
  starField: true,
} as const satisfies SceneParams;

// --- Earth (SI) ---
export const EARTH_GM = 3.986004e14;
export const EARTH_RADIUS_M = 6.378e6;
export const EARTH_ANGULAR_MOMENTUM = 5.86e33;
export const SECONDS_PER_YEAR = 3.156e7;
export const MAS_PER_RAD = (180 / Math.PI) * 3.6e6;

// --- Gravity Probe B (Everitt et al. 2011), mas/yr ---
export const GPB_GEODETIC = { measured: '6601.8 ± 18.3', predicted: '6606.1' };
export const GPB_FRAME_DRAGGING = { measured: '37.2 ± 7.2', predicted: '39.2' };

// --- Display ---
export const MAX_FRAME_DT = 1 / 20;
export const LIVE_REFRESH_FRAMES = 10;
export const PLANET_RADIUS = 4;
/** Seconds per displayed orbit just above the surface. */
export const ORBIT_DISPLAY_PERIOD = 8;
/** Display radians per second of Earth's rotation at spin 1. */
export const PLANET_SPIN_RATE = 0.25;
export const ARROW_LENGTH = 2.5;
export const TRAIL_POINTS = 600;
export const GYRO_COLOR = 0xffd070;
export const GUIDE_COLOR = 0x6a8aff;
export const ORBIT_COLOR = 0x2a4a6a;
export const FIELD_COLOR = 0x3ac0a0;
export const FIELD_RADII = [5.5, 8] as const;
export const FIELD_LATITUDES = [-60, -30, 0, 30, 60] as const;
export const FIELD_MERIDIANS = 8;
export const FIELD_ARROW_LENGTH = 1.6;
export const GUIDE_STAR_DISTANCE = 40;

export const INITIAL_STATE: StateRef = { years: 0, phase: 0, frame: 0 };
export const INITIAL_LIVE: LiveState = { years: 0 };
