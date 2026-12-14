import type { RefObject } from 'react';
import { Vector3 } from 'three';
import { useSceneAnimation } from '@/hooks/scene-animation';
import type { SceneRefType } from '@/types';
import {
  ARROW_LENGTH,
  EARTH_RADIUS_M,
  LIVE_REFRESH_FRAMES,
  MAX_FRAME_DT,
  ORBIT_DISPLAY_PERIOD,
  PLANET_RADIUS,
  PLANET_SPIN_RATE,
  TRAIL_POINTS,
} from '../constants';
import type { Gyroscope, LiveState, SceneParams, SceneRef, StateRef } from '../types';
import { frameDragRate, geodeticRate, orbitRadius } from '../utils/physics';

const axis = new Vector3();

const pushTrail = (gyro: Gyroscope, tip: Vector3) => {
  const { trailPositions } = gyro;
  if (gyro.trailCount === TRAIL_POINTS) {
    trailPositions.array.copyWithin(0, 3);
    gyro.trailCount--;
  }
  trailPositions.setXYZ(gyro.trailCount, tip.x, tip.y, tip.z);
  gyro.trailCount++;
  trailPositions.needsUpdate = true;
  gyro.trail.geometry.setDrawRange(0, gyro.trailCount);
};

export const useAnimate = (
  sceneRef: SceneRefType<SceneRef>,
  paramsRef: RefObject<SceneParams>,
  stateRef: RefObject<StateRef>,
  setLive: (live: LiveState) => void,
) => {
  useSceneAnimation((_time, delta) => {
    const refs = sceneRef.current;
    if (!refs) {
      return;
    }
    const { core, entities } = refs;
    const { altitude, spin, magnification, timeRate } = paramsRef.current;
    const state = stateRef.current;
    core.orbit.updateCamera(core.camera);

    const dt = Math.min(delta, MAX_FRAME_DT);
    const r = orbitRadius(altitude);
    const ratio = r / EARTH_RADIUS_M;
    state.years += timeRate * dt;
    state.phase += ((Math.PI * 2) / ORBIT_DISPLAY_PERIOD) * ratio ** -1.5 * dt;
    entities.planet.rotation.y += PLANET_SPIN_RATE * spin * dt;

    const { gyro } = entities;
    const radius = PLANET_RADIUS * ratio;
    gyro.satellite.position.set(radius * Math.cos(state.phase), radius * Math.sin(state.phase), 0);

    // Geodetic drift tilts the axis in the orbit plane (x–y), frame dragging turns it about the spin axis
    const scale = 10 ** magnification * state.years;
    const north = geodeticRate(r) * scale;
    const east = frameDragRate(r, spin) * scale;
    axis.set(Math.cos(north) * Math.cos(east), Math.sin(north), -Math.cos(north) * Math.sin(east));
    gyro.arrow.setDirection(axis);
    pushTrail(gyro, axis.multiplyScalar(ARROW_LENGTH));

    state.frame++;
    if (state.frame % LIVE_REFRESH_FRAMES === 0) {
      setLive({ years: state.years });
    }
    core.renderer.render(core.scene, core.camera);
  });
};
