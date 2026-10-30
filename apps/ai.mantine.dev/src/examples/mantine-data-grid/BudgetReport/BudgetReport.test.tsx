import { render, screen, userEvent, waitFor, within } from '@test-utils';
import { Budget, QuarterAmounts } from './budget-data';
import { BudgetReport } from './BudgetReport';

const each = (value: number): QuarterAmounts => ({ Q1: value, Q2: value, Q3: value, Q4: value });

const budget: Budget = {
  year: 2026,
  departments: [
    {
      id: 'engineering',
      name: 'Engineering',
      teams: [
        {
          id: 'engineering/platform',
          name: 'Platform',
          costLines: [
            {
              id: 'engineering/platform/cloud-hosting',
              name: 'Cloud hosting',
              planned: each(100_000),
              actual: { Q1: 120_000, Q2: 100_000, Q3: 100_000, Q4: 100_000 },
            },
            {
              id: 'engineering/platform/contractors',
              name: 'Contractors',
              planned: each(50_000),
              actual: each(40_000),
            },
          ],
        },
        {
          id: 'engineering/mobile',
          name: 'Mobile',
          costLines: [
            {
              id: 'engineering/mobile/travel',
              name: 'Travel',
              planned: each(10_000),
              actual: each(10_000),
            },
          ],
        },
      ],
    },
    {
      id: 'sales',
      name: 'Sales',
      teams: [
        {
          id: 'sales/enterprise',
          name: 'Enterprise',
          costLines: [
            {
              id: 'sales/enterprise/travel',
              name: 'Travel',
              planned: each(20_000),
              actual: each(25_000),
            },
            {
              id: 'sales/enterprise/events',
              name: 'Events',
              planned: each(30_000),
              actual: each(22_000),
            },
          ],
        },
      ],
    },
  ],
};

function renderReport() {
  return render(<BudgetReport budget={budget} />);
}

function getBodyRows() {
  const [, body] = screen.getAllByRole('rowgroup');
  return within(body).getAllByRole('row');
}

function getRowNames() {
  return getBodyRows().map((row) => within(row).getAllByRole('cell')[0].textContent);
}

function getRow(name: string) {
  const row = getBodyRows().find(
    (item) => within(item).getAllByRole('cell')[0].textContent === name
  );
  if (!row) {
    throw new Error(`Row "${name}" is not shown`);
  }
  return row;
}

/** Cell texts after the name: planned, actual, variance, variance % */
function getAmounts(row: HTMLElement) {
  return within(row)
    .getAllByRole('cell')
    .slice(1)
    .map((cell) => cell.textContent);
}

function getTotalRow() {
  const totalCell = screen.getByText('Total');
  return totalCell.closest('tr')!;
}

/** jsdom has no Blob.text() */
function readBlob(blob: Blob) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsText(blob);
  });
}

