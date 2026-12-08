import type { TransitionOverride } from '../Transition';
import { useTransition } from '../Transition/use-transition';

export function useLockScroll(opened: boolean, transitionProps?: TransitionOverride) {
  const { transitionStatus } = useTransition({
    mounted: opened,
    duration: 0,
    timingFunction: 'ease',
    exitDelay: transitionProps?.exitDelay,
    exitDuration: transitionProps?.exitDuration ?? transitionProps?.duration ?? 250,
  });

  return opened || transitionStatus !== 'exited';
}
