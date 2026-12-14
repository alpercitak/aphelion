import { useMemo } from 'react';
import type { SceneLayoutHudProps } from '@/components/app/scene-layout';
import { LIGO_ARM_M, SIGNAL_DURATION } from '../constants';
import type { LiveState, SceneParams } from '../types';
import { amplitude, antennaFactors, iscoFrequency, signalSeconds, waveBasis } from '../utils/physics';

const BASE_HUD_PROPS = {
  title: 'Wave Detector',
  subtitle: 'LASER INTERFEROMETER · INSPIRAL CHIRP',
  hints: [
    { title: 'STRAIN', values: ['h = ΔL / L = F₊h₊ + F×h×'] },
    { title: 'CHIRP', values: ['f ∝ 𝓜^{−5/8} (t_c − t)^{−3/8}'] },
  ],
  glossary: [
    {
      title: 'THE INSTRUMENT',
      items: [
        {
          term: 'MICHELSON INTERFEROMETER',
          def: 'A laser is split down two perpendicular arms and recombined. At rest the returning light cancels at the output; a change in the <em>difference</em> of the arm lengths lets light through.',
        },
        {
          term: 'STRAIN',
          formula: 'h = ΔL / L',
          def: "The fractional change in length. At <em>10⁻²¹</em> over LIGO's <em>4 km</em> arms that is a few thousandths of a proton's width. The scene exaggerates it enormously.",
        },
        {
          term: 'ANTENNA PATTERN',
          def: 'Sensitivity by source direction. It peaks straight overhead and underfoot, and vanishes in the arm plane at <em>45°</em> to the arms. One detector therefore cannot locate a source on its own.',
        },
      ],
    },
    {
      title: 'THE WAVE',
      items: [
        {
          term: 'PLUS AND CROSS',
          def: 'The two polarizations of general relativity. Each squeezes one direction while stretching the perpendicular one, and their axes differ by <em>45°</em>. A binary seen face-on sends both, a quarter cycle apart.',
        },
        {
          term: 'CHIRP MASS',
          formula: '𝓜 = (m₁m₂)^{3/5} / (m₁+m₂)^{1/5}',
          def: 'The mass combination that drives the inspiral. It can be read directly from how quickly the frequency rises.',
        },
        {
          term: 'LAST STABLE ORBIT',
          formula: 'f = c³ / (6^{3/2} π G M)',
          def: 'The trace stops here. The plunge, merger and ringdown need numerical relativity and are not modelled.',
        },
        {
          term: 'GW150914',
          def: 'The first detection, on <em>14 September 2015</em>: two black holes of about <em>36</em> and <em>29 M☉</em>, peak strain near <em>10⁻²¹</em>.',
        },
      ],
    },
  ],
} satisfies Partial<SceneLayoutHudProps>;

export const useHud = (params: SceneParams, live: LiveState) =>
  useMemo(() => {
    const { p, q } = waveBasis(params);
    const antenna = antennaFactors(p, q);
    const peak = amplitude(iscoFrequency(params.chirpMass), params.chirpMass, params.distance);
    const stats = [
      { label: 'f GW', value: live.frequency.toFixed(0), unit: 'Hz' },
      { label: 'h', value: (live.strain * 1e21).toFixed(2), unit: '×10⁻²¹' },
      { label: 'ΔL', value: (live.strain * LIGO_ARM_M * 1e18).toFixed(2), unit: 'am (4 km arm)' },
      { label: 'TO ISCO', value: (live.timeLeft * 1000).toFixed(0), unit: 'ms' },
      { label: 'h PEAK', value: (peak * 1e21).toFixed(2), unit: '×10⁻²¹ (face-on)' },
      { label: 'F₊', value: antenna.plus.toFixed(2) },
      { label: 'F×', value: antenna.cross.toFixed(2) },
      { label: 'SLOWED', value: (SIGNAL_DURATION / signalSeconds(params.chirpMass)).toFixed(0), unit: '×' },
    ];

    return { ...BASE_HUD_PROPS, stats } satisfies SceneLayoutHudProps;
  }, [params, live]);
