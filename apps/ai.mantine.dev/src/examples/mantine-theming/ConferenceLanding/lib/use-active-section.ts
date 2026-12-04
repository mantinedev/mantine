import { useEffect, useState } from 'react';

/** Id of the section under the sticky header: the last one whose top has scrolled past `offset` */
export function useActiveSection(ids: string[], offset: number) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(',');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: string | null = null;
      for (const id of key.split(',')) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      if (atBottom && current) {
        current = key.split(',').at(-1) ?? current;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key, offset]);

  return active;
}
