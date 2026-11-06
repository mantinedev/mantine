export type Period = 'year' | 'q1' | 'q2' | 'q3' | 'q4';
export type SortField = 'planned' | 'actual' | 'variance';

export interface QuarterAmounts {
  planned: number;
  actual: number;
}

export interface BudgetLine {
  id: string;
  department: string;
  team: string;
  name: string;
  quarters: [QuarterAmounts, QuarterAmounts, QuarterAmounts, QuarterAmounts];
}

export interface BudgetRow {
  id: string;
  name: string;
  kind: 'department' | 'team' | 'line' | 'costLine';
  planned: number;
  actual: number;
  variance: number;
  variancePercent: number | null;
  children?: BudgetRow[];
}

const DEPARTMENTS = [
  { name: 'Engineering', teams: ['Platform', 'Product', 'Security', 'Quality'] },
  { name: 'Operations', teams: ['Logistics', 'Facilities', 'Procurement'] },
  { name: 'Sales', teams: ['Field sales', 'Partnerships', 'Enablement'] },
  { name: 'Finance', teams: ['Accounting', 'Planning'] },
  { name: 'People', teams: ['Talent', 'Workplace'] },
];

const COST_LINES = [
  'Cloud hosting',
  'Contractors',
  'Travel',
  'Equipment',
  'Training',
  'Software licenses',
  'Events',
  'Office services',
];

function randomGenerator(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateBudgetLines(seed = 2026): BudgetLine[] {
  const random = randomGenerator(seed);
  return DEPARTMENTS.flatMap((department, departmentIndex) =>
    department.teams.flatMap((team, teamIndex) => {
      const count = 3 + ((departmentIndex + teamIndex) % 4);
      return Array.from({ length: count }, (_, lineIndex) => {
        const costIndex = (departmentIndex * 2 + teamIndex * 3 + lineIndex) % COST_LINES.length;
        const base = 2200 + Math.round(random() * 8500);
        const quarters = Array.from({ length: 4 }, (_, quarterIndex) => {
          const planned =
            Math.round((base * (0.82 + quarterIndex * 0.09 + random() * 0.28)) / 100) * 100;
          const actual = Math.round((planned * (0.8 + random() * 0.49)) / 100) * 100;
          return { planned, actual };
        }) as BudgetLine['quarters'];
        return {
          id: `${departmentIndex}-${teamIndex}-${lineIndex}`,
          department: department.name,
          team,
          name: COST_LINES[costIndex],
          quarters,
        };
      });
    })
  );
}

export function getLineAmounts(line: BudgetLine, period: Period): QuarterAmounts {
  if (period !== 'year') {
    return line.quarters[Number(period[1]) - 1];
  }
  return line.quarters.reduce(
    (total, quarter) => ({
      planned: total.planned + quarter.planned,
      actual: total.actual + quarter.actual,
    }),
    { planned: 0, actual: 0 }
  );
}

function makeRow(
  id: string,
  name: string,
  kind: BudgetRow['kind'],
  values: QuarterAmounts,
  children?: BudgetRow[]
): BudgetRow {
  const variance = values.actual - values.planned;
  return {
    id,
    name,
    kind,
    planned: values.planned,
    actual: values.actual,
    variance,
    variancePercent: values.planned === 0 ? null : variance / values.planned,
    children,
  };
}

function sumRows(rows: BudgetRow[]): QuarterAmounts {
  return rows.reduce(
    (total, row) => ({ planned: total.planned + row.planned, actual: total.actual + row.actual }),
    { planned: 0, actual: 0 }
  );
}

export function getCompanyTotal(lines: BudgetLine[], period: Period): BudgetRow {
  const values = lines.reduce(
    (total, line) => {
      const amount = getLineAmounts(line, period);
      return { planned: total.planned + amount.planned, actual: total.actual + amount.actual };
    },
    { planned: 0, actual: 0 }
  );
  return makeRow('company', 'Company total', 'department', values);
}

export function buildBudgetTree(
  lines: BudgetLine[],
  period: Period,
  groupByCostLine = false
): BudgetRow[] {
  if (groupByCostLine) {
    return Array.from(new Set(lines.map((line) => line.name))).map((name) => {
      const matching = lines.filter((line) => line.name === name);
      const departments = Array.from(new Set(matching.map((line) => line.department))).map(
        (department) => {
          const leaves = matching
            .filter((line) => line.department === department)
            .map((line) =>
              makeRow(`cost:${line.id}`, line.team, 'line', getLineAmounts(line, period))
            );
          return makeRow(
            `cost:${name}:${department}`,
            department,
            'department',
            sumRows(leaves),
            leaves
          );
        }
      );
      return makeRow(`cost:${name}`, name, 'costLine', sumRows(departments), departments);
    });
  }

  return Array.from(new Set(lines.map((line) => line.department))).map((department) => {
    const departmentLines = lines.filter((line) => line.department === department);
    const teams = Array.from(new Set(departmentLines.map((line) => line.team))).map((team) => {
      const leaves = departmentLines
        .filter((line) => line.team === team)
        .map((line) => makeRow(`line:${line.id}`, line.name, 'line', getLineAmounts(line, period)));
      return makeRow(`team:${department}:${team}`, team, 'team', sumRows(leaves), leaves);
    });
    return makeRow(`department:${department}`, department, 'department', sumRows(teams), teams);
  });
}

export function sortBudgetTree(
  rows: BudgetRow[],
  sorting: { field: SortField; desc: boolean } | null
): BudgetRow[] {
  if (!sorting) {
    return rows;
  }
  const { field, desc } = sorting;
  return rows
    .map((row) => ({
      ...row,
      children: row.children ? sortBudgetTree(row.children, sorting) : undefined,
    }))
    .sort((a, b) => (a[field] - b[field]) * (desc ? -1 : 1) || a.name.localeCompare(b.name));
}

export function countVisibleRows(
  rows: BudgetRow[],
  expanded: true | Record<string, boolean>
): number {
  return rows.reduce(
    (count, row) =>
      count +
      1 +
      (row.children && (expanded === true || expanded[row.id])
        ? countVisibleRows(row.children, expanded)
        : 0),
    0
  );
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const signedCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});
const percentage = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function formatMoney(value: number): string {
  return currency.format(value);
}

export function formatVariance(value: number): string {
  return signedCurrency.format(value);
}

export function formatPercent(value: number | null): string {
  return value === null ? '—' : percentage.format(value);
}

function escapeCsv(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function buildBudgetCsv(
  rows: BudgetRow[],
  expanded: true | Record<string, boolean>,
  total: BudgetRow
): string {
  const lines = [['Name', 'Planned', 'Actual', 'Variance', 'Variance %']];
  function visit(items: BudgetRow[], depth: number) {
    items.forEach((row) => {
      lines.push([
        `${'  '.repeat(depth)}${row.name}`,
        formatMoney(row.planned),
        formatMoney(row.actual),
        formatVariance(row.variance),
        row.variancePercent === null ? '' : formatPercent(row.variancePercent),
      ]);
      if (row.children && (expanded === true || expanded[row.id])) {
        visit(row.children, depth + 1);
      }
    });
  }
  visit(rows, 0);
  lines.push([
    total.name,
    formatMoney(total.planned),
    formatMoney(total.actual),
    formatVariance(total.variance),
    total.variancePercent === null ? '' : formatPercent(total.variancePercent),
  ]);
  return lines.map((line) => line.map(escapeCsv).join(',')).join('\r\n');
}
