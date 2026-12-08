import { Children, cloneElement, Fragment } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getSpacing,
  isElement,
  MantineSpacing,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import type { ActionIconProps } from '../ActionIcon';
import type { MenuProps } from '../Menu';
import { OverflowList } from '../OverflowList';
import { BreadcrumbsOverflow } from './BreadcrumbsOverflow';
import classes from './Breadcrumbs.module.css';

export type BreadcrumbsStylesNames = 'root' | 'separator' | 'breadcrumb';
export type BreadcrumbsCssVariables = {
  root: '--bc-separator-margin';
};

export interface BreadcrumbsProps
  extends BoxProps, StylesApiProps<BreadcrumbsFactory>, ElementProps<'nav'> {
  /** Separator between children @default '/' */
  separator?: React.ReactNode;

  /** Controls spacing between separator and breadcrumb @default 'xs' */
  separatorMargin?: MantineSpacing;

  /** If set, items that do not fit are displayed in an overflow menu */
  collapse?: boolean;

  /** Side of the trail that collapses first @default 'start' */
  collapseFrom?: 'start' | 'end';

  /** Minimum number of breadcrumbs to keep visible, even if they do not fit @default 0 */
  minVisibleItems?: number;

  /** Props passed to the overflow trigger */
  overflowButtonProps?: ActionIconProps & ElementProps<'button'>;

  /** Props passed to the overflow `Menu` */
  menuProps?: Omit<MenuProps, 'children'>;

  /** React nodes that should be separated with `separator`. Arrays are flattened, non-element children are wrapped with a `div`. */
  children: React.ReactNode;
}

export type BreadcrumbsFactory = Factory<{
  props: BreadcrumbsProps;
  ref: HTMLElement;
  stylesNames: BreadcrumbsStylesNames;
  vars: BreadcrumbsCssVariables;
}>;

const defaultProps = {
  separator: '/',
  collapseFrom: 'start',
  'aria-label': 'Breadcrumbs',
} satisfies Partial<BreadcrumbsProps>;

const varsResolver = createVarsResolver<BreadcrumbsFactory>((_, { separatorMargin }) => ({
  root: {
    '--bc-separator-margin': getSpacing(separatorMargin),
  },
}));

export const Breadcrumbs = factory<BreadcrumbsFactory>((_props) => {
  const props = useProps('Breadcrumbs', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    children,
    separator,
    separatorMargin,
    collapse,
    collapseFrom,
    minVisibleItems,
    overflowButtonProps,
    menuProps,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<BreadcrumbsFactory>({
    name: 'Breadcrumbs',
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

  const items = Children.toArray(children);
  const renderBreadcrumb = (child: React.ReactNode, index: number) =>
    isElement(child) ? (
      cloneElement(child, {
        ...getStyles('breadcrumb', {
          className: (child.props as { className?: string })?.className,
        }),
        key: child.key ?? index,
      })
    ) : (
      <div {...getStyles('breadcrumb')} key={index}>
        {child}
      </div>
    );
  const separatorNode = (
    <Box {...getStyles('separator')} aria-hidden>
      {separator}
    </Box>
  );

  return (
    <Box component="nav" {...getStyles('root')} {...others}>
      {collapse ? (
        <OverflowList
          w="100%"
          gap={0}
          style={{ flexWrap: 'nowrap', alignItems: 'center' }}
          data={items}
          getItemKey={(item, index) => (isElement(item) ? (item.key ?? index) : String(item))}
          collapseFrom={collapseFrom}
          minVisibleItems={minVisibleItems}
          renderItem={(item, index) => (
            <div className={classes.item}>
              {collapseFrom === 'start' && index > 0 && separatorNode}
              {renderBreadcrumb(item, index)}
              {collapseFrom === 'end' && index < items.length - 1 && separatorNode}
            </div>
          )}
          renderOverflow={(hidden) => (
            <BreadcrumbsOverflow
              items={hidden}
              collapseFrom={collapseFrom}
              overflowButtonProps={overflowButtonProps}
              menuProps={menuProps}
            />
          )}
        />
      ) : (
        items.map((item, index) => (
          <Fragment key={isElement(item) ? item.key : index}>
            {index > 0 && separatorNode}
            {renderBreadcrumb(item, index)}
          </Fragment>
        ))
      )}
    </Box>
  );
});

Breadcrumbs.classes = classes;
Breadcrumbs.varsResolver = varsResolver;
Breadcrumbs.displayName = '@mantine/core/Breadcrumbs';

export namespace Breadcrumbs {
  export type Props = BreadcrumbsProps;
  export type StylesNames = BreadcrumbsStylesNames;
  export type CssVariables = BreadcrumbsCssVariables;
  export type Factory = BreadcrumbsFactory;
}
