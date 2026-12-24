import { useState } from 'react';
import { Pagination } from './Pagination';

export default { title: 'Pagination' };

export function Usage() {
  const [value, setValue] = useState(1);
  return (
    <>
      Current page: {value}
      <Pagination total={20} value={value} onChange={setValue} withEdges />
    </>
  );
}
