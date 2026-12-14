import { useMemo } from 'react';
import type { ButtonProps } from '@/components/ui/button';
import type { SliderProps } from '@/components/ui/slider';
import type { ToggleProps } from '@/components/ui/toggle';
import { useSceneControls } from '@/hooks/scene-controls';
import { SCENE_PARAMS } from '../constants';
import type { SceneParams } from '../types';

interface SliderItem extends Partial<SliderProps> {
  id: keyof Pick<SceneParams, 'altitude' | 'spin' | 'magnification' | 'timeRate'>;
}

interface ToggleItem extends Partial<ToggleProps> {
  id: keyof Pick<SceneParams, 'dragField' | 'trail' | 'starField'>;
}

const SLIDER_ITEMS = [
  {
    id: 'altitude',
    label: 'ALTITUDE',
    min: 202,
    max: 12002,
    step: 20,
    format: (v: number) => `${v.toFixed(0)} km`,
    tooltip: 'Height of the polar orbit above Earth. Gravity Probe B flew at 642 km.',
  },
  {
    id: 'spin',
    label: 'SPIN',
    min: -2,
    max: 2,
    step: 0.25,
    format: (v: number) => `${v.toFixed(2)} × Earth`,
    tooltip:
      "Angular momentum of the planet. It changes frame dragging only; negative values reverse Earth's rotation.",
  },
  {
    id: 'magnification',
    label: 'MAGNIFY',
    min: 3,
    max: 6,
    step: 0.5,
    format: (v: number) => `10^${v} ×`,
    tooltip: 'How much the drift angles are enlarged on screen. The real ones are far too small to see.',
  },
  {
    id: 'timeRate',
    label: 'TIME LAPSE',
    min: 0.02,
    max: 0.5,
    step: 0.02,
    format: (v: number) => `${v.toFixed(2)} yr/s`,
    tooltip: 'Mission years per second of screen time. The orbit animation is not to this scale.',
  },
] as const satisfies ReadonlyArray<SliderItem>;

const TOGGLE_ITEMS = [
  { id: 'dragField', label: 'DRAG FIELD' },
  { id: 'trail', label: 'AXIS TRAIL' },
  { id: 'starField', label: 'Star field' },
] as const satisfies ReadonlyArray<ToggleItem>;

export const useControls = (onReset: () => void) => {
  const buttons = useMemo<ReadonlyArray<ButtonProps>>(
    () => [{ variant: 'secondary', onClick: onReset, children: '↺ REALIGN GYRO' }],
    [onReset],
  );
  const { params, paramsRef, controls } = useSceneControls(SCENE_PARAMS, {
    sliders: SLIDER_ITEMS,
    toggles: TOGGLE_ITEMS,
    buttons,
  });
  return { params, paramsRef, controls };
};
