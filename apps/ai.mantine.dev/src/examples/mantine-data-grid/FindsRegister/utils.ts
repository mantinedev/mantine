import dayjs from 'dayjs';
import { Find, Layer, LAYERS, Trench } from './types';

export const SEASON_START = '2026-06-01';
export const SEASON_END = '2026-07-12';

const gramsFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const kilogramsFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatWeight(grams: number) {
  return grams > 1000
    ? `${kilogramsFormatter.format(grams / 1000)} kg`
    : `${gramsFormatter.format(grams)} g`;
}

export function formatDate(date: string) {
  return dayjs(date).format('D MMM YYYY');
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function layerDepth(layer: string) {
  return LAYERS.indexOf(layer as Layer);
}

export function formatFindNumber(trench: Trench, layer: Layer, sequence: number) {
  return `${trench}-${layer}-${String(sequence).padStart(3, '0')}`;
}

function getSequence(number: string) {
  return Number(number.split('-')[2]);
}

export function getNextFindNumber(finds: Find[], trench: Trench, layer: Layer) {
  const last = finds
    .filter((find) => find.trench === trench && find.layer === layer)
    .reduce((max, find) => Math.max(max, getSequence(find.number)), 0);
  return formatFindNumber(trench, layer, last + 1);
}

export function moveFindToLayer(finds: Find[], id: string, layer: Layer) {
  const find = finds.find((item) => item.id === id);
  if (!find || find.layer === layer) {
    return finds;
  }
  const number = getNextFindNumber(finds, find.trench, layer);
  return finds.map((item) => (item.id === id ? { ...item, layer, number } : item));
}
