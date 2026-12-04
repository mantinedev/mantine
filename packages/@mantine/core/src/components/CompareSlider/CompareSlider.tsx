import { useRef } from 'react';
import { clamp, useMergedRef, useMove, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { mergeElementProps } from '../../core/utils/merge-element-props/merge-element-props';
import { getPrecision } from '../Slider/utils/get-precision/get-precision';
import { getThumbKeyHandlers } from '../Slider/utils/get-thumb-key-handlers/get-thumb-key-handlers';
import { CompareSliderHandleIcon } from './CompareSliderHandleIcon';
import classes from './CompareSlider.module.css';

export type CompareSliderStylesNames = 'root' | 'before' | 'after' | 'divider' | 'handle';
export type CompareSliderCssVariables = {
  root: '--compare-divider-width' | '--compare-divider-color' | '--compare-handle-size';
};

export interface CompareSliderProps
  extends BoxProps, StylesApiProps<CompareSliderFactory>, ElementProps<'div', 'onChange'> {
  /** Content of the first (before) layer, displayed on the left/top side of the divider @category appearance */
  before?: React.ReactNode;

  /** Content of the second (after) layer, displayed on the right/bottom side of the divider @category appearance */
  after?: React.ReactNode;

  /** Divider direction @default 'horizontal' @category appearance */
  orientation?: 'horizontal' | 'vertical';

  /** Controlled divider position, number between 0 and 100 @category state */
  position?: number;

  /** Uncontrolled divider default position, number between 0 and 100 @default 50 @category state */
  defaultPosition?: number;

  /** Called when the divider position changes @category state */
  onPositionChange?: (position: number) => void;

  /** Custom divider handle content @category appearance */
  handle?: React.ReactNode;

  /** If set, the divider handle is displayed @default true @category appearance */
  withHandle?: boolean;

  /** If set, the divider follows the pointer on hover, except over interactive content in either layer @default false @category behavior */
  changePositionOnHover?: boolean;

  /** Arrow keys position increment/decrement in % @default 5 @category behavior */
  keyboardStep?: number;

  /** Enables position change animation, number is used as animation duration in ms (`150` when set to `true`). The animation is disabled while the divider is dragged and when `changePositionOnHover` is set. @default false @category appearance */
  transition?: boolean | number;

  /** Sets `data-disabled` attribute, disables interactions @category behavior */
  disabled?: boolean;
}

export type CompareSliderFactory = Factory<{
  props: CompareSliderProps;
  ref: HTMLDivElement;
  stylesNames: CompareSliderStylesNames;
  vars: CompareSliderCssVariables;
}>;

const defaultProps = {
  orientation: 'horizontal',
  defaultPosition: 50,
  withHandle: true,
  changePositionOnHover: false,
  keyboardStep: 5,
  transition: false,
} satisfies Partial<CompareSliderProps>;

const INTERACTIVE_SELECTOR =
  'a[href], button, input, select, textarea, label, summary, video[controls], audio[controls], [tabindex], [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role="button"], [role="link"]';

const varsResolver = createVarsResolver<CompareSliderFactory>(() => ({
  root: {
    '--compare-divider-width': undefined,
    '--compare-divider-color': undefined,
    '--compare-handle-size': undefined,
  },
}));

export const CompareSlider = factory<CompareSliderFactory>((_props) => {
  const props = useProps('CompareSlider', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    before,
    after,
    orientation,
    position,
    defaultPosition,
    onPositionChange,
    handle,
    withHandle,
    changePositionOnHover,
    keyboardStep,
    transition,
    disabled,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-valuetext': ariaValuetext,
    tabIndex,
    mod,
    attributes,
    ref,
    ...others
  } = props;

  const handleRef = useRef<HTMLDivElement>(null);
  const canceledStarts = useRef(new WeakSet<Event>());

  const [_position, setPosition] = useUncontrolled({
    value: position,
    defaultValue: defaultPosition,
    finalValue: 50,
    onChange: onPositionChange,
  });

  const shouldStart = (event: Pick<Event, 'target' | 'currentTarget' | 'defaultPrevented'>) => {
    if (disabled || event.defaultPrevented) {
      return false;
    }

    const interactive =
      event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR);
    return (
      !interactive ||
      handleRef.current?.contains(interactive) ||
      interactive === event.currentTarget ||
      !(event.currentTarget instanceof Element && event.currentTarget.contains(interactive))
    );
  };

  const { ref: moveRef, active } = useMove(
    ({ x, y }) => {
      if (!disabled) {
        setPosition((orientation === 'vertical' ? y : x) * 100);
      }
    },
    { shouldStart: (event) => !canceledStarts.current.has(event) && shouldStart(event) }
  );

  const getStyles = useStyles<CompareSliderFactory>({
    name: 'CompareSlider',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const transitionDuration = typeof transition === 'number' ? transition : transition ? 150 : 0;
  const applyTransition = !active && !changePositionOnHover;
  const textPrecision = Math.max(2, getPrecision(keyboardStep!));
  const textPosition = textPrecision === 100 ? _position : Number(_position.toFixed(textPrecision));
  const rootProps = mergeElementProps(
    getStyles('root', {
      style: {
        '--compare-position': `${_position}%`,
        '--compare-transition-duration': applyTransition ? `${transitionDuration}ms` : '0ms',
      },
    }),
    others
  );
  const handleProps: React.ComponentProps<'div'> = getStyles('handle', { focusable: true });

  const focusHandle = (event: React.MouseEvent | React.TouchEvent) => {
    if (event.defaultPrevented) {
      canceledStarts.current.add(event.nativeEvent);
    }
    if (shouldStart(event)) {
      handleRef.current?.focus({ preventScroll: true, focusVisible: false });
    }
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    rootProps.onMouseMove?.(event);

    if (!changePositionOnHover || active || !shouldStart(event)) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const value =
      orientation === 'vertical'
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width;

    setPosition(clamp(value * 100, 0, 100));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.defaultPrevented || !handleRef.current?.contains(event.target as Node)) {
      return;
    }

    const decreaseKeys =
      orientation === 'vertical' ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowDown'];
    const increaseKeys =
      orientation === 'vertical' ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowUp'];

    let newPosition = _position;

    if (decreaseKeys.includes(event.key)) {
      newPosition = clamp(_position - keyboardStep!, 0, 100);
    } else if (increaseKeys.includes(event.key)) {
      newPosition = clamp(_position + keyboardStep!, 0, 100);
    } else if (event.key === 'Home') {
      newPosition = 0;
    } else if (event.key === 'End') {
      newPosition = 100;
    } else {
      return;
    }

    event.preventDefault();
    setPosition(newPosition);
  };

  return (
    <Box
      {...rootProps}
      ref={useMergedRef(ref, moveRef, attributes?.root?.ref)}
      mod={[{ orientation, disabled }, mod]}
      onMouseMove={handleMouseMove}
      onKeyDown={(event) => {
        rootProps.onKeyDown?.(event);
        handleKeyDown(event);
      }}
      onMouseDownCapture={(event) => {
        rootProps.onMouseDownCapture?.(event);
        focusHandle(event);
      }}
      onTouchStartCapture={(event) => {
        rootProps.onTouchStartCapture?.(event);
        focusHandle(event);
      }}
    >
      <div {...getStyles('after')} inert={disabled || _position >= 100 || attributes?.after?.inert}>
        {after}
      </div>
      <div {...getStyles('before')} inert={disabled || _position <= 0 || attributes?.before?.inert}>
        {before}
      </div>

      <div {...getStyles('divider')}>
        <div
          {...handleProps}
          {...getThumbKeyHandlers(handleKeyDown, handleProps)}
          ref={useMergedRef(handleRef, handleProps.ref)}
          role="slider"
          tabIndex={disabled ? -1 : (tabIndex ?? handleProps.tabIndex ?? 0)}
          aria-label={ariaLabel ?? handleProps['aria-label']}
          aria-labelledby={ariaLabelledby ?? handleProps['aria-labelledby']}
          aria-describedby={ariaDescribedby ?? handleProps['aria-describedby']}
          aria-orientation={orientation}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={_position}
          aria-valuetext={ariaValuetext ?? handleProps['aria-valuetext'] ?? `${textPosition}%`}
          aria-disabled={disabled || handleProps['aria-disabled']}
          data-hidden={!withHandle || undefined}
          data-custom={handle ? true : undefined}
        >
          {handle == null ? (
            <CompareSliderHandleIcon />
          ) : (
            <div inert={disabled || !withHandle} style={{ display: 'contents' }}>
              {handle}
            </div>
          )}
        </div>
      </div>
    </Box>
  );
});

CompareSlider.displayName = '@mantine/core/CompareSlider';
CompareSlider.classes = classes;
CompareSlider.varsResolver = varsResolver;

export namespace CompareSlider {
  export type Props = CompareSliderProps;
  export type StylesNames = CompareSliderStylesNames;
  export type Factory = CompareSliderFactory;
  export type CssVariables = CompareSliderCssVariables;
}
