export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

export type Quarter = (typeof QUARTERS)[number];
export type Period = 'year' | Quarter;
export type QuarterAmounts = Record<Quarter, number>;

export interface CostLine {
  id: string;
  name: string;
  planned: QuarterAmounts;
  actual: QuarterAmounts;
}

export interface Team {
  id: string;
  name: string;
  costLines: CostLine[];
}

export interface Department {
  id: string;
  name: string;
  teams: Team[];
}

export interface Budget {
  year: number;
  departments: Department[];
}

export type BudgetRowKind = 'department' | 'team' | 'costLine' | 'costLineGroup' | 'teamLine';

export interface BudgetRow {
  id: string;
  name: string;
  /** Secondary label shown next to the name (the department of a team in "Group by cost line") */
  context?: string;
  kind: BudgetRowKind;
  planned: number;
  actual: number;
  children?: BudgetRow[];
}

export interface BudgetTotals {
  planned: number;
  actual: number;
}

const DEPARTMENTS: { name: string; teams: string[] }[] = [
  { name: 'Engineering', teams: ['Platform', 'Mobile', 'Data', 'Security'] },
  { name: 'Sales', teams: ['Enterprise', 'Mid-market', 'Sales operations'] },
  { name: 'Marketing', teams: ['Brand', 'Growth'] },
  { name: 'Operations', teams: ['Facilities', 'IT', 'Finance'] },
  { name: 'People', teams: ['Recruiting', 'Learning and development'] },
];

/** Cost line names with the typical quarterly planned amount range in dollars */
const COST_LINES: { name: string; min: number; max: number }[] = [
  { name: 'Salaries', min: 180_000, max: 620_000 },
  { name: 'Contractors', min: 20_000, max: 140_000 },
  { name: 'Cloud hosting', min: 15_000, max: 120_000 },
  { name: 'Software licenses', min: 4_000, max: 36_000 },
  { name: 'Travel', min: 3_000, max: 45_000 },
  { name: 'Equipment', min: 5_000, max: 40_000 },
  { name: 'Training', min: 2_000, max: 18_000 },
  { name: 'Events', min: 8_000, max: 90_000 },
  { name: 'Advertising', min: 20_000, max: 160_000 },
  { name: 'Office rent', min: 30_000, max: 110_000 },
];

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/** Generates a deterministic budget: the same seed always gives the same amounts */
export function generateBudget(seed = 2026, year = 2026): Budget {
  const random = mulberry32(seed);
  const between = (min: number, max: number) => min + random() * (max - min);
  const roundTo = (value: number, step: number) => Math.round(value / step) * step;

  const departments = DEPARTMENTS.map((department) => {
    const departmentId = slug(department.name);
    const teams = department.teams.map((teamName) => {
      const teamId = `${departmentId}/${slug(teamName)}`;
      const pool = [...COST_LINES];
      for (let index = pool.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(random() * (index + 1));
        [pool[index], pool[swap]] = [pool[swap], pool[index]];
      }
      const count = 3 + Math.floor(random() * 4);

      const costLines = pool.slice(0, count).map((line) => {
        const base = between(line.min, line.max);
        const planned = {} as QuarterAmounts;
        const actual = {} as QuarterAmounts;
        QUARTERS.forEach((quarter) => {
          planned[quarter] = roundTo(base * between(0.85, 1.15), 500);
          actual[quarter] = roundTo(planned[quarter] * between(0.78, 1.22), 10);
        });
        return { id: `${teamId}/${slug(line.name)}`, name: line.name, planned, actual };
      });

      return { id: teamId, name: teamName, costLines };
    });

    return { id: departmentId, name: department.name, teams };
  });

  return { year, departments };
}

export function amountForPeriod(amounts: QuarterAmounts, period: Period) {
  return period === 'year'
    ? QUARTERS.reduce((sum, quarter) => sum + amounts[quarter], 0)
    : amounts[period];
}

function sumRows(rows: BudgetRow[]): BudgetTotals {
  return rows.reduce(
    (totals, row) => ({
      planned: totals.planned + row.planned,
      actual: totals.actual + row.actual,
    }),
    { planned: 0, actual: 0 }
  );
}

function costLineRow(line: CostLine, period: Period) {
  return {
    planned: amountForPeriod(line.planned, period),
    actual: amountForPeriod(line.actual, period),
  };
}

/** Department → team → cost line, each parent holds the sum of its children */
export function buildDepartmentTree(budget: Budget, period: Period): BudgetRow[] {
  return budget.departments.map((department) => {
    const teams = department.teams.map((team) => {
      const costLines: BudgetRow[] = team.costLines.map((line) => ({
        id: line.id,
        name: line.name,
        kind: 'costLine',
        ...costLineRow(line, period),
      }));
      return {
        id: team.id,
        name: team.name,
        kind: 'team',
        ...sumRows(costLines),
        children: costLines,
      } as BudgetRow;
    });
    return {
      id: department.id,
      name: department.name,
      kind: 'department',
      ...sumRows(teams),
      children: teams,
    } as BudgetRow;
  });
}

/** Cost line name → every team that has it, each group holds the sum of its teams */
export function buildCostLineTree(budget: Budget, period: Period): BudgetRow[] {
  const groups = new Map<string, BudgetRow[]>();

  budget.departments.forEach((department) =>
    department.teams.forEach((team) =>
      team.costLines.forEach((line) => {
        const rows = groups.get(line.name) ?? [];
        rows.push({
          id: `cost-line:${line.id}`,
          name: team.name,
          context: department.name,
          kind: 'teamLine',
          ...costLineRow(line, period),
        });
        groups.set(line.name, rows);
      })
    )
  );

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, rows]) => ({
      id: `cost-line:${slug(name)}`,
      name,
      kind: 'costLineGroup',
      ...sumRows(rows),
      children: rows,
    }));
}

export function getTotals(rows: BudgetRow[]): BudgetTotals {
  return sumRows(rows);
}

export function getVariance(row: BudgetTotals) {
  return row.actual - row.planned;
}

/** Variance as a percent of the planned amount, `null` when nothing was planned */
export function getVariancePercent(row: BudgetTotals) {
  return row.planned === 0 ? null : ((row.actual - row.planned) / row.planned) * 100;
}

export const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const varianceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
  signDisplay: 'exceptZero',
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatVariance(value: number) {
  return varianceFormatter.format(value);
}

export function formatPercent(value: number | null) {
  return value === null ? '—' : `${percentFormatter.format(value)}%`;
}

export interface CsvRow {
  /** Names from the top level down to this row */
  path: string[];
  planned: number;
  actual: number;
}

function escapeCsv(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV with plain numbers; the name column holds the full path ("Engineering > Platform > Travel") */
export function buildCsv(rows: CsvRow[], totals: BudgetTotals) {
  const header = ['Name', 'Level', 'Planned', 'Actual', 'Variance', 'Variance %'];
  const line = (name: string, level: number | string, values: BudgetTotals) => {
    const percent = getVariancePercent(values);
    return [
      escapeCsv(name),
      String(level),
      String(values.planned),
      String(values.actual),
      String(getVariance(values)),
      percent === null ? '' : percent.toFixed(1),
    ].join(',');
  };

  return [
    header.join(','),
    ...rows.map((row) => line(row.path.join(' > '), row.path.length, row)),
    line('Total', '', totals),
  ].join('\n');
}
