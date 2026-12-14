import { useMemo } from 'react';
import type { ButtonProps } from '@/components/ui/button';
import type { RadioProps } from '@/components/ui/radio';
import type { SliderProps } from '@/components/ui/slider';
import type { ToggleProps } from '@/components/ui/toggle';
import { useSceneControls } from '@/hooks/scene-controls';
import { SCENE_PARAMS } from '../constants';
import type { SceneParams } from '../types';

interface SliderItem extends Partial<SliderProps> {
  id: keyof Pick<SceneParams, 'theta' | 'phi' | 'psi' | 'chirpMass' | 'distance'>;
}

interface RadioItem extends Partial<RadioProps> {
  id: keyof Pick<SceneParams, 'polarization'>;
  options: RadioProps['options'];
}

interface ToggleItem extends Partial<ToggleProps> {
  id: keyof Pick<SceneParams, 'pattern' | 'testRing' | 'starField'>;
}

const degrees = (v: number) => `${v.toFixed(0)}°`;

const SLIDER_ITEMS = [
  {
    id: 'theta',
    label: 'ZENITH θ',
    min: 0,
    max: 180,
    step: 5,
    format: degrees,
    tooltip: 'Angle of the source from straight overhead. Above 90° the wave arrives through the Earth.',
  },
  {
    id: 'phi',
    label: 'AZIMUTH φ',
    min: 0,
    max: 360,
    step: 5,
    format: degrees,
    tooltip: 'Compass direction of the source, measured from the first arm. At 45° the detector can be blind.',
  },
  {
    id: 'psi',
    label: 'POLARIZATION ψ',
    min: 0,
    max: 90,
    step: 5,
    format: degrees,
    tooltip: 'Rotation of the + and × axes about the line of sight.',
  },
  {
    id: 'chirpMass',
    label: 'CHIRP MASS',
    min: 15,
    max: 40,
    step: 1,
    format: (v: number) => `${v.toFixed(0)} M☉`,
    tooltip: '(m₁m₂)^{3/5} / (m₁+m₂)^{1/5}. It sets how fast the frequency sweeps up. GW150914 had about 28 M☉.',
  },
  {
    id: 'distance',
    label: 'DISTANCE',
    min: 200,
    max: 2000,
    step: 10,
    format: (v: number) => `${v.toFixed(0)} Mpc`,
    tooltip: 'Distance to the source. The strain falls as 1/D.',
  },
] as const satisfies ReadonlyArray<SliderItem>;

const RADIO_ITEMS = [
  {
    id: 'polarization',
    label: 'WAVE',
    options: [
      { id: 'plus', label: '+' },
      { id: 'cross', label: '×' },
      { id: 'circular', label: 'CIRCULAR' },
    ],
  },
] satisfies Array<RadioItem>;

const TOGGLE_ITEMS = [
  { id: 'pattern', label: 'ANTENNA PATTERN' },
  { id: 'testRing', label: 'TEST MASSES' },
  { id: 'starField', label: 'Star field' },
] as const satisfies ReadonlyArray<ToggleItem>;

export const useControls = (onReplay: () => void) => {
  const buttons = useMemo<ReadonlyArray<ButtonProps>>(
    () => [{ variant: 'secondary', onClick: onReplay, children: '↺ REPLAY' }],
    [onReplay],
  );
  const { params, paramsRef, controls } = useSceneControls<SceneParams>(SCENE_PARAMS, {
    sliders: SLIDER_ITEMS,
    radios: RADIO_ITEMS,
    toggles: TOGGLE_ITEMS,
    buttons,
  });
  return { params, paramsRef, controls };
};
