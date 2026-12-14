import { useState } from 'react';
import { Button, Group, Input, NativeSelect, Radio, Stack, TextInput } from '@mantine/core';
import { useField } from '../use-field';
import { useForm } from '../use-form';

export default { title: 'Form' };

const initialValues = {
  accepted: false,
  color: 'red',
  regions: ['north'],
  priority: 1,
};

function StandalonePriority() {
  const field = useField({ initialValue: 1, type: 'radio' });

  return (
    <Group>
      {[0, 1].map((value) => (
        <Radio
          key={value}
          name="standalone-priority"
          label={`Standalone priority ${value}`}
          {...field.getInputProps({ value })}
        />
      ))}
      <output aria-label="Standalone value">{JSON.stringify(field.getValue())}</output>
    </Group>
  );
}

function EmailForm({ disabled = false }: { disabled?: boolean }) {
  const form = useForm({ initialValues: { email: '' } });
  return (
    <form onSubmit={form.onSubmit(() => form.focusInput('email'))}>
      <TextInput
        label={disabled ? 'First email' : 'Second email'}
        type="email"
        disabled={disabled}
        {...form.getInputProps('email')}
      />
      {disabled && <Button type="submit">Save email</Button>}
    </form>
  );
}

export function NativeBindings() {
  const form = useForm({ name: 'native-bindings', initialValues });
  const [submitted, setSubmitted] = useState<typeof initialValues | null>(null);

  return (
    <Stack p="xl" maw={480} mx="auto">
      <form onSubmit={form.onSubmit(setSubmitted)}>
        <Stack>
          <Input.Wrapper id="accept-native" label="Accept terms">
            <Input
              type="checkbox"
              name="terms"
              value="yes"
              w={40}
              {...form.getInputProps('accepted', { type: 'checkbox' })}
            />
          </Input.Wrapper>
          <Group>
            {['red', 'blue'].map((value) => (
              <Input.Wrapper key={value} id={`color-${value}`} label={`Color ${value}`}>
                <Input
                  type="radio"
                  name="color"
                  w={40}
                  {...form.getInputProps('color', { type: 'radio', value })}
                />
              </Input.Wrapper>
            ))}
          </Group>
          <NativeSelect
            label="Regions"
            multiple
            data={['north', 'south', 'west']}
            styles={{ input: { height: 'auto' } }}
            {...form.getInputProps('regions')}
          />
          <Group>
            {[2, 0, 1].map((value) => (
              <Radio
                key={value}
                name="priority"
                label={`Priority ${value}`}
                disabled={value === 2}
                {...form.getInputProps('priority', { type: 'radio', value })}
              />
            ))}
          </Group>
          <Group>
            <Button type="button" variant="default" onClick={() => form.focusInput('priority')}>
              Focus priority
            </Button>
            <Button type="submit">Read form</Button>
          </Group>
          <output aria-label="Submitted values">{JSON.stringify(submitted)}</output>
        </Stack>
      </form>
      <StandalonePriority />
      <EmailForm disabled />
      <EmailForm />
    </Stack>
  );
}
