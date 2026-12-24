import { useRef } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';
import classes from '../DataGrid.module.css';

export function ViewportSelectionBar({ children }: { children: React.ReactNode }) {
  const slotRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  useIsomorphicEffect(() => {
    const slot = slotRef.current!;
    const dock = dockRef.current!;
    const view = slot.ownerDocument.defaultView!;

    const update = () => {
      const fits = slot.getBoundingClientRect().top + dock.offsetHeight <= view.innerHeight;
      dock.toggleAttribute('data-docked', fits);
      if (fits && Math.abs(dock.getBoundingClientRect().bottom - view.innerHeight) > 1) {
        dock.removeAttribute('data-docked');
      }
      slot.style.height = dock.hasAttribute('data-docked') ? `${dock.offsetHeight}px` : '';
    };

    update();
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(dock);
    const intersectionObserver = new IntersectionObserver(update, { threshold: [0, 1] });
    intersectionObserver.observe(slot);
    view.addEventListener('resize', update);
    view.addEventListener('scroll', update, true);
    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      view.removeEventListener('resize', update);
      view.removeEventListener('scroll', update, true);
    };
  }, []);

  return (
    <div ref={slotRef}>
      <div ref={dockRef} className={classes.selectionBarDock}>
        {children}
      </div>
    </div>
  );
}
