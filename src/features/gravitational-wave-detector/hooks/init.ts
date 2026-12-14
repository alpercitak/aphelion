import { useEffect } from 'react';
import type { CanvasRefType, SceneRefType } from '@/types';
import { setupScene } from '@/utils/setup';
import type { SceneRef } from '../types';
import { createArm, createPattern, createRing, createSource, createStation, createTrace } from '../utils/meshes';

export const useInit = (canvasRef: CanvasRefType, sceneRef: SceneRefType<SceneRef>) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const { renderer, scene, camera, orbit, stars, dispose } = setupScene({
      canvas,
      cameraPosition: [0, 14, 28],
      orbitOptions: { theta: -0.35, phi: 1.15, radius: 34, minRadius: 10, maxRadius: 70 },
    });

    const arms = { x: createArm('x'), z: createArm('z') };
    const { station, output } = createStation();
    const pattern = createPattern();
    const source = createSource();
    const { ring, ringPositions } = createRing();
    const { trace, cursor } = createTrace();
    scene.add(station, pattern, source, ring, trace, cursor);
    scene.add(arms.x.beam, arms.x.mirror, arms.z.beam, arms.z.mirror);

    sceneRef.current = {
      core: { renderer, scene, camera, orbit, stars },
      entities: { arms, output, pattern, source, ring, ringPositions, trace, cursor },
    };

    return dispose;
  }, [canvasRef, sceneRef]);
};
