import { Select } from './Select';

export default { title: 'Select' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Select<'React' | 'Angular' | 'Svelte' | number>
        data={['React', 'Angular', 'Svelte', 100]}
        placeholder="Select something"
        searchable
        autoSelectOnBlur
        rightSection="right"
        onChange={console.log}
      />
    </div>
  );
}
