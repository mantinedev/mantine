import { useRef } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  getThemeColor,
  MantineColor,
  useMantineTheme,
  useProps,
} from '../../../core';
import { CheckIcon } from '../../Checkbox';
import { Loader } from '../../Loader';
import { Transition } from '../../Transition';
import { useUnstyledButtonProps } from '../../UnstyledButton/UnstyledButton';
import { getStepColorText } from '../get-step-color-text';
import type { StepFragmentComponent } from '../Stepper';
import { useStepperContext } from '../Stepper.context';
import { resolveStepProps, StepperStepState } from './resolve-step-props';
import classes from '../Stepper.module.css';

const ICON_TRANSITION_DURATION = 220;

const getStepFragment = (
  Fragment: StepFragmentComponent | React.ReactNode,
  step: number | undefined
) => {
  if (typeof Fragment === 'function') {
    return <Fragment step={step || 0} />;
  }

  return Fragment;
};

export type StepperStepStylesNames =
  | 'step'
  | 'stepLoader'
  | 'verticalSeparator'
  | 'stepWrapper'
  | 'stepIcon'
  | 'stepCompletedIcon'
  | 'stepIconContent'
  | 'stepBody'
  | 'stepLabel'
  | 'stepDescription';

export interface StepperStepProps
  extends BoxProps, CompoundStylesApiProps<StepperStepFactory>, ElementProps<'button'> {
  /** 0-based step index. Inferred from the position of the component in `Stepper` children when not set – declare it when `Stepper.Step` is wrapped in another component @category state */
  step?: number;

  /** Step state, derived from the `step` index and the active step of the parent `Stepper` when not set. stepInactive: not reached, stepProgress: current, stepCompleted: passed @category state */
  state?: StepperStepState;

  /** Key of `theme.colors`, by default controlled by Stepper component @category appearance */
  color?: MantineColor;

  /** When false, hides the step icon. Useful for creating compact steppers with only labels @default true @category appearance */
  withIcon?: boolean;

  /** Step icon, defaults to `step index + 1` when rendered within Stepper @category appearance */
  icon?: React.ReactNode | StepFragmentComponent;

  /** Step icon displayed when step is completed @category appearance */
  completedIcon?: React.ReactNode | StepFragmentComponent;

  /** Step icon displayed when step is in progress @category appearance */
  progressIcon?: React.ReactNode | StepFragmentComponent;

  /** Step label, render after icon @category appearance */
  label?: React.ReactNode | StepFragmentComponent;

  /** Step description @category appearance */
  description?: React.ReactNode | StepFragmentComponent;

  /** Icon wrapper size @category appearance */
  iconSize?: string | number;

  /** Icon position relative to step body, controlled by Stepper component @category appearance */
  iconPosition?: 'right' | 'left';

  /** Indicates loading state of the step @category behavior */
  loading?: boolean;

  /** Set to false to disable clicks on step. Derived from `allowStepSelect` and the parent `Stepper` when not set @category behavior */
  allowStepClick?: boolean;

  /** Should step selection be allowed @category behavior */
  allowStepSelect?: boolean;

  /** Static selector base */
  __staticSelector?: string;

  /** Component orientation @category appearance */
  orientation?: 'vertical' | 'horizontal';
}

export type StepperStepFactory = Factory<{
  props: StepperStepProps;
  ref: HTMLButtonElement;
  stylesNames: StepperStepStylesNames;
  compound: true;
}>;

const defaultProps = {
  withIcon: true,
} satisfies Partial<StepperStepProps>;

