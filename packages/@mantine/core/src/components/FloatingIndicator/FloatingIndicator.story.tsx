import { useState } from 'react';
import { FloatingIndicator } from './FloatingIndicator';

export default { title: 'FloatingIndicator' };

export function Usage() {
  const [active, setActive] = useState(1);
  const [refs, setRefs] = useState<HTMLElement[]>([]);
  const [parentRef, setParentRef] = useState<HTMLDivElement | null>(null);

  const setElementRef = (element: HTMLElement, index: number) => {
    refs[index] = element;
    setRefs(refs);
  };

  return (
    <div style={{ padding: 40 }}>
      <div
        className="elements"
        ref={(node) => setParentRef(node!)}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 15,
          alignItems: 'center',
          position: 'relative',
          maxWidth: 800,
        }}
      >
        <button
          className="target-element"
          type="button"
          onClick={() => setActive(0)}
          ref={(node) => setElementRef(node!, 0)}
          style={{ height: 120, width: 200 }}
        >
          Element 1
        </button>
        <button
          className="target-element"
          type="button"
          onClick={() => setActive(1)}
          ref={(node) => setElementRef(node!, 1)}
          style={{ width: 500 }}
        >
          Second Element
        </button>
        <button
          className="target-element"
          type="button"
          onClick={() => setActive(2)}
          ref={(node) => setElementRef(node!, 2)}
          style={{ height: 200, width: 300 }}
        >
          El 3
        </button>
        <FloatingIndicator
          target={refs[active]}
          parent={parentRef}
          c="red"
          bg="gray"
          onTransitionStart={() => console.log('start')}
          onTransitionEnd={() => console.log('end')}
        >
          Indicator
        </FloatingIndicator>
      </div>
    </div>
  );
}
