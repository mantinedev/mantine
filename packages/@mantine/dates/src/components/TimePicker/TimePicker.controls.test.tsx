import { createRef } from 'react';
import { act, within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { TimePicker, TimePickerProps } from './TimePicker';

const opened: TimePickerProps = {
  withDropdown: true,
  popoverProps: { opened: true, keepMounted: true },
  hoursStep: 2,
  minutesStep: 15,
  secondsStep: 10,
};

function getGroup(field: HTMLElement, name: string) {
  const id = field.getAttribute('aria-controls');
  expect(id).toBeTruthy();
  const group = document.getElementById(id!);
  expect(group).toHaveRole('group');
  expect(group).toHaveAccessibleName(name);
  return group!;
}

describe('@mantine/dates/TimePicker numeric choices', () => {
  it('associates repeated numbers with their field across keyboard changes and dismissal', async () => {
    render(
      <TimePicker
        withDropdown
        label="Pickup"
        defaultValue="10:30"
        hoursStep={2}
        minutesStep={15}
        min="10:15"
        max="14:30"
      />
    );
    const hours = screen.getByRole('spinbutton', { name: 'Hours' });
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    expect(hours).not.toHaveAttribute('aria-controls');
    await userEvent.tab();
    const hourGroup = getGroup(hours, 'Hours');
    const minuteGroup = getGroup(minutes, 'Minutes');
    expect(within(hourGroup).getByRole('button', { name: '00' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(within(minuteGroup).getByRole('button', { name: '00' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowRight}{ArrowDown}');
    expect(minutes).toHaveFocus();
    expect(getGroup(hours, 'Hours')).toBe(hourGroup);
    expect(getGroup(minutes, 'Minutes')).toBe(minuteGroup);
    expect(within(hourGroup).getByRole('button', { pressed: true })).toHaveTextContent('14');
    expect(within(minuteGroup).getByRole('button', { pressed: true })).toHaveTextContent('15');
    await userEvent.keyboard('{Escape}');
    expect(minutes).toHaveFocus();
    expect(minutes).not.toHaveAttribute('aria-controls');
    expect(hours).not.toHaveAttribute('aria-controls');
  });

  it('keeps localized hours, minutes and seconds separate from the period and other pickers', async () => {
    const secondsRef = createRef<HTMLInputElement>();
    const props: TimePickerProps = {
      ...opened,
      withSeconds: true,
      format: '12h',
      reverseTimeControlsList: true,
      defaultValue: '10:30:00',
      hoursInputLabel: 'Heures',
      minutesInputProps: { 'aria-label': 'Minutes' },
      secondsInputLabel: 'Secondes',
    };
    render(
      <>
        <TimePicker {...props} secondsRef={secondsRef} />
        <TimePicker {...props} />
      </>
    );
    const ids = new Set<string>();
    for (const name of ['Heures', 'Minutes', 'Secondes', 'AM/PM']) {
      const fields = screen.getAllByRole(name === 'AM/PM' ? 'textbox' : 'spinbutton', { name });
      fields.forEach((field) => ids.add(getGroup(field, name).id));
    }
    expect(ids.size).toBe(8);
    const seconds = getGroup(secondsRef.current!, 'Secondes');
    await userEvent.click(within(seconds).getByRole('button', { name: '40' }));
    expect(secondsRef.current).toHaveFocus();
    expect(secondsRef.current).toHaveValue('40');
    expect(screen.getAllByRole('spinbutton', { name: 'Secondes' })[1]).toHaveValue('00');
  });

  it('withdraws only the affected relationship when no choices are available', () => {
    const { rerender } = render(<TimePicker {...opened} value="10:00" min="12:00" />);
    const hours = screen.getByRole('spinbutton', { name: 'Hours' });
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    const group = getGroup(hours, 'Hours');
    expect(minutes).not.toHaveAttribute('aria-controls');
    rerender(<TimePicker {...opened} value="12:00" min="12:00" />);
    expect(getGroup(hours, 'Hours')).toBe(group);
    getGroup(minutes, 'Minutes');
    rerender(<TimePicker {...opened} popoverProps={{ opened: false, keepMounted: true }} />);
    expect(hours).not.toHaveAttribute('aria-controls');
    expect(minutes).not.toHaveAttribute('aria-controls');
  });

  it('does not link rejected choices when control attributes override their disabled state', () => {
    const picker = (value: string) => (
      <TimePicker
        {...opened}
        value={value}
        min="12:00"
        attributes={{ control: { 'aria-disabled': false } }}
      />
    );
    const { rerender } = render(picker('10:00'));
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    expect(minutes).not.toHaveAttribute('aria-controls');
    rerender(picker('12:00'));
    getGroup(minutes, 'Minutes');
    rerender(picker('10:00'));
    expect(minutes).not.toHaveAttribute('aria-controls');
  });

  it('does not replace external names, explicit relationships or slot semantics', () => {
    const { rerender } = render(
      <>
        <label htmlFor="hour">First part</label>
        <TimePicker
          {...opened}
          withSeconds
          hoursInputProps={{ id: 'hour' }}
          minutesInputProps={{ 'aria-controls': 'custom' }}
          secondsInputProps={{ 'aria-labelledby': 'other' }}
        />
      </>
    );
    const fields = screen.getAllByRole('spinbutton');
    expect(fields[0]).not.toHaveAttribute('aria-controls');
    expect(fields[1]).toHaveAttribute('aria-controls', 'custom');
    expect(fields[2]).not.toHaveAttribute('aria-controls');
    rerender(<TimePicker {...opened} attributes={{ field: { 'aria-controls': 'shared' } }} />);
    screen
      .getAllByRole('spinbutton')
      .forEach((field) => expect(field).toHaveAttribute('aria-controls', 'shared'));
  });

  it.each<TimePickerProps>([
    { readOnly: true },
    { disabled: true },
    { presets: ['12:30'] },
    { attributes: { controlsList: { role: 'presentation' } } },
    { attributes: { controlsList: { 'aria-label': 'Choices' } } },
    { popoverProps: { opened: true, withRoles: true } },
  ])('does not claim unavailable or custom choices: %j', (props) => {
    render(<TimePicker {...opened} {...props} />);
    screen
      .getAllByRole('spinbutton')
      .forEach((field) => expect(field).not.toHaveAttribute('aria-controls'));
  });

  it('keeps links local as lists are hidden or an id becomes ambiguous', async () => {
    const { container } = render(<TimePicker {...opened} />);
    const hours = screen.getByRole('spinbutton', { name: 'Hours' });
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    const hourGroup = getGroup(hours, 'Hours');
    const minuteGroup = getGroup(minutes, 'Minutes');
    const conflict = document.createElement('div');
    conflict.id = hourGroup.id;
    await act(async () => {
      container.appendChild(conflict);
    });
    expect(hours).not.toHaveAttribute('aria-controls');
    expect(getGroup(minutes, 'Minutes')).toBe(minuteGroup);
    await act(async () => {
      conflict.remove();
      minuteGroup.parentElement!.hidden = true;
    });
    expect(getGroup(hours, 'Hours')).toBe(hourGroup);
    expect(minutes).not.toHaveAttribute('aria-controls');
    await act(async () => {
      minuteGroup.parentElement!.hidden = false;
    });
    expect(getGroup(minutes, 'Minutes')).toBe(minuteGroup);
  });
});
