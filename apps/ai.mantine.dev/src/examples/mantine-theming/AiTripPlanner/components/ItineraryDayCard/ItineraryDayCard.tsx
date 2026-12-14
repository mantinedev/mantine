import { Fragment } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGripVertical } from '@tabler/icons-react';
import { ActionIcon, Card, Divider, Group, Text } from '@mantine/core';
import { formatDay, formatEuro } from '../../data/dates';
import type { DaySlot, ItineraryDay, ItineraryItem } from '../../data/types';
import classes from './ItineraryDayCard.module.css';

const SLOT_LABELS: Record<DaySlot, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

function SortableItem({ item }: { item: ItineraryItem }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <div
      ref={setNodeRef}
      className={classes.item}
      data-dragging={isDragging || undefined}
      style={
        {
          '--item-transform': CSS.Translate.toString(transform) ?? 'none',
          '--item-transition': transition ?? 'none',
        } as React.CSSProperties
      }
    >
      <ActionIcon
        ref={setActivatorNodeRef}
        variant="default"
        className={classes.handle}
        aria-label={`Reorder ${item.title}`}
        {...attributes}
        {...listeners}
      >
        <IconGripVertical size={16} />
      </ActionIcon>
      <div className={classes.texts}>
        <Text size="xs" className={classes.slot}>
          {SLOT_LABELS[item.slot]}
        </Text>
        <Text size="sm" className={classes.title}>
          {item.title}
        </Text>
        {item.detail && <Text size="xs">{item.detail}</Text>}
      </div>
      <Text size="sm" className={classes.cost}>
        {item.cost ? formatEuro(item.cost) : 'Free'}
      </Text>
    </div>
  );
}

interface ItineraryDayCardProps {
  day: ItineraryDay;
  index: number;
  onMove: (from: number, to: number) => void;
}

export function ItineraryDayCard({ day, index, onMove }: ItineraryDayCardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const dayTotal = day.items.reduce((sum, item) => sum + (item.cost ?? 0), 0);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) {
      return;
    }
    const from = day.items.findIndex((item) => item.id === active.id);
    const to = day.items.findIndex((item) => item.id === over.id);
    if (from !== -1 && to !== -1) {
      onMove(from, to);
    }
  };

  return (
    <Card padding="sm" component="section" aria-label={`Day ${index + 1}, ${day.title}`}>
      <Group justify="space-between" align="flex-start" wrap="nowrap" className={classes.header}>
        <div className={classes.headerTexts}>
          <Text size="xs" className={classes.date}>
            Day {index + 1} · <span className={classes.nowrap}>{formatDay(day.date)}</span>
          </Text>
          <Text className={classes.dayTitle}>{day.title}</Text>
        </div>
        <Text size="sm" className={classes.cost}>
          {formatEuro(dayTotal)}
        </Text>
      </Group>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={day.items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className={classes.list}>
            {day.items.map((item, itemIndex) => (
              <Fragment key={item.id}>
                {itemIndex > 0 && <Divider />}
                <SortableItem item={item} />
              </Fragment>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </Card>
  );
}
