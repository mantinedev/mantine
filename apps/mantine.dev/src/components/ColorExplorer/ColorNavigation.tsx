import { useEffect, useRef, useState } from 'react';
import { ScrollArea } from '@mantine/core';
import { palettes } from './colors';
import classes from './ColorExplorer.module.css';

export function ColorNavigation() {
  const [active, setActive] = useState(palettes[0].name);
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(`.${classes.section}`));
    let offset = 0;

    const updateActive = () => {
      const section = sections.findLast((item) => item.getBoundingClientRect().top <= offset);
      setActive(section?.id ?? palettes[0].name);
    };

    const updateOffset = () => {
      offset = Math.ceil(parseFloat(getComputedStyle(sections[0]).scrollMarginBlockStart)) + 1;
      updateActive();
    };

    updateOffset();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateOffset);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  useEffect(() => {
    const node = viewport.current;
    const link = node?.querySelector<HTMLAnchorElement>('[aria-current="location"]');
    if (!node || !link) {
      return;
    }

    const reveal = () => {
      const item = link.getBoundingClientRect();
      const bounds = node.getBoundingClientRect();
      node.scrollBy({
        left: Math.min(0, item.left - bounds.left) + Math.max(0, item.right - bounds.right),
        top: Math.min(0, item.top - bounds.top) + Math.max(0, item.bottom - bounds.bottom),
      });
    };

    const observer = new ResizeObserver(reveal);
    observer.observe(node);
    reveal();
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav className={classes.sidebar} aria-label="Color sections">
      <ScrollArea.Autosize
        mah="calc(100dvh - 2 * var(--mantine-spacing-md))"
        viewportRef={viewport}
        scrollbarSize={4}
        type="auto"
      >
        <div className={classes.navLinks}>
          {palettes.map(({ name, shades }) => (
            <a
              key={name}
              href={`#${name}`}
              className={classes.navLink}
              aria-current={active === name ? 'location' : undefined}
            >
              <span className={classes.navSwatch} style={{ backgroundColor: shades[6] }} />
              {name}
            </a>
          ))}
        </div>
      </ScrollArea.Autosize>
    </nav>
  );
}
