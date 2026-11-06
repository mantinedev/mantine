import {
  buildBudgetCsv,
  buildBudgetTree,
  countVisibleRows,
  formatMoney,
  formatPercent,
  generateBudgetLines,
  getCompanyTotal,
  getLineAmounts,
  sortBudgetTree,
  type BudgetLine,
} from './budget-data';

const lines = generateBudgetLines();

it('generates five departments with two to four teams and three to six cost lines each', () => {
  const departments = buildBudgetTree(lines, 'year');
  expect(departments).toHaveLength(5);
  expect(
    departments.every(
      (department) => department.children!.length >= 2 && department.children!.length <= 4
    )
  ).toBe(true);
  expect(
    departments
      .flatMap((department) => department.children!)
      .every((team) => team.children!.length >= 3 && team.children!.length <= 6)
  ).toBe(true);
  expect(new Set(lines.map((line) => line.id)).size).toBe(lines.length);
  expect(generateBudgetLines()).toEqual(lines);
});

it('totals every quarter into the year for each line', () => {
  lines.forEach((line) => {
    const year = getLineAmounts(line, 'year');
    expect(year.planned).toBe(line.quarters.reduce((sum, quarter) => sum + quarter.planned, 0));
    expect(year.actual).toBe(line.quarters.reduce((sum, quarter) => sum + quarter.actual, 0));
  });
});

it('sums teams and departments without double-counting leaves', () => {
  const departments = buildBudgetTree(lines, 'q2');
  const total = getCompanyTotal(lines, 'q2');
  departments.forEach((department) => {
    expect(department.planned).toBe(
      department.children!.reduce((sum, team) => sum + team.planned, 0)
    );
    department.children!.forEach((team) => {
      expect(team.actual).toBe(team.children!.reduce((sum, line) => sum + line.actual, 0));
    });
  });
  expect(total.planned).toBe(departments.reduce((sum, department) => sum + department.planned, 0));
  expect(total.actual).toBe(departments.reduce((sum, department) => sum + department.actual, 0));
  expect(total.variance).toBe(total.actual - total.planned);
});

it('regroups shared cost lines across departments and retains the same company totals', () => {
  const grouped = buildBudgetTree(lines, 'year', true);
  const total = getCompanyTotal(lines, 'year');
  expect(grouped.length).toBeLessThan(lines.length);
  expect(grouped.every((row) => row.kind === 'costLine')).toBe(true);
  expect(grouped.flatMap((row) => row.children!).every((row) => row.kind === 'department')).toBe(
    true
  );
  expect(grouped.reduce((sum, row) => sum + row.planned, 0)).toBe(total.planned);
  expect(grouped.reduce((sum, row) => sum + row.actual, 0)).toBe(total.actual);
});

it('sorts independently within each tree level', () => {
  const sorted = sortBudgetTree(buildBudgetTree(lines, 'year'), { field: 'actual', desc: true });
  expect(sorted.map((row) => row.actual)).toEqual(
    sorted.map((row) => row.actual).sort((a, b) => b - a)
  );
  sorted.forEach((department) => {
    const teams = department.children!;
    expect(teams.map((row) => row.actual)).toEqual(
      teams.map((row) => row.actual).sort((a, b) => b - a)
    );
    teams.forEach((team) => {
      expect(team.children!.map((row) => row.actual)).toEqual(
        team.children!.map((row) => row.actual).sort((a, b) => b - a)
      );
    });
  });
});

it('exports the visible hierarchy with indented children, sums and the company total', () => {
  const rows = buildBudgetTree(lines, 'q1');
  const total = getCompanyTotal(lines, 'q1');
  const expanded = { [rows[0].id]: true, [rows[0].children![0].id]: true };
  const csv = buildBudgetCsv(rows, expanded, total);
  const records = csv.split('\r\n');
  expect(records[0]).toBe('Name,Planned,Actual,Variance,Variance %');
  expect(records[1]).toContain(rows[0].name);
  expect(records[2]).toContain(`  ${rows[0].children![0].name}`);
  expect(records[3]).toContain(`    ${rows[0].children![0].children![0].name}`);
  expect(records.at(-1)).toContain('Company total');
  expect(records.at(-1)).toContain(`"${formatMoney(total.planned)}"`);
  expect(records).toHaveLength(countVisibleRows(rows, expanded) + 2);
});

it('exports only collapsed parent rows when none are expanded', () => {
  const rows = buildBudgetTree(lines, 'q4');
  const csv = buildBudgetCsv(rows, {}, getCompanyTotal(lines, 'q4'));
  expect(csv.split('\r\n')).toHaveLength(rows.length + 2);
  expect(csv).not.toContain('  Platform');
});

it('includes departments and teams supplied outside the generated fixture', () => {
  const custom: BudgetLine = {
    ...lines[0],
    id: 'research-labs',
    department: 'Research',
    team: 'Labs',
  };
  const supplied = [lines[0], custom];
  const rows = buildBudgetTree(supplied, 'year');
  expect(rows.map((row) => row.name)).toEqual(['Engineering', 'Research']);
  expect(rows[1].children![0].name).toBe('Labs');
  expect(rows.reduce((sum, row) => sum + row.planned, 0)).toBe(
    getCompanyTotal(supplied, 'year').planned
  );
});

it('does not claim a zero-budget overspend is zero percent', () => {
  const zero: BudgetLine = {
    ...lines[0],
    id: 'unplanned',
    quarters: [
      { planned: 0, actual: 200 },
      { planned: 0, actual: 300 },
      { planned: 0, actual: 0 },
      { planned: 0, actual: 100 },
    ],
  };
  const rows = buildBudgetTree([zero], 'year');
  const total = getCompanyTotal([zero], 'year');
  expect(rows[0].children![0].children![0].variancePercent).toBeNull();
  expect(formatPercent(total.variancePercent)).toBe('—');
  const csv = buildBudgetCsv(rows, { [rows[0].id]: true, [rows[0].children![0].id]: true }, total);
  expect(csv.split('\r\n').at(-1)).toMatch(/Company total,.+,$/);
});
