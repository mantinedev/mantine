import { useRef } from 'react';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { Box, BoxProps, polymorphic, useProps } from '../../../core';
import { ButtonLabel } from '../../UnstyledButton/UnstyledButton';
import { usePaginationContext } from '../Pagination.context';
import {
  PaginationFirstIcon,
  PaginationIconProps,
  PaginationLastIcon,
  PaginationNextIcon,
  PaginationPreviousIcon,
} from '../Pagination.icons';
import { usePaginationControlProps } from '../PaginationControl/PaginationControl';

export interface CreateEdgeComponent {
  icon: React.FC<PaginationIconProps>;
  name: string;
  action: 'onNext' | 'onPrevious' | 'onFirst' | 'onLast';
  type: 'next' | 'previous';
}

export interface PaginationEdgeProps extends BoxProps {
  /** Replaces the default icon. Provide an accessible name on the control or in the custom icon. */
  icon?: React.FC<PaginationIconProps>;
}

const defaultLabels = {
  onFirst: 'First page',
  onPrevious: 'Previous page',
  onNext: 'Next page',
  onLast: 'Last page',
};

function getActiveElement(node: HTMLElement) {
  return (node.getRootNode() as Document | ShadowRoot).activeElement;
}

function isFocusLost(node: HTMLElement) {
  const activeElement = getActiveElement(node);
  return !activeElement || activeElement === node.ownerDocument.body;
}

function focusClosestControl(root: HTMLElement, type: 'next' | 'previous') {
  const controls = Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not(:disabled):not([aria-disabled="true"]), a[href]:not([aria-disabled="true"])'
    )
  );
  const candidates = [
    root.querySelector<HTMLElement>('[data-active]:not(:disabled):not([aria-disabled="true"])'),
    ...(type === 'next' ? controls.reverse() : controls),
  ];

  for (const candidate of candidates) {
    candidate?.focus();
    if (candidate && getActiveElement(root) === candidate) {
      return;
    }
  }
}

export function createEdgeComponent({ icon, name, action, type }: CreateEdgeComponent) {
  const defaultProps = { icon } satisfies Partial<PaginationEdgeProps>;

  const Component = (props: PaginationEdgeProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { icon: Icon, ref, ...others } = useProps(name, defaultProps, props);
    const ctx = usePaginationContext();
    const isStockIcon = Icon === icon;
    const disabled = type === 'next' ? ctx.active === ctx.total : ctx.active === ctx.startValue;
    const controlRef = useRef<HTMLButtonElement>(null);
    const mergedRef = useMergedRef(ref, controlRef);
    const focusedOnClick = useRef(false);
    const wasDisabled = useRef(disabled);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      focusedOnClick.current = getActiveElement(event.currentTarget) === event.currentTarget;
      ctx[action]();
    };

    const controlProps = usePaginationControlProps({
      ref: mergedRef,
      disabled: ctx.disabled || disabled,
      onClick: handleClick,
      withPadding: false,
      ...others,
      children: (
        <Icon
          {...(isStockIcon && { 'aria-hidden': true })}
          className="mantine-rotate-rtl"
          style={{
            width: 'calc(var(--pagination-control-size) / 1.8)',
            height: 'calc(var(--pagination-control-size) / 1.8)',
          }}
        />
      ),
    });
    const { component, renderRoot, title } = controlProps;
    const needsLabel =
      isStockIcon &&
      (component === 'button' || component === 'a') &&
      !renderRoot &&
      ![controlProps['aria-label'], controlProps['aria-labelledby'], title].some((value) =>
        String(value ?? '').trim()
      );

    useIsomorphicEffect(() => {
      const control = controlRef.current;
      const root = ctx.rootRef.current;
      const becameDisabled = disabled && !wasDisabled.current;
      const wasFocused = focusedOnClick.current;
      wasDisabled.current = disabled;
      focusedOnClick.current = false;

      if (
        becameDisabled &&
        control &&
        root &&
        ((wasFocused && isFocusLost(control)) || getActiveElement(control) === control)
      ) {
        focusClosestControl(root, type);
      }
    });

    if (!needsLabel) {
      return <Box {...controlProps} />;
    }

    return (
      <Box {...controlProps}>
        {controlProps.children}
        <ButtonLabel>{defaultLabels[action]}</ButtonLabel>
      </Box>
    );
  };

  Component.displayName = `@mantine/core/${name}`;
  return polymorphic<'button', PaginationEdgeProps>(Component);
}

export const PaginationNext = createEdgeComponent({
  icon: PaginationNextIcon,
  name: 'PaginationNext',
  action: 'onNext',
  type: 'next',
});

export const PaginationPrevious = createEdgeComponent({
  icon: PaginationPreviousIcon,
  name: 'PaginationPrevious',
  action: 'onPrevious',
  type: 'previous',
});

export const PaginationFirst = createEdgeComponent({
  icon: PaginationFirstIcon,
  name: 'PaginationFirst',
  action: 'onFirst',
  type: 'previous',
});

export const PaginationLast = createEdgeComponent({
  icon: PaginationLastIcon,
  name: 'PaginationLast',
  action: 'onLast',
  type: 'next',
});
