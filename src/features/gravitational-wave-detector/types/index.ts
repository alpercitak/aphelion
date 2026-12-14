import type {
  BufferAttribute,
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
} from 'three';
import type { BaseSceneRef } from '@/types';

export type Polarization = 'plus' | 'cross' | 'circular';

export type SceneParams = {
  polarization: Polarization;
  theta: number;
  phi: number;
  psi: number;
  chirpMass: number;
  distance: number;
  pattern: boolean;
  testRing: boolean;
  starField: boolean;
};

/** One arm: a beam from the splitter to its end mirror. */
export interface Arm {
  beam: Line<BufferGeometry, LineBasicMaterial>;
  mirror: Mesh;
}

export interface SceneRef extends BaseSceneRef {
  entities: {
    arms: { x: Arm; z: Arm };
    output: Mesh<BufferGeometry, MeshBasicMaterial>;
    pattern: Mesh;
    source: Group;
    ring: Points<BufferGeometry, PointsMaterial>;
    ringPositions: BufferAttribute;
    trace: Line<BufferGeometry, LineBasicMaterial>;
    cursor: Mesh;
  };
}

export interface StateRef {
  /** Display time within the looping signal, in seconds. */
  t: number;
  frame: number;
}

export interface LiveState {
  /** Gravitational-wave frequency (Hz); zero between signals. */
  frequency: number;
  /** Detector strain F₊h₊ + F×h×. */
  strain: number;
  /** Real time left until the last stable orbit (s). */
  timeLeft: number;
}
