import { useState } from 'react';
import { useMantineTheme } from '@mantine/core';
import { useDemoColor } from '../DemoColorProvider';
import type { ConfiguratorControlOptions } from './ConfiguratorDemo';

export function useConfiguratorState(controls: ConfiguratorControlOptions[], syncColor = true) {
  const theme = useMantineTheme();
  const colorContext = useDemoColor();
  const demoColor = syncColor ? colorContext : null;
  const selection = demoColor?.selection;
  const colorControls = controls.filter((control) => control.type === 'color');
  const sharedColorControl =
    colorControls.find((control) => control.prop === 'color') ??
    (colorControls.length === 1 ? colorControls[0] : undefined);
  const colorState = controls.reduce<Record<string, any>>((acc, control) => {
    if (control === sharedColorControl) {
      acc[control.prop] = selection?.color ?? control.initialValue;
    }
    return acc;
  }, {});

  const [state, setState] = useState<Record<string, any>>(() => ({
    ...controls.reduce<Record<string, any>>((acc, control) => {
      acc[control.prop] = control.initialValue;
      return acc;
    }, {}),
    ...colorState,
  }));
  const [previousSelection, setPreviousSelection] = useState(selection);

  if (previousSelection !== selection) {
    setPreviousSelection(selection);
    setState((current) => ({ ...current, ...colorState }));
  }

  const setStateField = (field: string, value: any) => {
    const control = controls.find((item) => item.prop === field);

    if (demoColor && control === sharedColorControl && Object.hasOwn(theme.colors, value)) {
      demoColor.setColor(value);
    } else {
      setState((current) => ({ ...current, [field]: value }));
    }
  };

  return [state, setStateField] as const;
}
