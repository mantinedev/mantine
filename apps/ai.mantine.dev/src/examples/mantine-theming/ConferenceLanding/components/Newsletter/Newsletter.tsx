import { useState } from 'react';
import { IconCheck } from '@tabler/icons-react';
import { Button, Group, Surface, Text, TextInput, ThemeIcon, Title } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';
import classes from './Newsletter.module.css';

export function Newsletter() {
  const [subscribed, setSubscribed] = useState<string | null>(null);
  const form = useForm({
    name: 'newsletter',
    initialValues: { email: '' },
    validate: { email: isEmail('Enter a valid email, like you@example.com') },
  });

  const handleSubmit = async ({ email }: { email: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubscribed(email);
  };

  return (
    <section className={classes.root} aria-labelledby="newsletter-title">
      <Surface withBorder className={classes.card}>
        <div>
          <Title order={2} id="newsletter-title" className={classes.title}>
            Get the programme first
          </Title>
          <Text mt="sm">
            One email when lightning talks open, one when the recordings are out, and the date of
            next year’s edition. Nothing else.
          </Text>
        </div>

        {subscribed ? (
          <div className={classes.done} role="status">
            <ThemeIcon color="green" radius="xl" size="lg" autoContrast aria-hidden>
              <IconCheck size={18} stroke={2.2} />
            </ThemeIcon>
            <div>
              <Text className={classes.doneTitle}>You’re on the list</Text>
              <Text size="sm">
                We sent a confirmation link to {subscribed}. Click it and you’re subscribed.
              </Text>
            </div>
          </div>
        ) : (
          <form onSubmit={form.onSubmit(handleSubmit, () => form.focusInput('email'))} noValidate>
            <TextInput
              label="Email"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              withAsterisk
              size="md"
              inputContainer={(children) => (
                <Group align="flex-end" wrap="nowrap" gap="sm" className={classes.row}>
                  <div className={classes.field}>{children}</div>
                  <Button type="submit" loading={form.submitting} h={42}>
                    Subscribe
                  </Button>
                </Group>
              )}
              {...form.getInputProps('email')}
            />
          </form>
        )}
      </Surface>
    </section>
  );
}
