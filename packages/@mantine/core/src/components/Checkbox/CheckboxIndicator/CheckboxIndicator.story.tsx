import { useState } from 'react';
import { CheckboxIndicator } from './CheckboxIndicator';

export default { title: 'CheckboxIndicator' };

export function Usage() {
  const [checked, setChecked] = useState(false);
  return (
    <div style={{ padding: 40 }}>
      <CheckboxIndicator checked={checked} onClick={() => setChecked((c) => !c)} />
      <CheckboxIndicator
        checked={checked}
        onClick={() => setChecked((c) => !c)}
        variant="outline"
      />
      <CheckboxIndicator
        checked={checked}
        onClick={() => setChecked((c) => !c)}
        variant="outline"
        disabled
      />
      <CheckboxIndicator checked={checked} onClick={() => setChecked((c) => !c)} disabled />
    </div>
  );
}
