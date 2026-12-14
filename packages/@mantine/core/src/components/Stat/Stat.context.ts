import { createSafeContext, GetStylesApi } from '../../core';
import type { StatFactory } from './StatBase';
import type { StatDiffDirection } from './StatDiff';

interface StatContextValue {
  getStyles: GetStylesApi<StatFactory>;
  unstyled: boolean | undefined;
  positiveDirection?: StatDiffDirection;
}

export const [StatProvider, useStatContext] = createSafeContext<StatContextValue>(
  'Stat component was not found in tree'
);

export type { StatContextValue };
