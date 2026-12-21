import { useFloating, useFloatingNodeId } from '@floating-ui/react';
import { useMergedRef } from '@mantine/hooks';
import { getDefaultZIndex } from '../../core';
import { Drawer, DrawerProps } from '../Drawer';
import classes from './PhoneInput.module.css';

function fitDrawerToViewport(node: HTMLDivElement | null) {
  const viewport = node?.ownerDocument.defaultView?.visualViewport;
  if (!node || !viewport) {
    return undefined;
  }

  const update = () => {
    node.style.setProperty('--phone-input-viewport-height', `${viewport.height}px`);
    node.style.setProperty('--phone-input-viewport-top', `${viewport.offsetTop}px`);
  };

  update();
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
  };
}

export function PhoneInputDrawer({
  opened,
  unstyled,
  classNames,
  closeButtonProps,
  ...others
}: DrawerProps) {
  const nodeId = useFloatingNodeId();
  const { refs } = useFloating({ nodeId, open: opened });
  const ref = useMergedRef<HTMLDivElement>(
    refs.setFloating,
    opened ? fitDrawerToViewport : undefined
  );

  return (
    <Drawer
      position="bottom"
      fullScreen
      zIndex={getDefaultZIndex('popover') + 1}
      {...others}
      ref={ref}
      opened={opened}
      inert={!opened || undefined}
      returnFocus={false}
      unstyled={unstyled}
      closeButtonProps={{ 'aria-label': 'Close', ...closeButtonProps }}
      classNames={
        [!unstyled && { inner: classes.drawerInner, body: classes.drawerBody }, classNames] as any
      }
    />
  );
}
