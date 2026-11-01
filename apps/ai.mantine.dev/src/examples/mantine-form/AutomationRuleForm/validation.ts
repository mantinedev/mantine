import type { FormErrors } from '@mantine/form';
import { FIELDS } from './data';
import { isGroup, type Condition, type ConditionGroup, type RuleValues, type Value } from './types';

function needsValue(operator: string | null) {
  return operator !== 'is_empty' && operator !== 'is_true' && operator !== 'is_false';
}
function missing(value: Value) {
  return (
    value == null ||
    value === '' ||
    (Array.isArray(value) && (value.length === 0 || value.some((entry) => entry === '')))
  );
}
function checkCondition(condition: Condition, path: string, errors: FormErrors) {
  if (!condition.field) {
    errors[`${path}.field`] = 'Choose a field';
    return;
  }
  if (!condition.operator) {
    errors[`${path}.operator`] = 'Choose an operator';
    return;
  }
  if (!needsValue(condition.operator)) {
    return;
  }
  if (condition.operator === 'between' && Array.isArray(condition.value)) {
    const emptyIndex = condition.value.findIndex((item) => item === '');
    if (emptyIndex !== -1) {
      errors[`${path}.value.${emptyIndex}`] = 'Enter a value';
      return;
    }
    if (Number(condition.value[0]) >= Number(condition.value[1])) {
      errors[`${path}.value.0`] = 'Minimum must be lower than maximum';
    }
    return;
  }
  if (missing(condition.value)) {
    errors[`${path}.value`] = 'Enter a value';
    return;
  }
  if (
    condition.operator === 'within_next_days' &&
    (Number(condition.value) < 1 || Number(condition.value) > 365)
  ) {
    errors[`${path}.value`] = 'Enter 1 to 365 days';
  }
  if (
    FIELDS[condition.field]?.type === 'number' &&
    !Array.isArray(condition.value) &&
    Number.isNaN(Number(condition.value))
  ) {
    errors[`${path}.value`] = 'Enter a number';
  }
}
function hasCondition(group: ConditionGroup): boolean {
  return group.items.some((item) => !isGroup(item) || hasCondition(item));
}
function checkGroup(group: ConditionGroup, path: string, errors: FormErrors, root = false) {
  if (!hasCondition(group)) {
    errors[`${path}.items`] = root
      ? 'Add at least one condition to the root group'
      : 'Add a condition to this group';
  }
  group.items.forEach((item, index) => {
    const itemPath = `${path}.items.${index}`;
    if (isGroup(item)) {
      checkGroup(item, itemPath, errors);
    } else {
      checkCondition(item, itemPath, errors);
    }
  });
}
export function validateRule(values: RuleValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) {
    errors.name = 'Name is required';
  }
  if (!values.trigger.event) {
    errors['trigger.event'] = 'Choose an event';
  }
  checkGroup(values.conditions, 'conditions', errors, true);
  if (!values.actions.length) {
    errors.actions = 'Add at least one action';
  }
  values.actions.forEach((action, index) => {
    const path = `actions.${index}`;
    if (!action.type) {
      errors[`${path}.type`] = 'Choose an action';
      return;
    }
    const key = (
      {
        assign_member: 'memberId',
        set_priority: 'priority',
        add_labels: 'labels',
        move_status: 'status',
        post_comment: 'body',
        send_slack: 'channel',
        set_due_date: 'days',
      } as Record<string, keyof typeof action.params>
    )[action.type];
    if (key && missing(action.params[key])) {
      errors[`${path}.params.${key}`] = 'Enter a value';
    }
    if (action.type === 'send_slack' && !action.params.message.trim()) {
      errors[`${path}.params.message`] = 'Enter a message';
    }
    if (action.type === 'set_due_date' && Number(action.params.days) < 1) {
      errors[`${path}.params.days`] = 'Enter at least one day';
    }
  });
  return errors;
}
