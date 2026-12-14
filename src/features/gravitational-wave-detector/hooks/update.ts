import { type RefObject, useEffect } from 'react';
import { Vector3 } from 'three';
import type { SceneRefType } from '@/types';
import { REFERENCE_STRAIN, SIGNAL_DURATION, TRACE_SAMPLES, TRACE_SCALE, TRACE_WIDTH, TRACE_Y } from '../constants';
import type { SceneParams, SceneRef, StateRef } from '../types';
import { antennaFactors, waveAt, waveBasis } from '../utils/physics';

const UP = new Vector3(0, 1, 0);

export const useUpdate = (
  sceneRef: SceneRefType<SceneRef>,
  stateRef: RefObject<StateRef>,
  params: SceneParams,
  run: number,
) => {
  const { polarization, theta, phi, psi, chirpMass, distance, pattern, testRing, starField } = params;

  useEffect(() => {
    sceneRef.current?.entities.source.quaternion.setFromUnitVectors(UP, waveBasis({ theta, phi, psi: 0 }).n);
  }, [theta, phi, sceneRef]);

  // The whole strain trace of the current source; a cursor runs along it
  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) {
      return;
    }
    const { p, q } = waveBasis({ theta, phi, psi });
    const antenna = antennaFactors(p, q);
    const positions = refs.entities.trace.geometry.getAttribute('position');
    for (let i = 0; i < TRACE_SAMPLES; i++) {
      const u = i / (TRACE_SAMPLES - 1);
      const wave = waveAt(u * SIGNAL_DURATION, { chirpMass, distance, polarization });
      const strain = antenna.plus * wave.plus + antenna.cross * wave.cross;
      positions.setXYZ(i, (u - 0.5) * TRACE_WIDTH, TRACE_Y + (strain / REFERENCE_STRAIN) * TRACE_SCALE, 0);
    }
    positions.needsUpdate = true;
  }, [polarization, theta, phi, psi, chirpMass, distance, sceneRef]);

  // A new source, or the button, restarts the inspiral
  // biome-ignore lint/correctness/useExhaustiveDependencies: these are the restart triggers
  useEffect(() => {
    stateRef.current.t = 0;
  }, [chirpMass, run, stateRef]);

  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) {
      return;
    }
    refs.entities.pattern.visible = pattern;
    refs.entities.ring.visible = testRing;
    refs.core.stars.visible = starField;
  }, [pattern, testRing, starField, sceneRef]);
};
