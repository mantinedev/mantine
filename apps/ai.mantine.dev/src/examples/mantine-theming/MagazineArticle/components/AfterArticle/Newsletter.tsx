import { useState } from 'react';
import { IconCheck } from '@tabler/icons-react';
import { Button, Surface, Text, TextInput, ThemeIcon, Title } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';
import classes from './AfterArticle.module.css';

export function Newsletter() {
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const form = useForm({
    name: 'newsletter',
    initialValues: { email: '' },
    validate: {
      email: (value) =>
        value.trim() === ''
          ? 'Enter your email address'
          : isEmail('Enter an email address like name@example.com')(value.trim()),
    },
  });

  return (
    <Surface
      withBorder
      radius={0}
      className={classes.newsletter}
      id="newsletter"
      component="section"
      aria-labelledby="newsletter-title"
    >
      <Title order={2} id="newsletter-title" className={classes.newsletterTitle}>
        Margins, between issues
      </Title>
      <Text className={classes.newsletterText}>
        One letter a month from the editors: a long read from the archive, a city worth walking and
        first word of the next issue.
      </Text>

      {subscribedEmail ? (
        <div className={classes.done} role="status">
          <ThemeIcon radius="xl" size={28}>
            <IconCheck size={18} stroke={2} />
          </ThemeIcon>
          <Text size="sm">
            Almost there. We sent a confirmation link to <strong>{subscribedEmail}</strong>.
          </Text>
        </div>
      ) : (
        <form
          className={classes.form}
          noValidate
          onSubmit={form.onSubmit((values) => setSubscribedEmail(values.email.trim()))}
        >
          <TextInput
            type="email"
            aria-label="Email address"
            placeholder="you@example.com"
            autoComplete="email"
            className={classes.field}
            {...form.getInputProps('email')}
          />
          <Button type="submit" className={classes.submit}>
            Subscribe
          </Button>
        </form>
      )}
      <Text size="xs" mt="sm">
        Free. Unsubscribe from any letter.
      </Text>
    </Surface>
  );
}
