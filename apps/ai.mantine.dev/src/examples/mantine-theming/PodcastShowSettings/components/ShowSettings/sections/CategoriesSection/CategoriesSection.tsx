'use client';

import { IconPlus, IconStar, IconStarFilled, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Button, Group, Input, Select, Text, ThemeIcon, Tooltip } from '@mantine/core';
import { APPLE_CATEGORIES, MAX_CATEGORIES } from '../../../../lib/constants';
import { SettingsSection } from '../../SettingsSection';
import { createCategoryRow, type SettingsFormType } from '../../types';
import classes from './CategoriesSection.module.css';

const CATEGORY_OPTIONS = Object.keys(APPLE_CATEGORIES);

export function CategoriesSection({ form }: { form: SettingsFormType }) {
  const rows = form.useWatchValue('categories');

  return (
    <SettingsSection
      id="categories"
      title="Categories"
      description="Up to three Apple Podcasts categories. The first one is the primary category, where Apple and most apps list the show."
    >
      <div className={classes.list}>
        <div className={classes.grid}>
          <div className={classes.caption}>
            <Input.Label labelElement="div" required>
              Category
            </Input.Label>
          </div>
          <div className={classes.caption}>
            <Input.Label labelElement="div">Subcategory</Input.Label>
          </div>
          <div className={classes.caption} />

          {rows.map((row, index) => {
            const subcategories = row.category ? APPLE_CATEGORIES[row.category] : [];
            const categoryProps = form.getInputProps(`categories.${index}.category`);
            const position = index === 0 ? 'Primary category' : `Category ${index + 1}`;

            return (
              <div key={row.id} className={classes.row}>
                <Select
                  label={position}
                  placeholder="Search categories"
                  data={CATEGORY_OPTIONS}
                  searchable
                  nothingFoundMessage="No matching categories"
                  allowDeselect={false}
                  withAsterisk
                  classNames={{ label: classes.rowLabel }}
                  {...categoryProps}
                  onChange={(value) => {
                    categoryProps.onChange(value);
                    form.setFieldValue(`categories.${index}.subcategory`, null);
                  }}
                />
                <Select
                  label={`${position}, subcategory`}
                  placeholder={
                    row.category && subcategories.length === 0
                      ? 'No subcategories'
                      : 'Pick a subcategory'
                  }
                  data={subcategories}
                  disabled={subcategories.length === 0}
                  clearable
                  classNames={{ label: classes.rowLabel }}
                  {...form.getInputProps(`categories.${index}.subcategory`)}
                />
                <Tooltip.Group openDelay={300}>
                  <Group gap={6} wrap="nowrap" className={classes.actions}>
                    {index === 0 ? (
                      <Tooltip label="Primary category">
                        <ThemeIcon variant="default" size={36} aria-label="Primary category">
                          <IconStarFilled size={16} color="var(--mantine-primary-color-filled)" />
                        </ThemeIcon>
                      </Tooltip>
                    ) : (
                      <Tooltip label="Make primary">
                        <ActionIcon
                          variant="default"
                          size="input-sm"
                          aria-label={`Make category ${index + 1} primary`}
                          onClick={() => form.reorderListItem('categories', { from: index, to: 0 })}
                        >
                          <IconStar size={16} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                    <ActionIcon
                      variant="default"
                      size="input-sm"
                      aria-label={`Remove ${position.toLowerCase()}`}
                      disabled={rows.length === 1}
                      onClick={() => form.removeListItem('categories', index)}
                    >
                      <IconTrash
                        size={16}
                        color={rows.length === 1 ? undefined : 'var(--mantine-color-red-text)'}
                      />
                    </ActionIcon>
                  </Group>
                </Tooltip.Group>
              </div>
            );
          })}
        </div>

        {rows.length < MAX_CATEGORIES ? (
          <Group mt="md">
            <Button
              variant="default"
              leftSection={<IconPlus size={16} />}
              onClick={() => form.insertListItem('categories', createCategoryRow())}
            >
              Add category
            </Button>
          </Group>
        ) : (
          <Text size="xs" mt="md">
            {MAX_CATEGORIES} of {MAX_CATEGORIES} categories added. Remove one to pick another.
          </Text>
        )}
      </div>
    </SettingsSection>
  );
}
