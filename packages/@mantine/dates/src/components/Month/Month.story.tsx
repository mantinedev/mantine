import dayjs from 'dayjs';
import { Code } from '@mantine/core';
import { Month, MonthProps } from './Month';

export default { title: 'Month' };

function Wrapper(props: Partial<MonthProps>) {
  return (
    <div style={{ padding: 40 }}>
      <Code>{dayjs(props.month || '2022-04-01').format('MMMM YYYY')}</Code>
      <Month month="2022-04-01" mt="xl" {...props} />
    </div>
  );
}

export function Usage() {
  return <Wrapper />;
}
