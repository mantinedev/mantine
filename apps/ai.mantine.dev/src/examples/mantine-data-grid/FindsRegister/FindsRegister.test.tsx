import { render, screen, userEvent, within } from '@test-utils';
import { FindsRegister } from './FindsRegister';
import { Find } from './types';

const FINDS: Find[] = [
  {
    id: 'a',
    number: 'T1-L2-001',
    trench: 'T1',
    layer: 'L2',
    material: 'ceramic',
    description: 'Rim sherd, red slip',
    weight: 250,
    condition: 'fragment',
    dateFound: '2026-06-03',
    finder: 'A. Okafor',
  },
  {
    id: 'b',
    number: 'T1-L1-001',
    trench: 'T1',
    layer: 'L1',
    material: 'bone',
    description: 'Animal rib with cut marks',
    weight: 900,
    condition: 'complete',
    dateFound: '2026-06-05',
    finder: 'C. Moreau',
  },
  {
    id: 'c',
    number: 'T1-L2-002',
    trench: 'T1',
    layer: 'L2',
    material: 'metal',
    description: 'Iron nail',
    weight: 1200,
    condition: 'corroded',
    dateFound: '2026-06-10',
    finder: 'A. Okafor',
  },
  {
    id: 'd',
    number: 'T2-L1-001',
    trench: 'T2',
    layer: 'L1',
    material: 'stone',
    description: 'Grinding stone',
    weight: 3400,
    condition: 'complete',
    dateFound: '2026-06-12',
    finder: 'E. Tanaka',
  },
  {
    id: 'e',
    number: 'T2-L3-001',
    trench: 'T2',
    layer: 'L3',
    material: 'ceramic',
    description: 'Blue glazed sherd',
    weight: 40,
    condition: 'fragment',
    dateFound: '2026-07-01',
    finder: 'E. Tanaka',
  },
];

function renderRegister(finds: Find[] = FINDS) {
  return render(<FindsRegister initialFinds={finds} />);
}

function rowTexts() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent ?? '');
}

function groupRow(label: string) {
  const row = screen.getAllByRole('row').find((item) => item.textContent?.startsWith(label));
  if (!row) {
    throw new Error(`No group row starting with "${label}"`);
  }
  return row;
}

function findNumbers() {
  return rowTexts()
    .map((text) => text.match(/T\d-L\d-\d{3}/)?.[0])
    .filter(Boolean);
}

async function openRowAction(
  user: ReturnType<typeof userEvent.setup>,
  number: string,
  action: string
) {
  await user.click(screen.getByRole('button', { name: `Actions for find ${number}` }));
  await user.click(screen.getByRole('menuitem', { name: action }));
}

async function openColumnMenu(user: ReturnType<typeof userEvent.setup>, label: string) {
  const header = screen.getByRole('columnheader', { name: new RegExp(`^${label}`) });
  await user.click(within(header).getByRole('button', { name: 'Column menu' }));
}

async function pickColumnMenuItem(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  item: string
) {
  await openColumnMenu(user, label);
  await user.click(screen.getByRole('menuitem', { name: item }));
}

describe('grouping', () => {
  it('shows the number of finds in each trench group', () => {
    renderRegister();
    expect(groupRow('Trench: T1')).toHaveTextContent('Trench: T1 (3)');
  });

  it('shows the total weight of each trench group', () => {
    renderRegister();
    expect(groupRow('Trench: T1')).toHaveTextContent('2.35 kg');
  });

  it('shows the number of finds and total weight of each layer group', () => {
    renderRegister();
    const row = groupRow('Layer: L2');
    expect(row).toHaveTextContent('Layer: L2 (2)');
    expect(row).toHaveTextContent('1.45 kg');
  });

  it('lists layers by depth inside a trench', () => {
    renderRegister();
    const layers = rowTexts()
      .map((text) => text.match(/^Layer: (L\d)/)?.[1])
      .filter(Boolean);
    expect(layers).toEqual(['L1', 'L2', 'L1', 'L3']);
  });

  it('keeps layers in depth order when the layer is far down the list', () => {
    const deep: Find = { ...FINDS[0], id: 'f', number: 'T1-L6-001', layer: 'L6' };
    renderRegister([deep, ...FINDS]);
    const layers = rowTexts()
      .map((text) => text.match(/^Layer: (L\d)/)?.[1])
      .filter(Boolean);
    expect(layers.slice(0, 3)).toEqual(['L1', 'L2', 'L6']);
  });

  it('groups by material when Material is picked', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('radio', { name: 'Material' }));
    expect(groupRow('Material: Ceramic')).toHaveTextContent('Material: Ceramic (2)');
  });

  it('shows plain rows when grouping is turned off', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('radio', { name: 'None' }));
    expect(screen.queryByText(/^Trench:/)).not.toBeInTheDocument();
    expect(findNumbers()).toHaveLength(5);
  });

  it('hides the finds of a collapsed group', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(findNumbers()).toHaveLength(0);
  });
});

