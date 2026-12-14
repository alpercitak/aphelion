import {
  ArrowHelper,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import {
  ARROW_LENGTH,
  FIELD_ARROW_LENGTH,
  FIELD_COLOR,
  FIELD_LATITUDES,
  FIELD_MERIDIANS,
  FIELD_RADII,
  GUIDE_COLOR,
  GUIDE_STAR_DISTANCE,
  GYRO_COLOR,
  ORBIT_COLOR,
  PLANET_RADIUS,
  TRAIL_POINTS,
} from '../constants';
import type { Gyroscope } from '../types';

const X_AXIS = new Vector3(1, 0, 0);

export const createPlanet = () => {
  const planet = new Mesh(new SphereGeometry(PLANET_RADIUS, 48, 32), new MeshBasicMaterial({ color: 0x061428 }));
  planet.add(
    new Mesh(
      new SphereGeometry(PLANET_RADIUS * 1.003, 24, 16),
      new MeshBasicMaterial({ color: 0x2f6fb0, wireframe: true, transparent: true, opacity: 0.35 }),
    ),
  );
  return planet;
};

/** Unit circle in the x–y plane (a polar orbit); scaled to the orbit radius. */
export const createOrbitLine = () => {
  const points = Array.from({ length: 128 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new Vector3(Math.cos(a), Math.sin(a), 0);
  });
  return new LineLoop(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color: ORBIT_COLOR }));
};

/** Direction and strength of frame rotation at unit position n, for spin +y: 3(Ĵ·r̂)r̂ − Ĵ. */
export const dragDirection = (n: Vector3, target: Vector3) => {
  target.copy(n).multiplyScalar(3 * n.y);
  target.y -= 1;
  return target;
};

/**
 * Arrows along the direction of local frame rotation.
 * Length falls off more gently than 1/r³ so the outer shell stays visible.
 */
export const createDragField = () => {
  const field = new Group();
  const arrows: Array<ArrowHelper> = [];
  for (const radius of FIELD_RADII) {
    for (const latitude of FIELD_LATITUDES) {
      for (let k = 0; k < FIELD_MERIDIANS; k++) {
        const lat = (latitude * Math.PI) / 180;
        const lon = (k / FIELD_MERIDIANS) * Math.PI * 2;
        const n = new Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
        const direction = dragDirection(n, new Vector3());
        const length = (FIELD_ARROW_LENGTH * direction.length() * FIELD_RADII[0]) / radius / 2;
        const arrow = new ArrowHelper(
          direction.normalize(),
          n.multiplyScalar(radius),
          length,
          FIELD_COLOR,
          length * 0.35,
          length * 0.2,
        );
        arrows.push(arrow);
        field.add(arrow);
      }
    }
  }
  return { field, fieldArrows: arrows };
};

/** Satellite with its gyroscope axis, a ghost axis fixed on the guide star and the path of the axis tip. */
export const createGyroscope = (): Gyroscope => {
  const satellite = new Group();
  const body = new Mesh(new BoxGeometry(0.4, 0.4, 0.4), new MeshBasicMaterial({ color: 0xc0c8d8 }));
  const origin = new Vector3();
  const guide = new ArrowHelper(X_AXIS, origin, ARROW_LENGTH, GUIDE_COLOR, 0.3, 0.15);
  const arrow = new ArrowHelper(X_AXIS, origin, ARROW_LENGTH, GYRO_COLOR, 0.45, 0.25);

  const trailPositions = new BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3).setUsage(DynamicDrawUsage);
  const trail = new Line(
    new BufferGeometry().setAttribute('position', trailPositions),
    new LineBasicMaterial({ color: GYRO_COLOR, transparent: true, opacity: 0.6 }),
  );
  trail.geometry.setDrawRange(0, 0);
  trail.frustumCulled = false;

  satellite.add(body, guide, arrow, trail);
  return { satellite, arrow, trail, trailPositions, trailCount: 0 };
};

export const createGuideStar = () => {
  const star = new Mesh(new SphereGeometry(0.25, 16, 12), new MeshBasicMaterial({ color: GUIDE_COLOR }));
  star.position.x = GUIDE_STAR_DISTANCE;
  return star;
};
