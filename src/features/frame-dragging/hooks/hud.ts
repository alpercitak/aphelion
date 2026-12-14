import { useMemo } from 'react';
import type { SceneLayoutHudProps } from '@/components/app/scene-layout';
import { GPB_FRAME_DRAGGING, GPB_GEODETIC, MAS_PER_RAD } from '../constants';
import type { LiveState, SceneParams } from '../types';
import { frameDragRate, geodeticRate, orbitPeriod, orbitRadius } from '../utils/physics';

const BASE_HUD_PROPS = {
  title: 'Frame Dragging',
  subtitle: 'GEODETIC · LENSE–THIRRING PRECESSION',
  hints: [
    { title: 'GEODETIC', values: ['Ω = 3(GM)^{3/2} / 2c²r^{5/2}'] },
    { title: 'FRAME DRAGGING', values: ['⟨Ω⟩ = GJ / 2c²r³'] },
  ],
  glossary: [
    {
      title: 'THE EFFECTS',
      items: [
        {
          term: 'GEODETIC PRECESSION',
          formula: 'Ω = (3/2) GM (r × v) / c² r³',
          def: 'A gyroscope carried around a mass through curved spacetime comes back tilted, even if the mass does not spin. Predicted by de Sitter in <em>1916</em>. Here it tips the axis within the orbit plane.',
        },
        {
          term: 'LENSE–THIRRING EFFECT',
          formula: 'Ω = G [3(J·r̂)r̂ − J] / c² r³',
          def: 'A spinning mass drags the surrounding spacetime with it (<em>1918</em>). Averaged over a polar orbit this turns the axis about the spin axis, at right angles to the geodetic drift.',
        },
        {
          term: 'GYROSCOPE',
          def: 'With no torque on it, its axis stays fixed relative to local spacetime. Any drift against a distant star measures how that spacetime is twisted.',
        },
      ],
    },
    {
      title: 'GRAVITY PROBE B',
      items: [
        {
          term: 'THE MISSION',
          def: 'Four superconducting quartz gyroscopes in a <em>642 km</em> polar orbit, taking data in <em>2004–2005</em> while pointing at the guide star IM Pegasi.',
        },
        {
          term: 'GEODETIC RESULT',
          def: `Measured <em>${GPB_GEODETIC.measured}</em> mas/yr against a prediction of <em>${GPB_GEODETIC.predicted}</em>.`,
        },
        {
          term: 'FRAME-DRAGGING RESULT',
          def: `Measured <em>${GPB_FRAME_DRAGGING.measured}</em> mas/yr against a prediction of <em>${GPB_FRAME_DRAGGING.predicted}</em>. The prediction is for the guide-star direction, so it is below the <em>41</em> of a star on the celestial equator used here.`,
        },
        {
          term: 'MILLIARCSECOND',
          def: 'One 3,600,000th of a degree: about the width of a coin seen from <em>5,000 km</em> away.',
        },
      ],
    },
  ],
} satisfies Partial<SceneLayoutHudProps>;

export const useHud = (params: SceneParams, live: LiveState) =>
  useMemo(() => {
    const r = orbitRadius(params.altitude);
    const geodetic = geodeticRate(r) * MAS_PER_RAD;
    const drag = frameDragRate(r, params.spin) * MAS_PER_RAD;
    const stats = [
      { label: 'PERIOD', value: orbitPeriod(r).toFixed(0), unit: 'min' },
      { label: 'GEODETIC', value: geodetic.toFixed(0), unit: 'mas/yr' },
      { label: 'DRAGGING', value: drag.toFixed(1), unit: 'mas/yr' },
      { label: 't', value: live.years.toFixed(2), unit: 'yr' },
      { label: 'TILT N–S', value: ((geodetic * live.years) / 1000).toFixed(2), unit: 'arcsec' },
      { label: 'TURN E–W', value: ((drag * live.years) / 1000).toFixed(3), unit: 'arcsec' },
      { label: 'GP-B GEO', value: GPB_GEODETIC.measured, unit: 'mas/yr' },
      { label: 'GP-B DRAG', value: GPB_FRAME_DRAGGING.measured, unit: 'mas/yr' },
    ];

    return { ...BASE_HUD_PROPS, stats } satisfies SceneLayoutHudProps;
  }, [params, live]);