export const StepperStep = factory<StepperStepFactory>((props) => {
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    step,
    state,
    color,
    icon,
    completedIcon,
    progressIcon,
    label,
    description,
    withIcon,
    iconSize,
    loading,
    allowStepClick,
    allowStepSelect,
    iconPosition,
    orientation,
    mod,
    onClick,
    ...others
  } = useProps('StepperStep', defaultProps, props);

  const ctx = useStepperContext();
  const theme = useMantineTheme();
  const stylesApi = { classNames, styles };

  const resolved = resolveStepProps(
    {
      step,
      state,
      allowStepClick,
      allowStepSelect,
      color,
      icon,
      completedIcon,
      progressIcon,
      iconPosition,
      orientation,
    },
    ctx
  );

  const isCompleted = resolved.state === 'stepCompleted';
  const iconContent = loading ? (
    <Loader
      {...ctx.getStyles('stepLoader', stylesApi)}
      size="calc(var(--stepper-icon-size) / 2)"
      color={resolved.color}
    />
  ) : (
    getStepFragment(resolved.icon, step)
  );
  const lastIconContent = useRef(iconContent);
  useIsomorphicEffect(() => {
    if (!isCompleted) {
      lastIconContent.current = iconContent;
    }
  }, [isCompleted, iconContent]);

  const dataAttributes = {
    'data-progress': resolved.state === 'stepProgress' || undefined,
    'data-completed': isCompleted || undefined,
  };

  const stepStyles = ctx.getStyles('step', {
    className,
    style,
    variant: ctx.orientation,
    ...stylesApi,
  });
  const children = (
    <>
      {withIcon && (
        <span {...ctx.getStyles('stepWrapper', stylesApi)}>
          <span {...ctx.getStyles('stepIcon', stylesApi)} {...dataAttributes}>
            <Transition
              mounted={isCompleted}
              transition="slide-down"
              duration={ICON_TRANSITION_DURATION}
            >
              {(transitionStyles) => (
                <span
                  {...ctx.getStyles('stepCompletedIcon', { style: transitionStyles, ...stylesApi })}
                  aria-hidden={!isCompleted || undefined}
                >
                  {loading ? (
                    <Loader
                      color="currentColor"
                      size="calc(var(--stepper-icon-size) / 2)"
                      {...ctx.getStyles('stepLoader', stylesApi)}
                    />
                  ) : (
                    getStepFragment(resolved.completedIcon, step) || <CheckIcon size="60%" />
                  )}
                </span>
              )}
            </Transition>

            <Transition
              mounted={!isCompleted}
              transition="slide-up"
              duration={ICON_TRANSITION_DURATION}
            >
              {(transitionStyles) => (
                <span
                  {...ctx.getStyles('stepIconContent', { style: transitionStyles, ...stylesApi })}
                  aria-hidden={isCompleted || undefined}
                >
                  {isCompleted ? lastIconContent.current : iconContent}
                </span>
              )}
            </Transition>
          </span>
          {resolved.orientation === 'vertical' && (
            <span
              {...ctx.getStyles('verticalSeparator', stylesApi)}
              data-active={isCompleted || undefined}
            />
          )}
        </span>
      )}

      {(label || description) && (
        <span
          {...ctx.getStyles('stepBody', stylesApi)}
          data-orientation={ctx.orientation}
          data-icon-position={resolved.iconPosition}
        >
          {label && (
            <span {...ctx.getStyles('stepLabel', stylesApi)}>{getStepFragment(label, step)}</span>
          )}
          {description && (
            <span {...ctx.getStyles('stepDescription', stylesApi)}>
              {getStepFragment(description, step)}
            </span>
          )}
        </span>
      )}
    </>
  );
  const buttonProps = useUnstyledButtonProps({
    ...stepStyles,
    mod: [
      {
        iconPosition: resolved.iconPosition,
        allowClick: resolved.allowStepClick,
        labelPosition: ctx.labelPosition,
      },
      mod,
    ],
    ...dataAttributes,
    'aria-current': resolved.state === 'stepProgress' ? 'step' : undefined,
    ...others,
    onClick: (event) => {
      onClick?.(event);

      if (resolved.allowStepClick && step !== undefined) {
        ctx.onStepSelect(step);
      }
    },
    __vars: {
      '--step-color': resolved.color ? getThemeColor(resolved.color, theme) : undefined,
      '--stepper-contrast-color': color
        ? getContrastColor({ color, theme, autoContrast: ctx.autoContrast })
        : undefined,
      '--step-color-text': resolved.color ? getStepColorText(resolved.color, theme) : undefined,
    },
    tabIndex: resolved.allowStepClick ? 0 : -1,
    children,
  });

  const isPlainButton =
    buttonProps.component === 'button' &&
    !buttonProps.renderRoot &&
    !buttonProps.disabled &&
    buttonProps.type === 'button' &&
    !buttonProps.popoverTarget &&
    !('command' in buttonProps);
  const isUnavailable =
    !resolved.allowStepClick && isPlainButton && !onClick && !buttonProps.onClickCapture;
  const canFocusAction =
    isPlainButton &&
    onClick &&
    others.tabIndex === 0 &&
    (!buttonProps.role || buttonProps.role === 'button') &&
    buttonProps['aria-disabled'] !== true &&
    buttonProps['aria-disabled'] !== 'true' &&
    buttonProps['aria-hidden'] !== true &&
    buttonProps['aria-hidden'] !== 'true';

  return (
    <Box
      aria-disabled={isUnavailable || undefined}
      aria-busy={(withIcon && loading) || undefined}
      {...buttonProps}
      tabIndex={canFocusAction ? 0 : buttonProps.tabIndex}
    />
  );
});

StepperStep.classes = classes;
StepperStep.displayName = '@mantine/core/StepperStep';
