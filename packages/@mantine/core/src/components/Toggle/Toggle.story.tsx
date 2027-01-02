import { useState } from 'react';
import { Toggle } from './Toggle';

export default { title: 'Toggle' };

export function Usage() {
  const [active, setActive] = useState(false);

  return (
    <div style={{ padding: 40 }}>
      <Toggle active={active} onClick={() => setActive((v) => !v)}>
        B
      </Toggle>
    </div>
  );
}
