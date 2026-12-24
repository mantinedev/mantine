import { Code } from './Code';

export default { title: 'Code' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Code>Some code</Code>
      <Code color="blue.4">Code with color</Code>
    </div>
  );
}
