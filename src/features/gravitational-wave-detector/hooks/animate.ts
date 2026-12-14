import type { RefObject } from 'react';
import { useSceneAnimation } from '@/hooks/scene-animation';
import type { SceneRefType } from '@/types';
import {
  ARM_LENGTH,
  LIVE_REFRESH_FRAMES,
  MAX_FRAME_DT,
  REFERENCE_STRAIN,
  RING_DISTANCE,
  RING_POINTS,
  RING_RADIUS,
  SIGNAL_DURATION,
  SIGNAL_GAP,
  STRETCH,
  TRACE_SCALE,
  TRACE_WIDTH,
  TRACE_Y,
} from '../constants';
import type { Arm, LiveState, SceneParams, SceneRef, StateRef } from '../types';
import { antennaFactors, armStrain, waveAt, waveBasis } from '../utils/physics';

const basis = waveBasis({ theta: 0, phi: 0, psi: 0 });

const stretchArm = ({ beam, mirror }: Arm, axis: 'x' | 'z', strain: number) => {
  const length = ARM_LENGTH * (1 + STRETCH * (strain / REFERENCE_STRAIN));
  beam.scale[axis] = length;
  mirror.position[axis] = length;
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
    const params = paramsRef.current;
    const state = stateRef.current;
    core.orbit.updateCamera(core.camera);

    state.t = (state.t + Math.min(delta, MAX_FRAME_DT)) % (SIGNAL_DURATION + SIGNAL_GAP);
    const wave = waveAt(state.t, params);
    const { n, p, q } = waveBasis(params, basis);
    const antenna = antennaFactors(p, q);
    const strain = antenna.plus * wave.plus + antenna.cross * wave.cross;

    const arms = armStrain(wave.plus, wave.cross, p, q);
    stretchArm(entities.arms.x, 'x', arms.x);
    stretchArm(entities.arms.z, 'z', arms.z);
    entities.output.material.opacity = Math.min(1, Math.abs(strain) / REFERENCE_STRAIN);

    // Each test mass moves by δx_i = ½ h_ij x_j within the wave plane
    const k = STRETCH / REFERENCE_STRAIN;
    for (let i = 0; i < RING_POINTS; i++) {
      const angle = (i / RING_POINTS) * Math.PI * 2;
      const a = Math.cos(angle);
      const b = Math.sin(angle);
      // Exaggerated twice as much as the arms: the ring is small
      const u = RING_RADIUS * (a + k * (wave.plus * a + wave.cross * b));
      const v = RING_RADIUS * (b + k * (wave.cross * a - wave.plus * b));
      entities.ringPositions.setXYZ(
        i,
        n.x * RING_DISTANCE + p.x * u + q.x * v,
        n.y * RING_DISTANCE + p.y * u + q.y * v,
        n.z * RING_DISTANCE + p.z * u + q.z * v,
      );
    }
    entities.ringPositions.needsUpdate = true;

    const progress = Math.min(state.t / SIGNAL_DURATION, 1);
    entities.cursor.position.set(
      (progress - 0.5) * TRACE_WIDTH,
      TRACE_Y + (strain / REFERENCE_STRAIN) * TRACE_SCALE,
      0,
    );

    state.frame++;
    if (state.frame % LIVE_REFRESH_FRAMES === 0) {
      setLive({ frequency: wave.frequency, strain, timeLeft: wave.timeLeft });
    }
    core.renderer.render(core.scene, core.camera);
  });
};
