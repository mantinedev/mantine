import type { ColorOptions } from '@/preview';

export interface ColorPreset {
  name: string;
  color: string;
  darkColor?: string;
  light?: Partial<ColorOptions>;
  dark?: Partial<ColorOptions>;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Cobalt', color: '#2455e6', darkColor: '#759aff', dark: {} },
  { name: 'Iris', color: '#6246ea' },
  { name: 'Amethyst', color: '#932fe0' },
  { name: 'Orchid', color: '#ca29bb' },
  { name: 'Raspberry', color: '#db1766', darkColor: '#ff5797', dark: {} },
  { name: 'Poppy', color: '#ed3742' },
  { name: 'Blood orange', color: '#f45119' },
  { name: 'Tangerine', color: '#ff880f', light: { hueShift: -10 } },
  { name: 'Saffron', color: '#ffbf00', light: { hueShift: -18 } },
  { name: 'Chartreuse', color: '#a8d600', light: { hueShift: 12 } },
  { name: 'Leaf', color: '#48b823' },
  { name: 'Jade', color: '#009d61', darkColor: '#32d993', dark: {} },
  { name: 'Turquoise', color: '#00b6a2' },
  { name: 'Lagoon', color: '#009bbf' },
  { name: 'Azure', color: '#0784eb' },
];