describe('filters', () => {
  it('shows only finds of the picked material', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('combobox', { name: 'Material' }));
    await user.click(screen.getByRole('option', { name: 'Ceramic' }));
    expect(findNumbers()).toEqual(['T1-L2-001', 'T2-L3-001']);
  });

  it('shows only finds in the picked condition', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('combobox', { name: 'Condition' }));
    await user.click(screen.getByRole('option', { name: 'Complete' }));
    expect(findNumbers()).toEqual(['T1-L1-001', 'T2-L1-001']);
  });

  it('updates the group totals to the filtered finds', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('combobox', { name: 'Condition' }));
    await user.click(screen.getByRole('option', { name: 'Corroded' }));
    expect(groupRow('Trench: T1')).toHaveTextContent('Trench: T1 (1)');
  });

  it('finds a find by its number', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.type(screen.getByPlaceholderText('Search by find number or description'), 'T2-L3');
    expect(findNumbers()).toEqual(['T2-L3-001']);
  });

  it('finds a find by its description', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.type(screen.getByPlaceholderText('Search by find number or description'), 'nail');
    expect(findNumbers()).toEqual(['T1-L2-002']);
  });

  it('says so when no find matches', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.type(screen.getByPlaceholderText('Search by find number or description'), 'amphora');
    expect(screen.getByText('No finds match the filters')).toBeInTheDocument();
  });
});

describe('weight', () => {
  it('shows weights up to 1,000 g in grams', () => {
    renderRegister();
    expect(screen.getByText('250 g')).toBeInTheDocument();
  });

  it('shows weights above 1,000 g in kilograms', () => {
    renderRegister();
    expect(screen.getByText('1.20 kg')).toBeInTheDocument();
  });
});

describe('column menu', () => {
  it('sorts the finds inside each layer', async () => {
    const user = userEvent.setup();
    renderRegister();
    await pickColumnMenuItem(user, 'Weight', 'Sort descending');
    expect(findNumbers().slice(0, 3)).toEqual(['T1-L1-001', 'T1-L2-002', 'T1-L2-001']);
  });

  it('keeps layers in depth order when another column is sorted', async () => {
    const user = userEvent.setup();
    renderRegister();
    await pickColumnMenuItem(user, 'Weight', 'Sort descending');
    const layers = rowTexts()
      .map((text) => text.match(/^Layer: (L\d)/)?.[1])
      .filter(Boolean);
    expect(layers).toEqual(['L1', 'L2', 'L1', 'L3']);
  });

  it('hides a column', async () => {
    const user = userEvent.setup();
    renderRegister();
    await pickColumnMenuItem(user, 'Finder', 'Hide column');
    expect(screen.queryByRole('columnheader', { name: /^Finder/ })).not.toBeInTheDocument();
  });

  it('pins a column to the left', async () => {
    const user = userEvent.setup();
    renderRegister();
    await pickColumnMenuItem(user, 'Description', 'Pin to left');
    await openColumnMenu(user, 'Description');
    expect(screen.getByRole('menuitem', { name: 'Unpin' })).toBeInTheDocument();
  });
});

