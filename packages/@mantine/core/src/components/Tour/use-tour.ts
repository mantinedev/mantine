import { Children, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flip, offset, shift, size, useFloating } from '@floating-ui/react';
import { flushSync } from 'react-dom';
import { useDirection } from '../../core';
import { getFloatingPosition } from '../../utils/Floating';
import { isElementInView } from './is-element-in-view';
import { pressAwareAutoUpdate } from './press-aware-auto-update';
import type { TourStepProps } from './TourStep/TourStep';
import {
  resolveTarget,
  useTargetElement,
  useTargetRect,
  type TargetRect,
  type TourTarget,
} from './use-target-rect';
import { useTourState } from './use-tour-state';

export interface UseTourInput {
  tourId: string;
  active?: boolean;
  onClose?: () => void;
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  onStepOpen?: (step: number) => void;
  onStepClose?: (step: number) => void;
  mode?: 'guided' | 'beacon';
  withKeyboardNavigation?: boolean;
  withScrollIntoView?: boolean;
  scrollToHandler?: (element: HTMLElement) => void;
  closeOnEscape?: boolean;
  maxWidth?: number;
  stepTransitionDuration?: number;
  children?: React.ReactNode;
  stepComponent: React.ComponentType<any>;
}

export interface UseTourReturn {
  steps: TourStepProps[];
  setStep: (step: number) => void;
  beaconOpenStep: number | null;
  openBeaconStep: (step: number) => void;
  close: () => void;
  displayStep: TourStepProps | null;
  displayStepIndex: number;
  targetRect: TargetRect | null;
  targetElement: HTMLElement | null;
  floatingStyles: React.CSSProperties;
  floatingRefs: ReturnType<typeof useFloating>['refs'];
  isCentered: boolean;
  constrainedWidth: number;
  stepMoving: boolean;
  showTooltip: boolean;
  missingStep: boolean;
  clearExitedTarget: () => void;
}

