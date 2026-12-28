import { JsonInput } from './JsonInput';

export default { title: 'JsonInput' };

export function Usage() {
  return (
    <>
      <JsonInput defaultValue='{ "a": 1, "B": 2 }' label="Usage" placeholder="Usage" formatOnBlur />
      <JsonInput defaultValue='{ "a": 1, "B": 2 }' label="Usage" placeholder="Usage" size="sm" />
    </>
  );
}
