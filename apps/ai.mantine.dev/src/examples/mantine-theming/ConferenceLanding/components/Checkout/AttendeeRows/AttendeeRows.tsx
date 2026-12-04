import { Fragment } from 'react';
import { Input, Stack, Text, TextInput } from '@mantine/core';
import type { CheckoutFormType } from '../types';
import classes from './AttendeeRows.module.css';

interface AttendeeRowsProps {
  form: CheckoutFormType;
  peoplePerTicket: number;
}

export function AttendeeRows({ form, peoplePerTicket }: AttendeeRowsProps) {
  const attendees = form.useWatchValue('attendees');

  return (
    <Stack gap="xs" className={classes.root}>
      <Text size="sm">
        {peoplePerTicket > 1
          ? 'Badges are printed with these names. Each team ticket admits five people.'
          : 'Badges are printed with these names, and tickets are sent to each email.'}
      </Text>
      <div className={classes.grid}>
        <span className={classes.caption} aria-hidden />
        <div className={classes.caption}>
          <Input.Label labelElement="div" required>
            Name
          </Input.Label>
        </div>
        <div className={classes.caption}>
          <Input.Label labelElement="div" required>
            Email
          </Input.Label>
        </div>

        {attendees.map((attendee, index) => {
          const number = index + 1;
          return (
            <Fragment key={attendee.id}>
              {peoplePerTicket > 1 && index % peoplePerTicket === 0 && (
                <div className={classes.team}>Team {index / peoplePerTicket + 1}</div>
              )}
              <span className={classes.number}>{number}</span>
              <TextInput
                label={`Attendee ${number} name`}
                placeholder="Full name"
                withAsterisk
                autoComplete={index === 0 ? 'name' : 'off'}
                classNames={{ label: classes.rowLabel }}
                {...form.getInputProps(`attendees.${index}.name`)}
              />
              <TextInput
                label={`Attendee ${number} email`}
                placeholder="you@example.com"
                type="email"
                withAsterisk
                autoComplete={index === 0 ? 'email' : 'off'}
                className={classes.email}
                classNames={{ label: classes.rowLabel }}
                {...form.getInputProps(`attendees.${index}.email`)}
              />
            </Fragment>
          );
        })}
      </div>
    </Stack>
  );
}
