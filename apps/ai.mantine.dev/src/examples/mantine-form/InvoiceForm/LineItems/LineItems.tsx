import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconCopy, IconGripVertical, IconTrash } from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  Group,
  Input,
  NumberInput,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { makeItem } from '../data';
import { currencySymbol, formatMoney, minorFactor } from '../money';
import type { Currency, InvoiceFormType, LineItem } from '../types';
import classes from './LineItems.module.css';

export function LineItems({ form, currency }: { form: InvoiceFormType; currency: Currency }) {
  const items = form.useWatchValue('items');
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      form.reorderListItem('items', {
        from: items.findIndex((item) => item.id === active.id),
        to: items.findIndex((item) => item.id === over.id),
      });
    }
  };
  return (
    <Stack gap={0} className={classes.list}>
      <div className={`${classes.row} ${classes.captions}`} aria-hidden>
        <span />
        <Input.Label labelElement="div">Description</Input.Label>
        <Input.Label labelElement="div">Quantity</Input.Label>
        <Input.Label labelElement="div">Unit</Input.Label>
        <Input.Label labelElement="div">Unit price</Input.Label>
        <Input.Label labelElement="div">Tax rate</Input.Label>
        <Input.Label labelElement="div" className={classes.captionAmount}>
          Amount
        </Input.Label>
        <span />
      </div>
      <DndContext
        id="invoice-items"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {items.map((item, index) => (
            <ItemRow
              key={item.id}
              item={item}
              index={index}
              count={items.length}
              currency={currency}
              form={form}
            />
          ))}
        </SortableContext>
      </DndContext>
      {form.errors.items && <Input.Error mt="xs">{form.errors.items}</Input.Error>}
      <Group mt="sm">
        <Button
          variant="default"
          disabled={items.length >= 50}
          onClick={() => form.insertListItem('items', makeItem())}
        >
          Add line item
        </Button>
      </Group>
    </Stack>
  );
}

function ItemRow({
  item,
  index,
  count,
  currency,
  form,
}: {
  item: LineItem;
  index: number;
  count: number;
  currency: Currency;
  form: InvoiceFormType;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  const path = `items.${index}`;
  const label = `Item ${index + 1}`;
  const amount = Math.round(
    Number(item.quantity || 0) * Number(item.unitPrice || 0) * minorFactor(currency)
  );
  const labelClass = { label: classes.rowLabel };
  return (
    <div
      ref={setNodeRef}
      className={classes.row}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <ActionIcon
        variant="default"
        size="input-sm"
        ref={setActivatorNodeRef}
        aria-label={`Reorder item ${index + 1}`}
        className={classes.handle}
        {...attributes}
        {...listeners}
      >
        <IconGripVertical size={16} />
      </ActionIcon>
      <TextInput
        className={classes.description}
        classNames={labelClass}
        label={`${label} description`}
        withAsterisk
        placeholder="Description"
        {...form.getInputProps(`${path}.description`)}
      />
      <NumberInput
        className={classes.quantity}
        classNames={labelClass}
        label={`${label} quantity`}
        withAsterisk
        placeholder="Quantity"
        min={0}
        decimalScale={3}
        {...form.getInputProps(`${path}.quantity`)}
      />
      <Select
        className={classes.unit}
        classNames={labelClass}
        label={`${label} unit`}
        placeholder="Unit"
        data={['hours', 'days', 'pieces', 'flat']}
        allowDeselect={false}
        {...form.getInputProps(`${path}.unit`)}
      />
      <NumberInput
        className={classes.unitPrice}
        classNames={labelClass}
        label={`${label} unit price`}
        withAsterisk
        placeholder="Unit price"
        prefix={currencySymbol(currency)}
        min={0}
        hideControls
        thousandSeparator=","
        decimalScale={currency === 'JPY' ? 0 : 2}
        {...form.getInputProps(`${path}.unitPrice`)}
      />
      <Stack gap="xs" className={classes.taxRate}>
        <Select
          classNames={labelClass}
          label={`${label} tax rate`}
          placeholder="Tax rate"
          data={[
            { value: '0', label: '0%' },
            { value: '7', label: '7%' },
            { value: '19', label: '19%' },
            { value: 'custom', label: 'Custom' },
          ]}
          allowDeselect={false}
          {...form.getInputProps(`${path}.taxRate`)}
        />
        {item.taxRate === 'custom' && (
          <NumberInput
            label={`${label} custom tax rate`}
            placeholder="Rate %"
            suffix="%"
            min={0}
            max={100}
            decimalScale={1}
            hideControls
            {...form.getInputProps(`${path}.customTaxRate`)}
          />
        )}
      </Stack>
      <Text className={classes.amount} size="sm" aria-label={`${label} amount`}>
        {formatMoney(amount, currency)}
      </Text>
      <div className={classes.actions}>
        <ActionIcon
          variant="default"
          size="input-sm"
          aria-label={`Duplicate item ${index + 1}`}
          disabled={count >= 50}
          onClick={() => form.insertListItem('items', { ...item, id: makeItem().id }, index + 1)}
        >
          <IconCopy size={16} />
        </ActionIcon>
        <ActionIcon
          variant="default"
          size="input-sm"
          aria-label={`Remove item ${index + 1}`}
          disabled={count === 1}
          onClick={() => form.removeListItem('items', index)}
        >
          <IconTrash size={16} color="var(--mantine-color-red-text)" />
        </ActionIcon>
      </div>
    </div>
  );
}
