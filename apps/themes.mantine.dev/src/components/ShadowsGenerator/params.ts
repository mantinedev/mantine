import { useCallback, useMemo } from 'react';
import { throttle, useQueryStates } from 'nuqs';
import {
  getShadowSettings,
  type ShadowSettings,
  themeParsers,
  themeUrlKeys,
  toShadowOverrides,
} from '@/preview';

const KEYS = [
  'shadowStrength',
  'shadowSize',
  'shadowDistance',
  'shadowColor',
  'shadowDarkOpacity',
  'shadowOffset',
  'shadowSpread',
  'shadowLayers',
  'shadowValues',
] as const;

type ShadowKey = (typeof KEYS)[number];

function pick<T extends Record<ShadowKey, unknown>>(record: T) {
  return Object.fromEntries(KEYS.map((key) => [key, record[key]])) as Pick<T, ShadowKey>;
}

const shadowParsers = pick(themeParsers);
const shadowUrlKeys = pick(themeUrlKeys);

export function useShadowsParams() {
  const [params, setParams] = useQueryStates(shadowParsers, {
    urlKeys: shadowUrlKeys,
    history: 'replace',
    limitUrlUpdates: throttle(200),
  });

  const key = JSON.stringify(params);
  const state = useMemo(() => getShadowSettings(params), [key]);

  const update = useCallback(
    (values: Partial<ShadowSettings>) =>
      setParams((current) =>
        toShadowOverrides({ ...getShadowSettings(current), ...values }, { withMarker: false })
      ),
    [setParams]
  );

  return { state, update };
}
