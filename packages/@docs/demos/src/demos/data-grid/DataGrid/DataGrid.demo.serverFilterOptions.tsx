import { useEffect, useState } from 'react';
import type { ColumnFiltersState, PaginationState } from '@tanstack/react-table';
import { DataGrid, selectFilterFn, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

function fetchEmployees(department: unknown, { pageIndex, pageSize }: PaginationState) {
  const matches = employees.filter((row) => !department || row.department === department);
  const start = pageIndex * pageSize;
  return Promise.resolve({
    rows: matches.slice(start, start + pageSize),
    rowCount: matches.length,
    departments: [...new Set(employees.map((row) => row.department))].sort(),
  });
}

const apiCode = `
import type { PaginationState } from '@tanstack/react-table';
import { employees } from './data';

export function fetchEmployees(department: unknown, { pageIndex, pageSize }: PaginationState) {
  const matches = employees.filter((row) => !department || row.department === department);
  const start = pageIndex * pageSize;
  return Promise.resolve({
    rows: matches.slice(start, start + pageSize),
    rowCount: matches.length,
    departments: [...new Set(employees.map((row) => row.department))].sort(),
  });
}
`;

const code = `
import { useEffect, useState } from 'react';
import type { ColumnFiltersState } from '@tanstack/react-table';
import { DataGrid, selectFilterFn, useDataGrid } from '@mantine/data-grid';
import { fetchEmployees } from './api';

function Demo() {
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 3 });
  const [result, setResult] = useState<Awaited<ReturnType<typeof fetchEmployees>>>();
  const department = filters.find((filter) => filter.id === 'department')?.value;

  useEffect(() => {
    let active = true;
    fetchEmployees(department, pagination).then((page) => {
      if (active) {
        setResult(page);
      }
    });
    return () => { active = false; };
  }, [department, pagination]);

  const store = useDataGrid({
    data: result?.rows ?? [],
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
    ],
    manualFiltering: true,
    columnFilters: filters,
    onColumnFiltersChange: (update) => {
      setFilters(update);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    manualPagination: true,
    pagination,
    onPaginationChange: setPagination,
    rowCount: result?.rowCount ?? 0,
  });

  return (
    <DataGrid store={store} loading={!result}>
      <DataGrid.Toolbar>
        <DataGrid.SelectFilter column="department" data={result?.departments ?? []} multiple={false} />
      </DataGrid.Toolbar>
      <DataGrid.Footer withPageSize={false} />
    </DataGrid>
  );
}
`;

function Demo() {
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 3 });
  const [result, setResult] = useState<Awaited<ReturnType<typeof fetchEmployees>>>();
  const department = filters.find((filter) => filter.id === 'department')?.value;

  useEffect(() => {
    let active = true;
    fetchEmployees(department, pagination).then((page) => {
      if (active) {
        setResult(page);
      }
    });
    return () => {
      active = false;
    };
  }, [department, pagination]);

  const store = useDataGrid({
    data: result?.rows ?? [],
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
    ],
    manualFiltering: true,
    columnFilters: filters,
    onColumnFiltersChange: (update) => {
      setFilters(update);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    manualPagination: true,
    pagination,
    onPaginationChange: setPagination,
    rowCount: result?.rowCount ?? 0,
  });

  return (
    <DataGrid store={store} loading={!result}>
      <DataGrid.Toolbar>
        <DataGrid.SelectFilter
          column="department"
          data={result?.departments ?? []}
          multiple={false}
        />
      </DataGrid.Toolbar>
      <DataGrid.Footer withPageSize={false} />
    </DataGrid>
  );
}

export const serverFilterOptions: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: apiCode, language: 'tsx', fileName: 'api.ts' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
