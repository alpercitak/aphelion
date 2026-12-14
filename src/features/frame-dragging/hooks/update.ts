import { type RefObject, useEffect } from 'react';
import type { SceneRefType } from '@/types';
import { EARTH_RADIUS_M, INITIAL_LIVE, PLANET_RADIUS } from '../constants';
import type { LiveState, SceneParams, SceneRef, StateRef } from '../types';
import { orbitRadius } from '../utils/physics';

export const useUpdate = (
  sceneRef: SceneRefType<SceneRef>,
  stateRef: RefObject<StateRef>,
  params: SceneParams,
  run: number,
  setLive: (live: LiveState) => void,
) => {
  const { altitude, spin, magnification, dragField, trail, starField } = params;

  useEffect(() => {
    sceneRef.current?.entities.orbitLine.scale.setScalar((PLANET_RADIUS * orbitRadius(altitude)) / EARTH_RADIUS_M);
  }, [altitude, sceneRef]);

  // Anything that changes the drift rates restarts the mission
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` is the reset trigger
  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) {
      return;
    }
    stateRef.current.years = 0;
    const { gyro } = refs.entities;
    gyro.trailCount = 0;
    gyro.trail.geometry.setDrawRange(0, 0);
    setLive(INITIAL_LIVE);
  }, [altitude, spin, magnification, run, sceneRef, stateRef, setLive]);

  const spinSign = Math.sign(spin);
  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) {
      return;
    }
    // The field arrows are built for a spin along +y; a negative scale reverses each in place
    for (const arrow of refs.entities.field.children) {
      arrow.scale.setScalar(spinSign || 1);
    }
    refs.entities.field.visible = dragField && spinSign !== 0;
    refs.entities.gyro.trail.visible = trail;
    refs.core.stars.visible = starField;
  }, [dragField, spinSign, trail, starField, sceneRef]);
};
