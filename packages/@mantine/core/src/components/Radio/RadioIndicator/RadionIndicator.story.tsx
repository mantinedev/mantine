import { useState } from 'react';
import { RadioIndicator } from './RadioIndicator';

export default { title: 'RadioIndicator' };

export function Usage() {
  const [checked, setChecked] = useState(false);
  return (
    <div style={{ padding: 40 }}>
      <RadioIndicator checked={checked} onClick={() => setChecked((c) => !c)} />
      <RadioIndicator checked={checked} onClick={() => setChecked((c) => !c)} variant="outline" />
      <RadioIndicator
        checked={checked}
        onClick={() => setChecked((c) => !c)}
        variant="outline"
        disabled
      />
      <RadioIndicator checked={checked} onClick={() => setChecked((c) => !c)} disabled />
    </div>
  );
}
