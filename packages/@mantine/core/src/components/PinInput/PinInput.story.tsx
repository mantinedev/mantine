import { useState } from 'react';
import { Button } from '../Button';
import { PinInput } from './PinInput';

export default { title: 'PinInput' };

export function Usage() {
  const [value, setValue] = useState('');
  return (
    <div style={{ padding: 40 }}>
      <PinInput id="test-id" value={value} onChange={setValue} />
      <Button onClick={() => setValue('')}>Reset</Button>
    </div>
  );
}
