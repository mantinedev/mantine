import type { UseFormReturnType } from '@mantine/form';

export type FieldType = 'text' | 'number' | 'date' | 'option' | 'boolean';
export type Value = string | number | string[] | [number | string, number | string] | null;
export interface Condition {
  id: string;
  field: string | null;
  operator: string | null;
  value: Value;
}
export interface ConditionGroup {
  id: string;
  combinator: 'and' | 'or';
  items: Array<Condition | ConditionGroup>;
}
export interface Action {
  id: string;
  type: string | null;
  params: {
    memberId: string | null;
    priority: string | null;
    labels: string[];
    status: string | null;
    body: string;
    channel: string | null;
    message: string;
    days: number | string;
  };
}
export interface RuleValues {
  name: string;
  description: string;
  trigger: { event: string | null; fromStatus: string | null; toStatus: string | null };
  conditions: ConditionGroup;
  actions: Action[];
}
export type RuleForm = UseFormReturnType<RuleValues>;
export function isGroup(item: Condition | ConditionGroup): item is ConditionGroup {
  return 'items' in item;
}
