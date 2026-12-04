import { cleanup, render, screen, userEvent, within } from '@test-utils';
import {
  buildBudgetTree,
  formatMoney,
  formatVariance,
  generateBudgetLines,
  getCompanyTotal,
  sortBudgetTree,
  type BudgetLine,
} from './budget-data';
import { BudgetReport } from './BudgetReport';

const LINES = generateBudgetLines();

function showReport() {
  return render(<BudgetReport lines={LINES} />);
}

function usePhoneLayout() {
  jest.spyOn(window, 'matchMedia').mockImplementation((media: string) => ({
    matches: media.includes('max-width'),
    media,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

it('starts with departments expanded and teams collapsed', () => {
  showReport();
  expect(screen.getByText('Engineering')).toBeVisible();
  expect(screen.getByText('Platform')).toBeVisible();
  expect(screen.queryByText('Cloud hosting')).not.toBeInTheDocument();
  expect(screen.getByText('Company total')).toBeVisible();
});

it('expands a supplied department and shows an undefined total percentage', () => {
  const custom: BudgetLine = {
    ...LINES[0],
    id: 'research-labs',
    department: 'Research',
    team: 'Labs',
    quarters: [
      { planned: 0, actual: 200 },
      { planned: 0, actual: 300 },
      { planned: 0, actual: 0 },
      { planned: 0, actual: 100 },
    ],
  };
  render(<BudgetReport lines={[custom]} />);
  expect(screen.getByText('Research')).toBeVisible();
  expect(screen.getByText('Labs')).toBeVisible();
  expect(
    within(screen.getByRole('row', { name: /Company total/ })).getByRole('cell', { name: '—' })
  ).toBeVisible();
});

it('expands a team to reveal its cost lines', async () => {
  const user = userEvent.setup();
  showReport();
  const platform = within(screen.getByRole('table')).getByRole('row', { name: /Platform/ });
  await user.click(within(platform).getByRole('button', { name: 'Expand row' }));
  const firstLine = buildBudgetTree(LINES, 'year')[0].children![0].children![0].name;
  expect(screen.getAllByText(firstLine).length).toBeGreaterThan(0);
});

it('expands and collapses all tree levels', async () => {
  const user = userEvent.setup();
  showReport();
  await user.click(screen.getByRole('button', { name: 'Expand all' }));
  expect(within(screen.getByRole('table')).getAllByRole('row').length).toBeGreaterThan(
    LINES.length
  );
  await user.click(screen.getByRole('button', { name: 'Collapse all' }));
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);
});

it('updates company and department amounts when a quarter is selected', async () => {
  const user = userEvent.setup();
  showReport();
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  await user.click(screen.getByRole('option', { name: 'Q1 · Jan–Mar' }));
  const total = getCompanyTotal(LINES, 'q1');
  const companyRow = within(screen.getByRole('table')).getByRole('row', { name: /Company total/ });
  expect(within(companyRow).getByText(formatMoney(total.planned))).toBeVisible();
  const engineering = buildBudgetTree(LINES, 'q1')[0];
  expect(
    within(screen.getByRole('row', { name: /Engineering/ })).getByText(
      formatMoney(engineering.actual)
    )
  ).toBeVisible();
});

it('regroups by cost line with one summed parent per shared name', async () => {
  const user = userEvent.setup();
  showReport();
  await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
  expect(screen.getByText('8 cost lines · 63 entries')).toBeVisible();
  expect(screen.getByText('Cloud hosting')).toBeVisible();
  expect(screen.queryByText('Engineering')).not.toBeInTheDocument();
  const root = screen.getByRole('row', { name: /Cloud hosting/ });
  await user.click(within(root).getByRole('button', { name: 'Expand row' }));
  expect(screen.getByText('Engineering')).toBeVisible();
});

it('sorts within the tree instead of flattening it', async () => {
  const user = userEvent.setup();
  showReport();
  const actual = within(screen.getByRole('table')).getByRole('button', { name: 'Actual' });
  await user.click(actual);
  const sorted = sortBudgetTree(buildBudgetTree(LINES, 'year'), { field: 'actual', desc: true });
  const rows = within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');
  expect(rows[0]).toHaveTextContent(sorted[0].name);
  expect(rows[1]).toHaveTextContent(sorted[0].children![0].name);
});

it('puts an accessible warning icon before the signed over-budget amount', () => {
  showReport();
  const engineering = buildBudgetTree(LINES, 'year')[0];
  const variance = within(screen.getByRole('row', { name: /Engineering/ })).getByRole('cell', {
    name: /Over budget/,
  });
  const icon = within(variance).getByRole('img', { name: 'Over budget' });
  expect(icon.nextElementSibling).toHaveTextContent(formatVariance(engineering.variance));
  expect(variance.querySelector('[data-variant="dot"]')).not.toBeInTheDocument();
});

it('keeps an under-budget variance signed without a warning icon', () => {
  showReport();
  const platform = buildBudgetTree(LINES, 'year')[0].children![0];
  const variance = within(screen.getByRole('row', { name: /Platform/ })).getByRole('cell', {
    name: formatVariance(platform.variance),
  });
  expect(within(variance).queryByRole('img', { name: 'Over budget' })).not.toBeInTheDocument();
});

it('downloads a CSV named for the selected period', async () => {
  const user = userEvent.setup();
  let downloaded = '';
  jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
    this: HTMLAnchorElement
  ) {
    downloaded = this.download;
  });
  showReport();
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  await user.click(screen.getByRole('option', { name: 'Q3 · Jul–Sep' }));
  await user.click(screen.getByRole('button', { name: 'Export CSV' }));
  expect(downloaded).toBe('budget-2026-q3.csv');
});

it('exports the chosen quarter with visible grouped hierarchy and the company total', async () => {
  const user = userEvent.setup();
  let exported: Blob | undefined;
  jest.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    if (!(blob instanceof Blob)) {
      throw new Error('Expected a CSV Blob');
    }
    exported = blob;
    return 'blob:budget-preview';
  });
  jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  showReport();
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  await user.click(screen.getByRole('option', { name: 'Q2 · Apr–Jun' }));
  await user.click(screen.getByRole('switch', { name: 'Group by cost line' }));
  await user.click(
    within(screen.getByRole('row', { name: /Cloud hosting/ })).getByRole('button', {
      name: 'Expand row',
    })
  );
  await user.click(screen.getByRole('button', { name: 'Export CSV' }));
  const csv = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(exported!);
  });
  const group = buildBudgetTree(LINES, 'q2', true).find((row) => row.name === 'Cloud hosting')!;
  expect(csv).toContain(`Cloud hosting,`);
  expect(csv).toContain(`  ${group.children![0].name},`);
  expect(csv).toContain(`"${formatMoney(getCompanyTotal(LINES, 'q2').planned)}"`);
  expect(csv.split('\r\n').at(-1)).toContain('Company total');
});

it('shows a compact expandable hierarchy and company total on phones', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showReport();
  expect(screen.getByRole('combobox', { name: 'Sort rows' })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Company total');
  await user.click(screen.getByRole('button', { name: 'Expand Platform' }));
  expect(screen.getAllByRole('listitem').length).toBeGreaterThan(19);
});
