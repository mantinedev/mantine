import { cleanup, render, screen, userEvent, waitFor, within } from '@test-utils';
import { CONDITIONS, formatWeight, makeFinds, MATERIALS, type Find } from './field-data';
import { FindsRegister } from './FindsRegister';

const FINDS = makeFinds().slice(0, 28);

function showRegister(finds: Find[] = FINDS) {
  return render(<FindsRegister initialFinds={finds} />);
}

function mockMediaQuery(media: string, matches: boolean) {
  return {
    matches,
    media,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  };
}

beforeEach(() => {
  jest.spyOn(window, 'matchMedia').mockImplementation((media) => mockMediaQuery(media, false));
  jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return this.matches('[data-dg-scroll], [role="list"]') ? 640 : 32;
  });
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1024);
  jest.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return this.offsetHeight;
  });
  jest.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1024);
});

function usePhone() {
  (window.matchMedia as jest.Mock).mockImplementation((media: string) =>
    mockMediaQuery(media, media.includes('max-width'))
  );
}

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

it('starts expanded with nested trench and layer counts and weight totals', () => {
  showRegister();
  const trench = screen.getByRole('row', { name: /Trench:\s*T1\s*\(28\)/ });
  expect(trench).toHaveTextContent(formatWeight(FINDS.reduce((sum, find) => sum + find.weight, 0)));
  expect(screen.getByRole('row', { name: /Layer:\s*L1\s*\(14\)/ })).toBeVisible();
  expect(screen.getByRole('row', { name: /T1-L1-001/ })).toBeVisible();
});

it('collapses all groups and expands them again', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('button', { name: 'Collapse all' }));
  expect(screen.queryByRole('row', { name: /T1-L1-001/ })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Expand all' }));
  expect(screen.getByRole('row', { name: /T1-L1-001/ })).toBeVisible();
});

it('switches between material groups and ungrouped rows', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('radio', { name: 'Material' }));
  expect(screen.getAllByRole('row', { name: /Material:/ }).length).toBeGreaterThan(0);
  await user.click(screen.getByRole('radio', { name: 'None' }));
  expect(screen.queryByRole('row', { name: /Material:|Trench:/ })).not.toBeInTheDocument();
  expect(screen.getByRole('row', { name: /T1-L1-001/ })).toBeVisible();
});

it('filters material and condition together', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('combobox', { name: 'Material' }));
  await user.click(screen.getByRole('option', { name: MATERIALS[0] }));
  await user.click(screen.getByRole('combobox', { name: 'Condition' }));
  await user.click(screen.getByRole('option', { name: CONDITIONS[0] }));
  const count = FINDS.filter(
    (find) => find.material === MATERIALS[0] && find.condition === CONDITIONS[0]
  ).length;
  expect(
    screen.getByRole('row', { name: new RegExp(`Trench:\\s*T1\\s*\\(${count}\\)`) })
  ).toBeVisible();
});

it('searches find numbers but does not match an unrelated weight', async () => {
  const user = userEvent.setup();
  showRegister();
  const search = screen.getByRole('textbox', { name: 'Search finds' });
  await user.type(search, 'T1-L1-001');
  await waitFor(() =>
    expect(screen.getByRole('row', { name: /Trench:\s*T1\s*\(1\)/ })).toBeVisible()
  );
  await user.clear(search);
  await waitFor(() =>
    expect(screen.getByRole('row', { name: /Trench:\s*T1\s*\(28\)/ })).toBeVisible()
  );
  await user.type(search, String(FINDS[8].weight));
  await waitFor(() =>
    expect(screen.queryByRole('row', { name: /Trench:\s*T1/ })).not.toBeInTheDocument()
  );
});

it('pins and hides a column using its header menu', async () => {
  const user = userEvent.setup();
  showRegister();
  const header = () => screen.getByRole('columnheader', { name: /Description/ });
  await user.click(within(header()).getByRole('button', { name: 'Column menu' }));
  await user.click(screen.getByRole('menuitem', { name: 'Pin to left' }));
  expect(header()).toHaveAttribute('data-pinned', 'start');
  await user.click(within(header()).getByRole('button', { name: 'Column menu' }));
  await user.click(screen.getByRole('menuitem', { name: 'Hide column' }));
  expect(screen.queryByRole('columnheader', { name: /Description/ })).not.toBeInTheDocument();
});

