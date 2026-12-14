import { GRAVITATIONAL_CONSTANT, SPEED_OF_LIGHT } from '@/utils/physics';
import { EARTH_ANGULAR_MOMENTUM, EARTH_GM, EARTH_RADIUS_M, SECONDS_PER_YEAR } from '../constants';

export const orbitRadius = (altitudeKm: number) => EARTH_RADIUS_M + altitudeKm * 1000;

/** Orbital period in minutes. */
export const orbitPeriod = (r: number) => (2 * Math.PI * Math.sqrt(r ** 3 / EARTH_GM)) / 60;

/** de Sitter precession of a gyroscope on a circular orbit, rad/yr: (3/2) (GM)^{3/2} / c² r^{5/2}. */
export const geodeticRate = (r: number) =>
  ((1.5 * EARTH_GM ** 1.5) / (SPEED_OF_LIGHT ** 2 * r ** 2.5)) * SECONDS_PER_YEAR;

/** Orbit-averaged Lense–Thirring precession on a polar orbit, rad/yr: G J / 2c² r³. */
export const frameDragRate = (r: number, spin: number) =>
  ((GRAVITATIONAL_CONSTANT * EARTH_ANGULAR_MOMENTUM * spin) / (2 * SPEED_OF_LIGHT ** 2 * r ** 3)) * SECONDS_PER_YEAR;
