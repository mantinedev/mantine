import { useState } from 'react';
import { FileInput } from './FileInput';

export default { title: 'FileInput' };

export function Usage() {
  const [value, setValue] = useState<File | null>(null);
  return (
    <div style={{ padding: 40 }}>
      <FileInput placeholder="Pick file" value={value} onChange={setValue} />
    </div>
  );
}
