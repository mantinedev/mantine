import { Children, cloneElement, Fragment, isValidElement, useRef, useState } from 'react';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { CarouselSlide, CarouselSlideLabelContext } from './CarouselSlide/CarouselSlide';

function getSlideCount(children: React.ReactNode): number | null {
  let count = 0;
  let hasCustomChildren = false;

  function visit(nodes: React.ReactNode) {
    Children.forEach(nodes, (child) => {
      if (!isValidElement<React.ComponentProps<typeof CarouselSlide>>(child)) {
        return;
      }

      if (child.type === Fragment) {
        visit(child.props.children);
      } else if (
        child.type === CarouselSlide &&
        !child.props.renderRoot &&
        (!child.props.component || typeof child.props.component === 'string')
      ) {
        count += 1;
      } else if (typeof child.type !== 'string') {
        hasCustomChildren = true;
      }
    });
  }

  visit(children);
  return hasCustomChildren ? null : count;
}

export function CarouselSlides({ children, ref, ...others }: React.ComponentProps<'div'>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(containerRef, ref);
  const slides =
    isValidElement<React.PropsWithChildren>(children) &&
    children.type === Fragment &&
    children.key === null
      ? children.props.children
      : children;
  const count = getSlideCount(slides);
  const [labels, setLabels] = useState(() => new Map<string, string>());

  useIsomorphicEffect(() => {
    const container = containerRef.current;
    if (count !== null || !container) {
      return;
    }

    const update = () => {
      const ids = Array.from(container.children, (slide) =>
        slide.getAttribute('data-mantine-carousel-slide-id')
      ).filter((id) => id !== null);
      const next = new Map(ids.map((id, index) => [id, `${index + 1} of ${ids.length}`]));

      setLabels((current) =>
        current.size === next.size && ids.every((id) => current.get(id) === next.get(id))
          ? current
          : next
      );
    };

    update();
    const observer = new MutationObserver(update);
    observer.observe(container, { childList: true });
    return () => observer.disconnect();
  }, [count]);

  let index = 0;
  function renderSlides(nodes: React.ReactNode): React.ReactNode {
    return Children.map(nodes, (child) => {
      if (!isValidElement<React.PropsWithChildren>(child) || typeof child.type === 'string') {
        return child;
      }

      if (child.type === Fragment) {
        return cloneElement(child, { children: renderSlides(child.props.children) });
      }

      index += 1;
      return (
        <CarouselSlideLabelContext value={count === null ? labels : `${index} of ${count}`}>
          {child}
        </CarouselSlideLabelContext>
      );
    });
  }

  return (
    <div {...others} ref={mergedRef}>
      {renderSlides(slides)}
    </div>
  );
}
