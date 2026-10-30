import {
  Button,
  Group,
  Input,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Textarea,
  useModalCloseGuard,
} from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import { isInRange, isNotEmpty, useForm } from '@mantine/form';
import { FINDERS } from './data';
import { Condition, CONDITIONS, Find, Material, MATERIALS } from './types';
import { capitalize, SEASON_END, SEASON_START } from './utils';

interface EditFindValues {
  material: Material | null;
  condition: Condition;
  description: string;
  weight: number | string;
  dateFound: string | null;
  finder: string | null;
}

interface EditFindFormProps {
  find: Find;
  onSave: (find: Find) => void;
}

const MATERIAL_OPTIONS = MATERIALS.map((value) => ({ value, label: capitalize(value) }));
const CONDITION_OPTIONS = CONDITIONS.map((value) => ({ value, label: capitalize(value) }));

export function EditFindForm({ find, onSave }: EditFindFormProps) {
  const form = useForm<EditFindValues>({
    name: 'edit-find',
    initialValues: {
      material: find.material,
      condition: find.condition,
      description: find.description,
      weight: find.weight,
      dateFound: find.dateFound,
      finder: find.finder,
    },
    validate: {
      material: isNotEmpty('Pick a material'),
      weight: isInRange({ min: 1 }, 'Enter the weight in grams'),
      dateFound: (value) =>
        !value
          ? 'Enter the date found'
          : value < SEASON_START || value > SEASON_END
            ? 'The date must fall within the season (1 June – 12 July 2026)'
            : null,
      finder: isNotEmpty('Pick the finder'),
      description: isNotEmpty('Enter a description'),
    },
  });

  const closeModal = useModalCloseGuard();

  const handleSubmit = (values: EditFindValues) => {
    onSave({
      ...find,
      material: values.material as Material,
      condition: values.condition,
      description: values.description.trim(),
      weight: Number(values.weight),
      dateFound: values.dateFound as string,
      finder: values.finder as string,
    });
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Select
            label="Material"
            placeholder="Material"
            data={MATERIAL_OPTIONS}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps('material')}
          />
          <NumberInput
            label="Weight"
            placeholder="Weight in grams"
            suffix=" g"
            thousandSeparator=","
            allowNegative={false}
            allowDecimal={false}
            hideControls
            withAsterisk
            data-autofocus
            {...form.getInputProps('weight')}
          />
          <MaskedDateInput
            label="Date found"
            minDate={SEASON_START}
            maxDate={SEASON_END}
            withAsterisk
            {...form.getInputProps('dateFound')}
          />
          <Select
            label="Finder"
            placeholder="Finder"
            data={FINDERS}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps('finder')}
          />
        </SimpleGrid>
        <Input.Wrapper label="Condition" withBlockChildren>
          <SegmentedControl
            fullWidth
            data={CONDITION_OPTIONS}
            {...form.getInputProps('condition', { withError: false })}
          />
        </Input.Wrapper>
        <Textarea
          label="Description"
          placeholder="Description"
          autosize
          minRows={2}
          withAsterisk
          {...form.getInputProps('description')}
        />
        <Group justify="flex-end">
          <Button variant="default" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Save changes</Button>
        </Group>
      </Stack>
    </form>
  );
}
