import { useEffect, useState, type RefObject } from 'react';

/** Height of the compact masthead bar in px, the title counts as scrolled past once it is under it */
const BAR_HEIGHT = 52;

/**
 * Tracks whether the reader has scrolled into the article (the title is behind the masthead)
 * and how much of the article body has been read, from 0 to 1.
 */
export function useArticleScroll(
  titleRef: RefObject<HTMLElement | null>,
  bodyRef: RefObject<HTMLElement | null>
) {
  const [state, setState] = useState({ compact: false, progress: 0 });

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const title = titleRef.current;
      const body = bodyRef.current;
      if (!title || !body) {
        return;
      }

      const compact = title.getBoundingClientRect().bottom < BAR_HEIGHT;
      const rect = body.getBoundingClientRect();
      const readable = rect.height - window.innerHeight + BAR_HEIGHT;
      const read = BAR_HEIGHT - rect.top;
      const progress = readable > 0 ? Math.min(1, Math.max(0, read / readable)) : 1;

      setState((current) =>
        current.compact === compact && Math.abs(current.progress - progress) < 0.001
          ? current
          : { compact, progress }
      );
    };

    const schedule = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Images and web fonts change the height of the body after the first render
    const observer = new ResizeObserver(schedule);
    if (bodyRef.current) {
      observer.observe(bodyRef.current);
    }

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [titleRef, bodyRef]);

  return state;
}
