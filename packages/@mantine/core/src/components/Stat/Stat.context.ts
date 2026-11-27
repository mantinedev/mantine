import { createSafeContext, GetStylesApiOptions } from '../../core';
import type { StatStylesNames } from './StatBase';

interface StatContextValue {
  getStyles: (
    selector: StatStylesNames,
    options?: GetStylesApiOptions
  ) => { className: string; style: React.CSSProperties };
  unstyled: boolean | undefined;
}

export const [StatProvider, useStatContext] = createSafeContext<StatContextValue>(
  'Stat component was not found in tree'
);

export type { StatContextValue };
