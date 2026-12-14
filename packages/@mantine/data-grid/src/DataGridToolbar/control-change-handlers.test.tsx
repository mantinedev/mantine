import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, useDataGrid } from '../index';

const data = Array.from({ length: 15 }, (_, index) => ({ name: `Person ${index + 1}` }));
const columns = [{ accessorKey: 'name', header: 'Name' }];

describe('@mantine/data-grid built-in control change handlers', () => {
  it('forwards search, page and page size changes while updating the grid', async () => {
    const searchChanged = jest.fn();
    const pageChanged = jest.fn();
    const sizeChanged = jest.fn();

    function Grid() {
      const store = useDataGrid({ data, columns, pageSize: 5, withGlobalFilter: true });
      return (
        <DataGrid store={store}>
          <DataGrid.Toolbar>
            <DataGrid.GlobalFilter
              textInputProps={{ onChange: (event) => searchChanged(event.currentTarget.value) }}
            />
          </DataGrid.Toolbar>
          <DataGrid.Footer
            selectProps={{ onChange: sizeChanged }}
            paginationProps={{ onChange: pageChanged }}
          />
        </DataGrid>
      );
    }

    render(<Grid />);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(pageChanged.mock.calls).toEqual([[2]]);
    expect(screen.getByText('Person 6')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: 'Rows per page' }));
    await userEvent.click(screen.getByRole('option', { name: '10 / page' }));
    expect(sizeChanged.mock.calls).toEqual([
      ['10', expect.objectContaining({ value: '10', label: '10 / page' })],
    ]);
    expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveValue('10 / page');
    await userEvent.type(screen.getByRole('textbox', { name: 'Search...' }), '9');
    expect(searchChanged.mock.calls).toEqual([['9']]);
    expect(screen.getByText('Person 9')).toBeInTheDocument();
    expect(screen.queryByText('Person 6')).not.toBeInTheDocument();
  });
});
