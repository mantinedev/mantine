import 'dayjs/locale/ru';
import { useState } from 'react';
import { waitFor } from '@testing-library/react';
import { DatesProvider } from '@mantine/dates';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  MonthYearSelect,
  MonthYearSelectProps,
  MonthYearSelectStylesNames,
} from './MonthYearSelect';

const defaultProps: MonthYearSelectProps = {
  popoverProps: { opened: true },
  yearValue: 2025,
  monthValue: 10,
};

async function openYearPicker(key: string) {
  await userEvent.keyboard(key);
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Select year 2024' })).toHaveFocus()
  );
}

describe('@mantine/schedule/MonthYearSelect', () => {
  tests.itSupportsSystemProps<MonthYearSelectProps, MonthYearSelectStylesNames>({
    component: MonthYearSelect,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/schedule/MonthYearSelect',
    stylesApiSelectors: [
      'monthYearSelectDropdown',
      'monthYearSelectTarget',
      'monthYearSelectControl',
      'monthYearSelectLabel',
      'monthYearSelectList',
    ],
  });

  it('supports __staticSelector prop', () => {
    const { container } = render(<MonthYearSelect {...defaultProps} __staticSelector="Test" />);
    expect(container.querySelector('.mantine-Test-monthYearSelectTarget')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Test-monthYearSelectDropdown')).toBeInTheDocument();
  });

  it('opens on mouse press and stays open on release', async () => {
    const user = userEvent.setup();
    render(<MonthYearSelect yearValue={2025} monthValue={10} />);
    const target = screen.getByRole('button', { name: 'November 2025' });
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(target).toHaveAttribute('aria-expanded', 'true');
    await user.pointer('[/MouseLeft]');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('allows selecting month from the list', async () => {
    const spy = jest.fn();
    const { container } = render(<MonthYearSelect {...defaultProps} onMonthChange={spy} />);
    expect(
      container.querySelectorAll(
        '.mantine-MonthYearSelect-monthYearSelectControl[data-type="month"]'
      )
    ).toHaveLength(12);

    await userEvent.click(screen.getByRole('button', { name: /select month november/i }));
    expect(spy).toHaveBeenCalledWith(10);
  });

  it('allows selecting year from the list', async () => {
    const spy = jest.fn();
    const { container } = render(
      <MonthYearSelect {...defaultProps} onYearChange={spy} startYear={2021} endYear={2027} />
    );
    expect(
      container.querySelectorAll(
        '.mantine-MonthYearSelect-monthYearSelectControl[data-type="year"]'
      )
    ).toHaveLength(7);

    await userEvent.click(screen.getByRole('button', { name: /select year 2023/i }));
    expect(spy).toHaveBeenCalledWith(2023);
  });

  it('supports changing label format', () => {
    const { rerender } = render(<MonthYearSelect {...defaultProps} />);
    expect(screen.getByText('November 2025')).toBeInTheDocument();

    rerender(<MonthYearSelect {...defaultProps} labelFormat="MM/YYYY" />);
    expect(screen.getByText('11/2025')).toBeInTheDocument();

    rerender(<MonthYearSelect {...defaultProps} labelFormat={(date) => `Date: ${date}`} />);
    expect(screen.getByText('Date: 2025-11-01 00:00:00')).toBeInTheDocument();
  });

  it('supports locale (prop)', () => {
    const { rerender } = render(<MonthYearSelect {...defaultProps} />);
    expect(screen.getByText('November 2025')).toBeInTheDocument();

    rerender(<MonthYearSelect {...defaultProps} locale="ru" />);
    expect(screen.getByText('ноябрь 2025')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /select month ноябрь/i })).toBeInTheDocument();
  });

  it('support locale (DatesProvider)', () => {
    render(
      <DatesProvider settings={{ locale: 'ru' }}>
        <MonthYearSelect {...defaultProps} />
      </DatesProvider>
    );
    expect(screen.getByText('ноябрь 2025')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /select month ноябрь/i })).toBeInTheDocument();
  });

  it('supports custom startYear and endYear', () => {
    const { container } = render(
      <MonthYearSelect {...defaultProps} startYear={2020} endYear={2023} />
    );
    const controls = container.querySelectorAll(
      '.mantine-MonthYearSelect-monthYearSelectControl[data-type="year"]'
    );
    expect(controls).toHaveLength(4);
    expect(controls[0]).toHaveTextContent('2020');
    expect(controls[3]).toHaveTextContent('2023');
  });

  it('marks only the active month and year as current', () => {
    render(
      <MonthYearSelect
        {...defaultProps}
        startYear={2020}
        endYear={2029}
        yearValue={2025}
        monthValue={10}
      />
    );

    expect(screen.getByRole('button', { name: /select month november/i })).toHaveAttribute(
      'data-active'
    );
    expect(screen.getByRole('button', { name: /select year 2025/i })).toHaveAttribute(
      'data-active'
    );
    expect(screen.getAllByRole('button', { current: true })).toHaveLength(2);
    expect(
      screen.getByRole('button', { current: true, name: /select month november/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { current: true, name: /select year 2025/i })
    ).toBeInTheDocument();
  });

  it('supports monthsListFormat prop', () => {
    const { rerender } = render(<MonthYearSelect {...defaultProps} monthsListFormat="MM" />);
    expect(screen.getByRole('button', { name: /select month 11/i })).toBeInTheDocument();

    rerender(<MonthYearSelect {...defaultProps} monthsListFormat={(date) => `Test ${date}`} />);
    expect(
      screen.getByRole('button', { name: /select month test \d{4}-11-01 00:00:00/i })
    ).toBeInTheDocument();
  });

  it('supports getMonthControlProps and getYearControlProps props', () => {
    render(
      <MonthYearSelect
        {...defaultProps}
        getMonthControlProps={(month) =>
          month === 10 ? { 'data-month-test': 'month-control-props' } : {}
        }
        getYearControlProps={(year) =>
          year === 2025 ? { 'data-year-test': 'year-control-props' } : {}
        }
      />
    );

    expect(screen.getByRole('button', { name: /select month november/i })).toHaveAttribute(
      'data-month-test',
      'month-control-props'
    );

    expect(screen.getByRole('button', { name: /select year 2025/i })).toHaveAttribute(
      'data-year-test',
      'year-control-props'
    );

    expect(screen.getByRole('button', { name: /select month october/i })).not.toHaveAttribute(
      'data-month-test'
    );
    expect(screen.getByRole('button', { name: /select year 2024/i })).not.toHaveAttribute(
      'data-year-test'
    );
  });

  it('keeps arrow navigation when getMonthControlProps and getYearControlProps return onKeyDown', async () => {
    const onMonthKeyDown = jest.fn();
    const onYearKeyDown = jest.fn();
    render(
      <MonthYearSelect
        {...defaultProps}
        startYear={2024}
        endYear={2026}
        getMonthControlProps={() => ({ onKeyDown: onMonthKeyDown })}
        getYearControlProps={() => ({ onKeyDown: onYearKeyDown })}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /select month november/i }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select month december/i })).toHaveFocus();
    expect(onMonthKeyDown).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: /select year 2025/i }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select year 2026/i })).toHaveFocus();
    expect(onYearKeyDown).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard navigation for year controls', async () => {
    render(<MonthYearSelect {...defaultProps} startYear={2020} endYear={2023} />);
    await userEvent.click(screen.getByRole('button', { name: /select year 2023/i }));
    expect(screen.getByRole('button', { name: /select year 2023/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select year 2020/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /select year 2023/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /select year 2022/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select year 2023/i })).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: /select year 2020/i })).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: /select year 2023/i })).toHaveFocus();
  });

  it('supports keyboard navigation for month controls', async () => {
    render(<MonthYearSelect {...defaultProps} />);
    await userEvent.click(screen.getByRole('button', { name: /select month december/i }));
    expect(screen.getByRole('button', { name: /select month december/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select month january/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /select month december/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /select month november/i })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /select month december/i })).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: /select month january/i })).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: /select month december/i })).toHaveFocus();
  });

  it('does not render months list if withMonths is set to false', () => {
    const { container } = render(<MonthYearSelect {...defaultProps} withMonths={false} />);
    expect(
      container.querySelectorAll(
        '.mantine-MonthYearSelect-monthYearSelectControl[data-type="month"]'
      )
    ).toHaveLength(0);
    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectLabel')
    ).not.toBeInTheDocument();
  });

  it('closes/opens the dropdown when target is clicked', async () => {
    const { container } = render(<MonthYearSelect />);
    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectDropdown')
    ).not.toBeInTheDocument();

    await userEvent.click(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectTarget')!
    );
    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectDropdown')
    ).toBeInTheDocument();

    await userEvent.click(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectTarget')!
    );
    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectDropdown')
    ).not.toBeInTheDocument();
  });

  it('closes the dropdown after year selection if withMonths is false', async () => {
    const { container } = render(<MonthYearSelect withMonths={false} />);
    await userEvent.click(container.querySelector('button')!);
    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectDropdown')
    ).toBeInTheDocument();

    await userEvent.click(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectControl[data-type="year"]')!
    );

    expect(
      container.querySelector('.mantine-MonthYearSelect-monthYearSelectDropdown')
    ).not.toBeInTheDocument();
  });

  it('returns focus to the updated target after selecting a year with the keyboard', async () => {
    function Wrapper() {
      const [year, setYear] = useState(2024);
      return (
        <MonthYearSelect
          withMonths={false}
          startYear={2023}
          endYear={2025}
          yearValue={year}
          onYearChange={setYear}
        />
      );
    }

    render(<Wrapper />);
    await userEvent.tab();
    await openYearPicker('[Space]');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Select year 2023' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const target = screen.getByRole('button', { name: '2023', expanded: false });
    await waitFor(() => expect(target).toHaveFocus());
  });

  it('returns focus on Escape but respects focus moved by onYearChange', async () => {
    const onYearChange = jest.fn(() => screen.getByRole('textbox').focus());
    render(
      <>
        <MonthYearSelect
          withMonths={false}
          startYear={2023}
          endYear={2025}
          yearValue={2024}
          onYearChange={onYearChange}
        />
        <input aria-label="After" />
      </>
    );

    await userEvent.tab();
    await openYearPicker('{Enter}');
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(onYearChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '2024', expanded: false })).toHaveFocus();

    await openYearPicker('{Enter}');
    await userEvent.keyboard('{ArrowDown}[Space]');
    expect(onYearChange).toHaveBeenCalledWith(2025);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
