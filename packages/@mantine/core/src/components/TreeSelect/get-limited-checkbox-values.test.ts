import type { TreeNodeData } from '../Tree';
import { getAllNodeValues, getLeafValues } from '../Tree/tree-walk/tree-walk';
import { checkedToValue } from './get-checked-values-by-strategy';
import { getLimitedCheckboxValues } from './get-limited-checkbox-values';

const data: TreeNodeData[] = [
  {
    value: 'root',
    label: 'Root',
    children: [
      { value: 'a', label: 'A' },
      {
        value: 'branch',
        label: 'Branch',
        children: [
          { value: 'b', label: 'B' },
          { value: 'c', label: 'C', nodeProps: { disabled: true } },
        ],
      },
    ],
  },
  { value: 'd', label: 'D' },
];

describe('getLimitedCheckboxValues', () => {
  it.each(['child', 'parent', 'all'] as const)(
    'matches the submitted %s value count',
    (strategy) => {
      const nodes = getAllNodeValues(data);
      for (const strict of [false, true]) {
        for (const checked of [
          [],
          ['a'],
          ['a', 'd'],
          ['b', 'c'],
          ['a', 'b', 'c'],
          ...(strict ? [['branch'], ['root', 'a']] : []),
        ]) {
          for (const limit of [0, 1, 2, 3]) {
            const limited = getLimitedCheckboxValues(data, checked, strategy, strict, limit);
            for (const node of nodes.filter((value) => value !== 'c')) {
              const targets = strict
                ? [node]
                : getLeafValues(node, data).filter((value) => value !== 'c');
              const addsValue = targets.some((value) => !checked.includes(value));
              const next = checkedToValue([...new Set([...checked, ...targets])], data, strategy);
              expect(limited.has(node)).toBe(addsValue && next.length > limit);
            }
          }
        }
      }
    }
  );
});