describe('edit', () => {
  it('opens the find in a modal titled with its number', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Edit');
    expect(screen.getByRole('dialog', { name: 'Edit find T1-L2-001' })).toBeInTheDocument();
  });

  it('updates the row when the changes are saved', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Edit');
    const dialog = screen.getByRole('dialog');
    const description = within(dialog).getByLabelText(/Description/);
    await user.clear(description);
    await user.type(description, 'Rim sherd, black slip');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Rim sherd, black slip')).toBeInTheDocument();
  });

  it('updates the group total when the weight changes', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Edit');
    const dialog = screen.getByRole('dialog');
    const weight = within(dialog).getByLabelText(/Weight/);
    await user.clear(weight);
    await user.type(weight, '350');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(groupRow('Layer: L2')).toHaveTextContent('1.55 kg');
  });

  it('keeps the modal open with an error when the description is empty', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Edit');
    const dialog = screen.getByRole('dialog');
    await user.clear(within(dialog).getByLabelText(/Description/));
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(within(dialog).getByText('Enter a description')).toBeInTheDocument();
  });
});

describe('move to layer', () => {
  async function moveTo(user: ReturnType<typeof userEvent.setup>, number: string, layer: string) {
    await openRowAction(user, number, 'Move to layer');
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: 'New layer' }));
    await user.click(screen.getByRole('option', { name: layer }));
    return dialog;
  }

  it('shows the new find number before moving', async () => {
    const user = userEvent.setup();
    renderRegister();
    const dialog = await moveTo(user, 'T1-L2-001', 'L1');
    expect(within(dialog).getByText('New find number: T1-L1-002')).toBeInTheDocument();
  });

  it('renumbers the find to match the new layer', async () => {
    const user = userEvent.setup();
    renderRegister();
    const dialog = await moveTo(user, 'T1-L2-001', 'L1');
    await user.click(within(dialog).getByRole('button', { name: 'Move find' }));
    expect(findNumbers()).toContain('T1-L1-002');
    expect(findNumbers()).not.toContain('T1-L2-001');
  });

  it('updates the totals of both layers', async () => {
    const user = userEvent.setup();
    renderRegister();
    const dialog = await moveTo(user, 'T1-L2-001', 'L1');
    await user.click(within(dialog).getByRole('button', { name: 'Move find' }));
    expect(groupRow('Layer: L1')).toHaveTextContent('Layer: L1 (2)1.15 kg');
    expect(groupRow('Layer: L2')).toHaveTextContent('Layer: L2 (1)1.20 kg');
  });

  it('does not offer the current layer', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Move to layer');
    await user.click(
      within(screen.getByRole('dialog')).getByRole('combobox', { name: 'New layer' })
    );
    expect(screen.getByRole('option', { name: 'L2 (current layer)' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('asks for a layer when none is picked', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-001', 'Move to layer');
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Move find' }));
    expect(within(dialog).getByText('Pick the new layer')).toBeInTheDocument();
  });
});

describe('delete', () => {
  it('asks for confirmation with the find number', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-002', 'Delete');
    expect(screen.getByRole('dialog', { name: 'Delete find T1-L2-002?' })).toBeInTheDocument();
  });

  it('removes the find when confirmed', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-002', 'Delete');
    await user.click(screen.getByRole('button', { name: 'Delete T1-L2-002' }));
    expect(findNumbers()).not.toContain('T1-L2-002');
  });

  it('keeps the find when cancelled', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-002', 'Delete');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(findNumbers()).toContain('T1-L2-002');
  });
});

describe('small screens', () => {
  beforeEach(() => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 47.99em)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        }) as unknown as MediaQueryList
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function card(number: string) {
    const item = screen
      .getAllByRole('listitem')
      .find((element) => element.textContent?.startsWith(number));
    if (!item) {
      throw new Error(`No card for ${number}`);
    }
    return item;
  }

  it('shows each find as a card instead of a table', () => {
    renderRegister();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(card('T1-L2-002')).toHaveTextContent('T1-L2-002MetalIron nail1.20 kg');
  });

  it('keeps the group headers with their totals', () => {
    renderRegister();
    expect(screen.getByText(/^T1 · 2.35 kg$/)).toBeInTheDocument();
  });

  it('opens the row actions from a card', async () => {
    const user = userEvent.setup();
    renderRegister();
    await openRowAction(user, 'T1-L2-002', 'Delete');
    expect(screen.getByRole('dialog', { name: 'Delete find T1-L2-002?' })).toBeInTheDocument();
  });
});
