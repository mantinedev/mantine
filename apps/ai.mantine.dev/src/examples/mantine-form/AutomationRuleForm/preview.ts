import {
  ACTION_TYPES,
  FIELDS,
  MEMBERS,
  OPERATORS,
  PRIORITIES,
  SAMPLE,
  STATUSES,
  TRIGGERS,
} from './data';
import {
  isGroup,
  type Action,
  type Condition,
  type ConditionGroup,
  type RuleValues,
} from './types';

const label = (value: string | null, options: { value: string; label: string }[]) =>
  options.find((option) => option.value === value)?.label ?? '…';

export function describeCondition(condition: Condition): string {
  if (!condition.field) {
    return 'choose a field';
  }
  const field = FIELDS[condition.field];
  const operator = (
    OPERATORS[field.type].find((item) => item.value === condition.operator)?.label ?? '…'
  ).toLowerCase();
  const value = Array.isArray(condition.value)
    ? condition.value
        .map((item) => (field.options ? label(String(item), field.options) : String(item)))
        .join(' and ')
    : field.options
      ? label(String(condition.value), field.options)
      : String(condition.value ?? '');
  return `${field.label.toLowerCase()} ${operator}${['is_empty', 'is_true', 'is_false'].includes(condition.operator ?? '') ? '' : ` ${value || '…'}`}`;
}

export function describeGroup(group: ConditionGroup): string {
  return (
    group.items
      .map((item) => (isGroup(item) ? `(${describeGroup(item)})` : describeCondition(item)))
      .join(group.combinator === 'and' ? ' and ' : ' or ') || 'add a condition'
  );
}

export function describeActions(actions: Action[], sample = false): string {
  return (
    actions
      .map((action) => {
        if (action.type === 'assign_member') {
          return `assign to ${label(action.params.memberId, MEMBERS)}`;
        }
        if (action.type === 'set_priority') {
          return `set priority to ${label(action.params.priority, PRIORITIES)}`;
        }
        if (action.type === 'move_status') {
          return `move to ${label(action.params.status, STATUSES)}`;
        }
        if (action.type === 'add_labels') {
          return `add labels ${action.params.labels.join(', ') || '…'}`;
        }
        if (action.type === 'post_comment') {
          const body = sample
            ? action.params.body
                .replaceAll('{{issue.title}}', SAMPLE.title)
                .replaceAll('{{issue.assignee}}', label(SAMPLE.assignee, MEMBERS))
            : action.params.body;
          return `post a comment${body ? `: “${body}”` : ''}`;
        }
        if (action.type === 'send_slack') {
          return `send to ${action.params.channel ?? '…'}${action.params.message ? `: “${action.params.message}”` : ''}`;
        }
        if (action.type === 'set_due_date') {
          return `set due date ${action.params.days || '…'} days from now`;
        }
        return (
          ACTION_TYPES.find((item) => item.value === action.type)?.label ?? 'choose an action'
        ).toLowerCase();
      })
      .join(' and ') || 'add an action'
  );
}

export function describeRule(values: RuleValues): string {
  const statuses =
    values.trigger.event === 'status_changed'
      ? ` from ${values.trigger.fromStatus ? label(values.trigger.fromStatus, STATUSES) : 'any status'} to ${values.trigger.toStatus ? label(values.trigger.toStatus, STATUSES) : 'any status'}`
      : '';
  return `When ${label(values.trigger.event, TRIGGERS).toLowerCase()}${statuses}, if ${describeGroup(values.conditions)}, then ${describeActions(values.actions)}.`;
}

export function evaluateCondition(condition: Condition): boolean {
  if (!condition.field || !condition.operator) {
    return false;
  }
  const sample = SAMPLE[condition.field as keyof typeof SAMPLE];
  const value = condition.value;
  const actual = Array.isArray(sample) ? sample : String(sample ?? '').toLowerCase();
  switch (condition.operator) {
    case 'contains':
      return String(actual).includes(String(value ?? '').toLowerCase());
    case 'does_not_contain':
      return !String(actual).includes(String(value ?? '').toLowerCase());
    case 'equals':
      return String(actual) === String(value).toLowerCase();
    case 'not_equals':
      return Number(actual) !== Number(value);
    case 'is_empty':
      return sample == null || sample === '' || (Array.isArray(sample) && sample.length === 0);
    case 'is_true':
      return sample === true;
    case 'is_false':
      return sample === false;
    case 'greater_than':
      return Number(actual) > Number(value);
    case 'less_than':
      return Number(actual) < Number(value);
    case 'between':
      return (
        Array.isArray(value) &&
        Number(actual) >= Number(value[0]) &&
        Number(actual) <= Number(value[1])
      );
    case 'before':
      return String(actual) < String(value);
    case 'after':
      return String(actual) > String(value);
    case 'within_next_days': {
      const today = new Date().toISOString().slice(0, 10);
      const days =
        (Date.parse(`${actual}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000;
      return days >= 0 && days <= Number(value);
    }
    case 'any_of':
      return (
        Array.isArray(value) &&
        value.some((entry) =>
          Array.isArray(sample) ? sample.includes(String(entry)) : sample === entry
        )
      );
    case 'none_of':
      return (
        Array.isArray(value) &&
        value.every((entry) =>
          Array.isArray(sample) ? !sample.includes(String(entry)) : sample !== entry
        )
      );
    default:
      return false;
  }
}

export function evaluateGroup(group: ConditionGroup): {
  matched: boolean;
  results: { description: string; matched: boolean }[];
} {
  const items = group.items.map((item) =>
    isGroup(item)
      ? evaluateGroup(item)
      : {
          matched: evaluateCondition(item),
          results: [{ description: describeCondition(item), matched: evaluateCondition(item) }],
        }
  );
  return {
    matched:
      items.length > 0 &&
      (group.combinator === 'and'
        ? items.every((item) => item.matched)
        : items.some((item) => item.matched)),
    results: items.flatMap((item) => item.results),
  };
}
