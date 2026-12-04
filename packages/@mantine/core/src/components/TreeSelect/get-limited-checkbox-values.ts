import type { TreeNodeData } from '../Tree';
import type { CheckedStrategy } from './get-checked-values-by-strategy';

interface Branch {
  node: TreeNodeData;
  parent?: Branch;
  missingLeaves: number;
  missingEnabledLeaves: number;
  count: number;
  countAfterChecking: number;
}

export function getLimitedCheckboxValues(
  data: TreeNodeData[],
  checkedValues: string[],
  strategy: CheckedStrategy,
  strict: boolean,
  limit: number
) {
  const checked = new Set(checkedValues);
  const branches: Branch[] = [];
  const countBranch = (childrenCount: number, missing: number, explicitlyChecked: boolean) =>
    strategy === 'all'
      ? childrenCount + Number(missing === 0)
      : missing === 0 || explicitlyChecked
        ? 1
        : childrenCount;

  function visit(node: TreeNodeData, parent?: Branch) {
    const branch: Branch = {
      node,
      parent,
      missingLeaves: 0,
      missingEnabledLeaves: 0,
      count: 0,
      countAfterChecking: 0,
    };
    branches.push(branch);
    if (!node.children?.length) {
      branch.missingLeaves = Number(!checked.has(node.value));
      branch.missingEnabledLeaves = node.nodeProps?.disabled ? 0 : branch.missingLeaves;
      branch.count = 1 - branch.missingLeaves;
      branch.countAfterChecking = branch.count + branch.missingEnabledLeaves;
      return branch;
    }

    for (const child of node.children) {
      const subtree = visit(child, branch);
      branch.missingLeaves += subtree.missingLeaves;
      branch.missingEnabledLeaves += subtree.missingEnabledLeaves;
      branch.count += subtree.count;
      branch.countAfterChecking += subtree.countAfterChecking;
    }

    const explicit = checked.has(node.value);
    const childrenCount = branch.count;
    branch.count = countBranch(childrenCount, branch.missingLeaves, explicit);
    branch.countAfterChecking = strict
      ? countBranch(childrenCount, branch.missingLeaves, true)
      : countBranch(
          branch.countAfterChecking,
          branch.missingLeaves - branch.missingEnabledLeaves,
          explicit
        );
    return branch;
  }

  const total = data.reduce((sum, node) => sum + visit(node).count, 0);
  const limited = new Set<string>();
  for (const branch of branches) {
    const { node } = branch;
    const added = strict ? Number(!checked.has(node.value)) : branch.missingEnabledLeaves;
    if (!added) {
      continue;
    }

    if (strategy === 'child') {
      if (checkedValues.length + added > limit) {
        limited.add(node.value);
      }
      continue;
    }

    const addedLeaves = strict && node.children?.length ? 0 : added;
    let delta = branch.countAfterChecking - branch.count;
    for (let parent = branch.parent; parent; parent = parent.parent) {
      const completesParent = parent.missingLeaves > 0 && parent.missingLeaves === addedLeaves;
      if (strategy === 'all') {
        delta += Number(completesParent);
      } else if (checked.has(parent.node.value) || parent.missingLeaves === 0) {
        delta = 0;
      } else if (completesParent) {
        delta = 1 - parent.count;
      }
    }
    if (total + delta > limit) {
      limited.add(node.value);
    }
  }

  return limited;
}