describe('BudgetReport', () => {
  it('shows departments expanded to their teams on load', () => {
    renderReport();
    expect(getRowNames()).toEqual(['Engineering', 'Platform', 'Mobile', 'Sales', 'Enterprise']);
  });

  it('shows the year sums of a department and its teams', () => {
    renderReport();
    expect(getAmounts(getRow('Engineering'))).toEqual([
      '$640,000',
      '$620,000',
      '-$20,000',
      '-3.1%',
    ]);
    expect(getAmounts(getRow('Platform'))).toEqual(['$600,000', '$580,000', '-$20,000', '-3.3%']);
  });

  it('shows the company total in the table footer', () => {
    renderReport();
    expect(getAmounts(getTotalRow())).toEqual(['$840,000', '$808,000', '-$32,000', '-3.8%']);
  });

  it('shows the cost lines of a team when the team is expanded', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(within(getRow('Platform')).getByRole('button', { name: 'Expand row' }));
    expect(getRowNames()).toEqual([
      'Engineering',
      'Platform',
      'Cloud hosting',
      'Contractors',
      'Mobile',
      'Sales',
      'Enterprise',
    ]);
  });

  it('hides the teams of a department when the department is collapsed', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(within(getRow('Engineering')).getByRole('button', { name: 'Collapse row' }));
    expect(getRowNames()).toEqual(['Engineering', 'Sales', 'Enterprise']);
  });

  it('shows every cost line after Expand all', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(getRowNames()).toEqual([
      'Engineering',
      'Platform',
      'Cloud hosting',
      'Contractors',
      'Mobile',
      'Travel',
      'Sales',
      'Enterprise',
      'Travel',
      'Events',
    ]);
  });

  it('shows departments only after Collapse all', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(getRowNames()).toEqual(['Engineering', 'Sales']);
  });

  it('marks over-budget variances with an icon and a plus sign', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    const varianceCell = within(getRow('Cloud hosting')).getAllByRole('cell')[3];
    expect(varianceCell).toHaveTextContent('+$20,000');
    expect(within(varianceCell).getByRole('img', { name: 'Over budget' })).toBeInTheDocument();
  });

  it('does not mark under-budget variances as over budget', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(
      within(getRow('Contractors')).queryByRole('img', { name: 'Over budget' })
    ).not.toBeInTheDocument();
  });

  it('shows the amounts of the selected quarter', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('radio', { name: 'Q1' }));
    expect(getAmounts(getRow('Engineering'))).toEqual([
      '$160,000',
      '$170,000',
      '+$10,000',
      '+6.3%',
    ]);
  });

  it('updates the company total when the period changes', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('radio', { name: 'Q2' }));
    expect(getAmounts(getTotalRow())).toEqual(['$210,000', '$197,000', '-$13,000', '-6.2%']);
  });

  it('keeps expanded rows when the period changes', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(within(getRow('Platform')).getByRole('button', { name: 'Expand row' }));
    await user.click(screen.getByRole('radio', { name: 'Q3' }));
    expect(getRowNames()).toContain('Cloud hosting');
  });

  it('sorts departments and the teams inside each department by planned amount', async () => {
    const user = userEvent.setup();
    renderReport();
    const plannedHeader = screen.getByRole('columnheader', { name: /Planned/ });
    await user.click(within(plannedHeader).getByRole('button'));
    if (plannedHeader.getAttribute('aria-sort') !== 'ascending') {
      await user.click(within(plannedHeader).getByRole('button'));
    }
    expect(plannedHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(getRowNames()).toEqual(['Sales', 'Enterprise', 'Engineering', 'Mobile', 'Platform']);
  });

  it('sorts cost lines inside their team by variance', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    const varianceHeader = screen.getByRole('columnheader', { name: /^Variance$/ });
    await user.click(within(varianceHeader).getByRole('button'));
    if (varianceHeader.getAttribute('aria-sort') !== 'descending') {
      await user.click(within(varianceHeader).getByRole('button'));
    }
    expect(getRowNames()).toEqual([
      'Sales',
      'Enterprise',
      'Travel',
      'Events',
      'Engineering',
      'Mobile',
      'Travel',
      'Platform',
      'Cloud hosting',
      'Contractors',
    ]);
  });

  it('groups rows by cost line name across teams when Group by cost line is on', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
    expect(getRowNames()).toEqual(['Cloud hosting', 'Contractors', 'Events', 'Travel']);
  });

  it('shows the sum of all teams for a cost line group', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
    expect(getAmounts(getRow('Travel'))).toEqual(['$120,000', '$140,000', '+$20,000', '+16.7%']);
  });

  it('shows the teams with their department under an expanded cost line group', async () => {
    const user = userEvent.setup();
    renderReport();
    await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
    await user.click(within(getRow('Travel')).getByRole('button', { name: 'Expand row' }));
    expect(getRowNames()).toEqual([
      'Cloud hosting',
      'Contractors',
      'Events',
      'Travel',
      'Mobile · Engineering',
      'Enterprise · Sales',
    ]);
  });

  describe('Export CSV', () => {
    const createObjectURL = jest.fn((_blob: Blob) => 'blob:budget');
    const revokeObjectURL = jest.fn();
    let clickSpy: jest.SpyInstance;
    let downloadedFileName: string | undefined;

    beforeEach(() => {
      downloadedFileName = undefined;
      createObjectURL.mockClear();
      URL.createObjectURL = createObjectURL;
      URL.revokeObjectURL = revokeObjectURL;
      clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        downloadedFileName = this.download;
      });
    });

    afterEach(() => {
      clickSpy.mockRestore();
    });

    async function exportCsv() {
      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Export CSV' }));
      await waitFor(() => expect(createObjectURL).toHaveBeenCalled());
      return readBlob(createObjectURL.mock.calls[0][0]);
    }

    it('downloads the shown rows with their path, sums and the total row', async () => {
      renderReport();
      const csv = await exportCsv();
      expect(csv.split('\n')).toEqual([
        'Name,Level,Planned,Actual,Variance,Variance %',
        'Engineering,1,640000,620000,-20000,-3.1',
        'Engineering > Platform,2,600000,580000,-20000,-3.3',
        'Engineering > Mobile,2,40000,40000,0,0.0',
        'Sales,1,200000,188000,-12000,-6.0',
        'Sales > Enterprise,2,200000,188000,-12000,-6.0',
        'Total,,840000,808000,-32000,-3.8',
      ]);
    });

    it('exports the amounts and grouping currently shown', async () => {
      const user = userEvent.setup();
      renderReport();
      await user.click(screen.getByRole('radio', { name: 'Q1' }));
      await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
      await user.click(within(getRow('Travel')).getByRole('button', { name: 'Expand row' }));
      const csv = await exportCsv();
      expect(csv.split('\n')).toEqual([
        'Name,Level,Planned,Actual,Variance,Variance %',
        'Cloud hosting,1,100000,120000,20000,20.0',
        'Contractors,1,50000,40000,-10000,-20.0',
        'Events,1,30000,22000,-8000,-26.7',
        'Travel,1,30000,35000,5000,16.7',
        'Travel > Mobile (Engineering),2,10000,10000,0,0.0',
        'Travel > Enterprise (Sales),2,20000,25000,5000,25.0',
        'Total,,210000,217000,7000,3.3',
      ]);
    });

    it('names the file after the year, period and grouping', async () => {
      const user = userEvent.setup();
      renderReport();
      await user.click(screen.getByRole('radio', { name: 'Q4' }));
      await exportCsv();
      expect(downloadedFileName).toBe('budget-2026-q4.csv');
    });
  });
});
