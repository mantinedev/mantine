import { useCallback, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  createLoader,
  createSerializer,
  type inferParserType,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  throttle,
  useQueryStates,
} from 'nuqs';
import { DEFAULT_THEME } from '@mantine/core';
import { readStorage, writeStorage } from '@/hooks/preset-storage';
import { createNumberRecordParser, HEADING_WRAPS } from '@/preview';

export const SIZE_KEYS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type SizeKey = (typeof SIZE_KEYS)[number];

export const HEADING_KEYS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
export type HeadingKey = (typeof HEADING_KEYS)[number];

export type HeadingWrap = (typeof HEADING_WRAPS)[number];

export interface FontWeights {
  regular: number;
  medium: number;
  bold: number;
}

export interface HeadingSettings {
  size: number;
  lineHeight: number;
  weight: number | null;
}

export interface TypographyState {
  font: string | null;
  headingsFont: string | null;
  monoFont: string | null;
  smoothing: boolean;
  weights: FontWeights;
  fontSizes: Record<SizeKey, number>;
  lineHeights: Record<SizeKey, number>;
  headingsWeight: number;
  headingsWrap: HeadingWrap;
  headings: Record<HeadingKey, HeadingSettings>;
}

export function remToPx(value: string) {
  const match = value.match(/([\d.]+)rem/);
  return match
    ? Math.round(Number.parseFloat(match[1]) * 16 * 100) / 100
    : Number.parseFloat(value);
}

function mapKeys<K extends string, T>(keys: readonly K[], get: (key: K) => T) {
  return Object.fromEntries(keys.map((key) => [key, get(key)])) as Record<K, T>;
}

export const DEFAULT_TYPOGRAPHY_STATE: TypographyState = {
  font: null,
  headingsFont: null,
  monoFont: null,
  smoothing: DEFAULT_THEME.fontSmoothing,
  weights: {
    regular: Number(DEFAULT_THEME.fontWeights.regular),
    medium: Number(DEFAULT_THEME.fontWeights.medium),
    bold: Number(DEFAULT_THEME.fontWeights.bold),
  },
  fontSizes: mapKeys(SIZE_KEYS, (key) => remToPx(DEFAULT_THEME.fontSizes[key])),
  lineHeights: mapKeys(SIZE_KEYS, (key) => Number(DEFAULT_THEME.lineHeights[key])),
  headingsWeight: Number(DEFAULT_THEME.headings.fontWeight),
  headingsWrap: DEFAULT_THEME.headings.textWrap,
  headings: mapKeys(HEADING_KEYS, (key) => ({
    size: remToPx(DEFAULT_THEME.headings.sizes[key].fontSize),
    lineHeight: Number(DEFAULT_THEME.headings.sizes[key].lineHeight),
    weight: null,
  })),
};

export function isDefaultTypographyState(state: TypographyState) {
  return JSON.stringify(state) === JSON.stringify(DEFAULT_TYPOGRAPHY_STATE);
}

const EMPTY: Record<string, number> = {};

const parsers = {
  font: parseAsString,
  headingsFont: parseAsString,
  monoFont: parseAsString,
  smoothing: parseAsBoolean.withDefault(DEFAULT_TYPOGRAPHY_STATE.smoothing),
  weightRegular: parseAsInteger.withDefault(DEFAULT_TYPOGRAPHY_STATE.weights.regular),
  weightMedium: parseAsInteger.withDefault(DEFAULT_TYPOGRAPHY_STATE.weights.medium),
  weightBold: parseAsInteger.withDefault(DEFAULT_TYPOGRAPHY_STATE.weights.bold),
  fontSizes: createNumberRecordParser(SIZE_KEYS).withDefault(EMPTY),
  lineHeights: createNumberRecordParser(SIZE_KEYS).withDefault(EMPTY),
  headingsWeight: parseAsInteger.withDefault(DEFAULT_TYPOGRAPHY_STATE.headingsWeight),
  headingsWrap: parseAsStringLiteral(HEADING_WRAPS).withDefault(
    DEFAULT_TYPOGRAPHY_STATE.headingsWrap
  ),
  headingSizes: createNumberRecordParser(HEADING_KEYS).withDefault(EMPTY),
  headingLineHeights: createNumberRecordParser(HEADING_KEYS).withDefault(EMPTY),
  headingWeights: createNumberRecordParser(HEADING_KEYS).withDefault(EMPTY),
};

const urlKeys = {
  headingsFont: 'headings-font',
  monoFont: 'mono-font',
  weightRegular: 'weight-regular',
  weightMedium: 'weight-medium',
  weightBold: 'weight-bold',
  fontSizes: 'font-sizes',
  lineHeights: 'line-heights',
  headingsWeight: 'headings-weight',
  headingsWrap: 'headings-wrap',
  headingSizes: 'heading-sizes',
  headingLineHeights: 'heading-line-heights',
  headingWeights: 'heading-weights',
};

