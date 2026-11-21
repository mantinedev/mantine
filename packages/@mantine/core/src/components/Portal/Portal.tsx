import { useState } from 'react';
import { createPortal } from 'react-dom';
import { assignRef, useIsomorphicEffect } from '@mantine/hooks';
import { Factory, factory, useProps } from '../../core';

function createPortalNode(props: React.ComponentProps<'div'>) {
  const node = document.createElement('div');
  node.setAttribute('data-portal', 'true');
  typeof props.className === 'string' &&
    node.classList.add(...props.className.split(' ').filter(Boolean));
  typeof props.style === 'object' && Object.assign(node.style, props.style);
  typeof props.id === 'string' && node.setAttribute('id', props.id);
  return node;
}

export interface BasePortalProps extends React.ComponentProps<'div'> {
  /**
   * Target element where portal should be rendered. Accepts:
   * - HTMLElement: Renders portal inside this element
   * - string: CSS selector - renders inside first matching element
   * - undefined: Uses shared portal node or creates new one based on `reuseTargetNode`
   *
   * Note: If selector doesn't match any element, portal will not render
   */
  target?: HTMLElement | string;

  /**
   * When true and target is not specified, all Portal instances share a single
   * container node appended to document.body. When false, each Portal creates
   * its own container node.
   *
   * `className`, `style` and `id` are applied only to the container node created
   * for this Portal: they are ignored when the shared node or `target` is used.
   *
   * Has no effect when target is specified.
   *
   * @default true
   */
  reuseTargetNode?: boolean;
}

export interface PortalProps extends BasePortalProps {
  /** Content to render inside the portal */
  children: React.ReactNode;
}

let cachedSharedPortalNode: HTMLElement | null = null;

function getTargetNode({
  target,
  reuseTargetNode,
  ...others
}: BasePortalProps): HTMLElement | null {
  if (target) {
    if (typeof target === 'string') {
      return document.querySelector<HTMLElement>(target);
    }

    return target;
  }

  if (reuseTargetNode) {
    if (cachedSharedPortalNode) {
      if (document.body.contains(cachedSharedPortalNode)) {
        return cachedSharedPortalNode;
      }

      cachedSharedPortalNode = null;
    }

    const existingNode = document.querySelector<HTMLElement>('[data-mantine-shared-portal-node]');

    if (existingNode) {
      cachedSharedPortalNode = existingNode;
      return existingNode;
    }

    const node = createPortalNode({});
    node.setAttribute('data-mantine-shared-portal-node', 'true');
    document.body.appendChild(node);
    cachedSharedPortalNode = node;
    return node;
  }

  return createPortalNode(others);
}

export type PortalFactory = Factory<{
  props: PortalProps;
  ref: HTMLDivElement;
}>;

const defaultProps = {
  reuseTargetNode: true,
} satisfies Partial<PortalProps>;

export const Portal = factory<PortalFactory>((props) => {
  const { children, target, reuseTargetNode, ref, ...others } = useProps(
    'Portal',
    defaultProps,
    props
  );

  const [node, setNode] = useState<HTMLElement | null>(null);

  useIsomorphicEffect(() => {
    let portalNode: HTMLElement | null = null;
    let observer: MutationObserver | null = null;

    const initialize = () => {
      if (!target && !document.body) {
        return false;
      }

      portalNode = getTargetNode({ target, reuseTargetNode, ...others });

      if (!target && !reuseTargetNode && portalNode) {
        document.body.appendChild(portalNode);
      }

      observer?.disconnect();
      assignRef(ref, portalNode);
      setNode(portalNode);
      return true;
    };

    if (!initialize()) {
      setNode(null);
      observer = new MutationObserver(initialize);
      observer.observe(document.documentElement, { childList: true });
    }

    return () => {
      observer?.disconnect();

      if (!target && !reuseTargetNode) {
        portalNode?.remove();
      }
    };
  }, [target]);

  if (!node) {
    return null;
  }

  return createPortal(<>{children}</>, node);
});

Portal.displayName = '@mantine/core/Portal';

export namespace Portal {
  export type Props = PortalProps;
}
