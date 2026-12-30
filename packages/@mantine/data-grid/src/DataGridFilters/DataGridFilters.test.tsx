import { render, screen, userEvent } from '@mantine-tests/core';
import {
  DataGrid,
  DataGridColumnDef,
  DataGridProps,
  DataGridStore,
  numberFilterFn,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
  useDataGridColumnFilter,
  UseDataGridOptions,
} from '../index';

interface Person {
  name: string;
  age: number;
  team: string;
  remote: boolean;
}

const data: Person[] = [
  { name: 'Alice', age: 30, team: 'Core', remote: true },
  { name: 'Bob', age: 41, team: 'Core', remote: false },
  { name: 'Carol', age: 25, team: 'Docs', remote: true },
  { name: 'Dan', age: 52, team: 'Design', remote: false },
];

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name', filterFn: textFilterFn },
  { accessorKey: 'age', header: 'Age', filterFn: numberFilterFn },
  { accessorKey: 'team', header: 'Team', filterFn: selectFilterFn },
  { accessorKey: 'remote', header: 'Remote', filterFn: 'equals' },
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  storeOptions,
  children,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'columns' | 'data'> & {
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({ data, columns, withFaceting: true, ...storeOptions });
  lastStore = store;
  return (
    <DataGrid store={store} {...props}>
      <DataGrid.Toolbar>{children}</DataGrid.Toolbar>
    </DataGrid>
  );
}

const names = () =>
  Array.from(document.querySelectorAll('tbody tr td:first-child')).map((cell) => cell.textContent);

const chip = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-DataGrid-filterChip')!;

