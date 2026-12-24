import { useState } from 'react';
import { RadioIndicator } from '../RadioIndicator/RadioIndicator';
import { RadioCard } from './RadioCard';

export default { title: 'RadioCard' };

export function Usage() {
  const [checked, setChecked] = useState(false);
  return (
    <div style={{ padding: 40 }}>
      <RadioCard p="md" checked={checked} onClick={() => setChecked((c) => !c)}>
        <RadioIndicator />
        Some label
      </RadioCard>
    </div>
  );
}
