export const TRENCHES = ['T1', 'T2', 'T3', 'T4', 'T5'] as const;
export const LAYERS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'] as const;
export const MATERIALS = ['Ceramic', 'Bone', 'Metal', 'Glass', 'Stone', 'Shell'] as const;
export const CONDITIONS = ['Complete', 'Fragment', 'Corroded'] as const;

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

const OBJECTS: Record<Material, string[]> = {
  Ceramic: ['Painted bowl rim', 'Cooking pot base', 'Stamped tile fragment', 'Small spindle whorl'],
  Bone: ['Worked bone pin', 'Sheep tooth', 'Animal rib fragment', 'Polished awl'],
  Metal: ['Iron nail', 'Bronze buckle', 'Copper fitting', 'Lead seal'],
  Glass: ['Blue glass bead', 'Pale green vessel rim', 'Window glass', 'Mosaic tessera'],
  Stone: ['Flint scraper', 'Grinding stone chip', 'Limestone weight', 'Carved slate'],
  Shell: ['Pierced shell', 'Oyster fragment', 'Cockle shell', 'Marine snail shell'],
};

const FINDERS = ['A. Okafor', 'B. Lindqvist', 'D. Haddad', 'E. Tanaka', 'F. Romero'];
const SEASON_START = Date.parse('2026-06-01T12:00:00.000Z');

export function sortByContext(a: Find, b: Find) {
  return (
    TRENCHES.indexOf(a.trench) - TRENCHES.indexOf(b.trench) ||
    LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer) ||
    a.number.localeCompare(b.number, undefined, { numeric: true })
  );
}

export function makeFinds(): Find[] {
  const finds: Find[] = [];
  for (let trenchIndex = 0; trenchIndex < TRENCHES.length; trenchIndex += 1) {
    for (let layerIndex = 0; layerIndex < LAYERS.length; layerIndex += 1) {
      for (let sequence = 1; sequence <= 14; sequence += 1) {
        const index = trenchIndex * 84 + layerIndex * 14 + sequence - 1;
        const trench = TRENCHES[trenchIndex];
        const layer = LAYERS[layerIndex];
        const material = MATERIALS[(index * 7 + layerIndex) % MATERIALS.length];
        finds.push({
          id: `field-${index + 1}`,
          number: `${trench}-${layer}-${String(sequence).padStart(3, '0')}`,
          trench,
          layer,
          material,
          description: OBJECTS[material][(sequence + trenchIndex) % 4],
          weight: 25 + ((index * 191 + layerIndex * 47) % 2650),
          condition: CONDITIONS[(index + Math.floor(index / 8)) % CONDITIONS.length],
          dateFound: new Date(SEASON_START + ((index * 11) % 42) * 86_400_000)
            .toISOString()
            .slice(0, 10),
          finder: FINDERS[(index + layerIndex) % FINDERS.length],
        });
      }
    }
  }
  return finds;
}

export function formatWeight(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(2)} kg` : `${value} g`;
}

export function moveToLayer(finds: Find[], id: string, layer: Layer): Find[] {
  const current = finds.find((find) => find.id === id);
  if (!current || current.layer === layer) {
    return finds;
  }
  const sameLayer = finds.filter((find) => find.trench === current.trench && find.layer === layer);
  const highest = Math.max(0, ...sameLayer.map((find) => Number(find.number.split('-').at(-1))));
  return finds
    .map((find) =>
      find.id === id
        ? {
            ...find,
            layer,
            number: `${find.trench}-${layer}-${String(highest + 1).padStart(3, '0')}`,
          }
        : find
    )
    .sort(sortByContext);
}
