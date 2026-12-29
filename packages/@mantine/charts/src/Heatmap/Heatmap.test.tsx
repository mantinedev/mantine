import { render, tests } from '@mantine-tests/core';
import { Heatmap, HeatmapProps, HeatmapStylesNames } from './Heatmap';

const defaultProps: HeatmapProps = {
  data: {},
  withMonthLabels: true,
  withWeekdayLabels: true,
  withLegend: true,
};

describe('@mantine/core/Heatmap', () => {
  tests.itSupportsSystemProps<HeatmapProps, HeatmapStylesNames>({
    component: Heatmap,
    props: defaultProps,
    refType: SVGSVGElement,
    displayName: '@mantine/charts/Heatmap',
    stylesApiSelectors: [
      'root',
      'monthLabel',
      'weekdayLabel',
      'rect',
      'legend',
      'legendLabel',
      'legendRect',
    ],
  });

  it('renders cells with a fill color when all data values are equal', () => {
    const { container } = render(
      <Heatmap
        data={{ '2024-06-01': 5, '2024-06-02': 5, '2024-06-03': 5 }}
        startDate="2024-06-01"
        endDate="2024-06-03"
      />
    );

    const filledRects = Array.from(container.querySelectorAll<SVGRectElement>('rect')).filter(
      (rect) => rect.getAttribute('fill') && rect.getAttribute('fill') !== 'transparent'
    );

    expect(filledRects.length).toBeGreaterThan(0);
    filledRects.forEach((rect) => expect(rect.getAttribute('fill')).toBeTruthy());
  });

  it('paints all-equal values with the lowest palette color', () => {
    const { container } = render(
      <Heatmap
        data={{ '2024-06-01': 5, '2024-06-02': 5, '2024-06-03': 5 }}
        startDate="2024-06-01"
        endDate="2024-06-03"
        colors={['low', 'mid', 'high']}
      />
    );

    const fills = Array.from(
      container.querySelectorAll('[data-id="week"] rect:not([data-empty])')
    ).map((rect) => rect.getAttribute('fill'));

    expect(fills).toStrictEqual(['low', 'low', 'low']);
  });

  it('adds extra column between months when splitMonths is set', () => {
    const commonProps: HeatmapProps = {
      data: {},
      startDate: new Date(2024, 0, 1),
      endDate: new Date(2024, 11, 31),
      withOutsideDates: true,
    };

    const { container: c1 } = render(<Heatmap {...commonProps} />);
    const { container: c2 } = render(<Heatmap {...commonProps} splitMonths />);

    const svg1 = c1.querySelector('svg')!;
    const svg2 = c2.querySelector('svg')!;

    const width1 = Number(svg1.getAttribute('width'));
    const width2 = Number(svg2.getAttribute('width'));

    expect(width2).toBeGreaterThan(width1);
  });

  it('places labels of the same month of different years separately when splitMonths is set', () => {
    const { container } = render(
      <Heatmap data={{}} startDate="2024-02-16" endDate="2025-02-16" withMonthLabels splitMonths />
    );

    const labels = Array.from(container.querySelectorAll('.mantine-Heatmap-monthLabel'));
    const positions = labels.map((label) => Number(label.getAttribute('x')));

    expect(labels).toHaveLength(13);
    expect(labels[0]).toHaveTextContent('Feb');
    expect(labels[12]).toHaveTextContent('Feb');
    expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b));
  });

  it('keeps the last split month label inside the chart when only two weeks are shown', () => {
    const { container } = render(
      <Heatmap data={{}} startDate="2024-09-10" endDate="2025-09-10" withMonthLabels splitMonths />
    );
    const svg = container.querySelector('svg')!;
    const labels = svg.querySelectorAll('.mantine-Heatmap-monthLabel');
    const last = labels[labels.length - 1];

    expect(last).toHaveTextContent('Sep');
    expect(last).toHaveAttribute('text-anchor', 'end');
    expect(Number(last.getAttribute('x'))).toBeLessThan(Number(svg.getAttribute('width')));
  });

  it('does not render legend by default', () => {
    const { container } = render(<Heatmap data={{}} />);
    expect(container.querySelector('[data-id="legend"]')).toBeNull();
  });

  it('renders legend when withLegend is set', () => {
    const { container } = render(<Heatmap data={{}} withLegend />);
    expect(container.querySelector('[data-id="legend"]')).not.toBeNull();
  });

  it('renders correct number of legend rects (colors.length + 1 for empty)', () => {
    const colors = ['#a', '#b', '#c', '#d'];
    const { container } = render(<Heatmap data={{}} withLegend colors={colors} />);
    const legendGroup = container.querySelector('[data-id="legend"]')!;
    const rects = legendGroup.querySelectorAll('rect');
    expect(rects).toHaveLength(colors.length + 1);
  });

  it('renders default legend labels', () => {
    const { container } = render(<Heatmap data={{}} withLegend />);
    const legendGroup = container.querySelector('[data-id="legend"]')!;
    const texts = legendGroup.querySelectorAll('text');
    expect(texts).toHaveLength(2);
    expect(texts[0].textContent).toBe('Less');
    expect(texts[1].textContent).toBe('More');
  });

  it('renders custom legend labels', () => {
    const { container } = render(
      <Heatmap data={{}} withLegend legendLabels={['Weniger', 'Mehr']} />
    );
    const legendGroup = container.querySelector('[data-id="legend"]')!;
    const texts = legendGroup.querySelectorAll('text');
    expect(texts[0].textContent).toBe('Weniger');
    expect(texts[1].textContent).toBe('Mehr');
  });

  it('increases SVG height when legend is enabled', () => {
    const commonProps: HeatmapProps = {
      data: {},
      startDate: new Date(2024, 0, 1),
      endDate: new Date(2024, 11, 31),
    };

    const { container: c1 } = render(<Heatmap {...commonProps} />);
    const { container: c2 } = render(<Heatmap {...commonProps} withLegend />);

    const height1 = Number(c1.querySelector('svg')!.getAttribute('height'));
    const height2 = Number(c2.querySelector('svg')!.getAttribute('height'));

    expect(height2).toBeGreaterThan(height1);
  });

  it('renders month labels at the top by default', () => {
    const { container } = render(
      <Heatmap
        data={{}}
        startDate={new Date(2024, 0, 1)}
        endDate={new Date(2024, 11, 31)}
        withMonthLabels
      />
    );

    const svg = container.querySelector('svg')!;
    const monthLabels = svg.querySelectorAll('.mantine-Heatmap-monthLabel');
    expect(monthLabels.length).toBeGreaterThan(0);

    const firstLabelY = Number(monthLabels[0].getAttribute('y'));
    expect(firstLabelY).toBeLessThan(14);
  });

  it('renders month labels at the bottom when monthLabelsPosition is "bottom"', () => {
    const { container } = render(
      <Heatmap
        data={{}}
        startDate={new Date(2024, 0, 1)}
        endDate={new Date(2024, 11, 31)}
        withMonthLabels
        monthLabelsPosition="bottom"
      />
    );

    const svg = container.querySelector('svg')!;
    const monthLabels = svg.querySelectorAll('.mantine-Heatmap-monthLabel');
    expect(monthLabels.length).toBeGreaterThan(0);

    const firstLabelY = Number(monthLabels[0].getAttribute('y'));
    expect(firstLabelY).toBeGreaterThan(50);
  });

  it('does not add top offset when monthLabelsPosition is "bottom"', () => {
    const commonProps: HeatmapProps = {
      data: {},
      startDate: new Date(2024, 0, 1),
      endDate: new Date(2024, 11, 31),
      withMonthLabels: true,
    };

    const { container: cTop } = render(<Heatmap {...commonProps} />);
    const { container: cBottom } = render(
      <Heatmap {...commonProps} monthLabelsPosition="bottom" />
    );

    const allWeeksTop = cTop.querySelector('[data-id="all-weeks"]')!;
    const allWeeksBottom = cBottom.querySelector('[data-id="all-weeks"]')!;

    const translateTop = allWeeksTop.getAttribute('transform')!;
    const translateBottom = allWeeksBottom.getAttribute('transform')!;

    const yTop = Number(translateTop.match(/translate\((\d+),\s*(\d+)\)/)![2]);
    const yBottom = Number(translateBottom.match(/translate\((\d+),\s*(\d+)\)/)![2]);

    expect(yTop).toBeGreaterThan(0);
    expect(yBottom).toBe(0);
  });

  it('marks first legend rect as empty', () => {
    const { container } = render(<Heatmap data={{}} withLegend />);
    const legendGroup = container.querySelector('[data-id="legend"]')!;
    const rects = legendGroup.querySelectorAll('rect');
    expect(rects[0].getAttribute('data-empty')).not.toBeNull();
    expect(rects[1].getAttribute('data-empty')).toBeNull();
  });
});
