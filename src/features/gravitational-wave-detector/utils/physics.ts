import { Vector3 } from 'three';
import { GRAVITATIONAL_CONSTANT, SOLAR_MASS_KG, SPEED_OF_LIGHT } from '@/utils/physics';
import { MPC_IN_M, SIGNAL_DURATION, START_FREQUENCY } from '../constants';
import type { Polarization, SceneParams } from '../types';

/** GM/c³ of one solar mass, in seconds. */
const SOLAR_TIME = (GRAVITATIONAL_CONSTANT * SOLAR_MASS_KG) / SPEED_OF_LIGHT ** 3;

/** Newtonian time to coalescence from gravitational-wave frequency f. */
export const timeAtFrequency = (f: number, chirpMass: number) =>
  (5 / 256) * (Math.PI * f) ** (-8 / 3) * (chirpMass * SOLAR_TIME) ** (-5 / 3);

export const frequencyAt = (tau: number, chirpMass: number) =>
  ((5 / (256 * tau)) ** (3 / 8) * (chirpMass * SOLAR_TIME) ** (-5 / 8)) / Math.PI;

/** Wave frequency at the last stable orbit of an equal-mass pair (M = 2^{6/5} 𝓜). */
export const iscoFrequency = (chirpMass: number) => 1 / (6 ** 1.5 * Math.PI * 2 ** 1.2 * chirpMass * SOLAR_TIME);

/** Peak-orientation strain amplitude h₀ = 4 (G𝓜/c²)^{5/3} (πf/c)^{2/3} / D. */
export const amplitude = (f: number, chirpMass: number, distanceMpc: number) =>
  (4 * (chirpMass * SOLAR_TIME) ** (5 / 3) * (Math.PI * f) ** (2 / 3)) / ((distanceMpc * MPC_IN_M) / SPEED_OF_LIGHT);

/** Seconds of the real signal, from START_FREQUENCY to the last stable orbit. */
export const signalSeconds = (chirpMass: number) =>
  timeAtFrequency(START_FREQUENCY, chirpMass) - timeAtFrequency(iscoFrequency(chirpMass), chirpMass);

export interface Wave {
  plus: number;
  cross: number;
  frequency: number;
  timeLeft: number;
}

/** h₊ and h× at display time t; zero in the gap after the inspiral. */
export const waveAt = (
  t: number,
  { chirpMass, distance, polarization }: Pick<SceneParams, 'chirpMass' | 'distance' | 'polarization'>,
): Wave => {
  if (t >= SIGNAL_DURATION) {
    return { plus: 0, cross: 0, frequency: 0, timeLeft: 0 };
  }
  const timeLeft = signalSeconds(chirpMass) * (1 - t / SIGNAL_DURATION);
  const tau = timeLeft + timeAtFrequency(iscoFrequency(chirpMass), chirpMass);
  const frequency = frequencyAt(tau, chirpMass);
  const h = amplitude(frequency, chirpMass, distance);
  const phase = -2 * (tau / (5 * chirpMass * SOLAR_TIME)) ** (5 / 8);
  const components: Record<Polarization, [number, number]> = {
    plus: [Math.cos(phase), 0],
    cross: [0, Math.cos(phase)],
    circular: [Math.cos(phase), Math.sin(phase)],
  };
  const [plus, cross] = components[polarization];
  return { plus: h * plus, cross: h * cross, frequency, timeLeft };
};

/**
 * Propagation basis in scene coordinates (arms along x and z, zenith along y).
 * `n` points to the source; `p` and `q` span the wave plane, rotated by ψ.
 */
export const waveBasis = (
  { theta, phi, psi }: Pick<SceneParams, 'theta' | 'phi' | 'psi'>,
  basis = { n: new Vector3(), p: new Vector3(), q: new Vector3() },
) => {
  const t = (theta * Math.PI) / 180;
  const f = (phi * Math.PI) / 180;
  const a = (psi * Math.PI) / 180;
  const { n, p, q } = basis;
  n.set(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f));
  const ex = Math.cos(t) * Math.cos(f);
  const ey = -Math.sin(t);
  const ez = Math.cos(t) * Math.sin(f);
  const gx = -Math.sin(f);
  const gz = Math.cos(f);
  p.set(ex * Math.cos(a) + gx * Math.sin(a), ey * Math.cos(a), ez * Math.cos(a) + gz * Math.sin(a));
  q.set(-ex * Math.sin(a) + gx * Math.cos(a), -ey * Math.sin(a), -ez * Math.sin(a) + gz * Math.cos(a));
  return basis;
};

/** Diagonal strain components h_xx and h_zz along the two arms. */
export const armStrain = (plus: number, cross: number, p: Vector3, q: Vector3) => ({
  x: plus * (p.x * p.x - q.x * q.x) + cross * 2 * p.x * q.x,
  z: plus * (p.z * p.z - q.z * q.z) + cross * 2 * p.z * q.z,
});

/** Antenna pattern F₊, F×: the response ½(h_xx − h_zz) to a unit wave of each polarization. */
export const antennaFactors = (p: Vector3, q: Vector3) => {
  const plus = armStrain(1, 0, p, q);
  const cross = armStrain(0, 1, p, q);
  return { plus: (plus.x - plus.z) / 2, cross: (cross.x - cross.z) / 2 };
};
