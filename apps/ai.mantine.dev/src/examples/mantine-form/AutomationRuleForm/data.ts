import type { Action, Condition, ConditionGroup, FieldType, RuleValues } from './types';

export const TRIGGERS = [
  { value: 'issue_created', label: 'Issue created' },
  { value: 'issue_updated', label: 'Issue updated' },
  { value: 'comment_added', label: 'Comment added' },
  { value: 'due_approaching', label: 'Due date approaching' },
  { value: 'status_changed', label: 'Status changed' },
];
export const STATUSES = ['Backlog', 'In progress', 'Review', 'Done'].map((label) => ({
  value: label.toLowerCase().replaceAll(' ', '_'),
  label,
}));
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'].map((label) => ({
  value: label.toLowerCase(),
  label,
}));
export const MEMBERS = [
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'grace', label: 'Grace Hopper' },
  { value: 'alan', label: 'Alan Turing' },
];
export const LABELS = ['bug', 'feature', 'documentation', 'urgent'].map((value) => ({
  value,
  label: value,
}));
export const CHANNELS = ['#general', '#alerts', '#engineering'].map((label) => ({
  value: label,
  label,
}));
export const FIELDS: Record<
  string,
  { label: string; type: FieldType; options?: { value: string; label: string }[] }
> = {
  title: { label: 'Title', type: 'text' },
  description: { label: 'Description', type: 'text' },
  status: { label: 'Status', type: 'option', options: STATUSES },
  priority: { label: 'Priority', type: 'option', options: PRIORITIES },
  assignee: { label: 'Assignee', type: 'option', options: MEMBERS },
  labels: { label: 'Labels', type: 'option', options: LABELS },
  storyPoints: { label: 'Story points', type: 'number' },
  dueDate: { label: 'Due date', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
  isBlocked: { label: 'Is blocked', type: 'boolean' },
};
export const OPERATORS: Record<FieldType, { value: string; label: string }[]> = {
  text: ['contains', 'does_not_contain', 'equals', 'is_empty'].map((value) => ({
    value,
    label: value.replaceAll('_', ' '),
  })),
  number: ['equals', 'not_equals', 'greater_than', 'less_than', 'between'].map((value) => ({
    value,
    label: value.replaceAll('_', ' '),
  })),
  date: ['before', 'after', 'within_next_days', 'is_empty'].map((value) => ({
    value,
    label: value.replaceAll('_', ' '),
  })),
  option: [
    { value: 'any_of', label: 'Is any of' },
    { value: 'none_of', label: 'Is none of' },
  ],
  boolean: [
    { value: 'is_true', label: 'Is true' },
    { value: 'is_false', label: 'Is false' },
  ],
};
export const ACTION_TYPES = [
  ['assign_member', 'Assign to member'],
  ['set_priority', 'Set priority'],
  ['add_labels', 'Add labels'],
  ['move_status', 'Move to status'],
  ['post_comment', 'Post comment'],
  ['send_slack', 'Send Slack message'],
  ['set_due_date', 'Set due date'],
].map(([value, label]) => ({ value, label }));
export const SAMPLE = {
  title: 'Login fails on mobile',
  description: 'Cannot sign in on iOS',
  status: 'backlog',
  priority: 'high',
  assignee: 'ada',
  labels: ['bug', 'urgent'],
  storyPoints: 5,
  dueDate: '2026-11-09',
  createdAt: '2026-11-01',
  isBlocked: false,
};

let nextId = 0;
export function makeCondition(): Condition {
  return { id: `condition-${++nextId}`, field: null, operator: null, value: null };
}
export function makeGroup(): ConditionGroup {
  return { id: `group-${++nextId}`, combinator: 'and', items: [makeCondition()] };
}
export function makeAction(): Action {
  return {
    id: `action-${++nextId}`,
    type: null,
    params: {
      memberId: null,
      priority: null,
      labels: [],
      status: null,
      body: '',
      channel: null,
      message: '',
      days: '',
    },
  };
}
export const INITIAL: RuleValues = {
  name: '',
  description: '',
  trigger: { event: null, fromStatus: null, toStatus: null },
  conditions: { id: 'root', combinator: 'and', items: [makeCondition()] },
  actions: [makeAction()],
};
export function emptyValue(type: FieldType, operator: string | null): Condition['value'] {
  if (type === 'option') {
    return [];
  }
  if (operator === 'between') {
    return ['', ''];
  }
  if (operator === 'is_empty' || operator === 'is_true' || operator === 'is_false') {
    return null;
  }
  return type === 'date' && operator !== 'within_next_days' ? null : '';
}

export function valueShape(type: FieldType, operator: string | null) {
  if (!operator || ['is_empty', 'is_true', 'is_false'].includes(operator)) {
    return 'none';
  }
  if (operator === 'between') {
    return 'range';
  }
  if (type === 'option') {
    return 'options';
  }
  if (operator === 'within_next_days' || type === 'number') {
    return 'number';
  }
  return type;
}
