import { render, screen } from '@mantine-tests/core';
import { RadialBarChart } from '../../RadialBarChart';
import { ScatterChart } from '../../ScatterChart';

interface ChartProps extends React.AriaAttributes {
  accessibilityLayer?: boolean;
  nested?: { accessibilityLayer?: boolean; title?: string; children?: React.ReactNode };
  series?: { children: React.ReactNode };
  children?: React.ReactNode;
}

const charts: Record<string, (props: ChartProps) => React.ReactElement> = {
  RadialBarChart: ({ nested, series, ...props }) => (
    <RadialBarChart
      {...props}
      data-testid="root"
      data={[{ name: 'March', value: 12, color: 'blue' }]}
      dataKey="value"
      radialBarChartProps={nested}
      radialBarProps={series}
    />
  ),
  ScatterChart: ({ nested, series, ...props }) => (
    <ScatterChart
      {...props}
      data-testid="root"
      data={[{ name: 'March', color: 'blue', data: [{ x: 1, y: 12 }] }]}
      dataKey={{ x: 'x', y: 'y' }}
      scatterChartProps={nested}
      scatterProps={series}
    />
  ),
};

const nestedOptIn = { accessibilityLayer: false, nested: { accessibilityLayer: true } };
const surfaceSelector = '.recharts-wrapper > svg.recharts-surface';

describe.each(Object.entries(charts))('@mantine/charts/%s surface', (_name, Chart) => {
  beforeEach(() => {
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));
  });

  afterEach(() => jest.restoreAllMocks());

  it('moves the label to the main SVG when the nested layer is enabled', () => {
    render(<Chart {...nestedOptIn} aria-label="Sales" />);
    const root = screen.getByTestId('root');
    const chart = screen.getByRole('application', { name: 'Sales' });
    expect(chart).toBe(root.querySelector(surfaceSelector));
    expect(chart).toHaveAttribute('tabindex', '0');
    expect(root).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('moves the name and description references together', () => {
    render(
      <>
        <h2 id="chart-name">Sales</h2>
        <p id="chart-help">In thousands</p>
        <Chart {...nestedOptIn} aria-labelledby="chart-name" aria-describedby="chart-help" />
      </>
    );
    const chart = screen.getByRole('application', { name: 'Sales' });
    expect(chart).toHaveAttribute('aria-labelledby', 'chart-name');
    expect(chart).toHaveAttribute('aria-describedby', 'chart-help');
    expect(chart).toHaveAccessibleDescription('In thousands');
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-describedby');
  });

  it.each([
    { outer: false, nested: undefined },
    { outer: true, nested: false },
  ])('keeps the layer off with outer $outer and nested $nested', ({ outer, nested }) => {
    render(
      <Chart accessibilityLayer={outer} nested={{ accessibilityLayer: nested, title: 'Sales' }} />
    );
    const surface = screen.getByTestId('root').querySelector(surfaceSelector);
    expect(surface?.querySelector('title')).toHaveTextContent('Sales');
    expect(surface).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the nested title but moves help independently by default', () => {
    render(
      <>
        <p id="help">In thousands</p>
        <Chart aria-label="Overview" aria-describedby="help" nested={{ title: 'Sales' }} />
      </>
    );
    const chart = screen.getByRole('application', { name: 'Sales' });
    expect(chart).toHaveAccessibleDescription('In thousands');
    expect(screen.getByTestId('root')).toHaveAttribute('aria-label', 'Overview');
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-describedby');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('renders series children without linking ignored chart children', () => {
    render(
      <Chart
        aria-label="Sales"
        nested={{ children: <desc>Unused help</desc> }}
        series={{ children: <g data-testid="series" /> }}
      >
        <title>Unused title</title>
      </Chart>
    );
    const chart = screen.getByRole('application', { name: 'Sales' });
    expect(chart).toContainElement(screen.getByTestId('series'));
    expect(chart).not.toHaveAttribute('aria-labelledby');
    expect(chart).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText(/Unused/)).not.toBeInTheDocument();
  });
});
