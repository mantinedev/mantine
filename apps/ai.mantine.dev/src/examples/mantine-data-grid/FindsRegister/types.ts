export const TRENCHES = ['T1', 'T2', 'T3', 'T4', 'T5'] as const;
export const LAYERS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'] as const;
export const MATERIALS = ['ceramic', 'bone', 'metal', 'glass', 'stone', 'shell'] as const;
export const CONDITIONS = ['complete', 'fragment', 'corroded'] as const;

export type Trench = (typeof TRENCHES)[number];
export type Layer = (typeof LAYERS)[number];
export type Material = (typeof MATERIALS)[number];
export type Condition = (typeof CONDITIONS)[number];

export interface Find {
  id: string;
  number: string;
  trench: Trench;
  layer: Layer;
  material: Material;
  description: string;
  weight: number;
  condition: Condition;
  dateFound: string;
  finder: string;
}

export type GroupingMode = 'location' | 'material' | 'none';
