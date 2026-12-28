import { fireEvent } from '@testing-library/react';
import { DirectionProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid } from '../DataGrid';
import { useDataGrid } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

const columns = [
  { accessorKey: 'name', header: 'Name', size: 140 },
  { accessorKey: 'city', header: 'City', size: 140 },
];
const data = [{ name: 'Alice', city: 'Paris' }];

function Grid({ overscan = 0 }: { overscan?: number }) {
  const store = useDataGrid({ data, columns, withCellSelection: true });
  return (
    <>
      <DataGrid store={store} virtualize="columns" virtualColumnConfig={{ overscan }} />
      <input aria-label="After" readOnly />
    </>
  );
}

describe('@mantine/data-grid/virtual-cell-navigation', () => {
  let restoreViewport: () => void;

  beforeEach(() => {
    restoreViewport = mockVirtualViewport(220, 120);
  });

  afterEach(() => {
    restoreViewport();
  });

  it.each(['ltr', 'rtl'] as const)(
    'moves focus and the tab stop across an unmounted column boundary in %s',
    async (dir) => {
      const { container } = render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <Grid />
        </DirectionProvider>
      );
      const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
      const tabStops = () => container.querySelectorAll('[role="gridcell"][tabindex="0"]');
      await userEvent.tab();
      expect(screen.getByRole('gridcell', { name: 'Alice' })).toHaveFocus();
      expect(screen.queryByRole('columnheader', { name: 'City' })).not.toBeInTheDocument();
      expect(screen.queryByRole('gridcell', { name: 'Paris' })).not.toBeInTheDocument();

      await userEvent.keyboard(dir === 'ltr' ? '{ArrowRight}' : '{ArrowLeft}');
      fireEvent.scroll(viewport);
      const city = screen.getByRole('gridcell', { name: 'Paris' });
      expect(city).toHaveFocus();
      expect(city).toHaveAttribute('aria-selected', 'true');
      expect(city).toHaveAttribute('aria-colindex', '2');
      expect(screen.getByRole('columnheader', { name: 'City' })).toHaveAttribute(
        'aria-colindex',
        '2'
      );
      expect(Array.from(tabStops())).toEqual([city]);

      await userEvent.tab();
      expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(city).toHaveFocus();

      await userEvent.keyboard(dir === 'ltr' ? '{ArrowLeft}' : '{ArrowRight}');
      fireEvent.scroll(viewport);
      const name = screen.getByRole('gridcell', { name: 'Alice' });
      expect(name).toHaveFocus();
      expect(name).toHaveAttribute('aria-selected', 'true');
      expect(Array.from(tabStops())).toEqual([name]);
    }
  );

  it('keeps the anchor in view when extending a range to an unmounted column', async () => {
    const { container } = render(<Grid />);
    const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
    await userEvent.tab();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(viewport.scrollLeft).toBe(0);
    expect(screen.getByRole('gridcell', { name: 'Alice' })).toHaveFocus();

    viewport.scrollLeft = 140;
    fireEvent.scroll(viewport);
    const city = screen.getByRole('gridcell', { name: 'Paris' });
    expect(city).toHaveAttribute('aria-selected', 'true');
    expect(viewport.scrollLeft).toBe(140);
  });

  it('respects Tab out of the grid before the destination mounts', async () => {
    const { container } = render(<Grid />);
    const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.tab();
    const after = screen.getByRole('textbox', { name: 'After' });
    expect(after).toHaveFocus();
    fireEvent.scroll(viewport);
    expect(screen.getByRole('gridcell', { name: 'Paris' })).toHaveAttribute('tabindex', '0');
    expect(after).toHaveFocus();
  });

  it.each(['ltr', 'rtl'] as const)(
    'keeps the current cell mounted when reversing an outstanding scroll in %s',
    async (dir) => {
      const { container } = render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <Grid />
        </DirectionProvider>
      );
      const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
      await userEvent.tab();
      const name = screen.getByRole('gridcell', { name: 'Alice' });
      await userEvent.keyboard(dir === 'ltr' ? '{ArrowRight}' : '{ArrowLeft}');
      expect(viewport.scrollLeft).not.toBe(0);
      await userEvent.keyboard(dir === 'ltr' ? '{ArrowLeft}' : '{ArrowRight}');
      fireEvent.scroll(viewport);
      expect(name).toHaveAttribute('aria-selected', 'true');
      expect(name).toHaveFocus();
      expect(Math.abs(viewport.scrollLeft)).toBe(0);
    }
  );

  it('respects Tab to a pinned control before the destination mounts', async () => {
    function PinnedGrid() {
      const store = useDataGrid({
        data,
        columns: [
          ...columns,
          { id: 'action', size: 40, cell: () => <button type="button">Details</button> },
        ],
        withCellSelection: true,
        withColumnPinning: true,
        columnPinning: { start: [], end: ['action'] },
      });
      return <DataGrid store={store} virtualize="columns" virtualColumnConfig={{ overscan: 0 }} />;
    }

    const { container } = render(<PinnedGrid />);
    const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.tab();
    const details = screen.getByRole('button', { name: 'Details' });
    expect(details).toHaveFocus();
    fireEvent.scroll(viewport);
    expect(screen.getByRole('gridcell', { name: 'Paris' })).toHaveAttribute('tabindex', '0');
    expect(details).toHaveFocus();
  });

  it('does not reposition the window when the destination is already mounted', async () => {
    const { container } = render(<Grid overscan={1} />);
    const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('gridcell', { name: 'Paris' })).toHaveFocus();
    expect(viewport.scrollLeft).toBe(0);
  });
});
