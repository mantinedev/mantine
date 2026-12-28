import { TextInput } from './TextInput';

export default { title: 'TextInput' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <TextInput
        label="Text input"
        placeholder="This is text input"
        description="Description"
        error="Error"
        id="test-id"
        labelProps={{ style: { color: 'red' } }}
        descriptionProps={{ style: { color: 'red' } }}
        errorProps={{ style: { color: 'blue' } }}
      />
    </div>
  );
}
