import {
  amountForPeriod,
  buildDepartmentTree,
  formatCurrency,
  formatPercent,
  formatVariance,
  generateBudget,
  getTotals,
} from './budget-data';

describe('generateBudget', () => {
  const budget = generateBudget();

  it('generates 5 departments', () => {
    expect(budget.departments).toHaveLength(5);
  });

  it('gives every department 2 to 4 teams', () => {
    budget.departments.forEach((department) => {
      expect(department.teams.length).toBeGreaterThanOrEqual(2);
      expect(department.teams.length).toBeLessThanOrEqual(4);
    });
  });

  it('gives every team 3 to 6 cost lines with unique names', () => {
    budget.departments.forEach((department) =>
      department.teams.forEach((team) => {
        expect(team.costLines.length).toBeGreaterThanOrEqual(3);
        expect(team.costLines.length).toBeLessThanOrEqual(6);
        expect(new Set(team.costLines.map((line) => line.name)).size).toBe(team.costLines.length);
      })
    );
  });

  it('returns the same amounts for the same seed', () => {
    expect(generateBudget(7)).toEqual(generateBudget(7));
  });
});

describe('buildDepartmentTree', () => {
  it('makes the year total equal to the sum of the four quarters', () => {
    const budget = generateBudget();
    const quarters = (['Q1', 'Q2', 'Q3', 'Q4'] as const).map(
      (quarter) => getTotals(buildDepartmentTree(budget, quarter)).planned
    );
    expect(getTotals(buildDepartmentTree(budget, 'year')).planned).toBe(
      quarters.reduce((sum, value) => sum + value, 0)
    );
  });

  it('sums the cost lines of a team for the period', () => {
    const budget = generateBudget();
    const team = budget.departments[0].teams[0];
    const row = buildDepartmentTree(budget, 'Q3')[0].children![0];
    expect(row.actual).toBe(
      team.costLines.reduce((sum, line) => sum + amountForPeriod(line.actual, 'Q3'), 0)
    );
  });
});

describe('formatting', () => {
  it('formats currency without cents', () => {
    expect(formatCurrency(1234567.89)).toBe('$1,234,568');
  });

  it('formats variances with a sign', () => {
    expect([formatVariance(1500), formatVariance(-1500), formatVariance(0)]).toEqual([
      '+$1,500',
      '-$1,500',
      '$0',
    ]);
  });

  it('formats a missing percent as a dash', () => {
    expect(formatPercent(null)).toBe('—');
  });
});
