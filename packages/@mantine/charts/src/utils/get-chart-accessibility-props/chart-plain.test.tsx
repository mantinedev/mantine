import { Fragment } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { AreaChart } from '../../AreaChart';
import { BarChart } from '../../BarChart';
import { CandlestickChart } from '../../CandlestickChart';
import { CompositeChart } from '../../CompositeChart';
import { DonutChart } from '../../DonutChart';
import { FunnelChart } from '../../FunnelChart';
import { RadarChart } from '../../RadarChart';

interface ChartProps extends React.AriaAttributes {
  accessibilityLayer?: boolean;
  attributes?: { root: React.HTMLAttributes<HTMLDivElement> };
  nested?: {
    accessibilityLayer?: boolean;
    title?: string;
    desc?: string;
    children?: React.ReactNode;
  };
  children?: React.ReactNode;
}

const data = [
  { name: 'March', value: 12, color: 'blue' },
  { name: 'April', value: 18, color: 'teal' },
];
const grid = { data, dataKey: 'name', series: [{ name: 'value', color: 'blue' }] };
const charts: Record<string, (props: ChartProps) => React.ReactElement> = {
  AreaChart: ({ nested, ...props }) => <AreaChart {...grid} {...props} areaChartProps={nested} />,
  BarChart: ({ nested, ...props }) => <BarChart {...grid} {...props} barChartProps={nested} />,
  CandlestickChart: ({ nested, ...props }) => (
    <CandlestickChart
      {...props}
      dataKey="month"
      data={[{ month: 'March', open: 10, high: 15, low: 9, close: 12 }]}
      composedChartProps={nested}
    />
  ),
  CompositeChart: ({ nested, ...props }) => (
    <CompositeChart
      {...props}
      data={data}
      dataKey="name"
      series={[{ type: 'line', name: 'value', color: 'blue' }]}
      composedChartProps={nested}
    />
  ),
  DonutChart: ({ nested, ...props }) => (
    <DonutChart {...props} data={data} pieChartProps={nested} />
  ),
  FunnelChart: ({ nested, ...props }) => (
    <FunnelChart {...props} data={[]} funnelChartProps={nested} />
  ),
  RadarChart: ({ nested, ...props }) => (
    <RadarChart {...grid} {...props} radarChartProps={nested} />
  ),
};

const nestedOptIn = { accessibilityLayer: false, nested: { accessibilityLayer: true } };
const surfaceSelector = '.recharts-wrapper > svg.recharts-surface';

function expectEnabledChart(name: string) {
  const root = screen.getByTestId('root');
  const chart = screen.getByRole('application');
  expect(chart).toBe(root.querySelector(surfaceSelector));
  expect(chart).toHaveAccessibleName(name);
  expect(chart).toHaveAttribute('tabindex', '0');
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  return { root, chart };
}

