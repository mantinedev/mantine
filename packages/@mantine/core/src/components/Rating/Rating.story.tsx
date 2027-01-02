import { useState } from 'react';
import { Stack } from '../Stack';
import { Rating } from './Rating';

export default { title: 'Rating' };

export function Usage() {
  const [value, setValue] = useState(0);

  return (
    <Stack p="md">
      <Rating size="lg" value={value} onChange={setValue} />
      <div>Value: {value}</div>
    </Stack>
  );
}
