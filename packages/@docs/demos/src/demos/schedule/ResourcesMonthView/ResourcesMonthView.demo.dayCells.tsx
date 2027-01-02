import { Badge } from '@mantine/core';
import { ResourcesMonthView } from '@mantine/schedule';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Badge } from '@mantine/core';
import { ResourcesMonthView } from '@mantine/schedule';

function Demo() {
  return (
    <ResourcesMonthView
      date="2026-01-01"
      withHeader={false}
      resources={[
        { id: 'alice', label: 'Alice' },
        { id: 'ben', label: 'Ben' },
      ]}
      getDayProps={(date) =>
        date === '2026-01-01'
          ? { style: { backgroundColor: 'var(--mantine-color-red-light)' } }
          : {}
      }
      renderDay={(date, resource) => {
        if (date === '2026-01-01') {
          return 'Holiday';
        }

        if (date === '2026-01-05' && resource.id === 'ben') {
          return <Badge color="teal" size="sm">Back</Badge>;
        }

        return null;
      }}
    />
  );
}
`;

function Demo() {
  return (
    <ResourcesMonthView
      date="2026-01-01"
      withHeader={false}
      resources={[
        { id: 'alice', label: 'Alice' },
        { id: 'ben', label: 'Ben' },
      ]}
      getDayProps={(date) =>
        date === '2026-01-01'
          ? { style: { backgroundColor: 'var(--mantine-color-red-light)' } }
          : {}
      }
      renderDay={(date, resource) => {
        if (date === '2026-01-01') {
          return 'Holiday';
        }

        if (date === '2026-01-05' && resource.id === 'ben') {
          return (
            <Badge color="teal" size="sm">
              Back
            </Badge>
          );
        }

        return null;
      }}
    />
  );
}

export const dayCells: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
