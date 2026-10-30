import { render, screen, userEvent, within } from '@test-utils';
import { AnalyticsPeriodFilterDemo } from './AnalyticsPeriodFilterDemo';

type User = ReturnType<typeof userEvent.setup>;

const TODAY = '2026-10-29';

function renderFilter() {
  render(<AnalyticsPeriodFilterDemo today={TODAY} />);
}

function readJson() {
  return JSON.parse(screen.getByText(/"days"/).textContent ?? 'null');
}

async function openPeriodPicker(user: User) {
  await user.click(screen.getByRole('button', { name: 'Period' }));
  return screen.findByRole('dialog');
}

async function showPreviousMonths(user: User, dialog: HTMLElement, count: number) {
  for (let index = 0; index < count; index += 1) {
    await user.click(within(dialog).getByRole('button', { name: 'Previous' }));
  }
}

async function switchMode(user: User, mode: 'Custom' | 'Month' | 'Quarter') {
  await user.click(screen.getByRole('radio', { name: mode }));
}

async function pickQuarter(user: User, label: string) {
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  await user.click(screen.getByRole('option', { name: new RegExp(label) }));
}

async function compareTo(user: User, option: string) {
  await user.click(screen.getByRole('combobox', { name: 'Compare to' }));
  await user.click(screen.getByRole('option', { name: option }));
}

describe('AnalyticsPeriodFilter', () => {
  describe('value', () => {
    it('starts with the last 30 days compared to the 30 days before', () => {
      renderFilter();
      expect(readJson()).toEqual({
        period: { label: 'Sep 29 – Oct 28, 2026', start: '2026-09-29', end: '2026-10-28' },
        days: 30,
        complete: true,
        compareTo: 'previous-period',
        comparison: { start: '2026-08-30', end: '2026-09-28', days: 30 },
      });
    });

    it('shows the comparison period as text under the filter', () => {
      renderFilter();
      expect(screen.getByText('Compared to Aug 30 – Sep 28, 2026 · 30 days')).toBeInTheDocument();
    });

    it('compares to the same period one year earlier', async () => {
      const user = userEvent.setup();
      renderFilter();
      await compareTo(user, 'Same period last year');
      expect(readJson().comparison).toEqual({ start: '2025-09-29', end: '2025-10-28', days: 30 });
    });

    it('drops the comparison when No comparison is picked', async () => {
      const user = userEvent.setup();
      renderFilter();
      await compareTo(user, 'No comparison');
      expect(readJson().comparison).toBeNull();
      expect(screen.queryByText(/Compared to/)).not.toBeInTheDocument();
    });

    it('warns when the comparison period starts before the data', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      await pickQuarter(user, 'FY2024 Q4');
      expect(
        screen.getByText('Compared to Oct 2 – Dec 31, 2023 · 91 days · no data before Jan 1, 2024')
      ).toBeInTheDocument();
    });
  });

  describe('custom range', () => {
    it('applies a preset', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: 'Year to date' }));
      expect(readJson()).toMatchObject({
        period: { start: '2026-01-01', end: '2026-10-28' },
        days: 301,
      });
    });

    it('applies a range picked in the calendar', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: '7 September 2026' }));
      await user.click(within(dialog).getByRole('button', { name: '13 September 2026' }));
      expect(readJson()).toMatchObject({
        period: { start: '2026-09-07', end: '2026-09-13' },
        days: 7,
        comparison: { start: '2026-08-31', end: '2026-09-06', days: 7 },
      });
    });

    it('keeps the previous range until the second day is picked', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: '7 September 2026' }));
      expect(readJson().period.start).toBe('2026-09-29');
    });

    it('disables today and later days', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: 'Next' }));
      expect(within(dialog).getByRole('button', { name: '28 October 2026' })).toBeEnabled();
      expect(within(dialog).getByRole('button', { name: '29 October 2026' })).toBeDisabled();
    });

    it('disables days that would make the range longer than 366 days while the end is picked', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: '1 September 2026' }));
      await showPreviousMonths(user, dialog, 12);
      expect(within(dialog).getByRole('button', { name: '1 September 2025' })).toBeEnabled();
      await showPreviousMonths(user, dialog, 1);
      expect(within(dialog).getByRole('button', { name: '31 August 2025' })).toBeDisabled();
    });

    it('enables far days again once the range is complete', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await showPreviousMonths(user, dialog, 13);
      expect(within(dialog).getByRole('button', { name: '30 August 2025' })).toBeEnabled();
    });

    it('stops at the first month with data', async () => {
      const user = userEvent.setup();
      renderFilter();
      const dialog = await openPeriodPicker(user);
      await showPreviousMonths(user, dialog, 32);
      expect(within(dialog).getByRole('grid', { name: 'January 2024' })).toBeInTheDocument();
      expect(within(dialog).getByRole('button', { name: 'Previous' })).toBeDisabled();
    });
  });

  describe('calendar month', () => {
    it('switches to the month of the current period', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Month');
      expect(screen.getByRole('button', { name: 'Period' })).toHaveTextContent('October 2026');
    });

    it('ends the current month yesterday and marks it incomplete', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Month');
      expect(readJson()).toMatchObject({
        period: { label: 'October 2026', start: '2026-10-01', end: '2026-10-28' },
        days: 28,
        complete: false,
      });
    });

    it('applies a picked month', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Month');
      const dialog = await openPeriodPicker(user);
      await user.click(within(dialog).getByRole('button', { name: 'February 2026' }));
      expect(readJson()).toMatchObject({
        period: { label: 'February 2026', start: '2026-02-01', end: '2026-02-28' },
        days: 28,
        complete: true,
      });
    });

    it('disables months without data', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Month');
      const dialog = await openPeriodPicker(user);
      expect(within(dialog).getByRole('button', { name: 'November 2026' })).toBeDisabled();
    });
  });

  describe('fiscal quarter', () => {
    it('switches to the fiscal quarter of the current period', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      expect(screen.getByRole('combobox', { name: 'Period' })).toHaveValue('FY2027 Q3');
    });

    it('applies a picked quarter', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      await pickQuarter(user, 'FY2026 Q4');
      expect(readJson()).toMatchObject({
        period: { label: 'FY2026 Q4', start: '2026-01-01', end: '2026-03-31' },
        days: 90,
        complete: true,
      });
    });

    it('marks the current quarter as in progress', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      await user.click(screen.getByRole('combobox', { name: 'Period' }));
      expect(screen.getByRole('option', { name: /FY2027 Q3/ })).toHaveTextContent('In progress');
    });

    it('disables quarters that have not started', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      await user.click(screen.getByRole('combobox', { name: 'Period' }));
      expect(screen.getByRole('option', { name: /FY2027 Q4/ })).toHaveAttribute(
        'aria-disabled',
        'true'
      );
    });

    it('disables quarters before the data starts', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      await user.click(screen.getByRole('combobox', { name: 'Period' }));
      expect(screen.getByRole('option', { name: /FY2024 Q3/ })).toHaveAttribute(
        'aria-disabled',
        'true'
      );
    });

    it('ends the current quarter yesterday', async () => {
      const user = userEvent.setup();
      renderFilter();
      await switchMode(user, 'Quarter');
      expect(
        screen.getByText('Oct 1 – Oct 28, 2026 · 28 days · in progress, data up to Oct 28')
      ).toBeInTheDocument();
    });
  });
});
