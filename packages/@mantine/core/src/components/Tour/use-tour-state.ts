import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  useFocusReturn,
  useHotkeys,
  useUncontrolled,
  useWindowEvent,
  type HotkeyItem,
} from '@mantine/hooks';
import { useDirection } from '../../core';

const KEYBOARD_LAYER_SELECTOR =
  '[data-mantine-tour-tooltip], [data-mantine-escape-popover], [aria-modal="true"], dialog[open], [role="dialog"], [role="alertdialog"]';

function isTourKey(event: KeyboardEvent, tourId: string, target: HTMLElement | null) {
  const path = event.composedPath();
  const isArrow = event.key === 'ArrowLeft' || event.key === 'ArrowRight';

  if (
    (isArrow && target && path.includes(target)) ||
    path.some(
      (node) =>
        node instanceof Element &&
        (node.getAttribute('data-mantine-stop-propagation') === 'true' ||
          (isArrow && node.matches('[role="slider"]')))
    )
  ) {
    return false;
  }

  const layer = path.find(
    (node): node is Element => node instanceof Element && node.matches(KEYBOARD_LAYER_SELECTOR)
  );
  if (!layer) {
    return true;
  }

  if (layer.hasAttribute('data-mantine-tour-tooltip')) {
    return layer.getAttribute('data-mantine-tour-tooltip') === tourId;
  }

  return (
    !layer.hasAttribute('data-mantine-escape-popover') &&
    Array.from(layer.querySelectorAll('[data-mantine-tour-control]')).some(
      (control) =>
        control.getAttribute('data-mantine-tour-control') === tourId &&
        control.closest(KEYBOARD_LAYER_SELECTOR) === layer
    )
  );
}

export interface UseTourStateInput {
  tourId: string;
  compound?: boolean;
  active: boolean | undefined;
  onClose: (() => void) | undefined;
  step: number | undefined;
  defaultStep: number | undefined;
  onStepChange: ((step: number) => void) | undefined;
  onStepOpen: (step: number) => void;
  onStepClose: (step: number) => void;
  mode: 'guided' | 'beacon';
  stepsCount: number;
  closeOnEscape: boolean | undefined;
  withKeyboardNavigation: boolean | undefined;
}

export function useTourState({
  tourId,
  compound = false,
  active,
  onClose,
  step,
  defaultStep,
  onStepChange,
  onStepOpen,
  onStepClose,
  mode,
  stepsCount,
  closeOnEscape,
  withKeyboardNavigation,
}: UseTourStateInput) {
  const { dir } = useDirection();
  const targetRef = useRef<HTMLElement | null>(null);

  const [currentStep, setCurrentStep, controlled] = useUncontrolled({
    value: step,
    defaultValue: defaultStep,
    finalValue: 0,
    onChange: onStepChange,
  });

  const [beaconOpenStep, setBeaconOpenStep] = useState<number | null>(null);
  const [exitingBeaconStep, setExitingBeaconStep] = useState<number | null>(null);

  const resetUncontrolledStep = useEffectEvent(() => {
    const initialStep = defaultStep ?? 0;
    if (!controlled && currentStep !== initialStep) {
      setCurrentStep(initialStep);
    }
  });

  const wasActiveRef = useRef(!!active);

  useEffect(() => {
    if (active) {
      setExitingBeaconStep(null);
    } else if (wasActiveRef.current) {
      setExitingBeaconStep(beaconOpenStep);
      setBeaconOpenStep(null);
      resetUncontrolledStep();
    }
    wasActiveRef.current = !!active;
  }, [active]);

  const beaconStep = beaconOpenStep ?? exitingBeaconStep;
  const displayStepIndex = mode === 'beacon' ? (beaconStep ?? currentStep) : currentStep;
  const hasStep =
    compound ||
    (Number.isInteger(displayStepIndex) && displayStepIndex >= 0 && displayStepIndex < stepsCount);
  const tooltipRequested = !!active && (mode === 'guided' || beaconOpenStep !== null);
  const showTooltip = tooltipRequested && hasStep;
  const missingStep = tooltipRequested && !hasStep;
  const openStep = showTooltip && displayStepIndex >= 0 ? displayStepIndex : null;
  const returnFocus = useFocusReturn({ opened: !!active, shouldReturnFocus: true });

  const reportedStepRef = useRef<number | null>(null);
  const emitStepClose = useEffectEvent((index: number) => onStepClose(index));
  const emitStepOpen = useEffectEvent((index: number) => onStepOpen(index));

  useEffect(() => {
    const previousStep = reportedStepRef.current;

    if (previousStep === openStep) {
      return;
    }

    reportedStepRef.current = openStep;

    if (previousStep !== null) {
      emitStepClose(previousStep);
      if (missingStep) {
        setBeaconOpenStep(null);
        if (!document.activeElement || document.activeElement === document.body) {
          returnFocus();
        }
      }
    }

    if (openStep !== null) {
      emitStepOpen(openStep);
    }
  }, [openStep]);

  const close = () => {
    const openedStep = reportedStepRef.current;

    if (openedStep !== null) {
      reportedStepRef.current = null;
      onStepClose(openedStep);
    }

    setBeaconOpenStep(null);
    onClose?.();
  };

  const setStep = (index: number) => {
    if (mode === 'beacon' && beaconOpenStep !== null) {
      setBeaconOpenStep(index);
    }
    setCurrentStep(index);
  };

  const openBeaconStep = (index: number) => {
    setBeaconOpenStep(index);
    setCurrentStep(index);
  };

  const tourKeys = useRef(new WeakSet<KeyboardEvent>());
  const arrowsEnabled = showTooltip && mode === 'guided' && withKeyboardNavigation;
  const escapeEnabled = tooltipRequested && closeOnEscape;

  useWindowEvent(
    'keydown',
    (event) => {
      if (
        !event.isComposing &&
        ((escapeEnabled && event.key === 'Escape') ||
          (arrowsEnabled && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'))) &&
        isTourKey(event, tourId, targetRef.current)
      ) {
        tourKeys.current.add(event);
      }
    },
    { capture: true }
  );

  const canHandleKey = (event: KeyboardEvent) =>
    tourKeys.current.delete(event) && !event.defaultPrevented;

  const goToNextStep = (event: KeyboardEvent) => {
    if (!canHandleKey(event)) {
      return;
    }

    event.preventDefault();

    if (currentStep < stepsCount - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      close();
    }
  };

  const goToPreviousStep = (event: KeyboardEvent) => {
    if (!canHandleKey(event)) {
      return;
    }

    event.preventDefault();

    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const arrowHotkeys: HotkeyItem[] = [];

  if (arrowsEnabled) {
    arrowHotkeys.push([
      dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight',
      goToNextStep,
      { preventDefault: false },
    ]);
    arrowHotkeys.push([
      dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft',
      goToPreviousStep,
      { preventDefault: false },
    ]);
  }

  useHotkeys(arrowHotkeys);
  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    if (escapeEnabled && event.key === 'Escape' && canHandleKey(event)) {
      close();
    }
  });

  useEffect(() => {
    document.documentElement.addEventListener('keydown', handleEscape);
    return () => document.documentElement.removeEventListener('keydown', handleEscape);
  }, []);

  return {
    currentStep,
    setStep,
    beaconOpenStep,
    openBeaconStep,
    showTooltip,
    missingStep,
    displayStepIndex,
    close,
    targetRef,
  };
}
