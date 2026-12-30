import { act } from 'react';
import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import {
  DataGrid,
  DataGridColumnDef,
  DataGridFooterProps,
  DataGridProps,
  DataGridStore,
  useDataGrid,
  UseDataGridOptions,
} from '../index';

interface Person {
  name: string;
  age: number;
}

const data: Person[] = Array.from({ length: 15 }, (_, index) => ({
  name: `Person ${index + 1}`,
  age: 20 + index,
}));

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age', aggregationFn: 'sum' },
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  storeOptions,
  footerProps,
  gridData = data,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'columns' | 'data'> & {
  storeOptions?: Partial<UseDataGridOptions<Person>>;
  footerProps?: DataGridFooterProps;
  gridData?: Person[];
}) {
  const store = useDataGrid<Person>({ data: gridData, columns, ...storeOptions });
  lastStore = store;
  return (
    <DataGrid store={store} {...props}>
      <DataGrid.Footer {...footerProps} />
    </DataGrid>
  );
}

const status = (container: HTMLElement) =>
  container.querySelector('.mantine-DataGrid-footerStatus')?.textContent;

describe('@mantine/data-grid/DataGridFooter', () => {
  it('uses the compact footer size for both the pagination and page size select', () => {
    const { container } = render(<Grid storeOptions={{ pageSize: 5, size: 'md' }} />);
    const pagination = container.querySelector<HTMLElement>('.mantine-Pagination-root')!;
    expect(pagination).toHaveAttribute('data-size', 'grid-footer');
    expect(container.querySelector('.mantine-Select-wrapper')).toHaveAttribute(
      'data-size',
      'grid-footer'
    );
  });

  it('renders as a direct child of the root after the table with data attributes', () => {
    const { container } = render(<Grid storeOptions={{ pageSize: 5 }} />);
    const root = container.querySelector('.mantine-DataGrid-root')!;
    const footer = root.querySelector(':scope > .mantine-DataGrid-footer')!;
    expect(footer).toBeInTheDocument();
    expect(footer).toBe(root.lastElementChild);
    expect(footer).toHaveAttribute('data-status-format', 'compact');
    expect(footer).toHaveAttribute('data-pagination', 'pages');
  });

  describe('status text', () => {
    it('renders the compact range with pagination', () => {
      const { container } = render(<Grid storeOptions={{ pageSize: 10 }} />);
      expect(status(container)).toBe('1–10 of 15');
    });

    it('renders the long range with pagination', () => {
      const { container } = render(
        <Grid storeOptions={{ pageSize: 10 }} footerProps={{ statusFormat: 'long' }} />
      );
      expect(status(container)).toBe('Showing 1–10 of 15');
    });

    it('counts rows continuously across pages', () => {
      const { container } = render(<Grid storeOptions={{ pageSize: 10 }} />);
      act(() => lastStore!.table.nextPage());
      expect(status(container)).toBe('11–15 of 15');
    });

    it('renders the row count without pagination', () => {
      const { container } = render(<Grid />);
      expect(status(container)).toBe('15 rows');
      expect(container.querySelector('.mantine-DataGrid-footer')).toHaveAttribute(
        'data-pagination',
        'none'
      );
      expect(container.querySelector('.mantine-DataGrid-footerPageSize')).not.toBeInTheDocument();
    });

    it('uses the singular label for one row', () => {
      const { container } = render(<Grid gridData={data.slice(0, 1)} />);
      expect(status(container)).toBe('1 row');
    });

    it('renders 0 rows for an empty grid', () => {
      const { container } = render(<Grid gridData={[]} storeOptions={{ pageSize: 10 }} />);
      expect(status(container)).toBe('0 rows');
    });

    it('appends the selected count only in the long format with row selection', () => {
      const { container, rerender } = render(
        <Grid
          storeOptions={{ pageSize: 10, withRowSelection: true }}
          footerProps={{ statusFormat: 'long' }}
        />
      );
      expect(status(container)).toBe('Showing 1–10 of 15');

      act(() => lastStore!.table.setRowSelection({ '0': true, '3': true }));
      expect(status(container)).toBe('Showing 1–10 of 15 · 2 selected');

      rerender(
        <Grid
          storeOptions={{ pageSize: 10, withRowSelection: true }}
          footerProps={{ statusFormat: 'compact' }}
        />
      );
      act(() => lastStore!.table.setRowSelection({ '0': true, '3': true }));
      expect(status(container)).toBe('1–10 of 15');
    });

    it('ignores false entries when counting selected rows', () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true }} footerProps={{ statusFormat: 'long' }} />
      );
      act(() => lastStore!.table.setRowSelection({ '1': false, '2': true } as any));
      expect(status(container)).toBe('15 rows · 1 selected');
      act(() => lastStore!.table.setRowSelection({ '1': false } as any));
      expect(status(container)).toBe('15 rows');
    });

    it('falls back to the page label under manualPagination without rowCount', () => {
      const { container, rerender } = render(
        <Grid storeOptions={{ manualPagination: true, pageCount: 3, pageSize: 5 }} />
      );
      expect(status(container)).toBe('Page 1 of 3');

      rerender(
        <Grid
          storeOptions={{ manualPagination: true, pageCount: 3, pageSize: 5 }}
          footerProps={{ statusFormat: 'long' }}
        />
      );
      expect(status(container)).toBe('Page 1 of 3');
    });

    it('renders an unknown-total mode under manualPagination without rowCount and pageCount', async () => {
      const onPaginationChange = jest.fn();
      const pageData = data.slice(0, 5);
      const { container, rerender } = render(
        <Grid
          gridData={pageData}
          storeOptions={{
            manualPagination: true,
            pagination: { pageIndex: 5, pageSize: 5 },
            onPaginationChange,
          }}
        />
      );
      expect(status(container)).toBe('Page 6');
      const footer = container.querySelector('.mantine-DataGrid-footer')!;
      expect(footer).toHaveAttribute('data-pagination', 'arrows');
      expect(
        container.querySelector('.mantine-DataGrid-footerPagination > span')
      ).toHaveTextContent('Page 6');
      const next = screen.getByRole('button', { name: 'Next page' });
      const previous = screen.getByRole('button', { name: 'Previous page' });
      expect(next).not.toBeDisabled();
      expect(previous).not.toBeDisabled();
      await userEvent.click(next);
      expect(onPaginationChange).toHaveBeenCalled();

      rerender(
        <Grid
          gridData={pageData.slice(0, 3)}
          storeOptions={{
            manualPagination: true,
            pagination: { pageIndex: 5, pageSize: 5 },
            onPaginationChange,
          }}
        />
      );
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Previous page' })).not.toBeDisabled();
    });

    it('treats pageCount -1 as an unknown total', () => {
      const { container } = render(
        <Grid storeOptions={{ manualPagination: true, pageCount: -1, pageSize: 5 }} />
      );
      expect(status(container)).toBe('Page 1');
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Next page' })).not.toBeDisabled();
    });

    it('uses rowCount for the range under manualPagination', () => {
      const { container } = render(
        <Grid storeOptions={{ manualPagination: true, rowCount: 42, pageSize: 5 }} />
      );
      expect(status(container)).toBe('1–5 of 42');
    });

    it('supports label overrides', () => {
      const { container } = render(
        <Grid
          storeOptions={{ pageSize: 10 }}
          labels={{ footerRange: '{from} to {to} / {total}' }}
        />
      );
      expect(status(container)).toBe('1 to 10 / 15');
    });
  });

  describe('pagination', () => {
    it('renders page buttons and the page size select by default', () => {
      const { container } = render(<Grid storeOptions={{ pageSize: 5 }} />);
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveValue('5 / page');
      expect(container.querySelector('.mantine-DataGrid-footerPageSize')).toBeInTheDocument();
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).toBeInTheDocument();
    });

    it('labels the previous and next controls', () => {
      render(<Grid storeOptions={{ pageSize: 5 }} />);
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
    });

    it('navigates pages through the page buttons', async () => {
      render(<Grid storeOptions={{ pageSize: 5 }} />);
      await userEvent.click(screen.getByRole('button', { name: '2' }));
      expect(lastStore!.pagination.pageIndex).toBe(1);
    });

    it('renders the page label and arrows only in arrows mode', () => {
      const { container } = render(
        <Grid storeOptions={{ pageSize: 5 }} footerProps={{ pagination: 'arrows' }} />
      );
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).toHaveTextContent(
        'Page 1 of 3'
      );
      expect(screen.queryByRole('button', { name: '2' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
      expect(container.querySelector('.mantine-DataGrid-footer')).toHaveAttribute(
        'data-pagination',
        'arrows'
      );
    });

    it('updates one localized page status without moving focus away from the arrow', async () => {
      render(
        <Grid
          storeOptions={{ pageSize: 3 }}
          labels={{ footerPage: 'Seite {page} von {total}' }}
          footerProps={{ pagination: 'arrows', withPageSize: false }}
        />
      );
      const page = screen.getByRole('status');
      expect(page).toHaveAttribute('aria-atomic', 'true');
      expect(page).toHaveTextContent('Seite 1 von 5');
      const next = screen.getByRole('button', { name: 'Next page' });
      next.focus();
      await userEvent.keyboard('{Enter}');
      expect(next).toHaveFocus();
      expect(page).toHaveTextContent('Seite 2 von 5');
      await userEvent.keyboard(' ');
      expect(next).toHaveFocus();
      expect(page).toHaveTextContent('Seite 3 von 5');
      await userEvent.tab({ shift: true });
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Previous page' })).toHaveFocus();
      expect(screen.getByRole('status')).toBe(page);
      expect(page).toHaveTextContent('Seite 2 von 5');
    });

    it('limits the status to the resolved arrow controls, including unknown totals', () => {
      const { rerender } = render(<Grid storeOptions={{ pageSize: 5 }} />);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      rerender(<Grid storeOptions={{ pageSize: 5, manualPagination: true, pageCount: -1 }} />);
      expect(screen.getByRole('status')).toHaveTextContent('Page 1');
      rerender(<Grid storeOptions={{ pageSize: 5 }} footerProps={{ pagination: 'none' }} />);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('yields to live regions and explicit opt-outs on the grid and footer', () => {
      const storeOptions = { pageSize: 5 };
      const footerProps = { pagination: 'arrows' as const };
      const grid = { storeOptions, footerProps };
      const { container, rerender } = render(<Grid {...grid} aria-live="off" />);
      const page = container.querySelector('[data-page-label]')!;
      expect(page).not.toHaveAttribute('role');
      rerender(<Grid {...grid} attributes={{ footerStatus: { role: 'status' } }} />);
      expect(screen.getByRole('status')).toHaveTextContent('1–5 of 15');
      expect(page).not.toHaveAttribute('aria-atomic');
      rerender(<Grid {...grid} attributes={{ footerPagination: { 'aria-live': 'polite' } }} />);
      expect(page).not.toHaveAttribute('role');
      rerender(<Grid {...grid} footerProps={{ ...footerProps, role: 'alert' }} />);
      expect(page).not.toHaveAttribute('role');
      rerender(
        <Grid {...grid} footerProps={{ ...footerProps, paginationProps: { 'aria-live': 'off' } }} />
      );
      expect(screen.getByRole('navigation')).toHaveAttribute('aria-live', 'off');
      expect(page).not.toHaveAttribute('role');
      rerender(
        <Grid
          {...grid}
          footerProps={{
            ...footerProps,
            paginationProps: { attributes: { root: { 'aria-live': 'polite' } } },
          }}
        />
      );
      expect(screen.getByRole('navigation')).toHaveAttribute('aria-live', 'polite');
      expect(page).not.toHaveAttribute('role');
      rerender(<Grid {...grid} />);
      expect(screen.getByRole('status')).toBe(page);
    });

    it('respects live settings supplied by the pagination theme', () => {
      const grid = <Grid storeOptions={{ pageSize: 5 }} footerProps={{ pagination: 'arrows' }} />;
      const { rerender } = render(
        <MantineProvider
          theme={{ components: { Pagination: { defaultProps: { 'aria-live': 'off' } } } }}
        >
          {grid}
        </MantineProvider>
      );
      expect(screen.getByRole('navigation')).toHaveAttribute('aria-live', 'off');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      const defaults = { attributes: { root: { 'aria-live': 'polite' } } };
      rerender(
        <MantineProvider theme={{ components: { PaginationRoot: { defaultProps: defaults } } }}>
          {grid}
        </MantineProvider>
      );
      expect(screen.getByRole('navigation')).toHaveAttribute('aria-live', 'polite');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      rerender(
        <MantineProvider theme={{ components: { Pagination: { defaultProps: { size: 'sm' } } } }}>
          {grid}
        </MantineProvider>
      );
      expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 3');
    });

    it.each(['Pagination', 'PaginationRoot'])(
      'uses the resolved live settings from %s function defaults',
      (component) => {
        const grid = <Grid storeOptions={{ pageSize: 5 }} footerProps={{ pagination: 'arrows' }} />;
        const { rerender } = render(
          <MantineProvider
            theme={{ components: { [component]: { defaultProps: () => ({ size: 'sm' }) } } }}
          >
            {grid}
          </MantineProvider>
        );
        expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 3');

        const defaultProps = () => ({ attributes: { root: { 'aria-live': 'off' } } });
        const theme = { components: { [component]: { defaultProps } } };
        rerender(<MantineProvider theme={theme}>{grid}</MantineProvider>);
        expect(screen.getByRole('navigation')).toHaveAttribute('aria-live', 'off');
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        rerender(
          <MantineProvider theme={theme}>
            <Grid
              storeOptions={{ pageSize: 5 }}
              footerProps={{
                pagination: 'arrows',
                paginationProps: { attributes: { root: { 'aria-label': 'Members' } } },
              }}
            />
          </MantineProvider>
        );
        expect(screen.getByRole('navigation', { name: 'Members' })).not.toHaveAttribute(
          'aria-live'
        );
        expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 3');
      }
    );

    it('renders the status only in none mode', () => {
      const { container } = render(
        <Grid storeOptions={{ pageSize: 5 }} footerProps={{ pagination: 'none' }} />
      );
      expect(status(container)).toBe('1–5 of 15');
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
      expect(container.querySelector('.mantine-DataGrid-footerPageSize')).not.toBeInTheDocument();
    });

    it('resolves pagination to none without withPagination', () => {
      const { container } = render(<Grid footerProps={{ pagination: 'pages' }} />);
      expect(container.querySelector('.mantine-DataGrid-footer')).toHaveAttribute(
        'data-pagination',
        'none'
      );
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
    });

    it('hides pagination controls and the page size select when all rows fit on one page', () => {
      const { container } = render(
        <Grid storeOptions={{ pageSize: 10 }} gridData={data.slice(0, 8)} />
      );
      expect(status(container)).toBe('8 rows');
      expect(container.querySelector('.mantine-DataGrid-footer')).toHaveAttribute(
        'data-pagination',
        'none'
      );
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
      expect(container.querySelector('.mantine-DataGrid-footerPageSize')).not.toBeInTheDocument();
    });

    it('keeps the page size select on one page when a smaller page size would add pages', () => {
      const { container } = render(<Grid storeOptions={{ pageSize: 25 }} />);
      expect(status(container)).toBe('15 rows');
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveValue('25 / page');
    });

    it('renders pagination on one page with hideWithOnePage={false}', () => {
      const { container } = render(
        <Grid
          storeOptions={{ pageSize: 10 }}
          gridData={data.slice(0, 8)}
          footerProps={{ hideWithOnePage: false }}
        />
      );
      expect(status(container)).toBe('1–8 of 8');
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).toBeInTheDocument();
    });

    it('shows pagination again when a filter change adds a second page', () => {
      const { container, rerender } = render(
        <Grid storeOptions={{ pageSize: 5 }} gridData={data.slice(0, 5)} />
      );
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
      rerender(<Grid storeOptions={{ pageSize: 5 }} gridData={data} />);
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).toBeInTheDocument();
    });

    it('hides the page size select with withPageSize={false}', () => {
      const { container } = render(
        <Grid storeOptions={{ pageSize: 5 }} footerProps={{ withPageSize: false }} />
      );
      expect(container.querySelector('.mantine-DataGrid-footerPageSize')).not.toBeInTheDocument();
      expect(container.querySelector('.mantine-DataGrid-footerPagination')).toBeInTheDocument();
    });

    it('adds the current page size to the options and applies a change', async () => {
      render(<Grid storeOptions={{ pageSize: 7 }} footerProps={{ pageSizeOptions: [5, 10] }} />);
      const select = screen.getByRole('combobox', { name: 'Rows per page' });
      expect(select).toHaveValue('7 / page');
      await userEvent.click(select);
      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        '5 / page',
        '7 / page',
        '10 / page',
      ]);
      await userEvent.click(screen.getByRole('option', { name: '10 / page' }));
      expect(lastStore!.pagination.pageSize).toBe(10);
    });
  });

  it('marks navigation controls and renders the page label for the compact layout', () => {
    const { container } = render(
      <Grid
        storeOptions={{ pageSize: 5 }}
        footerProps={{ paginationProps: { getControlProps: () => ({ 'data-custom': 'yes' }) } }}
      />
    );
    const footer = container.querySelector('.mantine-DataGrid-footer')!;
    const previous = footer.querySelector('[data-nav="previous"]')!;
    const next = footer.querySelector('[data-nav="next"]')!;
    expect(previous).toHaveAttribute('aria-label');
    expect(next).toHaveAttribute('aria-label');
    expect(next).toHaveAttribute('data-custom', 'yes');
    expect(footer.querySelectorAll('.mantine-Pagination-control:not([data-nav])')).toHaveLength(3);
    expect(
      footer.querySelector('.mantine-DataGrid-footerPagination > [data-page-label]')
    ).toHaveTextContent('Page 1 of 3');
  });

  it('replaces the default content with children', () => {
    const { container } = render(
      <Grid storeOptions={{ pageSize: 5 }} footerProps={{ children: <span>custom</span> }} />
    );
    expect(container.querySelector('.mantine-DataGrid-footer')).toHaveTextContent('custom');
    expect(container.querySelector('.mantine-DataGrid-footerStatus')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-DataGrid-footerPagination')).not.toBeInTheDocument();
  });

  describe('page size select width', () => {
    it('widens the page size select with the control size', () => {
      const { container, rerender } = render(<Grid storeOptions={{ pageSize: 5 }} />);
      const select = () =>
        container.querySelector('.mantine-DataGrid-footerPageSize') as HTMLElement;
      expect(select().style.width).toContain('6.875rem');

      rerender(<Grid storeOptions={{ pageSize: 5, size: 'md' }} />);
      expect(select().style.width).toContain('7.625rem');

      rerender(<Grid storeOptions={{ pageSize: 5, size: 'xl' }} />);
      expect(select().style.width).toContain('8.625rem');
    });
  });
});
