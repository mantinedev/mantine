import { INITIAL, makeAction, SAMPLE } from './data';
import { describeActions, describeRule, evaluateCondition } from './preview';
import { validateRule } from './validation';

it('accepts a root group containing only populated nested groups', () => {
  const rule = structuredClone(INITIAL);
  rule.name = 'Triage bugs';
  rule.trigger.event = 'issue_created';
  rule.conditions.items = [
    {
      id: 'group-1',
      combinator: 'and',
      items: [{ id: 'condition-1', field: 'isBlocked', operator: 'is_false', value: null }],
    },
  ];
  rule.actions[0].type = 'set_priority';
  rule.actions[0].params.priority = 'high';
  expect(validateRule(rule)).toEqual({});
});

it('describes status boundaries and action parameters in the live summary', () => {
  const rule = structuredClone(INITIAL);
  rule.trigger = { event: 'status_changed', fromStatus: 'backlog', toStatus: 'review' };
  rule.actions = [makeAction()];
  rule.actions[0].type = 'send_slack';
  rule.actions[0].params.channel = '#alerts';
  rule.actions[0].params.message = 'Urgent';
  expect(describeRule(rule)).toContain('from Backlog to Review');
  expect(describeRule(rule)).toContain('send to #alerts: “Urgent”');
});

it('does not mistake a condition containing then for the action summary', () => {
  const rule = structuredClone(INITIAL);
  rule.conditions.items[0] = {
    id: 'condition',
    field: 'title',
    operator: 'contains',
    value: 'then investigate',
  };
  rule.actions[0].type = 'set_priority';
  rule.actions[0].params.priority = 'high';
  expect(describeRule(rule)).toContain('then investigate, then set priority to High');
  expect(describeActions(rule.actions, true)).toBe('set priority to High');
});

it('resolves supported comment placeholders against the sample issue', () => {
  const action = makeAction();
  action.type = 'post_comment';
  action.params.body = 'Check {{issue.title}} with {{issue.assignee}}';
  expect(describeActions([action], true)).toContain(`Check ${SAMPLE.title} with Ada Lovelace`);
});

it('evaluates option conditions against the hard-coded sample issue', () => {
  expect(
    evaluateCondition({ id: 'bug', field: 'labels', operator: 'any_of', value: ['bug'] })
  ).toBe(true);
  expect(
    evaluateCondition({ id: 'feature', field: 'labels', operator: 'any_of', value: ['feature'] })
  ).toBe(false);
});

it('counts a due date through the end of its UTC calendar day', () => {
  jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
  try {
    jest.setSystemTime(new Date('2026-11-09T23:59:00Z'));
    expect(
      evaluateCondition({ id: 'today', field: 'dueDate', operator: 'within_next_days', value: 1 })
    ).toBe(true);
    jest.setSystemTime(new Date('2026-11-10T00:01:00Z'));
    expect(
      evaluateCondition({
        id: 'yesterday',
        field: 'dueDate',
        operator: 'within_next_days',
        value: 1,
      })
    ).toBe(false);
  } finally {
    jest.useRealTimers();
  }
});
