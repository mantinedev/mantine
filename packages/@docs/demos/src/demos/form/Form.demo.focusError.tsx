/* oxlint-disable no-console */

import { Button, Group, Radio, TextInput } from '@mantine/core';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group, Radio, TextInput } from '@mantine/core';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    name: 'register-form',
    initialValues: {
      name: '',
      email: '',
      contact: '',
    },

    validate: {
      name: isNotEmpty('Name is required'),
      email: isEmail('Invalid email'),
      contact: isNotEmpty('Choose how to contact you'),
    },
  });

  return (
    <form
      onSubmit={form.onSubmit(
        (values) => console.log(values),
        (errors) => {
          const firstErrorPath = Object.keys(errors)[0];
          form.focusInput(firstErrorPath);
        }
      )}
    >
      <TextInput
        withAsterisk
        label="Your name"
        placeholder="Your name"
        {...form.getInputProps('name')}
      />

      <TextInput
        withAsterisk
        label="Your email"
        placeholder="your@email.com"
        mt="md"
        {...form.getInputProps('email')}
      />

      <Radio.Group
        label="Preferred contact"
        withAsterisk
        withBlockChildren
        mt="md"
        {...form.getInputProps('contact')}
      >
        <Group>
          <Radio label="Email" value="email" />
          <Radio label="Phone" value="phone" />
        </Group>
      </Radio.Group>

      <Group justify="flex-end" mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function Demo() {
  const form = useForm({
    name: 'register-form',
    initialValues: {
      name: '',
      email: '',
      contact: '',
    },

    validate: {
      name: isNotEmpty('Name is required'),
      email: isEmail('Invalid email'),
      contact: isNotEmpty('Choose how to contact you'),
    },
  });

  return (
    <form
      onSubmit={form.onSubmit(
        (values) => console.log(values),
        (errors) => {
          const firstErrorPath = Object.keys(errors)[0];
          form.focusInput(firstErrorPath);
        }
      )}
    >
      <TextInput
        withAsterisk
        label="Your name"
        placeholder="Your name"
        {...form.getInputProps('name')}
      />

      <TextInput
        withAsterisk
        label="Your email"
        placeholder="your@email.com"
        mt="md"
        {...form.getInputProps('email')}
      />

      <Radio.Group
        label="Preferred contact"
        withAsterisk
        withBlockChildren
        mt="md"
        {...form.getInputProps('contact')}
      >
        <Group>
          <Radio label="Email" value="email" />
          <Radio label="Phone" value="phone" />
        </Group>
      </Radio.Group>

      <Group justify="flex-end" mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const focusError: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 340,
  centered: true,
};
