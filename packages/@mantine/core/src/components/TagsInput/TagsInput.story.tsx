import { TagsInput } from './TagsInput';

export default { title: 'TagsInput' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <TagsInput
        data={['react', 'angular']}
        placeholder="Select something"
        onChange={console.log}
      />
    </div>
  );
}
