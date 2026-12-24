import { useState } from 'react';
import { Button } from '../Button';
import { NumberInput } from './NumberInput';

export default { title: 'NumberInput' };

export function Usage() {
  const [value, setValue] = useState<number | string>('0.');
  return (
    <div style={{ padding: 40 }}>
      <NumberInput
        value={value}
        max={20}
        label="Number input"
        placeholder="Number input"
        decimalSeparator=","
        onChange={setValue}
        onValueChange={console.log}
      />
      {typeof value === 'number' ? `${value} number` : `${value === '' ? 'empty' : value} string`}
      <Button onClick={() => setValue(245.32)}>Set value to float</Button>
    </div>
  );
}
