import { useCallback, useRef, useState } from 'react';
import { useEditorState } from '@tiptap/react';
import {
  ActionIcon,
  BoxProps,
  ColorPicker,
  ColorPickerProps,
  ColorSwatch,
  ElementProps,
  Group,
  Popover,
  PopoverProps,
  rem,
  SimpleGrid,
  Tooltip,
  useProps,
} from '@mantine/core';
import { useDisclosure, useMergedRef } from '@mantine/hooks';
import { IconCheck, IconCircleOff, IconColorPicker, IconPalette, IconX } from '../icons/Icons';
import { useRichTextEditorContext } from '../RichTextEditor.context';
import { RichTextEditorControl } from './RichTextEditorControl';
import { useControlPress } from './use-control-press';

export interface RichTextEditorColorPickerControlProps extends BoxProps, ElementProps<'button'> {
  /** Props added to Popover component */
  popoverProps?: Partial<PopoverProps>;

  /** Props added to ColorPicker component */
  colorPickerProps?: Partial<ColorPickerProps>;

  /** List of colors that the user can choose from */
  colors: string[];
}

export function RichTextEditorColorPickerControl(props: RichTextEditorColorPickerControlProps) {
  const { popoverProps, colors, colorPickerProps, ...others } = useProps(
    'RichTextEditorColorPickerControl',
    null,
    props
  );

  const { editor, labels, getStyles, variant } = useRichTextEditorContext();
  const targetRef = useRef<HTMLElement>(null);
  const sliderKeyDown = useRef<KeyboardEvent>(null);
  const [opened, { toggle, close }] = useDisclosure(false);
  const pressProps = useControlPress({ handlers: others, onPress: toggle, popoverProps });
  const [state, setState] = useState<'palette' | 'colorPicker'>('palette');
  const currentColor =
    useEditorState({
      editor: editor ?? null,
      selector: () =>
        editor && !editor.isDestroyed ? editor.getAttributes('textStyle').color || null : null,
    }) || 'var(--mantine-color-text)';

  const observeSliderKeys = useCallback((node: HTMLDivElement | null) => {
    if (!node) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      sliderKeyDown.current = (event.target as Element).matches('[role="slider"]') ? event : null;
    };

    node.addEventListener('keydown', handleKeyDown, true);
    return () => {
      node.removeEventListener('keydown', handleKeyDown, true);
      sliderKeyDown.current = null;
    };
  }, []);
  const pickerRef = useMergedRef<HTMLDivElement>(
    colorPickerProps?.ref === undefined
      ? colorPickerProps?.attributes?.wrapper?.ref
      : colorPickerProps.ref,
    observeSliderKeys
  );

  const handleChange = (value: string, shouldClose = true) => {
    const event = sliderKeyDown.current;
    sliderKeyDown.current = null;
    const adjustingSlider =
      !shouldClose &&
      event?.eventPhase === Event.BUBBLING_PHASE &&
      (event.defaultPrevented || !event.cancelable);
    const chain = editor?.chain();
    const command = adjustingSlider ? chain : chain?.focus();
    (command as any)?.setColor(value).run();
    shouldClose && close();
  };

  const handleClear = () => {
    (editor?.chain() as any)?.focus().unsetColor().run();
    close();
  };

  const handleClose = (event: React.MouseEvent<HTMLButtonElement>) => {
    close();
    if (
      event.detail === 0 &&
      event.currentTarget.matches(':focus') &&
      popoverProps?.opened === undefined &&
      popoverProps?.returnFocus === undefined
    ) {
      targetRef.current?.focus({ preventScroll: true });
    }
  };

  const controls = colors.map((color, index) => (
    <ColorSwatch
      key={index}
      component="button"
      color={color}
      onClick={() => handleChange(color)}
      size={26}
      radius="xs"
      style={{ cursor: 'pointer' }}
      title={labels.colorPickerColorLabel(color)}
      aria-label={labels.colorPickerColorLabel(color)}
    />
  ));

  return (
    <Popover
      opened={opened}
      withinPortal
      trapFocus
      onChange={(_opened) => !_opened && close()}
      {...popoverProps}
    >
      <Popover.Target ref={targetRef} toggleOnPress={false}>
        <RichTextEditorControl
          {...others}
          variant={variant}
          aria-label={labels.colorPickerControlLabel}
          title={labels.colorPickerControlLabel}
          {...pressProps}
        >
          <ColorSwatch color={currentColor} size={14} />
        </RichTextEditorControl>
      </Popover.Target>

      <Popover.Dropdown {...getStyles('linkEditorDropdown')}>
        {state === 'palette' && (
          <SimpleGrid cols={7} spacing={2}>
            {controls}
          </SimpleGrid>
        )}

        {state === 'colorPicker' && (
          <ColorPicker
            defaultValue={currentColor}
            onChange={(value) => handleChange(value, false)}
            {...colorPickerProps}
            ref={pickerRef}
          />
        )}

        <Tooltip.Group closeDelay={200}>
          <Group justify="flex-end" gap="xs" mt="sm">
            {state === 'palette' && (
              <ActionIcon
                variant="default"
                onClick={handleClose}
                title={labels.colorPickerCancel}
                aria-label={labels.colorPickerCancel}
              >
                <IconX style={{ width: rem(16), height: rem(16) }} />
              </ActionIcon>
            )}

            <ActionIcon
              variant="default"
              onClick={handleClear}
              title={labels.colorPickerClear}
              aria-label={labels.colorPickerClear}
            >
              <IconCircleOff style={{ width: rem(16), height: rem(16) }} />
            </ActionIcon>

            {state === 'palette' ? (
              <ActionIcon
                variant="default"
                onClick={() => setState('colorPicker')}
                title={labels.colorPickerColorPicker}
                aria-label={labels.colorPickerColorPicker}
              >
                <IconColorPicker style={{ width: rem(16), height: rem(16) }} />
              </ActionIcon>
            ) : (
              <ActionIcon
                variant="default"
                onClick={() => setState('palette')}
                aria-label={labels.colorPickerPalette}
                title={labels.colorPickerPalette}
              >
                <IconPalette style={{ width: rem(16), height: rem(16) }} />
              </ActionIcon>
            )}

            {state === 'colorPicker' && (
              <ActionIcon
                variant="default"
                onClick={handleClose}
                title={labels.colorPickerSave}
                aria-label={labels.colorPickerSave}
              >
                <IconCheck style={{ width: rem(16), height: rem(16) }} />
              </ActionIcon>
            )}
          </Group>
        </Tooltip.Group>
      </Popover.Dropdown>
    </Popover>
  );
}

RichTextEditorColorPickerControl.displayName = '@mantine/tiptap/ColorPickerControl';
