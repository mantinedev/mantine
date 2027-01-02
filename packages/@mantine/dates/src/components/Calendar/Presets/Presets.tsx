import { Box, GetStylesApiOptions, MantineSize } from '@mantine/core';
import { getPresetFontSize } from '../../../utils/get-preset-font-size/get-preset-font-size';
import { useDatesDropdownContext } from '../../PickerInputBase/DatesDropdown.context';
import { PickerRootContext } from '../Calendar.context';
import { PresetsList, PresetsListPreset } from './PresetsList';
import classes from './Presets.module.css';

export type PresetsStylesNames = 'presetsList' | 'presetButton';

export type PresetsGetStyles = (
  selector: any,
  options?: GetStylesApiOptions
) => { className?: string; style?: React.CSSProperties };

export interface PresetsProps {
  presets: PresetsListPreset[] | undefined;
  onPresetSelect: (value: any) => void;
  getStyles: PresetsGetStyles;
  rootSelector: string;
  size: MantineSize | undefined;
  rootProps?: Record<string, any>;
  children: React.ReactNode;
}

export function getPresetsClasses<RootSelector extends string>(rootSelector: RootSelector) {
  return {
    [rootSelector]: classes.presetsRoot,
    presetsList: classes.presetsList,
    presetButton: classes.presetButton,
  } as Record<RootSelector | PresetsStylesNames, string>;
}

export function Presets({
  presets,
  onPresetSelect,
  getStyles,
  rootSelector,
  size,
  rootProps,
  children,
}: PresetsProps) {
  const dropdown = useDatesDropdownContext();

  if (!presets) {
    if (!['monthPickerRoot', 'quarterPickerRoot', 'yearPickerRoot'].includes(rootSelector)) {
      return <>{children}</>;
    }

    const root = rootProps?.component || rootProps?.renderRoot ? null : rootSelector;
    return <PickerRootContext value={root}>{children}</PickerRootContext>;
  }

  const rootStyles = getStyles(rootSelector);

  return (
    <Box
      {...rootStyles}
      style={{ '--preset-font-size': getPresetFontSize(size), ...rootStyles.style }}
      size={size}
      data-layout={dropdown.layout}
      {...rootProps}
    >
      <PresetsList
        {...getStyles('presetsList')}
        presets={presets}
        onPresetSelect={onPresetSelect}
        buttonProps={getStyles('presetButton')}
      />
      {children}
    </Box>
  );
}

Presets.displayName = '@mantine/dates/Presets';