export function useTour({
  tourId,
  active,
  onClose,
  step: stepProp,
  defaultStep,
  onStepChange,
  onStepOpen,
  onStepClose,
  mode,
  withKeyboardNavigation,
  withScrollIntoView,
  scrollToHandler,
  closeOnEscape,
  maxWidth,
  stepTransitionDuration,
  children,
  stepComponent,
}: UseTourInput): UseTourReturn {
  const steps: TourStepProps[] = [];
  Children.forEach(children, (child) => {
    if (child && typeof child === 'object' && 'type' in child && child.type === stepComponent) {
      steps.push(child.props as TourStepProps);
    }
  });

  const { dir } = useDirection();
  const previousStep = useRef<TourStepProps | null>(null);

  const {
    setStep,
    beaconOpenStep,
    openBeaconStep,
    showTooltip,
    missingStep,
    displayStepIndex,
    close,
    targetRef,
  } = useTourState({
    tourId,
    active,
    onClose,
    step: stepProp,
    defaultStep,
    onStepChange,
    onStepOpen: (index) => {
      onStepOpen?.(index);
      steps[index]?.onStepOpen?.();
    },
    onStepClose: (index) => {
      onStepClose?.(index);
      (steps[index] ?? previousStep.current)?.onStepClose?.();
    },
    mode: mode!,
    stepsCount: steps.length,
    closeOnEscape,
    withKeyboardNavigation,
  });

  const displayStep = steps[displayStepIndex] || null;
  useEffect(() => {
    previousStep.current = displayStep;
  });

  const activeTarget = showTooltip ? displayStep?.target : undefined;

  const lastActiveTargetRef = useRef<TourTarget>(undefined);
  if (showTooltip || missingStep) {
    lastActiveTargetRef.current = activeTarget;
  }

  const [, setExitedCount] = useState(0);
  const clearExitedTarget = () => {
    lastActiveTargetRef.current = undefined;
    setExitedCount((count) => count + 1);
  };

  const resolvedTarget = showTooltip ? activeTarget : lastActiveTargetRef.current;
  const targetElement = useTargetElement(resolvedTarget);
  const { rect: targetRect, updateRect } = useTargetRect(targetElement);

  useEffect(() => {
    targetRef.current = targetElement;
  }, [targetElement]);

  const scrollTargetIntoView = useEffectEvent((element: HTMLElement) => {
    if (scrollToHandler) {
      scrollToHandler(element);
    } else if (!isElementInView(element)) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  useEffect(() => {
    if (active && withScrollIntoView && targetElement) {
      scrollTargetIntoView(targetElement);
    }
  }, [active, targetElement, withScrollIntoView]);

  const nextTargetNeedsScroll = useEffectEvent(() => {
    if (!withScrollIntoView || scrollToHandler) {
      return false;
    }

    const element = resolveTarget(displayStep?.target);
    return !!element && !isElementInView(element);
  });

  const position = displayStep?.position || 'bottom';
  const overTarget = position === 'center';
  const stepPosition = getFloatingPosition(dir, position === 'center' ? 'bottom' : position);
  const isSidePlacement = stepPosition.startsWith('left') || stepPosition.startsWith('right');

  const [constrainedWidth, setConstrainedWidth] = useState(maxWidth!);

  const { refs: floatingRefs, floatingStyles } = useFloating({
    elements: { reference: targetElement },
    placement: stepPosition,
    transform: false,
    whileElementsMounted: (reference, floating, update) => {
      let mounted = false;
      const cleanup = pressAwareAutoUpdate(reference, floating, () => {
        update();
        if (mounted) {
          flushSync(updateRect);
        } else {
          updateRect();
        }
      });
      mounted = true;
      return cleanup;
    },
    middleware: [
      offset(
        overTarget ? ({ rects }) => -(rects.reference.height + rects.floating.height) / 2 : 12
      ),
      !overTarget && flip(isSidePlacement ? { fallbackAxisSideDirection: 'end' } : undefined),
      shift({ padding: 8, crossAxis: true }),
      size(
        {
          padding: 8,
          apply({ availableWidth, placement }) {
            const side = placement.split('-')[0];
            setConstrainedWidth(
              side === 'left' || side === 'right' ? maxWidth! : Math.min(maxWidth!, availableWidth)
            );
          },
        },
        [maxWidth]
      ),
    ],
  });

  const isCentered = !targetElement;
  const [hasPositioned, setHasPositioned] = useState(false);
  const [stepMoving, setStepMoving] = useState(false);

  useEffect(() => {
    if (!active) {
      setHasPositioned(false);
      return;
    }

    const timer = requestAnimationFrame(() => {
      setHasPositioned(true);
    });

    return () => cancelAnimationFrame(timer);
  }, [active]);

  const previousStepRef = useRef({ index: displayStepIndex, shown: showTooltip });

  useEffect(() => {
    const previous = previousStepRef.current;
    previousStepRef.current = { index: displayStepIndex, shown: showTooltip };

    if (!showTooltip) {
      setStepMoving(false);
      return undefined;
    }

    if (
      !hasPositioned ||
      !previous.shown ||
      previous.index === displayStepIndex ||
      nextTargetNeedsScroll()
    ) {
      return undefined;
    }

    setStepMoving(true);
    const timer = window.setTimeout(() => setStepMoving(false), stepTransitionDuration);
    return () => window.clearTimeout(timer);
  }, [displayStepIndex, showTooltip]);

  return {
    steps,
    setStep,
    beaconOpenStep,
    openBeaconStep,
    close,
    displayStep,
    displayStepIndex,
    targetRect,
    targetElement,
    floatingStyles,
    floatingRefs,
    isCentered,
    constrainedWidth,
    stepMoving: hasPositioned && stepMoving,
    showTooltip,
    missingStep,
    clearExitedTarget,
  };
}
