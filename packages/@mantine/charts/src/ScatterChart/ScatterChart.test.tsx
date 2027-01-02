import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, tests } from '@mantine-tests/core';
import { ScatterChart, ScatterChartProps, ScatterChartStylesNames } from './ScatterChart';

const defaultProps: ScatterChartProps = {
  data: [],
  dataKey: { x: 'x', y: 'y' },
};

describe('@mantine/charts/ScatterChart', () => {
  tests.itSupportsSystemProps<ScatterChartProps, ScatterChartStylesNames>({
    component: ScatterChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/ScatterChart',
    stylesApiSelectors: ['root'],
  });

  describe('keyboard announcements', () => {
    const packing = {
      name: 'Packing',
      color: 'blue',
      data: [
        { x: 2, y: 25 },
        { x: 6, y: 84 },
      ],
    };

    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('announces unique points in later series while moving across series in both directions', async () => {
      const { getByRole } = render(
        <ScatterChart
          {...defaultProps}
          data={[
            packing,
            {
              name: 'Sorting',
              color: 'orange',
              data: [
                { x: 8, y: 34 },
                { x: 12, y: 97 },
              ],
            },
          ]}
          labels={{ x: 'Time', y: 'Completion' }}
          unit={{ x: ' h', y: ' %' }}
          xAxisProps={{ unit: ' hours' }}
          yAxisProps={{ unit: ' percent' }}
          valueFormatter={{ x: (value) => value.toFixed(1) }}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      const expectPoint = (text: string) => waitFor(() => expect(status.textContent).toBe(text));
      act(() => chart.focus());
      await expectPoint('Packing, Time: 2.0 hours, Completion: 25 percent');
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await expectPoint('Packing, Time: 6.0 hours, Completion: 84 percent');
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await expectPoint('Sorting, Time: 8.0 hours, Completion: 34 percent');
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await expectPoint('Sorting, Time: 12.0 hours, Completion: 97 percent');
      fireEvent.keyDown(chart, { key: 'ArrowLeft' });
      await expectPoint('Sorting, Time: 8.0 hours, Completion: 34 percent');
      fireEvent.keyDown(chart, { key: 'Enter' });
      await expectPoint('');
      fireEvent.keyDown(chart, { key: 'Enter' });
      await expectPoint('Sorting, Time: 8.0 hours, Completion: 34 percent');
      expect(chart).toHaveFocus();
      fireEvent.keyDown(chart, { key: 'ArrowLeft' });
      await expectPoint('Packing, Time: 6.0 hours, Completion: 84 percent');
    });

    it.each([
      { kind: 'path keys', dataKey: { x: '[x]', y: '[y]' }, scatterProps: undefined },
      { kind: 'styled points', dataKey: defaultProps.dataKey, scatterProps: { stroke: 'red' } },
    ])('announces points across series with $kind', async ({ dataKey, scatterProps }) => {
      const { getByRole } = render(
        <ScatterChart
          dataKey={dataKey}
          scatterProps={scatterProps}
          labels={{ x: 'Time', y: 'Completion' }}
          data={[
            { ...packing, data: [{ x: 2, y: 25 }] },
            { name: 'Sorting', color: 'orange', data: [{ x: 8, y: 34 }] },
          ]}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status).toHaveTextContent('Packing, Time: 2, Completion: 25'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status).toHaveTextContent('Sorting, Time: 8, Completion: 34'));
    });

    it('keeps the original point and does not guess the series if the x value is ambiguous', async () => {
      const { getByRole } = render(
        <ScatterChart
          {...defaultProps}
          data={[
            { ...packing, data: [{ x: 2, y: 25 }] },
            {
              name: 'Sorting',
              color: 'orange',
              data: [
                { x: 2, y: 90 },
                { x: 0, y: 0 },
              ],
            },
          ]}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status.textContent).toBe('Packing, x: 2, y: 25'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status).toBeEmptyDOMElement());
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe('Sorting, x: 0, y: 0'));
      act(() => chart.blur());
      expect(status).toBeEmptyDOMElement();
    });

    it('announces the right axis unit alongside the formatted x value', async () => {
      const { getByRole } = render(
        <ScatterChart
          {...defaultProps}
          data={[{ ...packing, yAxisId: 'right' }]}
          labels={{ x: 'Time', y: 'Completion' }}
          unit={{ x: ' hours' }}
          withRightYAxis
          rightYAxisProps={{ unit: ' percent' }}
          valueFormatter={{ x: (value) => value.toFixed(1), y: (value) => value.toFixed(2) }}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() =>
        expect(status.textContent).toBe('Packing, Time: 2.0 hours, Completion: 25.00 percent')
      );
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() =>
        expect(status.textContent).toBe('Packing, Time: 6.0 hours, Completion: 84.00 percent')
      );
    });

    it.each([
      { yAxisId: undefined, rightYAxisProps: { unit: ' percent' }, expected: '25 tasks' },
      { yAxisId: 'right', rightYAxisProps: { unit: ' percent' }, expected: '25 percent' },
      { yAxisId: 'right', rightYAxisProps: undefined, expected: '25 points' },
      { yAxisId: 'right', rightYAxisProps: { unit: '' }, expected: '25' },
    ])(
      'uses only the assigned axis overrides for $expected',
      async ({ yAxisId, rightYAxisProps, expected }) => {
        const { getByRole } = render(
          <ScatterChart
            {...defaultProps}
            data={[{ ...packing, yAxisId }]}
            withRightYAxis
            unit={{ x: ' hours', y: ' points' }}
            xAxisProps={{ unit: ' minutes' }}
            yAxisProps={{ unit: ' tasks' }}
            rightYAxisProps={rightYAxisProps}
          />
        );
        act(() => getByRole('application').focus());
        await waitFor(() =>
          expect(getByRole('status').textContent).toBe(`Packing, x: 2 minutes, y: ${expected}`)
        );
      }
    );

    it('uses the axis with id zero for a series without an explicit axis', async () => {
      const { getByRole } = render(
        <ScatterChart
          {...defaultProps}
          data={[packing]}
          withRightYAxis
          yAxisProps={{ yAxisId: 'left', unit: ' hours' }}
          rightYAxisProps={{ yAxisId: 0, unit: ' tasks' }}
        />
      );
      act(() => getByRole('application').focus());
      await waitFor(() =>
        expect(getByRole('status').textContent).toBe('Packing, x: 2, y: 25 tasks')
      );
    });

    it('respects the scatter chart accessibility opt-out', () => {
      const { queryByRole } = render(
        <ScatterChart
          {...defaultProps}
          data={[packing]}
          scatterChartProps={{ accessibilityLayer: false }}
        />
      );
      expect(queryByRole('status')).not.toBeInTheDocument();
    });
  });
});
