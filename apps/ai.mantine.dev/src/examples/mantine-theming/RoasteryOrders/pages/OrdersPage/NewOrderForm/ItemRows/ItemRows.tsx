import { IconPlus, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Button, Group, Input, NumberInput, Select, Text } from '@mantine/core';
import { BAG_SIZES, COFFEES } from '../../../../data/catalog';
import { formatMoney } from '../../../../lib/format';
import type { NewOrderFormType } from '../types';
import { createItem, lineTotal } from '../validation';
import classes from './ItemRows.module.css';

const COFFEE_OPTIONS = COFFEES.map((coffee) => ({ value: coffee.id, label: coffee.name }));
const COFFEE_DETAILS = new Map(
  COFFEES.map((coffee) => [coffee.id, `${coffee.origin} · ${formatMoney(coffee.pricePerKg)}/kg`])
);
const BAG_OPTIONS = BAG_SIZES.map((bag) => ({ value: bag.value, label: bag.label }));

export function ItemRows({ form }: { form: NewOrderFormType }) {
  const items = form.useWatchValue('items');
  const listError = form.errors.items;

  return (
    <div className={classes.list}>
      <Input.Label labelElement="div" required className={classes.title}>
        Items
      </Input.Label>
      <div className={classes.grid}>
        <div className={classes.caption} aria-hidden>
          <Input.Label labelElement="div">Coffee</Input.Label>
          <Input.Label labelElement="div">Bag size</Input.Label>
          <Input.Label labelElement="div">Quantity</Input.Label>
          <Input.Label labelElement="div" className={classes.amountCaption}>
            Amount
          </Input.Label>
          <span />
        </div>

        {items.map((item, index) => {
          const total = lineTotal(item);
          const position = index + 1;
          return (
            <div key={item.id} className={classes.row}>
              <Select
                label="Coffee"
                aria-label={`Item ${position} coffee`}
                placeholder="Choose a coffee"
                classNames={{ label: classes.rowLabel }}
                data={COFFEE_OPTIONS}
                renderOption={({ option }) => (
                  <div>
                    <Text size="sm">{option.label}</Text>
                    <Text size="xs">{COFFEE_DETAILS.get(option.value)}</Text>
                  </div>
                )}
                withAsterisk
                {...form.getInputProps(`items.${index}.coffeeId`)}
              />
              <Select
                label="Bag size"
                aria-label={`Item ${position} bag size`}
                placeholder="Bag size"
                classNames={{ label: classes.rowLabel }}
                data={BAG_OPTIONS}
                withAsterisk
                {...form.getInputProps(`items.${index}.bagSize`)}
              />
              <NumberInput
                label="Quantity"
                aria-label={`Item ${position} quantity`}
                placeholder="Bags"
                classNames={{ label: classes.rowLabel }}
                min={1}
                max={999}
                allowDecimal={false}
                allowNegative={false}
                clampBehavior="strict"
                withAsterisk
                {...form.getInputProps(`items.${index}.quantity`)}
              />
              <Text size="sm" className={classes.amount} aria-label={`Item ${position} amount`}>
                {total === null ? '–' : formatMoney(total)}
              </Text>
              <ActionIcon
                variant="default"
                size="input-sm"
                aria-label={`Remove item ${position}`}
                onClick={() => form.removeListItem('items', index)}
                className={classes.remove}
              >
                <IconTrash size={16} color="var(--mantine-color-red-text)" />
              </ActionIcon>
            </div>
          );
        })}
      </div>

      {items.length === 0 && <Text size="sm">No items yet.</Text>}
      {listError && <Input.Error>{listError}</Input.Error>}

      <Group>
        <Button
          variant="default"
          leftSection={<IconPlus size={16} />}
          onClick={() => form.insertListItem('items', createItem())}
        >
          Add item
        </Button>
      </Group>
    </div>
  );
}
