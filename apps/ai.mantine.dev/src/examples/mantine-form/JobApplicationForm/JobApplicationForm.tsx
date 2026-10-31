import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import {
  ActionIcon,
  Button,
  Container,
  Group,
  Stack,
  Stepper,
  Text,
  Title,
  useMantineColorScheme,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { randomId } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { AvailabilityStep } from './AvailabilityStep';
import { ExperienceStep } from './ExperienceStep';
import { PersonalStep } from './PersonalStep';
import { ReviewStep } from './ReviewStep';
import type { JobApplicationValues } from './types';
import { emptyPosition, rules } from './validation';
import classes from './JobApplicationForm.module.css';

const steps = [
  { label: 'Personal', description: 'Your details' },
  { label: 'Experience', description: 'Your work' },
  { label: 'Availability', description: 'Your plans' },
  { label: 'Review', description: 'Final check' },
];

export function JobApplicationForm() {
  const [active, setActive] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const addPositionRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const form = useForm<JobApplicationValues>({
    name: 'job-application',
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      linkedin: '',
      currentTitle: '',
      yearsOfExperience: '',
      positions: [emptyPosition(randomId())],
      startDate: null,
      salary: '',
      workMode: '',
      notes: '',
    },
    validate: rules,
  });

  const getStepFields = (step: number) =>
    step === 0
      ? ['firstName', 'lastName', 'email', 'linkedin']
      : step === 1
        ? [
            'currentTitle',
            'yearsOfExperience',
            'positions',
            ...form
              .getValues()
              .positions.flatMap((_, index) => [
                `positions.${index}.company`,
                `positions.${index}.title`,
                `positions.${index}.years`,
              ]),
          ]
        : ['startDate', 'workMode', 'notes'];

  const focusField = (field: string) => {
    if (field === 'positions') {
      addPositionRef.current?.focus();
    } else {
      const node = form.getInputNode(field);
      const focusTarget = node?.matches('input, button, textarea')
        ? node
        : node?.querySelector<HTMLElement>('input:not([type="hidden"]), button, textarea');
      focusTarget?.focus();
    }
  };

  useEffect(() => {
    if (pendingFocus.current) {
      focusField(pendingFocus.current);
      pendingFocus.current = null;
    }
  });

  const goTo = (target: number) => {
    if (target > furthest + 1) {
      return;
    }

    for (let step = active; step < target; step += 1) {
      const fields = getStepFields(step);
      const invalid = fields.filter((field) => form.validateField(field).hasError);

      if (invalid.length > 0) {
        if (step === active) {
          focusField(invalid[0]);
        } else {
          pendingFocus.current = invalid[0];
          setActive(step);
        }
        return;
      }
    }

    setActive(target);
    setFurthest((current) => Math.max(current, target));
  };

  const nextStep = () => {
    goTo(active + 1);
  };

  const submit = (values: JobApplicationValues) => {
    notifications.show({
      title: 'Application submitted',
      message: `Thanks, ${values.firstName}. We’ll be in touch.`,
    });
    form.reset();
    setActive(0);
    setFurthest(0);
  };

  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <Container size="lg" py="md">
          <Group justify="space-between">
            <Text className={classes.brand} size="lg">
              northstar<span aria-hidden="true">.</span>
            </Text>
            <ActionIcon
              variant="default"
              size="lg"
              aria-label={colorScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')}
            >
              {colorScheme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </ActionIcon>
          </Group>
        </Container>
      </header>

      <Container size="lg" py={{ base: 'xl', sm: 56 }}>
        <div className={classes.form}>
          <Stack gap="xl">
            <div className={classes.intro}>
              <Text size="xs" fw={700} tt="uppercase" lts="0.12em" mb="xs">
                Careers at Northstar
              </Text>
              <Title order={1}>Tell us about yourself</Title>
              <Text size="sm" mt="xs">
                Take a few minutes to apply. You can review your answers before submitting.
              </Text>
            </div>

            <div className={classes.stepper}>
              <Stepper active={active} onStepClick={goTo} size="sm">
                {steps.map((step, index) => (
                  <Stepper.Step
                    key={step.label}
                    aria-label={`${index + 1} ${step.label} ${step.description}`}
                    label={step.label}
                    description={step.description}
                    allowStepSelect={index <= furthest && index !== active}
                  />
                ))}
              </Stepper>
            </div>

            <form
              onSubmit={active === 3 ? form.onSubmit(submit) : (event) => event.preventDefault()}
              noValidate
            >
              <Stack gap="xl">
                <section className={classes.panel} aria-labelledby="step-heading">
                  <Title order={2} size="h3" id="step-heading">
                    {steps[active].label}
                  </Title>
                  <Text size="sm" mb="lg" mt={4}>
                    {active === 0 && 'How can we reach you?'}
                    {active === 1 && 'Share the work that brought you here.'}
                    {active === 2 && 'Tell us when and how you’d like to work.'}
                    {active === 3 && 'Make sure everything looks right.'}
                  </Text>
                  {active === 0 && <PersonalStep form={form} />}
                  {active === 1 && <ExperienceStep form={form} addRef={addPositionRef} />}
                  {active === 2 && <AvailabilityStep form={form} />}
                  {active === 3 && <ReviewStep form={form} onEdit={goTo} />}
                </section>

                <Group
                  justify={active === 0 ? 'flex-end' : 'space-between'}
                  className={classes.footer}
                >
                  {active > 0 && (
                    <Button
                      type="button"
                      variant="default"
                      leftSection={<ArrowLeftIcon size={16} />}
                      onClick={() => setActive(active - 1)}
                    >
                      Back
                    </Button>
                  )}
                  {active < 3 ? (
                    <Button
                      key="next"
                      type="button"
                      rightSection={<ArrowRightIcon size={16} />}
                      onClick={(event) => {
                        event.preventDefault();
                        nextStep();
                      }}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button key="submit" type="submit" loading={form.submitting}>
                      Submit application
                    </Button>
                  )}
                </Group>
              </Stack>
            </form>
          </Stack>
        </div>
      </Container>
    </div>
  );
}
