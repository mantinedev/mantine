import { useEffect, useRef } from 'react';
import { offset, useFloating } from '@floating-ui/react';
import { useMergedRef } from '@mantine/hooks';
import { Box } from '../../core';
import { useUnstyledButtonProps } from '../UnstyledButton/UnstyledButton';
import { pressAwareAutoUpdate } from './press-aware-auto-update';
import { useTargetElement, type TourTarget } from './use-target-rect';

interface TourBeaconPositionedProps {
  target: TourTarget;
  onClick: () => void;
  ariaLabel: string;
  opensDialog: boolean;
  stepDescription?: string;
  className?: string;
  style?: React.CSSProperties;
  pulseStyles?: Record<string, unknown>;
  withInitialFocus?: boolean;
  onInitialFocus?: () => void;
}

function BeaconButton({
  stepDescription,
  opensDialog,
  ...props
}: React.ComponentProps<'button'> & { stepDescription?: string; opensDialog: boolean }) {
  const buttonProps = useUnstyledButtonProps(props);
  const name = buttonProps['aria-label'];
  const label = typeof name === 'string' && name.trim().replace(/\s+/g, ' ');
  const isButton =
    buttonProps.component === 'button' && buttonProps.role === 'button' && !buttonProps.renderRoot;
  const hasDialog =
    opensDialog &&
    isButton &&
    buttonProps.type === 'button' &&
    !buttonProps.disabled &&
    !buttonProps.inert &&
    !buttonProps.hidden &&
    buttonProps['aria-disabled'] !== true &&
    buttonProps['aria-disabled'] !== 'true' &&
    buttonProps['aria-hidden'] !== true &&
    buttonProps['aria-hidden'] !== 'true' &&
    buttonProps['aria-haspopup'] === undefined &&
    buttonProps['aria-controls'] === undefined &&
    buttonProps['aria-expanded'] === undefined;
  const describe =
    isButton &&
    buttonProps['aria-labelledby'] === undefined &&
    buttonProps['aria-description'] === undefined &&
    buttonProps['aria-describedby'] === undefined &&
    buttonProps.title === undefined &&
    label &&
    stepDescription &&
    label !== stepDescription &&
    !label.endsWith(`: ${stepDescription}`);

  return (
    <Box
      {...buttonProps}
      {...(describe ? { 'aria-description': stepDescription } : undefined)}
      {...(hasDialog ? { 'aria-haspopup': 'dialog' } : undefined)}
    />
  );
}

export function TourBeaconPositioned({
  target,
  onClick,
  ariaLabel,
  opensDialog,
  stepDescription,
  className,
  style,
  pulseStyles,
  withInitialFocus,
  onInitialFocus,
}: TourBeaconPositionedProps) {
  const element = useTargetElement(target);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { refs, floatingStyles } = useFloating({
    elements: { reference: element },
    placement: 'top-end',
    whileElementsMounted: pressAwareAutoUpdate,
    middleware: [offset({ mainAxis: -4, crossAxis: -4 })],
  });

  const mergedRef = useMergedRef(refs.setFloating, buttonRef);

  useEffect(() => {
    if (withInitialFocus && buttonRef.current) {
      buttonRef.current.focus({ preventScroll: true });
      onInitialFocus?.();
    }
  }, [withInitialFocus, element]);

  if (!element) {
    return null;
  }

  return (
    <BeaconButton
      opensDialog={opensDialog}
      stepDescription={stepDescription}
      ref={mergedRef}
      role="button"
      aria-label={ariaLabel}
      className={className}
      style={{ ...style, ...floatingStyles }}
      onClick={onClick}
    >
      <span {...pulseStyles} />
    </BeaconButton>
  );
}
