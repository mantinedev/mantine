import { fireEvent } from '@testing-library/react';
import { render, screen, tests } from '@mantine-tests/core';
import { RadialBarChart } from './RadialBarChart';

jest.mock('recharts', () => {
  const actual = jest.requireActual('recharts');
  const { cloneElement } = jest.requireActual('react');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: any) => cloneElement(children, { width: 300, height: 300 }),
  };
});

const defaultProps = {
  data: [],
  dataKey: 'value',
};

describe('@mantine/charts/RadialBarChart', () => {
  tests.itSupportsSystemProps({
    component: RadialBarChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/RadialBarChart',
    stylesApiSelectors: ['root'],
  });

  it('uses the specified domain instead of scaling to the largest value', () => {
    render(
      <RadialBarChart
        data={[{ name: 'Steps', value: 75, color: 'blue' }]}
        dataKey="value"
        domain={[0, 100]}
        radialBarProps={{
          shape: ({ startAngle, endAngle }: any) => (
            <g data-testid="bar" data-start-angle={startAngle} data-end-angle={endAngle} />
          ),
        }}
      />
    );

    expect(screen.getByTestId('bar')).toHaveAttribute('data-start-angle', '90');
    expect(screen.getByTestId('bar')).toHaveAttribute('data-end-angle', '-180');
  });

  it('formats labels and tooltip values', async () => {
    const { container } = render(
      <RadialBarChart
        data={[{ name: 'Steps', value: 75, color: 'blue' }]}
        dataKey="value"
        domain={[0, 100]}
        withLabels
        tooltipProps={{ shared: false }}
        valueFormatter={(value) => `${value}%`}
      />
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
    fireEvent.mouseEnter(container.querySelector('.recharts-radial-bar-sector')!);
    await screen.findByText('Steps');
    expect(screen.getAllByText('75%')).toHaveLength(2);
  });
});
