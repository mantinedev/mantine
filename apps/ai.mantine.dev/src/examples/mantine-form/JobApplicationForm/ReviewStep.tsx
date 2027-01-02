import dayjs from 'dayjs';
import { Anchor, Divider, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import type { ApplicationForm } from './types';
import classes from './ReviewStep.module.css';

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <Text size="xs">{label}</Text>
      <Text size="sm" fw={500} c="var(--mantine-color-bright)">
        {value || '—'}
      </Text>
    </div>
  );
}

export function ReviewStep({
  form,
  onEdit,
}: {
  form: ApplicationForm;
  onEdit: (step: number) => void;
}) {
  const values = form.getValues();

  return (
    <Stack gap="xl">
      <section className={classes.section}>
        <Group justify="space-between" mb="md">
          <Title order={3} size="h4">
            Personal
          </Title>
          <Anchor component="button" type="button" size="sm" onClick={() => onEdit(0)}>
            Edit personal details
          </Anchor>
        </Group>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Detail label="Name" value={`${values.firstName} ${values.lastName}`} />
          <Detail label="Email" value={values.email} />
          <Detail label="Phone" value={values.phone} />
          <Detail label="LinkedIn" value={values.linkedin} />
        </SimpleGrid>
      </section>
      <Divider />
      <section className={classes.section}>
        <Group justify="space-between" mb="md">
          <Title order={3} size="h4">
            Experience
          </Title>
          <Anchor component="button" type="button" size="sm" onClick={() => onEdit(1)}>
            Edit experience
          </Anchor>
        </Group>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Detail label="Current title" value={values.currentTitle} />
          <Detail label="Years of experience" value={String(values.yearsOfExperience)} />
        </SimpleGrid>
        <Stack gap="xs" mt="md">
          {values.positions.map((position) => (
            <Text key={position.id} size="sm">
              <strong>{position.title}</strong> at {position.company} ·{' '}
              {position.years[0]?.slice(0, 4)}–{position.years[1]?.slice(0, 4)}
            </Text>
          ))}
        </Stack>
      </section>
      <Divider />
      <section className={classes.section}>
        <Group justify="space-between" mb="md">
          <Title order={3} size="h4">
            Availability
          </Title>
          <Anchor component="button" type="button" size="sm" onClick={() => onEdit(2)}>
            Edit availability
          </Anchor>
        </Group>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Detail
            label="Earliest start"
            value={values.startDate && dayjs(values.startDate).format('MMMM D, YYYY')}
          />
          <Detail
            label="Work arrangement"
            value={
              values.workMode === 'onsite'
                ? 'On-site'
                : values.workMode
                  ? `${values.workMode[0].toUpperCase()}${values.workMode.slice(1)}`
                  : ''
            }
          />
          <Detail
            label="Expected annual salary"
            value={values.salary !== '' ? `$${Number(values.salary).toLocaleString()}` : ''}
          />
          <Detail label="Notes" value={values.notes} />
        </SimpleGrid>
      </section>
    </Stack>
  );
}
