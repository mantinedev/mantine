import { useState } from 'react';
import { useClickOutside } from './use-click-outside';

export default { title: 'use-click-outside' };

export function Usage() {
  const [visible, setVisible] = useState(false);
  const ref = useClickOutside(() => console.log('clicked outside'));

  return (
    <div style={{ padding: 40 }}>
      {visible && (
        <div ref={ref} style={{ padding: 40, background: 'orange' }}>
          Click outside
        </div>
      )}

      <button onClick={() => setVisible((v) => !v)}>Toggle visible</button>
    </div>
  );
}

export function Iframe() {
  const [count, setCount] = useState(0);
  const ref = useClickOutside<HTMLDivElement>(() => setCount((c) => c + 1));

  return (
    <div style={{ padding: 40 }}>
      <div ref={ref} style={{ padding: 40, background: 'orange' }}>
        Outside clicks: {count}
      </div>

      <iframe
        title="Outside frame"
        srcDoc="<p>Click here to trigger outside click</p>"
        style={{ marginTop: 20, width: 400, height: 120 }}
      />
    </div>
  );
}
