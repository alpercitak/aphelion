import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  DynamicDrawUsage,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import {
  ARM_LENGTH,
  BEAM_COLOR,
  MIRROR_COLOR,
  PATTERN_RADIUS,
  RING_POINTS,
  SOURCE_COLOR,
  SOURCE_DISTANCE,
  TRACE_COLOR,
  TRACE_SAMPLES,
} from '../constants';
import type { Arm } from '../types';
import { antennaFactors, waveBasis } from './physics';

/** A unit-length beam along +x or +z, scaled each frame to the arm's current length. */
export const createArm = (axis: 'x' | 'z'): Arm => {
  const end = new Vector3();
  end[axis] = 1;
  const beam = new Line(
    new BufferGeometry().setFromPoints([new Vector3(), end]),
    new LineBasicMaterial({ color: BEAM_COLOR }),
  );
  beam.scale.setScalar(ARM_LENGTH);
  const mirror = new Mesh(
    new CylinderGeometry(0.5, 0.5, 0.2, 24).rotateZ(Math.PI / 2),
    new MeshBasicMaterial({ color: MIRROR_COLOR }),
  );
  mirror.rotation.y = axis === 'x' ? 0 : Math.PI / 2;
  mirror.position[axis] = ARM_LENGTH;
  return { beam, mirror };
};

/** Laser, beam splitter and the photodetector port that lights up when the arms differ. */
export const createStation = () => {
  const station = new Group();
  const splitter = new Mesh(new BoxGeometry(0.15, 0.7, 0.7), new MeshBasicMaterial({ color: MIRROR_COLOR }));
  splitter.rotation.y = Math.PI / 4;
  const laser = new Mesh(new BoxGeometry(1.2, 0.6, 0.6), new MeshBasicMaterial({ color: 0x702030 }));
  laser.position.x = -2;
  const detector = new Mesh(new BoxGeometry(0.8, 0.6, 0.8), new MeshBasicMaterial({ color: 0x203050 }));
  detector.position.z = -2;
  const output = new Mesh(
    new CircleGeometry(0.35, 24).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: BEAM_COLOR, transparent: true, opacity: 0 }),
  );
  output.position.set(0, 0.31, -2);
  station.add(splitter, laser, detector, output);
  return { station, output };
};

/** Unpolarized sensitivity √(F₊² + F×²) as a surface over source directions. */
export const createPattern = () => {
  const geometry = new SphereGeometry(1, 48, 32);
  const positions = geometry.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < positions.count; i++) {
    v.fromBufferAttribute(positions, i).normalize();
    const theta = (Math.acos(v.y) * 180) / Math.PI;
    const phi = (Math.atan2(v.z, v.x) * 180) / Math.PI;
    const { p, q } = waveBasis({ theta, phi, psi: 0 });
    const { plus, cross } = antennaFactors(p, q);
    v.multiplyScalar(PATTERN_RADIUS * Math.hypot(plus, cross));
    positions.setXYZ(i, v.x, v.y, v.z);
  }
  return new Mesh(
    geometry,
    new MeshBasicMaterial({ color: 0x2a6a8a, wireframe: true, transparent: true, opacity: 0.15, depthWrite: false }),
  );
};

/** The source and its line of sight; the group's +y axis is pointed at the source. */
export const createSource = () => {
  const source = new Group();
  const marker = new Mesh(new SphereGeometry(0.4, 16, 12), new MeshBasicMaterial({ color: SOURCE_COLOR }));
  marker.position.y = SOURCE_DISTANCE;
  const sight = new Line(
    new BufferGeometry().setFromPoints([new Vector3(), marker.position]),
    new LineBasicMaterial({ color: SOURCE_COLOR, transparent: true, opacity: 0.35 }),
  );
  source.add(marker, sight);
  return source;
};

/** Free test masses on a circle in the wave plane. */
export const createRing = () => {
  const ringPositions = new BufferAttribute(new Float32Array(RING_POINTS * 3), 3).setUsage(DynamicDrawUsage);
  const ring = new Points(
    new BufferGeometry().setAttribute('position', ringPositions),
    new PointsMaterial({ color: SOURCE_COLOR, size: 0.22 }),
  );
  ring.frustumCulled = false;
  return { ring, ringPositions };
};

export const createTrace = () => {
  const trace = new Line(
    new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(TRACE_SAMPLES * 3), 3)),
    new LineBasicMaterial({ color: TRACE_COLOR }),
  );
  trace.frustumCulled = false;
  const cursor = new Mesh(new SphereGeometry(0.18, 12, 8), new MeshBasicMaterial({ color: 0xffffff }));
  return { trace, cursor };
};
