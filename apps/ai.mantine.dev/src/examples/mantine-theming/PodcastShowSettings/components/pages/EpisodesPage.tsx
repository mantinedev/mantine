'use client';

import { Badge, Container, Surface, Table } from '@mantine/core';
import { formatDate } from '../../lib/format';
import { useAppState } from '../AppState/AppStateProvider';
import { PageHeader } from '../PageHeader/PageHeader';

export function EpisodesPage() {
  const { currentShow, episodes } = useAppState();
  const rows = episodes.filter((episode) => episode.showId === currentShow.id);

  return (
    <Container size="lg" px={0}>
      <PageHeader title="Episodes" description={`The latest episodes of ${currentShow.title}`} />
      <Surface withBorder>
        <Table.ScrollContainer minWidth={560}>
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Title</Table.Th>
                <Table.Th>Published</Table.Th>
                <Table.Th ta="end">Length</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((episode) => (
                <Table.Tr key={episode.id}>
                  <Table.Td>{episode.number}</Table.Td>
                  <Table.Td>{episode.title}</Table.Td>
                  <Table.Td>{formatDate(episode.publishedAt)}</Table.Td>
                  <Table.Td ta="end">{episode.durationMinutes}&nbsp;min</Table.Td>
                  <Table.Td>
                    <Badge variant="dot" color="green" size="sm">
                      Published
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Surface>
    </Container>
  );
}
