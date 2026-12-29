import { useRef, useState } from 'react';
import {
  ActionIcon,
  ActionIconProps,
  BoxProps,
  MantinePolymorphicComponent,
  polymorphicFactory,
  PolymorphicComponentProps,
  PolymorphicFactory,
  StylesApiProps,
  Tooltip,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useCodeHighlightContext } from '../CodeHighlight.context';

export interface CodeHighlightControlProps
  extends BoxProps, StylesApiProps<CodeHighlightControlFactory> {
  /** Control icon */
  children?: React.ReactNode;

  /** Label displayed in the tooltip when the control is hovered */
  tooltipLabel?: string;
}

export type CodeHighlightControlFactory = PolymorphicFactory<{
  props: CodeHighlightControlProps;
  defaultRef: HTMLButtonElement;
  defaultComponent: 'button';
}>;

function ExpandTarget({
  originalDescription,
  ref,
  ...props
}: PolymorphicComponentProps<'button', ActionIconProps> & { originalDescription?: string }) {
  const target = useRef<HTMLButtonElement>(null);
  const [usesActionLabel, setUsesActionLabel] = useState(false);

  useIsomorphicEffect(() => {
    const button = target.current;
    setUsesActionLabel(
      !!button &&
        button.getAttribute?.('aria-label') === props['aria-label'] &&
        !button.getAttribute('aria-labelledby')
    );
  });

  return (
    <ActionIcon
      {...props}
      ref={useMergedRef(ref, target)}
      aria-describedby={usesActionLabel ? originalDescription : props['aria-describedby']}
    />
  );
}

function createControl(isExpandButton: boolean) {
  return polymorphicFactory<CodeHighlightControlFactory>((_props) => {
    const props: typeof _props & React.AriaAttributes = useProps(
      'CodeHighlightControl',
      null,
      _props
    );
    const { children, vars, tooltipLabel, ...others } = props;
    const ctx = useCodeHighlightContext();
    const tooltipStyles = ctx.getStyles('controlTooltip');

    const controlProps = {
      ...ctx.getStyles('control'),
      ...others,
      variant: 'none',
      'data-code-color-scheme': ctx.codeColorScheme,
      children,
    };

    if (tooltipLabel) {
      return (
        <Tooltip
          label={tooltipLabel}
          fz="sm"
          position="bottom"
          classNames={{ tooltip: tooltipStyles.className }}
          styles={{ tooltip: tooltipStyles.style }}
          data-code-color-scheme={ctx.codeColorScheme}
          transitionProps={{ duration: 0 }}
        >
          {isExpandButton ? (
            <ExpandTarget
              {...controlProps}
              originalDescription={controlProps['aria-describedby']}
            />
          ) : (
            <ActionIcon {...controlProps} />
          )}
        </Tooltip>
      );
    }

    return <ActionIcon {...controlProps} />;
  });
}

export const ExpandCodeControl: MantinePolymorphicComponent<CodeHighlightControlFactory> =
  createControl(true);
ExpandCodeControl.displayName = '@mantine/code-highlight/ExpandCodeControl';

export const CodeHighlightControl: MantinePolymorphicComponent<CodeHighlightControlFactory> =
  createControl(false);
CodeHighlightControl.displayName = '@mantine/code-highlight/CodeHighlightControl';
