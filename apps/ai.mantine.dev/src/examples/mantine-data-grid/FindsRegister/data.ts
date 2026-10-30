import dayjs from 'dayjs';
import { Condition, Find, LAYERS, Material, MATERIALS, TRENCHES } from './types';
import { formatFindNumber, SEASON_START } from './utils';

export const FINDERS = [
  'A. Okafor',
  'B. Lindqvist',
  'C. Moreau',
  'D. Haddad',
  'E. Tanaka',
  'F. Romero',
];

const DESCRIPTIONS: Record<Material, string[]> = {
  ceramic: [
    'Rim sherd, red slip',
    'Body sherd with incised lines',
    'Handle of a storage jar',
    'Base of a small bowl',
    'Painted body sherd',
    'Oil lamp nozzle',
  ],
  bone: [
    'Animal rib with cut marks',
    'Worked bone needle',
    'Sheep metapodial',
    'Burnt long bone fragment',
    'Bone comb tooth',
  ],
  metal: [
    'Bronze coin, worn',
    'Iron nail',
    'Copper alloy pin',
    'Iron blade fragment',
    'Lead weight',
  ],
  glass: [
    'Blue glass bead',
    'Vessel rim, green glass',
    'Glass bangle fragment',
    'Window glass shard',
  ],
  stone: ['Flint scraper', 'Grinding stone', 'Loom weight', 'Polished axe head', 'Spindle whorl'],
  shell: ['Cockle shell', 'Perforated shell pendant', 'Oyster shell', 'Murex shell fragment'],
};

const WEIGHT_RANGES: Record<Material, [number, number]> = {
  ceramic: [8, 900],
  bone: [3, 400],
  metal: [2, 1500],
  glass: [1, 120],
  stone: [20, 4200],
  shell: [2, 90],
};

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function generateFinds(count = 400, seed = 7): Find[] {
  const random = createRandom(seed);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  const sequences = new Map<string, number>();
  const finds: Find[] = [];

  for (let index = 0; index < count; index += 1) {
    const trench = pick(TRENCHES);
    const layer = pick(LAYERS);
    const material = pick(MATERIALS);
    const key = `${trench}-${layer}`;
    const sequence = (sequences.get(key) ?? 0) + 1;
    sequences.set(key, sequence);

    const [min, max] = WEIGHT_RANGES[material];
    const condition: Condition =
      material === 'metal' && random() < 0.6
        ? 'corroded'
        : random() < 0.3
          ? 'complete'
          : 'fragment';

    finds.push({
      id: `find-${index + 1}`,
      number: formatFindNumber(trench, layer, sequence),
      trench,
      layer,
      material,
      description: pick(DESCRIPTIONS[material]),
      weight: Math.round(min + random() * random() * (max - min)),
      condition,
      dateFound: dayjs(SEASON_START)
        .add(Math.floor(random() * 42), 'day')
        .format('YYYY-MM-DD'),
      finder: pick(FINDERS),
    });
  }

  return finds;
}
