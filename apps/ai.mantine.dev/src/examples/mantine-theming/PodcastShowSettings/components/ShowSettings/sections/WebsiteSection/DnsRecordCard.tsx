import { Badge, Text } from '@mantine/core';
import type { DnsRecord } from '../../../../lib/mock-data';
import { CopyAction } from '../../CopyAction';
import classes from './DnsRecordCard.module.css';

export function DnsRecordCard({ record }: { record: DnsRecord }) {
  const fields = [
    { label: 'Name', value: record.host },
    { label: 'Value', value: record.value },
  ];

  return (
    <div className={classes.card}>
      <Badge variant="default" size="sm" className={classes.type}>
        {record.type}
      </Badge>
      <dl className={classes.fields}>
        {fields.map((field) => (
          <div key={field.label} className={classes.field}>
            <Text component="dt" size="xs" className={classes.label}>
              {field.label}
            </Text>
            <Text component="dd" size="sm" className={classes.value}>
              {field.value}
            </Text>
            <CopyAction
              value={field.value}
              label={`Copy ${record.type} ${field.label.toLowerCase()}`}
            />
          </div>
        ))}
      </dl>
    </div>
  );
}
