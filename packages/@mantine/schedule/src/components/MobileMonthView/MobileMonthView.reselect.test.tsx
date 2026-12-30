import { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MobileMonthView } from './MobileMonthView';

describe('@mantine/schedule/MobileMonthView day reactivation', () => {
  it.each([
    { key: 'Enter', input: '{Enter}' },
    { key: 'Space', input: ' ' },
  ])('keeps arrow navigation working after reselecting a day with $key', async ({ input }) => {
    const calls: string[] = [];
    const activation = [
      'selection:2024-01-02 00:00:00',
      'date:2024-01-02',
      'day:2024-01-02',
      'click:2024-01-02',
    ];
    render(
      <MobileMonthView
        date="2024-01-01"
        defaultSelectedDate="2024-01-01"
        onSelectedDateChange={(date) => calls.push(`selection:${date}`)}
        onDateChange={(date) => calls.push(`date:${date}`)}
        onDayClick={(date) => calls.push(`day:${date}`)}
        getDayProps={(date) => ({ onClick: () => calls.push(`click:${date}`) })}
      />
    );
    const second = screen.getByRole('button', { name: 'January 2, 2024' });
    const third = screen.getByRole('button', { name: 'January 3, 2024' });

    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'January 1, 2024' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('aria-pressed', 'true');
    expect(calls).toEqual(activation);

    await userEvent.keyboard(input);
    expect(second).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(third).toHaveFocus();
    expect(third).toHaveAttribute('tabindex', '0');
    expect(second).toHaveAttribute('tabindex', '-1');
    expect(third).toHaveAttribute('aria-pressed', 'false');
    expect(second).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    expect(second).toHaveFocus();
    expect(calls).toEqual([...activation, ...activation]);
  });

  it('uses the new weeks and skips unavailable dates after selecting an outside day', async () => {
    function Calendar() {
      const [date, setDate] = useState('2024-01-31');
      const january = date.startsWith('2024-01');
      return (
        <MobileMonthView
          date={date}
          defaultSelectedDate="2024-01-31"
          onDateChange={setDate}
          firstDayOfWeek={1}
          withOutsideDays={january}
          withWeekendDays={january}
          consistentWeeks={january}
          getDayProps={(day) => ({ disabled: day === '2024-02-05' })}
        />
      );
    }

    render(<Calendar />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByText('February 2024')).toBeInTheDocument();
    const first = screen.getByRole('button', { name: 'February 1, 2024' });
    expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    const friday = screen.getByRole('button', { name: 'February 2, 2024' });
    expect(friday).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'February 6, 2024' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(friday).toHaveFocus();
  });
});
