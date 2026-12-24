import { useState } from 'react';
import { Button, Group, Stack } from '../../../src';
import { RollingNumber } from './RollingNumber';

export default { title: 'RollingNumber' };

export function Usage() {
  const [value, setValue] = useState(1234.56);

  return (
    <div style={{ padding: 40 }}>
      <Stack>
        <RollingNumber value={value} prefix="$ " thousandSeparator decimalScale={2} fz="36px" />
        <Group>
          <Button onClick={() => setValue((v) => v + 1)}>+1</Button>
          <Button onClick={() => setValue((v) => v - 1)}>-1</Button>
          <Button onClick={() => setValue((v) => v + 100)}>+100</Button>
          <Button onClick={() => setValue((v) => v - 100)}>-100</Button>
          <Button onClick={() => setValue(Math.random() * 10000)}>Random</Button>
        </Group>
      </Stack>
    </div>
  );
}
