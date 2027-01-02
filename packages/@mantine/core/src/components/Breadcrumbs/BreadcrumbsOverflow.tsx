import { Children, cloneElement, Fragment, isValidElement } from 'react';
import { getRefProp } from '../../core';
import { ActionIcon } from '../ActionIcon';
import { Anchor } from '../Anchor';
import { Menu } from '../Menu';
import { Text } from '../Text';
import type { BreadcrumbsProps } from './Breadcrumbs';

interface BreadcrumbItemProps extends React.ComponentPropsWithoutRef<'button'> {
  href?: string;
  component?: React.ElementType;
  renderRoot?: unknown;
  'data-disabled'?: boolean;
}

function renderMenuLink(item: React.ReactNode): React.ReactElement | null {
  if (!isValidElement<BreadcrumbItemProps>(item)) {
    return null;
  }

  const { props } = item;
  const root = props.component ?? item.type;
  if (
    item.type === Fragment ||
    (!props.onClick &&
      props.href == null &&
      !props.renderRoot &&
      root !== 'button' &&
      (typeof root === 'string' || root === Text || root === Anchor))
  ) {
    let hasLink = false;
    const children = Children.map(props.children, (child) => {
      const link = renderMenuLink(child);
      hasLink ||= link !== null;
      return link ?? child;
    });
    return hasLink ? cloneElement(item, {}, children) : null;
  }

  return (
    <Menu.Item
      ref={getRefProp(item)}
      className={props.className}
      style={props.style}
      disabled={props.disabled}
      data-disabled={props['data-disabled']}
      aria-disabled={props['aria-disabled']}
      onClick={props.onClick}
      onKeyDown={props.onKeyDown}
      onMouseDown={props.onMouseDown}
      onMouseMove={props.onMouseMove}
      renderRoot={(menuItemProps) =>
        cloneElement(
          item,
          {
            ...menuItemProps,
            type: props.type ?? (root === 'button' ? 'button' : undefined),
            ...(item.type === Anchor || item.type === Text ? { unstyled: true } : {}),
          },
          props.children
        )
      }
    />
  );
}

export function BreadcrumbsOverflow({
  items,
  collapseFrom,
  overflowButtonProps,
  menuProps,
}: Pick<BreadcrumbsProps, 'collapseFrom' | 'overflowButtonProps' | 'menuProps'> & {
  items: React.ReactNode[];
}) {
  return (
    <Menu position={collapseFrom === 'start' ? 'bottom-start' : 'bottom-end'} {...menuProps}>
      <Menu.Target>
        <ActionIcon
          variant="default"
          size="sm"
          fz="inherit"
          h="1em"
          mih={0}
          aria-label="Show collapsed breadcrumbs"
          {...overflowButtonProps}
        >
          {overflowButtonProps?.children ?? (
            <svg viewBox="0 0 256 256" width="100%" height="100%" fill="currentColor" aria-hidden>
              <circle cx="128" cy="128" r="12" />
              <circle cx="196" cy="128" r="12" />
              <circle cx="60" cy="128" r="12" />
            </svg>
          )}
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {(collapseFrom === 'start' ? items.slice().reverse() : items).map((item, index) => (
          <Fragment key={isValidElement(item) ? item.key : index}>
            {renderMenuLink(item) ?? (
              <Menu.Item component="div" disabled>
                {item}
              </Menu.Item>
            )}
          </Fragment>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