it('keeps layers in depth order when finds are sorted by weight', async () => {
  const user = userEvent.setup();
  showRegister();
  const weight = screen.getByRole('columnheader', { name: /Weight/ });
  await user.click(within(weight).getByRole('button', { name: 'Weight' }));
  expect(weight).toHaveAttribute('aria-sort', 'descending');
  const layers = screen.getAllByRole('row', { name: /Layer:/ });
  expect(layers[0]).toHaveTextContent('Layer: L1');
  expect(layers[1]).toHaveTextContent('Layer: L2');
  const rows = screen.getAllByRole('row');
  expect(rows[rows.indexOf(layers[0]) + 1]).toHaveTextContent('T1-L1-014');
});

it('edits a find and updates its displayed description', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('button', { name: 'Actions for T1-L1-001' }));
  await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
  const dialog = screen.getByRole('dialog', { name: 'Edit T1-L1-001' });
  await user.clear(within(dialog).getByRole('textbox', { name: 'Description' }));
  await user.type(
    within(dialog).getByRole('textbox', { name: 'Description' }),
    'Painted lip fragment'
  );
  await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
  expect(screen.getByText('Painted lip fragment')).toBeVisible();
});

it('moves a find and updates both layer totals', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('button', { name: 'Actions for T1-L1-001' }));
  await user.click(screen.getByRole('menuitem', { name: 'Move to layer' }));
  const dialog = screen.getByRole('dialog', { name: 'Move to layer' });
  await user.click(within(dialog).getByRole('combobox', { name: 'Destination layer' }));
  await user.click(screen.getByRole('option', { name: 'L2' }));
  await user.click(within(dialog).getByRole('button', { name: 'Move find' }));
  expect(screen.getByRole('row', { name: /Layer:\s*L1\s*\(13\)/ })).toBeVisible();
  expect(screen.getByRole('row', { name: /Layer:\s*L2\s*\(15\)/ })).toBeVisible();
  await user.type(screen.getByRole('textbox', { name: 'Search finds' }), 'T1-L2-015');
  expect(await screen.findByRole('button', { name: 'Actions for T1-L2-015' })).toBeVisible();
});

it('requires confirmation before deleting a find', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.click(screen.getByRole('button', { name: 'Actions for T1-L1-001' }));
  await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
  const dialog = screen.getByRole('dialog', { name: 'Delete find' });
  expect(within(dialog).getByText(/T1-L1-001/)).toBeVisible();
  await user.click(within(dialog).getByRole('button', { name: 'Delete find' }));
  expect(screen.queryByRole('button', { name: 'Actions for T1-L1-001' })).not.toBeInTheDocument();
});

it('shows count and weight on phone group rows without repeating group context on each card', () => {
  usePhone();
  showRegister();
  const trench = screen.getByRole('button', { name: /Trench: T1.*\(28\)/ });
  expect(trench).toHaveTextContent(formatWeight(FINDS.reduce((sum, find) => sum + find.weight, 0)));
  const card = screen
    .getByRole('button', { name: 'Actions for T1-L1-001' })
    .closest('[role="listitem"]')!;
  expect(card).toHaveTextContent('T1-L1-001');
  expect(card).toHaveTextContent('Cooking pot base');
  expect(card).not.toHaveTextContent('1 Jun 2026');
});

it('hides a phone card field when it is unchecked in Columns', async () => {
  usePhone();
  const user = userEvent.setup();
  showRegister();
  const card = screen
    .getByRole('button', { name: 'Actions for T1-L1-001' })
    .closest('[role="listitem"]')!;
  expect(card).toHaveTextContent('Cooking pot base');
  await user.click(screen.getByRole('button', { name: 'Columns' }));
  await user.click(screen.getByRole('menuitemcheckbox', { name: 'Description' }));
  expect(screen.getByRole('menuitemcheckbox', { name: 'Description' })).toHaveAttribute(
    'aria-checked',
    'false'
  );
  expect(card).not.toHaveTextContent('Cooking pot base');
});

it('offers to clear filters when the desktop search finds no records', async () => {
  const user = userEvent.setup();
  showRegister();
  await user.type(screen.getByRole('textbox', { name: 'Search finds' }), 'no matching artifact');
  expect(await screen.findByText('No finds match the search and filters')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(screen.getByRole('row', { name: /T1-L1-001/ })).toBeVisible());
});

it('shows a no-records message on the phone after the last find is deleted', async () => {
  usePhone();
  const user = userEvent.setup();
  showRegister([FINDS[0]]);
  await user.click(screen.getByRole('button', { name: 'Actions for T1-L1-001' }));
  await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
  await user.click(
    within(screen.getByRole('dialog', { name: 'Delete find' })).getByRole('button', {
      name: 'Delete find',
    })
  );
  expect(screen.getByText('No finds recorded')).toBeVisible();
});
