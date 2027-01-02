import { Progress, Table } from '@mantine/core';
import { rowHouseTable } from '../../data/article';
import classes from './RowHouseTable.module.css';

export function RowHouseTable() {
  return (
    <div className={classes.root}>
      <Table.ScrollContainer minWidth={320} type="native">
        <Table captionSide="top" className={classes.table}>
          <Table.Caption>Row houses in five cities</Table.Caption>
          <Table.Thead>
            <Table.Tr>
              <Table.Th scope="col">City</Table.Th>
              <Table.Th scope="col" className={classes.shareHead}>
                Share of homes
              </Table.Th>
              <Table.Th scope="col">Typical entrance</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rowHouseTable.map((row) => (
              <Table.Tr key={row.city}>
                <Table.Th scope="row" className={classes.city}>
                  <span className={classes.cityName}>{row.city}</span>
                  <span className={classes.country}>{row.country}</span>
                </Table.Th>
                <Table.Td>
                  <div className={classes.share}>
                    <span className={classes.value}>{row.share}%</span>
                    <Progress value={row.share} size="sm" className={classes.bar} aria-hidden />
                  </div>
                </Table.Td>
                <Table.Td>{row.typical}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <p className={classes.source}>
        Approximate share of homes in attached row or terraced houses. See note 6.
      </p>
    </div>
  );
}
