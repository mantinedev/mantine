import { Box } from '@mantine/core';
import { DataGrid, useDataGrid, DataGridColumnDef } from './index';

export default { title: 'DataGrid' };

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  salary: number;
  status: 'active' | 'inactive';
}

const employees: Employee[] = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice.johnson@example.com',
    department: 'Engineering',
    salary: 95000,
    status: 'active',
  },
  {
    id: '2',
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob.smith@example.com',
    department: 'Marketing',
    salary: 72000,
    status: 'active',
  },
  {
    id: '3',
    firstName: 'Carol',
    lastName: 'Williams',
    email: 'carol.williams@example.com',
    department: 'Sales',
    salary: 68000,
    status: 'inactive',
  },
  {
    id: '4',
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
    department: 'HR',
    salary: 61000,
    status: 'active',
  },
  {
    id: '5',
    firstName: 'Eve',
    lastName: 'Davis',
    email: 'eve.davis@example.com',
    department: 'Finance',
    salary: 88000,
    status: 'active',
  },
  {
    id: '6',
    firstName: 'Frank',
    lastName: 'Miller',
    email: 'frank.miller@example.com',
    department: 'Engineering',
    salary: 105000,
    status: 'active',
  },
  {
    id: '7',
    firstName: 'Grace',
    lastName: 'Wilson',
    email: 'grace.wilson@example.com',
    department: 'Marketing',
    salary: 74000,
    status: 'inactive',
  },
  {
    id: '8',
    firstName: 'Henry',
    lastName: 'Moore',
    email: 'henry.moore@example.com',
    department: 'Sales',
    salary: 71000,
    status: 'active',
  },
  {
    id: '9',
    firstName: 'Ivy',
    lastName: 'Taylor',
    email: 'ivy.taylor@example.com',
    department: 'HR',
    salary: 59000,
    status: 'active',
  },
  {
    id: '10',
    firstName: 'Jack',
    lastName: 'Anderson',
    email: 'jack.anderson@example.com',
    department: 'Finance',
    salary: 92000,
    status: 'active',
  },
  {
    id: '11',
    firstName: 'Karen',
    lastName: 'Thomas',
    email: 'karen.thomas@example.com',
    department: 'Engineering',
    salary: 99000,
    status: 'inactive',
  },
  {
    id: '12',
    firstName: 'Leo',
    lastName: 'Jackson',
    email: 'leo.jackson@example.com',
    department: 'Marketing',
    salary: 67000,
    status: 'active',
  },
  {
    id: '13',
    firstName: 'Mia',
    lastName: 'White',
    email: 'mia.white@example.com',
    department: 'Sales',
    salary: 73000,
    status: 'active',
  },
  {
    id: '14',
    firstName: 'Nathan',
    lastName: 'Harris',
    email: 'nathan.harris@example.com',
    department: 'HR',
    salary: 64000,
    status: 'active',
  },
  {
    id: '15',
    firstName: 'Olivia',
    lastName: 'Martin',
    email: 'olivia.martin@example.com',
    department: 'Finance',
    salary: 86000,
    status: 'inactive',
  },
  {
    id: '16',
    firstName: 'Paul',
    lastName: 'Garcia',
    email: 'paul.garcia@example.com',
    department: 'Engineering',
    salary: 110000,
    status: 'active',
  },
  {
    id: '17',
    firstName: 'Quinn',
    lastName: 'Martinez',
    email: 'quinn.martinez@example.com',
    department: 'Marketing',
    salary: 69000,
    status: 'active',
  },
  {
    id: '18',
    firstName: 'Rachel',
    lastName: 'Robinson',
    email: 'rachel.robinson@example.com',
    department: 'Sales',
    salary: 75000,
    status: 'active',
  },
  {
    id: '19',
    firstName: 'Sam',
    lastName: 'Clark',
    email: 'sam.clark@example.com',
    department: 'HR',
    salary: 58000,
    status: 'inactive',
  },
  {
    id: '20',
    firstName: 'Tina',
    lastName: 'Rodriguez',
    email: 'tina.rodriguez@example.com',
    department: 'Finance',
    salary: 91000,
    status: 'active',
  },
];

const columns: DataGridColumnDef<Employee>[] = [
  { accessorKey: 'firstName', header: 'Name', enableSorting: true },
  { accessorKey: 'department', header: 'Department', enableSorting: true },
  {
    accessorKey: 'salary',
    header: 'Salary',
    enableSorting: true,
    cell: (info) => `$${info.getValue<number>().toLocaleString()}`,
  },
  { accessorKey: 'status', header: 'Status' },
];

export function Usage() {
  const store = useDataGrid({ data: employees, columns, getRowId: (row) => row.id });
  return (
    <Box p="md">
      <DataGrid store={store} />
    </Box>
  );
}
