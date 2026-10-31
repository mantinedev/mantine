import type { ColorOptions } from '@/preview';

export interface ColorPreset {
  name: string;
  color: string;
  darkColor?: string;
  light?: Partial<ColorOptions>;
  dark?: Partial<ColorOptions>;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Matt Blue', color: '#1971c2' },
  { name: 'Sky Dancer', color: '#339af0' },
  { name: 'Fisher King', color: '#4682b4', light: { lightChroma: 60 } },
  { name: 'Space Cadet', color: '#1b2a4a', light: { shade: 9, lightChroma: 25 } },
  { name: 'Space Cadet', color: '#212b5e', light: { shade: 8, lightChroma: 40 } },
  { name: 'Bluetiful', color: '#4c6ef5' },
  { name: 'Bluerocratic', color: '#3d5afe', light: { darkChroma: 80 } },
  { name: 'Purple Rain', color: '#7048e8' },
  { name: 'Cold Lips', color: '#b197fc', light: { shade: 3, darkChroma: 110 } },
  { name: 'Magentleman', color: '#9c36b5', light: { hueShift: -15 } },
  { name: 'Warm Purple', color: '#862e9c', light: { darkest: 30 } },
  { name: 'Magento', color: '#be4bdb', light: { hueShift: -10 } },
  { name: 'Hindu Lotus', color: '#e64980' },
  { name: 'Love Juice', color: '#c2255c', light: { darkest: 32 } },
  { name: 'Sweetheart', color: '#f8c8dc', light: { shade: 2, darkChroma: 140, darkest: 35 } },
  { name: 'Pompelmo', color: '#ff6b6b', light: { hueShift: 8 } },
  { name: 'Salmon', color: '#fa8072', light: { shade: 4, darkChroma: 90 } },
  { name: 'Polly', color: '#ffc9a8', light: { shade: 2, darkChroma: 130, hueShift: -10 } },
  { name: 'Orange Juice', color: '#fd7e14', light: { hueShift: -12, darkest: 35 } },
  { name: 'Bolognese', color: '#b7410e', light: { hueShift: 10, darkest: 30 } },
  { name: 'Panela', color: '#a0522d', light: { lightest: 96, darkest: 30, hueShift: 12 } },
  { name: 'Roasted', color: '#795548', light: { lightChroma: 60, darkest: 28 } },
  { name: 'Brandy', color: '#d4b483', light: { shade: 3, darkChroma: 110 } },
  { name: 'Cheddar', color: '#f59f00', light: { hueShift: -15, darkChroma: 80 } },
  { name: 'Mustard Seed', color: '#c9a227', light: { hueShift: -10, darkChroma: 75 } },
  { name: 'Sunflower', color: '#fcc419', light: { hueShift: -25, darkChroma: 80 } },
  { name: 'Lemon Tart', color: '#ffe066', light: { shade: 2, hueShift: -20, darkChroma: 80 } },
  { name: 'Olive', color: '#808000', light: { hueShift: 10, lightChroma: 70 } },
  { name: 'Jewel Beetle', color: '#82c91e', light: { hueShift: 15, darkChroma: 70 } },
  { name: 'Hello Spring', color: '#2ee66b', light: { shade: 4, darkChroma: 70 } },
  { name: 'Shamrock', color: '#2f9e44' },
  { name: 'Midori', color: '#2b5f3a', light: { shade: 8, darkest: 25 } },
  { name: 'OMGreen', color: '#8fa98f', light: { lightChroma: 60, darkChroma: 90 } },
  { name: 'Viridian', color: '#099268' },
  { name: 'Onsen', color: '#63e6be', light: { shade: 3, darkChroma: 100 } },
  { name: 'Sea Serpent', color: '#3bc9db', light: { shade: 4, darkChroma: 90 } },
  { name: 'Munsell Blue', color: '#1098ad' },
  { name: 'Waterworld', color: '#0b7285', light: { darkest: 30, hueShift: 8 } },
  { name: 'Plumbeous', color: '#64748b', light: { lightChroma: 60, darkChroma: 100 } },
  { name: 'Anchovy', color: '#78716c', light: { lightChroma: 60, darkChroma: 100 } },
  { name: 'Ebony', color: '#2a3439', light: { shade: 8, lightChroma: 50 } },
  { name: 'Dead Pixel', color: '#3b3b3b' },
  { name: 'Devilish', color: '#e03131', darkColor: '#b02525', dark: {} },
  { name: 'Olympic Blue', color: '#228be6', darkColor: '#1864ab', dark: {} },
  { name: 'Intoxicate', color: '#40c057', darkColor: '#2b8a3e', dark: {} },
  { name: 'Arcane Brew', color: '#7950f2', darkColor: '#5f3dc4', dark: {} },
  { name: 'Furry Lion', color: '#f08c00', darkColor: '#fcc419', dark: { hueShift: -20 } },
];
