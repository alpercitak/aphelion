import type {
  ArrowHelper,
  BufferAttribute,
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  Mesh,
} from 'three';
import type { BaseSceneRef } from '@/types';

export type SceneParams = {
  altitude: number;
  spin: number;
  magnification: number;
  timeRate: number;
  dragField: boolean;
  trail: boolean;
  starField: boolean;
};

export interface Gyroscope {
  satellite: Group;
  arrow: ArrowHelper;
  trail: Line<BufferGeometry, LineBasicMaterial>;
  trailPositions: BufferAttribute;
  trailCount: number;
}

export interface SceneRef extends BaseSceneRef {
  entities: {
    planet: Mesh;
    orbitLine: LineLoop;
    field: Group;
    fieldArrows: Array<ArrowHelper>;
    gyro: Gyroscope;
  };
}

export interface StateRef {
  /** Mission time, in years. */
  years: number;
  /** Orbit phase of the satellite, from the equator. */
  phase: number;
  frame: number;
}

export interface LiveState {
  years: number;
}
