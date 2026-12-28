import 'dayjs/locale/fr';
import { render, screen, userEvent } from '@mantine-tests/core';
import { CalendarHeader } from '../CalendarHeader';
import { DatesProvider } from '../DatesProvider';
import { Calendar, CalendarProps } from './Calendar';

describe('@mantine/dates/Calendar control names', () => {
  it('names the stock pagers by the displayed level, including disabled controls', async () => {
    render(<Calendar defaultDate="2032-02-01" minDate="2032-02-01" />);
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled();

    await userEvent.click(screen.getByRole('button', { name: 'March 2032' }));
    expect(screen.getByRole('button', { name: 'Previous year' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next year' })).toBeEnabled();

    await userEvent.click(screen.getByRole('button', { name: '2032' }));
    expect(screen.getByRole('button', { name: 'Previous decade' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next decade' })).toBeEnabled();
  });

  it('distinguishes the paging step from the number of visible columns', () => {
    const { rerender } = render(<Calendar numberOfColumns={2} />);
    expect(screen.getByRole('button', { name: 'Previous period' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next period' })).toBeInTheDocument();

    rerender(<Calendar numberOfColumns={2} columnsToScroll={1} />);
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeInTheDocument();
  });

  it('names a multi-decade step by period and advances by the requested step', async () => {
    render(<Calendar defaultDate="2032-02-01" defaultLevel="decade" columnsToScroll={2} />);
    expect(screen.getByText('2030 – 2039')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(screen.getByText('2050 – 2059')).toBeInTheDocument();
  });

  it('distinguishes native month and year controls from their selected values', () => {
    const { rerender } = render(<Calendar date="2032-02-01" withNativeLevelSelect />);
    expect(screen.getByRole('combobox', { name: 'Month' })).toHaveDisplayValue('February');
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveDisplayValue('2032');

    rerender(<Calendar date="2032-02-01" locale="custom_locale" withNativeLevelSelect />);
    expect(screen.getByRole('combobox', { name: 'Month' })).toHaveValue('1');
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('2032');
  });

  it('uses the provider locale for native field names when no label was supplied', () => {
    render(
      <DatesProvider settings={{ locale: 'fr' }}>
        <Calendar date="2032-02-01" withNativeLevelSelect />
      </DatesProvider>
    );
    expect(screen.getByRole('combobox', { name: /^mois$/i })).toHaveDisplayValue('février');
    expect(screen.getByRole('combobox', { name: /^année$/i })).toHaveValue('2032');
  });

  it('keeps translated actions and the shared month-view label with localized values', () => {
    render(
      <DatesProvider settings={{ locale: 'fr' }}>
        <Calendar
          defaultDate="2032-02-01"
          withNativeLevelSelect
          yearsSelectRange={[2031, 2034]}
          previousLabel="Période précédente"
          nextLabel="Période suivante"
          ariaLabels={{
            monthLevelControl: 'Période',
            yearLevelControl: 'Année',
            nextMonth: 'Mois suivant',
          }}
        />
      </DatesProvider>
    );
    expect(screen.getByRole('button', { name: 'Période précédente' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toBeInTheDocument();
    const [month, year] = screen.getAllByRole('combobox', { name: 'Période' });
    expect(month).toHaveDisplayValue(/février/i);
    expect(year).toHaveValue('2032');
  });

  it('names the single year select separately from its value and respects authored names', () => {
    const props: CalendarProps = {
      date: '2032-02-01',
      level: 'year',
      withNativeLevelSelect: true,
      yearsSelectRange: [2031, 2034],
    };
    const { rerender } = render(<Calendar {...props} />);
    const year = screen.getByRole('combobox', { name: 'Year' });
    expect(year).toBeDisabled();
    expect(year).toHaveValue('2032');

    rerender(<Calendar {...props} ariaLabels={{ yearLevelControl: 'Année' }} />);
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Année');

    rerender(
      <>
        <label htmlFor="year">Fiscal year</label>
        <Calendar {...props} attributes={{ calendarHeaderSelect: { id: 'year' } }} />
      </>
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Fiscal year');

    rerender(
      <Calendar
        {...props}
        attributes={{ calendarHeaderSelect: { id: 'fy', 'aria-label': 'Année' } }}
      />
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Année');
  });

  it('keeps authored pager names alongside custom icons and button theme defaults', () => {
    const { rerender } = render(
      <CalendarHeader
        label="Dates"
        withPrevious={false}
        nextIcon={<span>Next</span>}
        attributes={{ calendarHeaderControl: { 'aria-label': 'Later dates' } }}
      />,
      { components: { UnstyledButton: { defaultProps: { title: 'Button' } } } }
    );
    expect(screen.getByRole('button', { name: 'Later dates' })).toHaveAttribute('title', 'Button');

    rerender(
      <>
        <span id="back">Earlier dates</span>
        <CalendarHeader
          label="Dates"
          withNext={false}
          attributes={{ calendarHeaderControl: { 'aria-labelledby': 'back' } }}
        />
      </>
    );
    expect(screen.getByRole('button', { name: 'Earlier dates' })).not.toHaveAttribute('aria-label');
  });

  it('resolves CalendarHeader theme names and custom content before defaults', () => {
    render(<Calendar />, {
      components: {
        CalendarHeader: CalendarHeader.extend({
          defaultProps: { previousLabel: 'Retour', nextIcon: <span>Avancer</span> },
        }),
      },
    });
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Avancer' })).not.toHaveAttribute('aria-label');
  });

  it('respects standalone content, explicit blanks and Styles API names', () => {
    const { rerender } = render(<CalendarHeader label="Dates" previousIcon="Back" />);
    expect(screen.getByRole('button', { name: 'Back' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'Next period' })).toBeInTheDocument();

    rerender(
      <CalendarHeader
        label="Dates"
        previousLabel=""
        attributes={{ calendarHeaderControl: { 'aria-label': 'Later dates' } }}
      />
    );
    expect(screen.getByRole('button', { name: '' })).toHaveAttribute('aria-label', '');
    expect(screen.getByRole('button', { name: 'Later dates' })).toHaveAttribute(
      'data-direction',
      'next'
    );

    rerender(
      <CalendarHeader
        label="Dates"
        withNext={false}
        attributes={{ calendarHeaderControl: { title: 'Earlier dates' } }}
      />
    );
    expect(screen.getByRole('button', { name: 'Earlier dates' })).not.toHaveAttribute('aria-label');
  });
});
