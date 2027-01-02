import { act, fireEvent, waitFor } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { AreaChart } from './AreaChart';
import { CompositeChart } from './CompositeChart';
import { LineChart } from './LineChart';
import { RadarChart } from './RadarChart';

const defaultProps = {
  data: [
    { date: 'Mar 22', value: 110 },
    { date: 'Mar 23', value: 60 },
    { date: 'Mar 24', value: 80 },
  ],
  series: [{ name: 'value', color: 'blue' }],
  dataKey: 'date',
  w: 400,
  h: 300,
  withDots: true,
  activeDotProps: { r: 8 },
};

const charts = [
  {
    name: 'LineChart',
    renderChart: (withTooltip: boolean) => (
      <LineChart {...defaultProps} withTooltip={withTooltip} />
    ),
  },
  {
    name: 'AreaChart',
    renderChart: (withTooltip: boolean) => (
      <AreaChart {...defaultProps} withTooltip={withTooltip} />
    ),
  },
  {
    name: 'CompositeChart line',
    renderChart: (withTooltip: boolean) => (
      <CompositeChart
        {...defaultProps}
        series={[{ name: 'value', color: 'blue', type: 'line' }]}
        withTooltip={withTooltip}
      />
    ),
  },
  {
    name: 'CompositeChart area',
    renderChart: (withTooltip: boolean) => (
      <CompositeChart
        {...defaultProps}
        series={[{ name: 'value', color: 'blue', type: 'area' }]}
        withTooltip={withTooltip}
      />
    ),
  },
  {
    name: 'RadarChart',
    renderChart: (withTooltip: boolean) => (
      <RadarChart {...defaultProps} withTooltip={withTooltip} />
    ),
  },
];

describe('Chart active dots', () => {
  beforeEach(() => {
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 300,
      top: 0,
      left: 0,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(400);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(charts)(
    '$name disables active dots when the tooltip is removed',
    async ({ renderChart }) => {
      const { container, rerender } = render(renderChart(true));
      const dot = container.querySelector('.recharts-dot')!;
      expect(dot).toBeInTheDocument();

      fireEvent.mouseMove(container.querySelector('.recharts-wrapper')!, {
        clientX: Number(dot.getAttribute('cx')),
        clientY: Number(dot.getAttribute('cy')),
      });

      await waitFor(() => {
        expect(container.querySelector('.recharts-active-dot')).toBeInTheDocument();
      });

      rerender(renderChart(false));

      await waitFor(() => {
        expect(container.querySelector('.recharts-active-dot')).not.toBeInTheDocument();
      });
      expect(container.querySelector('.recharts-dot')).toBeInTheDocument();

      const nextDot = container.querySelectorAll('.recharts-dot')[1];
      await act(async () => {
        fireEvent.mouseMove(container.querySelector('.recharts-wrapper')!, {
          clientX: Number(nextDot.getAttribute('cx')),
          clientY: Number(nextDot.getAttribute('cy')),
        });
        await new Promise(requestAnimationFrame);
      });

      expect(container.querySelector('.recharts-active-dot')).not.toBeInTheDocument();

      rerender(renderChart(true));

      await waitFor(() => {
        expect(container.querySelector('.recharts-active-dot circle')).toHaveAttribute('r', '8');
      });
    }
  );
});
