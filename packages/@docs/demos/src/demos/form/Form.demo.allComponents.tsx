/* oxlint-disable no-console */
import {
  AlphaSlider,
  AngleSlider,
  Autocomplete,
  Button,
  Cascader,
  Checkbox,
  Chip,
  ColorInput,
  ColorPicker,
  ColorWheel,
  ComboboxPopover,
  Editable,
  Fieldset,
  FileButton,
  FileInput,
  Group,
  HueSlider,
  Input,
  JsonInput,
  MaskInput,
  Mentions,
  MultiSelect,
  NativeSelect,
  NumberInput,
  PasswordInput,
  PhoneInput,
  PinInput,
  Radio,
  RangeSlider,
  Rating,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TagsInput,
  Text,
  Textarea,
  TextInput,
  TreeSelect,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { MantineDemo } from '@mantinex/demo';
import { data as cascaderData, dataCode as cascaderDataCode } from '../core/Cascader/data';
import { data as treeData, dataCode as treeDataCode } from '../core/TreeSelect/data';

const codeTextInput = `
import { TextInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      email: '',
    },

    validate: {
      email: (value) => (/^\\S+@\\S+$/.test(value) ? null : 'Invalid email'),
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TextInput
        withAsterisk
        label="Email"
        placeholder="your@email.com"
        {...form.getInputProps('email')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoTextInput() {
  const form = useForm({
    initialValues: {
      email: '',
    },

    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TextInput
        withAsterisk
        label="Email"
        placeholder="your@email.com"
        {...form.getInputProps('email')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const textInput: MantineDemo = {
  type: 'code',
  component: DemoTextInput,
  code: codeTextInput,
};

const codeAngleSlider = `
import { AngleSlider, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      angle: 0,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <AngleSlider
        aria-label="Angle"
        {...form.getInputProps('angle')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoAngleSlider() {
  const form = useForm({
    initialValues: {
      angle: 0,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <AngleSlider aria-label="Angle" {...form.getInputProps('angle')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const angleSlider: MantineDemo = {
  type: 'code',
  component: DemoAngleSlider,
  code: codeAngleSlider,
};

const codeCheckbox = `
import { Checkbox, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      termsParams: false,
    },

    validate: {
      termsParams: (value) => (value ? null : 'You must agree to sell your soul'),
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Checkbox
        label="I agree to sell my privacy"
        {...form.getInputProps('termsParams', { type: 'checkbox' })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoCheckbox() {
  const form = useForm({
    initialValues: {
      termsParams: false,
    },

    validate: {
      termsParams: (value) => (value ? null : 'You must agree to sell your soul'),
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Checkbox
        label="I agree to sell my privacy"
        {...form.getInputProps('termsParams', { type: 'checkbox' })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const checkbox: MantineDemo = {
  type: 'code',
  component: DemoCheckbox,
  code: codeCheckbox,
};

const codeCheckboxGroup = `
import { Checkbox, Group, Button } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      favFrameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Checkbox.Group
        label="Select your favorite frameworks/libraries"
        withAsterisk
        {...form.getInputProps('favFrameworks')}
      >
        <Group>
          <Checkbox value="react" label="React" />
          <Checkbox value="mantine" label="Mantine" />
          <Checkbox value="ng" label="Angular" />
          <Checkbox value="svelte" label="Svelte" />
        </Group>
      </Checkbox.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoCheckboxGroup() {
  const form = useForm({
    initialValues: {
      favFrameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Checkbox.Group
        label="Select your favorite frameworks/libraries"
        withAsterisk
        {...form.getInputProps('favFrameworks')}
      >
        <Group>
          <Checkbox value="react" label="React" />
          <Checkbox value="mantine" label="Mantine" />
          <Checkbox value="ng" label="Angular" />
          <Checkbox value="svelte" label="Svelte" />
        </Group>
      </Checkbox.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const checkboxGroup: MantineDemo = {
  type: 'code',
  component: DemoCheckboxGroup,
  code: codeCheckboxGroup,
};

const codeChip = `
import { Chip, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      awesome: false,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Chip
        {...form.getInputProps('awesome', { type: 'checkbox' })}
      >
        Mantine is awesome
      </Chip>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoChip() {
  const form = useForm({
    initialValues: {
      awesome: false,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Chip {...form.getInputProps('awesome', { type: 'checkbox' })}>Mantine is awesome</Chip>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const chip: MantineDemo = {
  type: 'code',
  component: DemoChip,
  code: codeChip,
};

const codeColorInput = `
import { ColorInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      color: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ColorInput
        label="Your favorite color"
        placeholder="Pick color"
        {...form.getInputProps('color')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoColorInput() {
  const form = useForm({
    initialValues: {
      color: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ColorInput
        label="Your favorite color"
        placeholder="Pick color"
        {...form.getInputProps('color')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const colorInput: MantineDemo = {
  type: 'code',
  component: DemoColorInput,
  code: codeColorInput,
};

const codeColorPicker = `
import { ColorPicker, Text, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      color: '#000000',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Pick color</Text>
      <ColorPicker
        format="hex"
        {...form.getInputProps('color')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoColorPicker() {
  const form = useForm({
    initialValues: {
      color: '#000000',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Pick color
      </Text>
      <ColorPicker format="hex" {...form.getInputProps('color')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const colorPicker: MantineDemo = {
  type: 'code',
  component: DemoColorPicker,
  code: codeColorPicker,
};

const codeFieldset = `
import { Fieldset, TextInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      name: '',
      email: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Fieldset legend="Personal information">
        <TextInput
          label="Name"
          placeholder="Your name"
          {...form.getInputProps('name')}
        />
        <TextInput
          label="Email"
          placeholder="Your email"
          mt="md"
          {...form.getInputProps('email')}
        />
      </Fieldset>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoFieldset() {
  const form = useForm({
    initialValues: {
      name: '',
      email: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Fieldset legend="Personal information">
        <TextInput label="Name" placeholder="Your name" {...form.getInputProps('name')} />
        <TextInput
          label="Email"
          placeholder="Your email"
          mt="md"
          {...form.getInputProps('email')}
        />
      </Fieldset>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const fieldset: MantineDemo = {
  type: 'code',
  component: DemoFieldset,
  code: codeFieldset,
};

const codeFileInput = `
import { FileInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      avatar: null,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <FileInput
        label="Avatar"
        placeholder="Upload avatar"
        {...form.getInputProps('avatar')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoFileInput() {
  const form = useForm<{ avatar: File | null }>({
    initialValues: {
      avatar: null,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <FileInput label="Avatar" placeholder="Upload avatar" {...form.getInputProps('avatar')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const fileInput: MantineDemo = {
  type: 'code',
  component: DemoFileInput,
  code: codeFileInput,
};

const codeInput = `
import { Input, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      phone: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Input.Wrapper label="Phone" withAsterisk>
        <Input
          component="input"
          placeholder="Your phone"
          {...form.getInputProps('phone')}
        />
      </Input.Wrapper>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoInput() {
  const form = useForm({
    initialValues: {
      phone: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Input.Wrapper label="Phone" withAsterisk>
        <Input component="input" placeholder="Your phone" {...form.getInputProps('phone')} />
      </Input.Wrapper>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const input: MantineDemo = {
  type: 'code',
  component: DemoInput,
  code: codeInput,
};

const codeJsonInput = `
import { JsonInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      packageJson: '{"name": "mantine"}',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <JsonInput
        label="package.json"
        placeholder="package.json"
        formatOnBlur
        autosize
        minRows={4}
        {...form.getInputProps('packageJson')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoJsonInput() {
  const form = useForm({
    initialValues: {
      packageJson: '{"name": "mantine"}',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <JsonInput
        label="package.json"
        placeholder="package.json"
        formatOnBlur
        autosize
        minRows={4}
        {...form.getInputProps('packageJson')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const jsonInput: MantineDemo = {
  type: 'code',
  component: DemoJsonInput,
  code: codeJsonInput,
};

const codeNativeSelect = `
import { NativeSelect, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      framework: 'React',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <NativeSelect
        label="Select framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoNativeSelect() {
  const form = useForm({
    initialValues: {
      framework: 'React',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <NativeSelect
        label="Select framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const nativeSelect: MantineDemo = {
  type: 'code',
  component: DemoNativeSelect,
  code: codeNativeSelect,
};

const codeNumberInput = `
import { NumberInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      age: 18,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <NumberInput
        label="Your age"
        placeholder="Your age"
        min={0}
        max={120}
        {...form.getInputProps('age')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoNumberInput() {
  const form = useForm({
    initialValues: {
      age: 18,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <NumberInput
        label="Your age"
        placeholder="Your age"
        min={0}
        max={120}
        {...form.getInputProps('age')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const numberInput: MantineDemo = {
  type: 'code',
  component: DemoNumberInput,
  code: codeNumberInput,
};

const codePasswordInput = `
import { PasswordInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      password: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <PasswordInput
        label="Password"
        placeholder="Your password"
        {...form.getInputProps('password')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoPasswordInput() {
  const form = useForm({
    initialValues: {
      password: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <PasswordInput
        label="Password"
        placeholder="Your password"
        {...form.getInputProps('password')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const passwordInput: MantineDemo = {
  type: 'code',
  component: DemoPasswordInput,
  code: codePasswordInput,
};

const codePinInput = `
import { PinInput, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      pin: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Enter PIN</Text>
      <PinInput
        {...form.getInputProps('pin')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoPinInput() {
  const form = useForm({
    initialValues: {
      pin: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Enter PIN
      </Text>
      <PinInput {...form.getInputProps('pin')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const pinInput: MantineDemo = {
  type: 'code',
  component: DemoPinInput,
  code: codePinInput,
};

const codeRadioGroup = `
import { Radio, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      framework: 'react',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Radio.Group
        label="Select your favorite framework/library"
        {...form.getInputProps('framework')}
      >
        <Group>
          <Radio value="react" label="React" />
          <Radio value="mantine" label="Mantine" />
          <Radio value="ng" label="Angular" />
          <Radio value="svelte" label="Svelte" />
        </Group>
      </Radio.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoRadioGroup() {
  const form = useForm({
    initialValues: {
      framework: 'react',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Radio.Group
        label="Select your favorite framework/library"
        {...form.getInputProps('framework')}
      >
        <Group>
          <Radio value="react" label="React" />
          <Radio value="mantine" label="Mantine" />
          <Radio value="ng" label="Angular" />
          <Radio value="svelte" label="Svelte" />
        </Group>
      </Radio.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const radioGroup: MantineDemo = {
  type: 'code',
  component: DemoRadioGroup,
  code: codeRadioGroup,
};

const codeRangeSlider = `
import { RangeSlider, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      range: [20, 80] as [number, number],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Price range</Text>
      <RangeSlider
        {...form.getInputProps('range')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoRangeSlider() {
  const form = useForm({
    initialValues: {
      range: [20, 80] as [number, number],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Price range
      </Text>
      <RangeSlider {...form.getInputProps('range')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const rangeSlider: MantineDemo = {
  type: 'code',
  component: DemoRangeSlider,
  code: codeRangeSlider,
};

const codeRating = `
import { Rating, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      rating: 0,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Rating</Text>
      <Rating
        {...form.getInputProps('rating')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoRating() {
  const form = useForm({
    initialValues: {
      rating: 0,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Rating
      </Text>
      <Rating {...form.getInputProps('rating')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const rating: MantineDemo = {
  type: 'code',
  component: DemoRating,
  code: codeRating,
};

const codeSegmentedControl = `
import { SegmentedControl, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      framework: 'React',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Select framework</Text>
      <SegmentedControl
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoSegmentedControl() {
  const form = useForm({
    initialValues: {
      framework: 'React',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Select framework
      </Text>
      <SegmentedControl
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const segmentedControl: MantineDemo = {
  type: 'code',
  component: DemoSegmentedControl,
  code: codeSegmentedControl,
};

const codeSlider = `
import { Slider, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      value: 40,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>Volume</Text>
      <Slider
        {...form.getInputProps('value')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoSlider() {
  const form = useForm({
    initialValues: {
      value: 40,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Text size="sm" fw={500} mb={3}>
        Volume
      </Text>
      <Slider {...form.getInputProps('value')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const slider: MantineDemo = {
  type: 'code',
  component: DemoSlider,
  code: codeSlider,
};

const codeSwitch = `
import { Switch, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      notifications: false,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Switch
        label="Enable notifications"
        {...form.getInputProps('notifications', { type: 'checkbox' })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoSwitch() {
  const form = useForm({
    initialValues: {
      notifications: false,
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Switch
        label="Enable notifications"
        {...form.getInputProps('notifications', { type: 'checkbox' })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const switchDemo: MantineDemo = {
  type: 'code',
  component: DemoSwitch,
  code: codeSwitch,
};

const codeSwitchGroup = `
import { Switch, Group, Button } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      favFrameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Switch.Group
        label="Select your favorite frameworks/libraries"
        {...form.getInputProps('favFrameworks')}
      >
        <Group>
          <Switch value="react" label="React" />
          <Switch value="mantine" label="Mantine" />
          <Switch value="ng" label="Angular" />
          <Switch value="svelte" label="Svelte" />
        </Group>
      </Switch.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoSwitchGroup() {
  const form = useForm({
    initialValues: {
      favFrameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Switch.Group
        label="Select your favorite frameworks/libraries"
        {...form.getInputProps('favFrameworks')}
      >
        <Group>
          <Switch value="react" label="React" />
          <Switch value="mantine" label="Mantine" />
          <Switch value="ng" label="Angular" />
          <Switch value="svelte" label="Svelte" />
        </Group>
      </Switch.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const switchGroup: MantineDemo = {
  type: 'code',
  component: DemoSwitchGroup,
  code: codeSwitchGroup,
};

const codeTextarea = `
import { Textarea, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      message: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Textarea
        label="Your message"
        placeholder="Your message"
        {...form.getInputProps('message')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoTextarea() {
  const form = useForm({
    initialValues: {
      message: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Textarea
        label="Your message"
        placeholder="Your message"
        {...form.getInputProps('message')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const textarea: MantineDemo = {
  type: 'code',
  component: DemoTextarea,
  code: codeTextarea,
};

const codeAutocomplete = `
import { Autocomplete, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      framework: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Autocomplete
        label="Pick framework"
        placeholder="Pick framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoAutocomplete() {
  const form = useForm({
    initialValues: {
      framework: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Autocomplete
        label="Pick framework"
        placeholder="Pick framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const autocomplete: MantineDemo = {
  type: 'code',
  component: DemoAutocomplete,
  code: codeAutocomplete,
};

const codeMultiSelect = `
import { MultiSelect, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      frameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MultiSelect
        label="Pick frameworks"
        placeholder="Pick frameworks"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('frameworks')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoMultiSelect() {
  const form = useForm({
    initialValues: {
      frameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MultiSelect
        label="Pick frameworks"
        placeholder="Pick frameworks"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('frameworks')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const multiSelect: MantineDemo = {
  type: 'code',
  component: DemoMultiSelect,
  code: codeMultiSelect,
};

const codeSelect = `
import { Select, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      framework: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Select
        label="Pick framework"
        placeholder="Pick framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoSelect() {
  const form = useForm({
    initialValues: {
      framework: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Select
        label="Pick framework"
        placeholder="Pick framework"
        data={['React', 'Angular', 'Svelte', 'Vue']}
        {...form.getInputProps('framework')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const select: MantineDemo = {
  type: 'code',
  component: DemoSelect,
  code: codeSelect,
};

const codeTagsInput = `
import { TagsInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      frameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TagsInput
        label="Press Enter to submit a tag"
        placeholder="Enter tag"
        {...form.getInputProps('frameworks')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoTagsInput() {
  const form = useForm({
    initialValues: {
      frameworks: [],
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TagsInput
        label="Press Enter to submit a tag"
        placeholder="Enter tag"
        {...form.getInputProps('frameworks')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const tagsInput: MantineDemo = {
  type: 'code',
  component: DemoTagsInput,
  code: codeTagsInput,
};

const codeMaskInput = `
import { MaskInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: {
      phone: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MaskInput
        mask="(999) 999-9999"
        placeholder="(___) ___-____"
        label="Phone"
        {...form.getInputProps('phone')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoMaskInput() {
  const form = useForm({
    initialValues: {
      phone: '',
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MaskInput
        mask="(999) 999-9999"
        placeholder="(___) ___-____"
        label="Phone"
        {...form.getInputProps('phone')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const maskInput: MantineDemo = {
  type: 'code',
  component: DemoMaskInput,
  code: codeMaskInput,
};

const codeAlphaSlider = `
import { AlphaSlider, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { opacity: 0.5 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <AlphaSlider
        aria-label="Opacity"
        color="#228be6"
        value={form.values.opacity}
        onChange={(value) => form.setFieldValue('opacity', value)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoAlphaSlider() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { opacity: 0.5 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <AlphaSlider
        aria-label="Opacity"
        color="#228be6"
        value={form.values.opacity}
        onChange={(value) => form.setFieldValue('opacity', value)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const alphaSlider: MantineDemo = {
  type: 'code',
  component: DemoAlphaSlider,
  code: codeAlphaSlider,
};

const codeCascader = `
import { Button, Cascader, Group } from '@mantine/core';
import { useForm } from '@mantine/form';
import { data } from './data';

function Demo() {
  const form = useForm({
    initialValues: { location: null as string[] | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Cascader
        label="Location"
        placeholder="Pick location"
        data={data}
        withColumns={false}
        {...form.getInputProps('location')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoCascader() {
  const form = useForm({
    initialValues: { location: null as string[] | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Cascader
        label="Location"
        placeholder="Pick location"
        data={cascaderData}
        withColumns={false}
        {...form.getInputProps('location')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const cascader: MantineDemo = {
  type: 'code',
  component: DemoCascader,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code: codeCascader },
    { fileName: 'data.ts', language: 'tsx', code: cascaderDataCode },
  ],
};

const codeChipGroup = `
import { Button, Chip, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { frameworks: [] as string[] },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Chip.Group multiple {...form.getInputProps('frameworks')}>
        <Group>
          <Chip value="react">React</Chip>
          <Chip value="vue">Vue</Chip>
          <Chip value="svelte">Svelte</Chip>
        </Group>
      </Chip.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoChipGroup() {
  const form = useForm({
    initialValues: { frameworks: [] as string[] },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Chip.Group multiple {...form.getInputProps('frameworks')}>
        <Group>
          <Chip value="react">React</Chip>
          <Chip value="vue">Vue</Chip>
          <Chip value="svelte">Svelte</Chip>
        </Group>
      </Chip.Group>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const chipGroup: MantineDemo = {
  type: 'code',
  component: DemoChipGroup,
  code: codeChipGroup,
};

const codeColorWheel = `
import { Button, ColorWheel, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { hue: 210 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ColorWheel aria-label="Hue" {...form.getInputProps('hue')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoColorWheel() {
  const form = useForm({
    initialValues: { hue: 210 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ColorWheel aria-label="Hue" {...form.getInputProps('hue')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const colorWheel: MantineDemo = {
  type: 'code',
  component: DemoColorWheel,
  code: codeColorWheel,
};

const codeComboboxPopover = `
import { Button, ComboboxPopover, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { framework: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ComboboxPopover
        data={['React', 'Angular', 'Vue', 'Svelte']}
        {...form.getInputProps('framework')}
      >
        <ComboboxPopover.Target>
          <Button variant="default">{form.values.framework || 'Select framework'}</Button>
        </ComboboxPopover.Target>
      </ComboboxPopover>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoComboboxPopover() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { framework: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <ComboboxPopover
        data={['React', 'Angular', 'Vue', 'Svelte']}
        {...form.getInputProps('framework')}
      >
        <ComboboxPopover.Target>
          <Button variant="default">{form.values.framework || 'Select framework'}</Button>
        </ComboboxPopover.Target>
      </ComboboxPopover>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const comboboxPopover: MantineDemo = {
  type: 'code',
  component: DemoComboboxPopover,
  code: codeComboboxPopover,
};

const codeEditable = `
import { Button, Editable, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { title: 'Untitled project' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Editable aria-label="Project title" {...form.getInputProps('title')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoEditable() {
  const form = useForm({
    initialValues: { title: 'Untitled project' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Editable aria-label="Project title" {...form.getInputProps('title')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const editable: MantineDemo = {
  type: 'code',
  component: DemoEditable,
  code: codeEditable,
};

const codeFileButton = `
import { Button, FileButton, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { file: null as File | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <FileButton onChange={(file) => form.setFieldValue('file', file)}>
        {(props) => <Button {...props}>{form.values.file?.name || 'Choose file'}</Button>}
      </FileButton>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoFileButton() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { file: null as File | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <FileButton onChange={(file) => form.setFieldValue('file', file)}>
        {(props) => <Button {...props}>{form.values.file?.name || 'Choose file'}</Button>}
      </FileButton>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const fileButton: MantineDemo = {
  type: 'code',
  component: DemoFileButton,
  code: codeFileButton,
};

const codeHueSlider = `
import { Button, Group, HueSlider } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { hue: 210 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <HueSlider
        aria-label="Hue"
        value={form.values.hue}
        onChange={(value) => form.setFieldValue('hue', value)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoHueSlider() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { hue: 210 },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <HueSlider
        aria-label="Hue"
        value={form.values.hue}
        onChange={(value) => form.setFieldValue('hue', value)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const hueSlider: MantineDemo = {
  type: 'code',
  component: DemoHueSlider,
  code: codeHueSlider,
};

const codeMentions = `
import { Button, Group, Mentions } from '@mantine/core';
import { useForm } from '@mantine/form';

const users = [
  { id: 'walter', display: 'Walter White' },
  { id: 'jesse', display: 'Jesse Pinkman' },
];

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { comment: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Mentions
        label="Comment"
        placeholder="Type @ to mention someone"
        value={form.values.comment}
        onChange={(payload) => form.setFieldValue('comment', payload.value)}
      >
        <Mentions.Mention trigger="@" data={users} />
      </Mentions>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

const users = [
  { id: 'walter', display: 'Walter White' },
  { id: 'jesse', display: 'Jesse Pinkman' },
];

function DemoMentions() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { comment: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Mentions
        label="Comment"
        placeholder="Type @ to mention someone"
        value={form.values.comment}
        onChange={(payload) => form.setFieldValue('comment', payload.value)}
      >
        <Mentions.Mention trigger="@" data={users} />
      </Mentions>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const mentions: MantineDemo = {
  type: 'code',
  component: DemoMentions,
  code: codeMentions,
};

const codePhoneInput = `
import { Button, Group, PhoneInput } from '@mantine/core';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { phone: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <PhoneInput label="Phone number" defaultCountry="us" {...form.getInputProps('phone')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoPhoneInput() {
  const form = useForm({
    initialValues: { phone: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <PhoneInput label="Phone number" defaultCountry="us" {...form.getInputProps('phone')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const phoneInput: MantineDemo = {
  type: 'code',
  component: DemoPhoneInput,
  code: codePhoneInput,
};

const codeTreeSelect = `
import { Button, Group, TreeSelect } from '@mantine/core';
import { useForm } from '@mantine/form';
import { data } from './data';

function Demo() {
  const form = useForm({
    initialValues: { product: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TreeSelect
        label="Product"
        placeholder="Pick a product"
        data={data}
        {...form.getInputProps('product')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoTreeSelect() {
  const form = useForm({
    initialValues: { product: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TreeSelect
        label="Product"
        placeholder="Pick a product"
        data={treeData}
        {...form.getInputProps('product')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const treeSelect: MantineDemo = {
  type: 'code',
  component: DemoTreeSelect,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code: codeTreeSelect },
    { fileName: 'data.ts', language: 'tsx', code: treeDataCode },
  ],
};
