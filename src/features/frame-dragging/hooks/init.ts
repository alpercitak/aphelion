import { useEffect } from 'react';
import type { CanvasRefType, SceneRefType } from '@/types';
import { setupScene } from '@/utils/setup';
import type { SceneRef } from '../types';
import { createDragField, createGuideStar, createGyroscope, createOrbitLine, createPlanet } from '../utils/meshes';

export const useInit = (canvasRef: CanvasRefType, sceneRef: SceneRefType<SceneRef>) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const { renderer, scene, camera, orbit, stars, dispose } = setupScene({
      canvas,
      cameraPosition: [0, 8, 24],
      orbitOptions: { theta: 0.35, phi: 1.2, radius: 24, minRadius: 8, maxRadius: 60 },
    });

    const planet = createPlanet();
    const orbitLine = createOrbitLine();
    const { field, fieldArrows } = createDragField();
    const gyro = createGyroscope();
    scene.add(planet, orbitLine, field, gyro.satellite, createGuideStar());

    sceneRef.current = {
      core: { renderer, scene, camera, orbit, stars },
      entities: { planet, orbitLine, field, fieldArrows, gyro },
    };

    return dispose;
  }, [canvasRef, sceneRef]);
};
