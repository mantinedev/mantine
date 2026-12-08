import { useState } from 'react';
import {
  Alert,
  Anchor,
  Button,
  Container,
  Fieldset,
  Group,
  Input,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
  useModal,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { Actions } from './Actions';
import { ConditionGroup } from './ConditionGroup';
import { INITIAL, MEMBERS, SAMPLE, STATUSES, TRIGGERS } from './data';
import { describeActions, describeRule, evaluateGroup } from './preview';
import type { RuleValues } from './types';
import { validateRule } from './validation';

export function AutomationRuleForm() {
  const [submitted, setSubmitted] = useState<RuleValues | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const form = useForm<RuleValues>({
    name: 'automation-rule',
    initialValues: INITIAL,
    validate: validateRule,
  });
  const trigger = form.useWatchValue('trigger');
  const conditions = form.useWatchValue('conditions');
  const actions = form.useWatchValue('actions');
  const modal = useModal({ title: 'Test rule' });

  function testRule() {
    const values = form.getValues();
    const conditionsValid = !Object.keys(validateRule(values)).some((path) =>
      path.startsWith('conditions.')
    );
    const { matched, results } = conditionsValid
      ? evaluateGroup(values.conditions)
      : { matched: false, results: [] };
    modal.open({
      children: (
        <Stack gap="sm">
          <Text size="sm" fw={600}>
            Sample issue
          </Text>
          {[
            ['Title', SAMPLE.title],
            ['Description', SAMPLE.description],
            ['Status', SAMPLE.status],
            ['Priority', SAMPLE.priority],
            ['Assignee', MEMBERS.find((member) => member.value === SAMPLE.assignee)?.label ?? ''],
            ['Labels', SAMPLE.labels.join(', ')],
            ['Story points', String(SAMPLE.storyPoints)],
            ['Due date', SAMPLE.dueDate],
            ['Created at', SAMPLE.createdAt],
            ['Is blocked', SAMPLE.isBlocked ? 'Yes' : 'No'],
          ].map(([name, value]) => (
            <Text size="sm" key={name}>
              {name}: {value}
            </Text>
          ))}
          <Text size="sm" fw={600}>
            Conditions
          </Text>
          {!conditionsValid && (
            <Alert color="red">Complete the conditions before testing this rule.</Alert>
          )}
          {results.map((result, index) => (
            <Text size="sm" key={index}>
              {result.matched ? 'Matched' : 'Not matched'}: {result.description}
            </Text>
          ))}
          <Text size="sm" fw={600}>
            Actions that would run
          </Text>
          {matched ? (
            form.getValues().actions.map((action) => (
              <Text size="sm" key={action.id}>
                {describeActions([action], true)}
              </Text>
            ))
          ) : (
            <Text size="sm">None — conditions did not match.</Text>
          )}
        </Stack>
      ),
    });
  }
  function submit(values: RuleValues) {
    setShowErrors(false);
    setSubmitted(structuredClone(values));
    notifications.show({
      title: 'Rule created',
      message: `${values.name} · ${TRIGGERS.find((trigger) => trigger.value === values.trigger.event)?.label}`,
    });
  }
  function focusError(path: string) {
    if (path.endsWith('.items') || path === 'actions') {
      document
        .querySelector<HTMLButtonElement>(
          path === 'actions'
            ? 'button[data-add-action]'
            : `button[data-add-condition="${path.slice(0, -6)}"]`
        )
        ?.focus();
    } else {
      form.focusInput(path);
    }
  }
  function onErrors(errors: Record<string, unknown>) {
    setShowErrors(true);
    focusError(Object.keys(errors)[0]);
  }
  return (
    <Container size="md" py="xl">
      <form noValidate onSubmit={form.onSubmit(submit, onErrors)}>
        <Stack gap="xl">
          <div>
            <Title order={1}>Automation rule</Title>
            <Text size="sm">
              Define when a rule runs, which issues match, and what happens next.
            </Text>
          </div>
          {showErrors && Object.keys(form.errors).length > 0 && (
            <Alert color="red" title="There is a problem">
              {Object.entries(form.errors).map(([path, message]) => (
                <Anchor
                  component="button"
                  type="button"
                  c="red"
                  display="block"
                  ta="left"
                  size="sm"
                  key={path}
                  onClick={() => focusError(path)}
                >
                  {message}
                </Anchor>
              ))}
            </Alert>
          )}
          <Stack gap="md">
            <TextInput
              label="Name"
              placeholder="Name your rule"
              withAsterisk
              {...form.getInputProps('name')}
            />
            <Textarea
              label="Description"
              placeholder="Describe what this rule does"
              autosize
              minRows={2}
              {...form.getInputProps('description')}
            />
          </Stack>
          <Stack gap="sm">
            <Select
              label="Event"
              placeholder="Choose event"
              withAsterisk
              data={TRIGGERS}
              {...form.getInputProps('trigger.event')}
              onChange={(value) => {
                form.setFieldValue('trigger.event', value);
                form.setFieldValue('trigger.fromStatus', null);
                form.setFieldValue('trigger.toStatus', null);
              }}
            />
            {trigger.event === 'status_changed' && (
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <Select
                  label="From status"
                  placeholder="Any status"
                  clearable
                  data={STATUSES}
                  {...form.getInputProps('trigger.fromStatus')}
                />
                <Select
                  label="To status"
                  placeholder="Any status"
                  clearable
                  data={STATUSES}
                  {...form.getInputProps('trigger.toStatus')}
                />
              </SimpleGrid>
            )}
          </Stack>
          <Fieldset legend="If — conditions">
            <ConditionGroup form={form} path="conditions" depth={0} />
          </Fieldset>
          <Fieldset legend="Then — actions">
            <Actions form={form} />
          </Fieldset>
          <div>
            <Title order={2} size="h3">
              Rule summary
            </Title>
            <Text size="sm">
              {describeRule({ ...form.getValues(), trigger, conditions, actions })}
            </Text>
          </div>
          <Group justify="flex-end">
            <Button variant="default" onClick={testRule}>
              Test rule
            </Button>
            <Button type="submit" loading={form.submitting}>
              Create rule
            </Button>
          </Group>
          {submitted && (
            <div>
              <Title order={2} size="h3">
                Created rule JSON
              </Title>
              <Input component="pre" style={{ overflow: 'auto' }}>
                {JSON.stringify(submitted, null, 2)}
              </Input>
            </div>
          )}
        </Stack>
      </form>
    </Container>
  );
}