const STORAGE_KEY = 'mantine-themes:typography';
const serializeParams = createSerializer(parsers, { urlKeys });
const loadParams = createLoader(parsers, { urlKeys });

function toQuery(values: Partial<inferParserType<typeof parsers>>) {
  return serializeParams(values).replace(/^\?/, '');
}

function diffRecord<K extends string>(
  keys: readonly K[],
  values: Record<K, number | null>,
  defaults: Record<K, number | null>
) {
  return Object.fromEntries(
    keys.flatMap((key) =>
      values[key] !== defaults[key] && values[key] !== null ? [[key, values[key]]] : []
    )
  ) as Partial<Record<K, number>>;
}

export function useTypographyParams() {
  const [params, setParams] = useQueryStates(parsers, {
    urlKeys,
    history: 'replace',
    limitUrlUpdates: throttle(200),
  });

  const key = JSON.stringify(params);
  const router = useRouter();
  const pathname = usePathname();
  const checked = useRef(false);
  const pendingRestore = useRef<string | null>(null);

  useEffect(() => {
    if (checked.current) {
      return;
    }

    checked.current = true;
    const stored = toQuery(loadParams(new URLSearchParams(readStorage(STORAGE_KEY))));
    if (stored && toQuery(params) === '') {
      pendingRestore.current = stored;
      router.replace(`${pathname}?${stored}`, { scroll: false });
    }
  }, [params, pathname, router]);

  useEffect(() => {
    const query = toQuery(params);
    if (pendingRestore.current !== null) {
      if (query !== pendingRestore.current) {
        return;
      }
      pendingRestore.current = null;
    }
    writeStorage(STORAGE_KEY, query);
  }, [key]);

  const state = useMemo<TypographyState>(
    () => ({
      font: params.font,
      headingsFont: params.headingsFont,
      monoFont: params.monoFont,
      smoothing: params.smoothing,
      weights: {
        regular: params.weightRegular,
        medium: params.weightMedium,
        bold: params.weightBold,
      },
      fontSizes: { ...DEFAULT_TYPOGRAPHY_STATE.fontSizes, ...params.fontSizes },
      lineHeights: { ...DEFAULT_TYPOGRAPHY_STATE.lineHeights, ...params.lineHeights },
      headingsWeight: params.headingsWeight,
      headingsWrap: params.headingsWrap,
      headings: mapKeys(HEADING_KEYS, (heading) => ({
        size: params.headingSizes[heading] ?? DEFAULT_TYPOGRAPHY_STATE.headings[heading].size,
        lineHeight:
          params.headingLineHeights[heading] ??
          DEFAULT_TYPOGRAPHY_STATE.headings[heading].lineHeight,
        weight: params.headingWeights[heading] ?? null,
      })),
    }),
    [key]
  );

  const update = useCallback(
    (next: Partial<TypographyState>) => {
      pendingRestore.current = null;
      const patch: Partial<typeof params> = {};

      if ('font' in next) {
        patch.font = next.font ?? null;
      }
      if ('headingsFont' in next) {
        patch.headingsFont = next.headingsFont ?? null;
      }
      if ('monoFont' in next) {
        patch.monoFont = next.monoFont ?? null;
      }
      if (next.smoothing !== undefined) {
        patch.smoothing = next.smoothing;
      }
      if (next.weights) {
        patch.weightRegular = next.weights.regular;
        patch.weightMedium = next.weights.medium;
        patch.weightBold = next.weights.bold;
      }
      if (next.fontSizes) {
        patch.fontSizes = diffRecord(SIZE_KEYS, next.fontSizes, DEFAULT_TYPOGRAPHY_STATE.fontSizes);
      }
      if (next.lineHeights) {
        patch.lineHeights = diffRecord(
          SIZE_KEYS,
          next.lineHeights,
          DEFAULT_TYPOGRAPHY_STATE.lineHeights
        );
      }
      if (next.headingsWeight !== undefined) {
        patch.headingsWeight = next.headingsWeight;
      }
      if (next.headingsWrap !== undefined) {
        patch.headingsWrap = next.headingsWrap;
      }
      if (next.headings) {
        const pick = (field: keyof HeadingSettings) =>
          mapKeys(HEADING_KEYS, (heading) => next.headings![heading][field]);
        const defaults = (field: keyof HeadingSettings) =>
          mapKeys(HEADING_KEYS, (heading) => DEFAULT_TYPOGRAPHY_STATE.headings[heading][field]);
        patch.headingSizes = diffRecord(HEADING_KEYS, pick('size'), defaults('size'));
        patch.headingLineHeights = diffRecord(
          HEADING_KEYS,
          pick('lineHeight'),
          defaults('lineHeight')
        );
        patch.headingWeights = diffRecord(HEADING_KEYS, pick('weight'), defaults('weight'));
      }

      return setParams(patch);
    },
    [setParams]
  );

  const reset = useCallback(() => {
    pendingRestore.current = null;
    return setParams(null);
  }, [setParams]);

  return { state, update, reset };
}
