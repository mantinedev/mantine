import { useState } from 'react';
import {
  AtIcon,
  DownloadSimpleIcon,
  EnvelopeIcon,
  IdentificationCardIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { Menu } from '@mantine/core';
import { DataGrid, DataGridRowProps } from '@mantine/data-grid';
import { useClipboard } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { AtIcon, DownloadSimpleIcon, EnvelopeIcon, IdentificationCardIcon, UserIcon } from '@phosphor-icons/react';
import { Menu } from '@mantine/core';
import { DataGrid, DataGridRowProps } from '@mantine/data-grid';
import { useClipboard } from '@mantine/hooks';
import { employees } from './data';

const data = employees.slice(0, 5);
type Employee = (typeof data)[number];

function EmployeeGrid({
  onRowTarget,
  ...triggerProps
}: DataGridRowProps & { onRowTarget: (employee: Employee) => void }) {
  return (
    <DataGrid
      data={data}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        { accessorKey: 'department', header: 'Department' },
      ]}
      getRowProps={({ original }) => ({
        ...triggerProps,
        onContextMenuCapture: () => onRowTarget(original),
        onTouchStartCapture: () => onRowTarget(original),
      })}
    />
  );
}

function Demo() {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const clipboard = useClipboard();

  return (
    <Menu position="bottom-start" transitionProps={{ duration: 0 }}>
      <Menu.ContextMenu>
        <EmployeeGrid onRowTarget={setEmployee} />
      </Menu.ContextMenu>
      <Menu.Dropdown>
        {employee && (
          <>
            <Menu.Label>{employee.firstName} {employee.lastName}</Menu.Label>
            <Menu.Item
              component="a"
              href={\`mailto:\${employee.email}\`}
              leftSection={<EnvelopeIcon size={16} />}
            >
              Send email
            </Menu.Item>
            <Menu.Item
              leftSection={<UserIcon size={16} />}
              onClick={() => clipboard.copy(\`\${employee.firstName} \${employee.lastName}\`)}
            >
              Copy full name
            </Menu.Item>
            <Menu.Item
              leftSection={<AtIcon size={16} />}
              onClick={() => clipboard.copy(employee.email)}
            >
              Copy email address
            </Menu.Item>
            <Menu.Item
              leftSection={<IdentificationCardIcon size={16} />}
              onClick={() => clipboard.copy(employee.id)}
            >
              Copy employee ID
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              component="a"
              leftSection={<DownloadSimpleIcon size={16} />}
              download={\`employee-\${employee.id}.json\`}
              href={\`data:application/json,\${encodeURIComponent(JSON.stringify(employee, null, 2))}\`}
            >
              Download record
            </Menu.Item>
          </>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
`;

const data = employees.slice(0, 5);
type Employee = (typeof data)[number];

function EmployeeGrid({
  onRowTarget,
  ...triggerProps
}: DataGridRowProps & { onRowTarget: (employee: Employee) => void }) {
  return (
    <DataGrid
      data={data}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        { accessorKey: 'department', header: 'Department' },
      ]}
      getRowProps={({ original }) => ({
        ...triggerProps,
        onContextMenuCapture: () => onRowTarget(original),
        onTouchStartCapture: () => onRowTarget(original),
      })}
    />
  );
}

function Demo() {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const clipboard = useClipboard();

  return (
    <Menu position="bottom-start" transitionProps={{ duration: 0 }}>
      <Menu.ContextMenu>
        <EmployeeGrid onRowTarget={setEmployee} />
      </Menu.ContextMenu>
      <Menu.Dropdown>
        {employee && (
          <>
            <Menu.Label>
              {employee.firstName} {employee.lastName}
            </Menu.Label>
            <Menu.Item
              component="a"
              href={`mailto:${employee.email}`}
              leftSection={<EnvelopeIcon size={16} />}
            >
              Send email
            </Menu.Item>
            <Menu.Item
              leftSection={<UserIcon size={16} />}
              onClick={() => clipboard.copy(`${employee.firstName} ${employee.lastName}`)}
            >
              Copy full name
            </Menu.Item>
            <Menu.Item
              leftSection={<AtIcon size={16} />}
              onClick={() => clipboard.copy(employee.email)}
            >
              Copy email address
            </Menu.Item>
            <Menu.Item
              leftSection={<IdentificationCardIcon size={16} />}
              onClick={() => clipboard.copy(employee.id)}
            >
              Copy employee ID
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              component="a"
              leftSection={<DownloadSimpleIcon size={16} />}
              download={`employee-${employee.id}.json`}
              href={`data:application/json,${encodeURIComponent(JSON.stringify(employee, null, 2))}`}
            >
              Download record
            </Menu.Item>
          </>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}

export const rowContextMenu: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