describe.each(Object.entries(charts))('@mantine/charts/%s plain surface', (_name, Chart) => {
  beforeEach(() => {
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));
  });

  afterEach(() => jest.restoreAllMocks());

  it('moves the direct label without restoring a shadowed root label', () => {
    render(
      <Chart
        data-testid="root"
        aria-label="Monthly sales"
        attributes={{ root: { 'aria-label': 'Old label', title: 'Overview' } }}
        nested={{ children: <title>Ignored title</title> }}
      />
    );
    const { root, chart } = expectEnabledChart('Monthly sales');
    expect(chart).toHaveAttribute('aria-label', 'Monthly sales');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root).toHaveAttribute('title', 'Overview');
    expect(screen.queryByText('Ignored title')).not.toBeInTheDocument();
  });

  it('moves both references and the fallback label on nested opt-in', () => {
    render(
      <>
        <h2 id="chart-name">Monthly sales</h2>
        <p id="chart-help">Values in thousands</p>
        <Chart
          {...nestedOptIn}
          data-testid="root"
          aria-label="Sales"
          aria-labelledby="chart-name"
          aria-describedby="chart-help"
        />
      </>
    );
    const { root, chart } = expectEnabledChart('Monthly sales');
    expect(chart).toHaveAttribute('aria-label', 'Sales');
    expect(chart).toHaveAttribute('aria-labelledby', 'chart-name');
    expect(chart).toHaveAttribute('aria-describedby', 'chart-help');
    expect(chart).toHaveAccessibleDescription('Values in thousands');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root).not.toHaveAttribute('aria-labelledby');
    expect(root).not.toHaveAttribute('aria-describedby');
  });

  it.each([
    { outer: false, nested: undefined },
    { outer: true, nested: false },
  ])('keeps the layer off with outer $outer and nested $nested', ({ outer, nested }) => {
    render(
      <Chart
        data-testid="root"
        aria-label="Overview"
        accessibilityLayer={outer}
        nested={{ accessibilityLayer: nested }}
      />
    );
    const root = screen.getByTestId('root');
    const surface = root.querySelector(surfaceSelector);
    expect(root).toHaveAttribute('aria-label', 'Overview');
    expect(surface).toBeInTheDocument();
    expect(surface).not.toHaveAttribute('aria-label');
    expect(surface).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('reserves nested titles and descriptions independently', () => {
    const view = (nested: ChartProps['nested']) => (
      <>
        <p id="help">Values in thousands</p>
        <Chart data-testid="root" aria-label="Overview" aria-describedby="help" nested={nested} />
      </>
    );
    const { rerender } = render(view({ title: 'Sales' }));
    const { root, chart } = expectEnabledChart('Sales');
    expect(root).toHaveAttribute('aria-label', 'Overview');
    expect(root).not.toHaveAttribute('aria-describedby');
    expect(chart).not.toHaveAttribute('aria-label');
    expect(chart).toHaveAccessibleDescription('Values in thousands');

    rerender(view({ desc: 'In euros' }));
    const surface = screen.getByRole('application', { name: 'Overview' });
    expect(surface.querySelector('desc')).toHaveTextContent('In euros');
    expect(surface).not.toHaveAttribute('aria-describedby');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root).toHaveAttribute('aria-describedby', 'help');
  });

  it('leaves authored metadata and all direct references untouched', () => {
    render(
      <Chart
        data-testid="root"
        aria-label="Overview"
        aria-labelledby="name"
        aria-describedby="help"
      >
        <>
          <title data-testid="title">Sales</title>
          <desc id="details">In euros</desc>
        </>
      </Chart>
    );
    const root = screen.getByTestId('root');
    const chart = screen.getByRole('application');
    expect(chart).toContainElement(screen.getByTestId('title'));
    expect(screen.getByTestId('title')).not.toHaveAttribute('id');
    expect(chart.querySelector('desc#details')).toHaveTextContent('In euros');
    expect(chart).not.toHaveAttribute('aria-label');
    expect(chart).not.toHaveAttribute('aria-labelledby');
    expect(chart).not.toHaveAttribute('aria-describedby');
    expect(root).toHaveAttribute('aria-label', 'Overview');
    expect(root).toHaveAttribute('aria-labelledby', 'name');
    expect(root).toHaveAttribute('aria-describedby', 'help');
  });

  it('rechecks ownership as decorations and empty child values change', () => {
    const view = (children: React.ReactNode) => (
      <Chart data-testid="root" aria-label="Sales">
        {children}
      </Chart>
    );
    const { rerender } = render(view(false));
    const { root, chart } = expectEnabledChart('Sales');
    rerender(view(<g />));
    expect(root).toHaveAttribute('aria-label', 'Sales');
    expect(chart).not.toHaveAttribute('aria-label');
    rerender(view(true));
    expect(root).not.toHaveAttribute('aria-label');
    expect(chart).toHaveAccessibleName('Sales');
    rerender(view([]));
    expect(root).toHaveAttribute('aria-label', 'Sales');
    expect(chart).not.toHaveAttribute('aria-label');
    rerender(view(null));
    expect(root).not.toHaveAttribute('aria-label');
    expect(chart).toHaveAccessibleName('Sales');
  });

  it('retains the focused editor through layer, root role and child shape changes', () => {
    const editor = (
      <foreignObject key="editor" width={100} height={40}>
        <input aria-label="Notes" />
      </foreignObject>
    );
    const controls = [<desc key="help">Details</desc>, editor];
    const view = (props: ChartProps, children: React.ReactNode) => (
      <Chart {...props} aria-label="Overview">
        <Fragment key="slot">{children}</Fragment>
      </Chart>
    );
    const { rerender } = render(view(nestedOptIn, controls));
    const input = screen.getByRole('textbox', { name: 'Notes' });
    act(() => input.focus());
    fireEvent.change(input, { target: { value: 'Draft' } });
    const expectEditor = () => {
      expect(screen.getByRole('textbox', { name: 'Notes' })).toBe(input);
      expect(input).toHaveFocus();
      expect(input).toHaveValue('Draft');
    };

    expectEditor();
    rerender(
      view({ accessibilityLayer: false, nested: { accessibilityLayer: undefined } }, controls)
    );
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expectEditor();
    rerender(view({ attributes: { root: { role: 'group' } } }, controls));
    expect(screen.getByRole('group', { name: 'Overview' })).toContainElement(input);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expectEditor();
    rerender(view(nestedOptIn, controls));
    expect(screen.getByRole('application')).toContainElement(input);
    expectEditor();
    rerender(view(nestedOptIn, editor));
    expectEditor();
  });
});
