import { Children, cloneElement, Fragment, isValidElement } from 'react';

interface ChartProps extends React.AriaAttributes {
  accessibilityLayer?: boolean;
  role?: string;
  title?: string;
  desc?: string;
}

interface ChartAccessibilityOptions<Root extends React.HTMLAttributes<HTMLDivElement>> {
  id?: string;
  root: Root;
  props: React.AriaAttributes;
  chart?: ChartProps;
  children: React.ReactNode;
  accessibilityLayer: boolean | undefined;
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function getChartAccessibilityProps<Root extends React.HTMLAttributes<HTMLDivElement>>({
  id,
  root,
  props,
  chart,
  children,
  accessibilityLayer,
}: ChartAccessibilityOptions<Root>) {
  const enabled = chart?.accessibilityLayer ?? accessibilityLayer ?? true;
  const canLinkMetadata = id !== undefined;
  const rootProps = { ...root };
  const chartProps: React.AriaAttributes = {};
  const needsName =
    chart?.['aria-label'] == null && chart?.['aria-labelledby'] == null && chart?.title == null;
  const needsDescription = chart?.['aria-describedby'] == null && chart?.desc == null;

  function linkMetadata(child: React.ReactNode): React.ReactNode {
    if (Array.isArray(child)) {
      return Children.map(child, linkMetadata);
    }

    if (!isValidElement<{ id?: string; children?: React.ReactNode }>(child)) {
      return child;
    }

    if (child.type === Fragment) {
      return cloneElement(child, { children: linkMetadata(child.props.children) });
    }

    if (child.type !== 'title' && child.type !== 'desc') {
      return child;
    }

    const attribute = child.type === 'title' ? 'aria-labelledby' : 'aria-describedby';
    const needsMetadata = child.type === 'title' ? needsName : needsDescription;
    const text = child.props.children;
    if (
      !needsMetadata ||
      chartProps[attribute] ||
      text == null ||
      (typeof text === 'string' && !text.trim())
    ) {
      return child;
    }

    const childId = child.props.id || `${id}-${child.type}`;
    chartProps[attribute] = childId;
    return child.props.id ? child : cloneElement(child, { id: childId });
  }

  if (
    enabled &&
    (canLinkMetadata || children == null || typeof children === 'boolean') &&
    !root.role &&
    root.tabIndex == null &&
    root.contentEditable == null &&
    !('component' in root) &&
    !('renderRoot' in root) &&
    root['aria-hidden'] !== true &&
    root['aria-hidden'] !== 'true' &&
    chart?.['aria-hidden'] !== true &&
    chart?.['aria-hidden'] !== 'true' &&
    (chart?.role == null || chart.role === 'application')
  ) {
    const chartChildren = canLinkMetadata ? linkMetadata(children) : children;
    if (needsName && !chartProps['aria-labelledby']) {
      for (const key of ['aria-label', 'aria-labelledby'] as const) {
        if (hasText(props[key])) {
          chartProps[key] = props[key];
          delete rootProps[key];
        }
      }
    }

    if (needsDescription && !chartProps['aria-describedby'] && hasText(props['aria-describedby'])) {
      chartProps['aria-describedby'] = props['aria-describedby'];
      delete rootProps['aria-describedby'];
    }
    return { rootProps, chartProps, enabled, chartChildren };
  }

  return { rootProps, chartProps, enabled, chartChildren: children };
}
