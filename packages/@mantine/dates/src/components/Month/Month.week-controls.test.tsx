import { render, screen, userEvent } from '@mantine-tests/core';
import { CalendarContextOverrides, renderInCalendar } from '../Calendar/test-helpers';
import { DatesDropdownProvider } from '../PickerInputBase/DatesDropdown.context';
import { WeekPicker } from '../WeekPicker';
import { Month, MonthProps } from './Month';

const defaultProps = {
  month: '2022-04-11',
  withWeekNumbers: true,
};

const weekControls = (container: HTMLElement) =>
  container.querySelectorAll<HTMLButtonElement>('[data-week-control]');

const renderWithWeekControls = (
  props: Partial<MonthProps> = {},
  overrides: CalendarContextOverrides = {}
) =>
  renderInCalendar(<Month {...defaultProps} {...props} />, {
    ...overrides,
    weekControls: { enabled: true, ...overrides.weekControls },
  });

describe('@mantine/dates/Month week controls', () => {
  it('renders week numbers as text by default', () => {
    const { container } = render(<Month {...defaultProps} />);
    expect(weekControls(container)).toHaveLength(0);
    expect(container.querySelectorAll('.mantine-Month-weekNumber')).toHaveLength(6);
    expect(container.querySelector('table')).not.toHaveAttribute('data-week-mode');
  });

  it('renders week numbers as buttons and removes days from tab order when week controls are enabled', () => {
    const { container } = renderWithWeekControls();
    const controls = weekControls(container);
    expect(container.querySelector('table')).toHaveAttribute('data-week-mode');
    expect(controls).toHaveLength(6);
    expect(controls[0]).toHaveClass('mantine-Month-weekControl');
    expect(controls[0].textContent).toBe('13');
    expect(controls[0]).toHaveAttribute('tabindex', '0');
    expect(controls[1]).toHaveAttribute('tabindex', '-1');
    container
      .querySelectorAll('table button:not([data-week-control])')
      .forEach((day) => expect(day).toHaveAttribute('tabindex', '-1'));
  });

  it('forwards getWeekControlProps and marks selected week', async () => {
    const onClick = jest.fn();
    const { container } = renderWithWeekControls(
      {},
      {
        weekControls: {
          enabled: true,
          getWeekControlProps: (weekStart) => ({
            selected: weekStart === '2022-04-11',
            'aria-label': `week ${weekStart}`,
            onClick,
          }),
        },
      }
    );
    const controls = weekControls(container);
    expect(controls[2]).toHaveAttribute('data-selected');
    expect(controls[2]).toHaveAttribute('tabindex', '0');
    expect(controls[0]).toHaveAttribute('tabindex', '-1');
    expect(screen.getByLabelText('week 2022-04-11')).toBe(controls[2]);
    await userEvent.click(controls[2]);
    expect(onClick).toHaveBeenCalled();
  });

  it('exposes only the endpoints of a keyboard-selected week range as pressed', async () => {
    render(<WeekPicker type="range" defaultDate="2022-04-11" firstDayOfWeek={0} />);
    const start = '15: 10 April 2022 – 16 April 2022';
    const middle = '16: 17 April 2022 – 23 April 2022';
    const end = '17: 24 April 2022 – 30 April 2022';

    screen.getByRole('button', { name: start, pressed: false }).focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: start, pressed: true })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: end, pressed: true })).toHaveFocus();
    expect(screen.getByRole('button', { name: start, pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: middle, pressed: false })).toBeInTheDocument();
  });

  it('skips excluded and explicitly disabled weeks but allows partially available weeks', async () => {
    const onChange = jest.fn();
    const onClick = jest.fn();
    render(
      <WeekPicker
        defaultDate="2022-04-11"
        maxLevel="month"
        minDate="2022-04-06"
        maxDate="2022-04-26"
        excludeDate={(date) => date >= '2022-04-11' && date <= '2022-04-17'}
        getWeekControlProps={(weekStart) => ({
          'aria-label': `Week of ${weekStart}`,
          disabled: weekStart === '2022-04-18',
          onClick,
        })}
        onChange={onChange}
      />
    );

    const excluded = screen.getByRole('button', { name: 'Week of 2022-04-11' });
    expect(excluded).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Week of 2022-04-18' })).toBeDisabled();
    await userEvent.click(excluded);
    expect(onClick).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Week of 2022-04-04' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Week of 2022-04-25' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith('2022-04-25');

    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect(screen.getByRole('button', { name: 'Week of 2022-04-04', pressed: true })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('2022-04-04');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('disables week control when every day of the week is disabled', () => {
    const { container } = renderWithWeekControls({ minDate: '2022-04-05', maxDate: '2022-04-20' });
    const controls = weekControls(container);
    expect(controls[0]).toBeDisabled();
    expect(controls[1]).not.toBeDisabled();
    expect(controls[1]).toHaveAttribute('tabindex', '0');
    expect(controls[4]).toBeDisabled();
  });

  it('calls navigation.getWeekControlRef and navigation.onWeekControlKeyDown', async () => {
    const refSpy = jest.fn();
    const keySpy = jest.fn();
    const { container } = renderWithWeekControls(
      {},
      {
        navigation: {
          getWeekControlRef: refSpy,
          onWeekControlKeyDown: (_event, payload) => keySpy(payload),
        },
      }
    );
    expect(refSpy).toHaveBeenCalledTimes(6);
    expect(refSpy).toHaveBeenCalledWith(0, 0, expect.any(HTMLButtonElement));
    await userEvent.type(weekControls(container)[1], '{ArrowDown}');
    expect(keySpy).toHaveBeenCalledWith({ rowIndex: 1, date: '2022-04-04' });
  });

  it('does not put week control in tab order when dropdown context has preventFocus', () => {
    const { container } = renderInCalendar(
      <DatesDropdownProvider
        value={{ preventFocus: true, stopPropagation: false, layout: 'default' }}
      >
        <Month {...defaultProps} />
      </DatesDropdownProvider>,
      { weekControls: { enabled: true } }
    );
    weekControls(container).forEach((control) => expect(control).toHaveAttribute('tabindex', '-1'));
  });
});