describe('@mantine/data-grid/DataGridFilters', () => {
  describe('FilterChip', () => {
    it('renders only the label while the filter is not set', () => {
      const onClear = jest.fn();
      const { container } = render(
        <Grid>
          <DataGrid.FilterChip label="Team" operator="is" onClear={onClear}>
            editor
          </DataGrid.FilterChip>
        </Grid>
      );
      expect(chip(container)).not.toHaveAttribute('data-active');
      expect(chip(container)).toHaveTextContent('Team');
      expect(chip(container)).not.toHaveTextContent('is');
      expect(screen.queryByRole('button', { name: 'Clear filter' })).not.toBeInTheDocument();
    });

    it('renders the operator, the value and a clear button while the filter is set', async () => {
      const onClear = jest.fn();
      const { container } = render(
        <Grid>
          <DataGrid.FilterChip label="Team" operator="is" value="Core" onClear={onClear}>
            editor
          </DataGrid.FilterChip>
        </Grid>
      );
      expect(chip(container)).toHaveAttribute('data-active');
      expect(container.querySelector('.mantine-DataGrid-filterChipOperator')).toHaveTextContent(
        'is'
      );
      expect(container.querySelector('.mantine-DataGrid-filterChipValue')).toHaveTextContent(
        'Core'
      );
      await userEvent.click(screen.getByRole('button', { name: 'Clear filter' }));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it('opens the editor in a popover on mouse press', async () => {
      const user = userEvent.setup();
      render(
        <Grid>
          <DataGrid.FilterChip label="Team">
            <span>editor</span>
          </DataGrid.FilterChip>
        </Grid>
      );
      expect(screen.queryByText('editor')).not.toBeInTheDocument();
      await user.pointer({
        target: screen.getByRole('button', { name: 'Team' }),
        keys: '[MouseLeft>]',
      });
      expect(screen.getByText('editor')).toBeInTheDocument();
      await user.pointer('[/MouseLeft]');
      expect(screen.getByText('editor')).toBeInTheDocument();
    });

    it('renders a plain button without a popover when it has no children', () => {
      render(
        <Grid>
          <DataGrid.FilterChip label="Team" />
        </Grid>
      );
      expect(screen.getByRole('button', { name: 'Team' })).not.toHaveAttribute('aria-haspopup');
    });
  });

  describe('TextFilter', () => {
    it('filters rows with the default operator as the user types', async () => {
      const { container } = render(
        <Grid>
          <DataGrid.TextFilter column="name" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Name' }));
      await userEvent.type(screen.getByRole('textbox', { name: 'Value' }), 'a');
      expect(lastStore!.getColumnFilterValue('name')).toEqual({ operator: 'contains', value: 'a' });
      expect(names()).toEqual(['Alice', 'Carol', 'Dan']);
      expect(chip(container)).toHaveTextContent('NameContainsa');
    });

    it('applies the operator picked from the list to the current value', async () => {
      render(
        <Grid>
          <DataGrid.TextFilter column="name" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Name' }));
      await userEvent.type(screen.getByRole('textbox', { name: 'Value' }), 'a');
      await userEvent.click(screen.getByRole('radio', { name: 'Starts with' }));
      expect(lastStore!.getColumnFilterValue('name')).toEqual({
        operator: 'startsWith',
        value: 'a',
      });
      expect(names()).toEqual(['Alice']);
    });

    it('sets a filter without a value for valueless operators and removes it with the clear button', async () => {
      render(
        <Grid>
          <DataGrid.TextFilter column="name" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Name' }));
      await userEvent.click(screen.getByRole('radio', { name: 'Is not empty' }));
      expect(lastStore!.getColumnFilterValue('name')).toEqual({
        operator: 'isNotEmpty',
        value: undefined,
      });
      expect(screen.getByRole('textbox', { name: 'Value' })).toBeDisabled();
      await userEvent.click(screen.getByRole('button', { name: 'Clear Name filter' }));
      expect(lastStore!.getColumnFilterValue('name')).toBeUndefined();
    });

    it('removes the filter when the value is erased', async () => {
      render(
        <Grid>
          <DataGrid.TextFilter column="name" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Name' }));
      const input = screen.getByRole('textbox', { name: 'Value' });
      await userEvent.type(input, 'a');
      await userEvent.clear(input);
      expect(lastStore!.getColumnFilterValue('name')).toBeUndefined();
      expect(names()).toHaveLength(4);
    });
  });

  describe('NumberFilter', () => {
    it('filters rows with the default operator and formats the chip value', async () => {
      const { container } = render(
        <Grid>
          <DataGrid.NumberFilter
            column="age"
            defaultOperator="gte"
            formatValue={(value) => `${value} years`}
          />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Age' }));
      await userEvent.type(screen.getByRole('textbox', { name: 'Value' }), '41');
      expect(lastStore!.getColumnFilterValue('age')).toEqual({ operator: 'gte', value: 41 });
      expect(names()).toEqual(['Bob', 'Dan']);
      expect(chip(container)).toHaveTextContent('Age≥41 years');
    });

    it('keeps negative and fractional values while they are typed', async () => {
      render(
        <Grid>
          <DataGrid.NumberFilter column="age" defaultOperator="lte" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Age' }));
      const input = screen.getByRole('textbox', { name: 'Value' });
      await userEvent.type(input, '30.5');
      expect(lastStore!.getColumnFilterValue('age')).toEqual({ operator: 'lte', value: 30.5 });
      expect(input).toHaveValue('30.5');
      await userEvent.clear(input);
      await userEvent.type(input, '-12');
      expect(lastStore!.getColumnFilterValue('age')).toEqual({ operator: 'lte', value: -12 });
      expect(input).toHaveValue('-12');
    });

    it('uses the faceted range as the input placeholder', async () => {
      render(
        <Grid>
          <DataGrid.NumberFilter column="age" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Age' }));
      expect(screen.getByRole('textbox', { name: 'Value' })).toHaveAttribute(
        'placeholder',
        '25 – 52'
      );
    });
  });

  describe('SelectFilter', () => {
    it('lists the unique column values with row counts', async () => {
      render(
        <Grid>
          <DataGrid.SelectFilter column="team" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      expect(
        Array.from(document.querySelectorAll('.mantine-Popover-dropdown label')).map(
          (option) => option.textContent
        )
      ).toEqual(['Core2', 'Design1', 'Docs1']);
    });

    it('writes an array of the selected values and keeps the popover open', async () => {
      const { container } = render(
        <Grid>
          <DataGrid.SelectFilter column="team" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      await userEvent.click(screen.getByRole('checkbox', { name: /Core/ }));
      await userEvent.click(screen.getByRole('checkbox', { name: /Docs/ }));
      expect(lastStore!.getColumnFilterValue('team')).toEqual(['Core', 'Docs']);
      expect(names()).toEqual(['Alice', 'Bob', 'Carol']);
      expect(chip(container)).toHaveTextContent('TeamCore, Docs');
      await userEvent.click(screen.getByRole('checkbox', { name: /Design/ }));
      expect(chip(container)).toHaveTextContent('Team3 selected');
    });

    it('removes the filter when the last value is unchecked', async () => {
      render(
        <Grid>
          <DataGrid.SelectFilter column="team" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      await userEvent.click(screen.getByRole('checkbox', { name: /Core/ }));
      await userEvent.click(screen.getByRole('checkbox', { name: /Core/ }));
      expect(lastStore!.getColumnFilterValue('team')).toBeUndefined();
    });

    it('writes a single value with multiple={false}', async () => {
      render(
        <Grid>
          <DataGrid.SelectFilter column="team" multiple={false} />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      const radios = screen.getAllByRole('radio');
      expect(radios[0]).toHaveAttribute('name');
      expect(new Set(radios.map((radio) => radio.getAttribute('name'))).size).toBe(1);
      await userEvent.click(screen.getByRole('radio', { name: /Docs/ }));
      expect(lastStore!.getColumnFilterValue('team')).toBe('Docs');
      expect(names()).toEqual(['Carol']);
    });

    it('uses data for options and narrows them with the search input', async () => {
      render(
        <Grid storeOptions={{ withFaceting: false }}>
          <DataGrid.SelectFilter
            column="team"
            searchable
            data={[{ value: 'Core', label: 'Core team' }, 'Docs']}
          />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      expect(screen.getAllByRole('checkbox')).toHaveLength(2);
      await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'team');
      expect(screen.getAllByRole('checkbox')).toHaveLength(1);
      expect(screen.getByRole('checkbox', { name: 'Core team' })).toBeInTheDocument();
      await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'x');
      expect(screen.getByText('Nothing found')).toBeInTheDocument();
    });
  });

  describe('ToggleFilter', () => {
    it('sets and removes a fixed filter value', async () => {
      render(
        <Grid>
          <DataGrid.ToggleFilter column="remote" />
        </Grid>
      );
      const button = screen.getByRole('button', { name: 'Remote' });
      expect(button).toHaveAttribute('aria-pressed', 'false');
      await userEvent.click(button);
      expect(lastStore!.getColumnFilterValue('remote')).toBe(true);
      expect(names()).toEqual(['Alice', 'Carol']);
      expect(screen.getByRole('button', { name: 'Remote' })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      await userEvent.click(screen.getByRole('button', { name: 'Remote' }));
      expect(lastStore!.getColumnFilterValue('remote')).toBeUndefined();
    });

    it('supports a custom value and label', async () => {
      render(
        <Grid>
          <DataGrid.ToggleFilter column="remote" value={false} label="On site" />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'On site' }));
      expect(names()).toEqual(['Bob', 'Dan']);
    });
  });

  describe('ClearFilters', () => {
    it('is rendered only while a column filter is set and removes every column filter', async () => {
      render(
        <Grid
          storeOptions={{
            tableOptions: { initialState: { columnFilters: [{ id: 'team', value: ['Core'] }] } },
          }}
        >
          <DataGrid.ToggleFilter column="remote" />
          <DataGrid.ClearFilters />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Remote' }));
      await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
      expect(lastStore!.columnFilters).toEqual([]);
      expect(names()).toHaveLength(4);
      expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Remote' })).not.toHaveFocus();
    });
  });

  describe('clear button focus', () => {
    const columnFilters = [{ id: 'team', value: ['Core'] }];
    const storeOptions = { tableOptions: { initialState: { columnFilters } } };

    it('returns focus to the cleared chip without reopening its editor', async () => {
      render(
        <Grid storeOptions={storeOptions}>
          <DataGrid.TextFilter column="name" />
          <DataGrid.SelectFilter column="team" />
          <DataGrid.ClearFilters />
        </Grid>
      );
      const clear = screen.getByRole('button', { name: 'Clear Team filter' });
      clear.focus();
      await userEvent.keyboard('{Enter}');
      expect(clear).not.toBeInTheDocument();
      const control = screen.getByRole('button', { name: 'Team' });
      expect(control).toHaveFocus();
      expect(control).toHaveAttribute('aria-expanded', 'false');
    });

    it('focuses an enabled filter in the same group after clearing all filters', async () => {
      render(
        <Grid>
          <DataGrid.TextFilter column="name" />
          <div>
            <DataGrid.FilterChip label="Archived" disabled />
            <DataGrid.ToggleFilter column="remote" />
            <DataGrid.ClearFilters />
          </div>
          <button type="button">After</button>
        </Grid>
      );
      const toggle = screen.getByRole('button', { name: 'Remote' });
      toggle.focus();
      await userEvent.keyboard(' ');
      await userEvent.tab();
      const clear = screen.getByRole('button', { name: 'Clear filters' });
      expect(clear).toHaveFocus();
      await userEvent.keyboard(' ');
      expect(clear).not.toBeInTheDocument();
      expect(toggle).toHaveFocus();
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(toggle).toHaveFocus();
    });

    describe.each(['Clear Team filter', 'Clear filters'])('%s', (name) => {
      it('keeps focus when the controlled filter is retained', async () => {
        const onColumnFiltersChange = jest.fn();
        render(
          <Grid storeOptions={{ columnFilters, onColumnFiltersChange }}>
            <DataGrid.SelectFilter column="team" />
            <DataGrid.ClearFilters />
          </Grid>
        );
        const clear = screen.getByRole('button', { name });
        clear.focus();
        await userEvent.keyboard('{Enter}');
        expect(onColumnFiltersChange).toHaveBeenCalledTimes(1);
        expect(clear).toHaveFocus();
      });

      it('respects focus moved by the click handler', async () => {
        const onClick = () => screen.getByRole('button', { name: 'After' }).focus();
        render(
          <Grid storeOptions={storeOptions}>
            <DataGrid.SelectFilter column="team" clearButtonProps={{ onClick }} />
            <DataGrid.ClearFilters onClick={onClick} />
            <button type="button">After</button>
          </Grid>
        );
        const clear = screen.getByRole('button', { name });
        clear.focus();
        await userEvent.keyboard(' ');
        expect(clear).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      });
    });
  });

  describe('useDataGridColumnFilter', () => {
    function CustomFilter() {
      const filter = useDataGridColumnFilter<string[]>('team');
      return (
        <DataGrid.FilterChip
          label={filter.label}
          value={filter.value?.join(' + ')}
          onClear={filter.clear}
          controlProps={{ onClick: () => filter.setValue(['Docs', 'Design']) }}
        />
      );
    }

    it('binds a custom chip to a column filter', async () => {
      const { container } = render(
        <Grid>
          <CustomFilter />
        </Grid>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Team' }));
      expect(names()).toEqual(['Carol', 'Dan']);
      expect(chip(container)).toHaveTextContent('TeamDocs + Design');
      await userEvent.click(screen.getByRole('button', { name: 'Clear filter' }));
      expect(names()).toHaveLength(4);
      expect(screen.getByRole('button', { name: 'Team' })).not.toHaveFocus();
    });
  });
});
