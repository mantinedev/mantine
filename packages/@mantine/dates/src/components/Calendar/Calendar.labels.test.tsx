import 'dayjs/locale/fr';
import { render, screen, userEvent } from '@mantine-tests/core';
import { CalendarHeader } from '../CalendarHeader';
import { DatesProvider } from '../DatesProvider';
import { DatesDropdownProvider } from '../PickerInputBase/DatesDropdown.context';
import { Calendar, CalendarProps } from './Calendar';
import { CalendarOptionsProvider } from './Calendar.context';

describe('@mantine/dates/Calendar control names', () => {
  it('groups static pagers by the month on display without changing their names or tab order', async () => {
    render(
      <Calendar
        static
        maxLevel="month"
        defaultDate="2032-02-01"
        ariaLabels={{ previousMonth: 'Earlier month', nextMonth: 'Later month' }}
      />
    );
    const header = screen.getByRole('group', { name: 'February 2032' });
    const previous = screen.getByRole('button', { name: 'Earlier month' });
    const next = screen.getByRole('button', { name: 'Later month' });
    expect(header).toContainElement(previous);
    expect(header).toContainElement(next);
    expect(header).not.toContainElement(screen.getByRole('table', { name: 'February 2032' }));
    await userEvent.tab();
    expect(previous).toHaveFocus();
    await userEvent.tab();
    expect(next).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(next).toHaveFocus();
    expect(next).toHaveAccessibleName('Later month');
    expect(header).toHaveAccessibleName('March 2032');
    expect(header).toContainElement(screen.getByText('March 2032'));
    await userEvent.tab({ shift: true });
    expect(previous).toHaveFocus();
    expect(previous).toHaveAccessibleName('Earlier month');
    await userEvent.keyboard('{Enter}');
    expect(header).toHaveAccessibleName('February 2032');
  });

  it('uses the accepted localized caption when a controlled month change is rejected or redirected', async () => {
    const onDateChange = jest.fn();
    const props: CalendarProps = {
      static: true,
      maxLevel: 'month',
      locale: 'fr',
      columnsToScroll: 2,
      nextLabel: 'Suivant',
      onDateChange,
    };
    const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
    const header = screen.getByRole('group', { name: 'février 2032' });
    const next = screen.getByRole('button', { name: 'Suivant' });
    await userEvent.click(next);
    expect(onDateChange.mock.calls).toEqual([['2032-04-01']]);
    expect(header).toHaveAccessibleName('février 2032');
    rerender(<Calendar {...props} date="2032-05-01" />);
    expect(header).toHaveAccessibleName('mai 2032');
    expect(next).toHaveFocus();
  });

  it.each<CalendarProps>([
    { static: false },
    { maxLevel: 'year' },
    { numberOfColumns: 2 },
    { withNativeLevelSelect: true },
    { monthLabelFormat: () => <span>Term</span> },
    { ariaLabels: { monthLevelControl: 'Period' } },
    { headerControlsOrder: ['previous', 'next'] },
    { attributes: { calendarHeaderLevel: { hidden: true } } },
  ])('does not infer a static header name for a different or customized layout (%p)', (props) => {
    render(<Calendar static maxLevel="month" defaultDate="2032-02-01" {...props} />);
    expect(screen.queryByRole('group', { hidden: true })).not.toBeInTheDocument();
  });

  it('leaves picker and dropdown headers to their owners', () => {
    const calendar = <Calendar static maxLevel="month" defaultDate="2032-02-01" />;
    render(
      <>
        <CalendarOptionsProvider value={{ selection: {} }}>{calendar}</CalendarOptionsProvider>
        <DatesDropdownProvider
          value={{ preventFocus: false, stopPropagation: false, layout: 'default' }}
        >
          {calendar}
        </DatesDropdownProvider>
      </>
    );
    expect(screen.getAllByRole('table', { name: 'February 2032' })).toHaveLength(2);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('respects custom header semantics without remounting the focused pager', () => {
    const props: CalendarProps = { static: true, maxLevel: 'month', defaultDate: '2032-02-01' };
    const { rerender } = render(<Calendar {...props} />);
    const next = screen.getByRole('button', { name: 'Next month' });
    next.focus();
    rerender(
      <Calendar
        {...props}
        attributes={{ calendarHeader: { role: 'navigation', 'aria-label': 'Billing cycles' } }}
      />
    );
    expect(screen.getByRole('navigation', { name: 'Billing cycles' })).toContainElement(next);
    expect(next).toHaveFocus();
  });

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
