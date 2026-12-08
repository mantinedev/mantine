import { fireEvent, render, screen, userEvent, waitFor } from '@test-utils';
import { ProjectIconSettings } from './IconPicker';

function setup() {
  const user = userEvent.setup();
  render(<ProjectIconSettings />);
  return user;
}

async function open(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('textbox', { name: 'Project icon' }));
  await waitFor(() => expect(screen.queryByText('Loading icons…')).not.toBeInTheDocument());
}

const isViewport = (element: Element) => element.classList.contains('mantine-ScrollArea-viewport');
const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
const originalScrollTo = HTMLElement.prototype.scrollTo;

beforeAll(() => {
  HTMLElement.prototype.getBoundingClientRect = function () {
    return isViewport(this)
      ? ({
          x: 0,
          y: 0,
          width: 370,
          height: 308,
          top: 0,
          left: 0,
          bottom: 308,
          right: 370,
          toJSON: () => ({}),
        } as DOMRect)
      : originalRect.call(this);
  };
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get() {
      return isViewport(this) ? 370 : (originalClientWidth?.get?.call(this) ?? 0);
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get() {
      return isViewport(this) ? 308 : (originalClientHeight?.get?.call(this) ?? 0);
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get() {
      return isViewport(this) ? 370 : (originalOffsetWidth?.get?.call(this) ?? 0);
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get() {
      return isViewport(this) ? 308 : (originalOffsetHeight?.get?.call(this) ?? 0);
    },
  });
  HTMLElement.prototype.scrollTo = function (options?: ScrollToOptions | number, y?: number) {
    this.scrollTop = typeof options === 'number' ? y || 0 : options?.top || 0;
  };
});

afterAll(() => {
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  if (originalClientWidth) {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClientWidth);
  }
  if (originalClientHeight) {
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', originalClientHeight);
  }
  if (originalOffsetWidth) {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalOffsetWidth);
  }
  if (originalOffsetHeight) {
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', originalOffsetHeight);
  }
  HTMLElement.prototype.scrollTo = originalScrollTo;
});

beforeEach(() => localStorage.clear());

it('opens with the search field focused and only visible options mounted', async () => {
  const user = setup();
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveAttribute(
    'aria-haspopup',
    'listbox'
  );
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveAttribute(
    'aria-expanded',
    'false'
  );
  await open(user);
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveAttribute(
    'aria-expanded',
    'true'
  );
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveFocus();
  expect(screen.getByRole('listbox')).toBeInTheDocument();
  expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
  expect(screen.getAllByRole('option').length).toBeLessThan(200);
  expect(document.querySelector('.mantine-Combobox-dropdown')).toHaveStyle({
    maxWidth: 'calc(100vw - 32px)',
  });
  expect(screen.getByRole('listbox').closest('.mantine-ScrollArea-viewport')).toBeInTheDocument();
});

it('reveals a new keyboard row only after it leaves the viewport', async () => {
  const user = setup();
  await open(user);
  const viewport = screen
    .getByRole('listbox')
    .closest('.mantine-ScrollArea-viewport') as HTMLDivElement;

  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
  await new Promise(requestAnimationFrame);
  expect(viewport.scrollTop).toBe(0);

  await user.keyboard('{ArrowDown}');
  await waitFor(() => expect(viewport.scrollTop).toBe(44));

  await user.keyboard('{ArrowUp}');
  await new Promise(requestAnimationFrame);
  expect(viewport.scrollTop).toBe(44);
});

it('finds icon names split into words and ranks names starting with the query first', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'arrow left');
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    'project-icon-outline-ArrowLeft'
  );
  expect(screen.getByRole('option', { name: 'Arrow Left' })).toBeInTheDocument();
});

it('picks a highlighted icon with Enter and displays its value', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'rocket');
  await user.keyboard('{Enter}');
  expect(screen.getByText(/"name": "Rocket"/)).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveValue('Rocket');
});

it('allows switching to filled icons while keeping the search focused', async () => {
  const user = setup();
  await open(user);
  await user.click(screen.getByText('Filled'));
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveFocus();
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'accessible');
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    'project-icon-filled-Accessible'
  );
  expect(screen.getByRole('option', { name: 'Accessible' })).toBeInTheDocument();
});

it('keeps the column when moving up from the first row', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'arrow left');
  await user.keyboard('{Home}{ArrowRight}');
  const selected = screen
    .getByRole('textbox', { name: 'Search icons' })
    .getAttribute('aria-activedescendant');
  await user.keyboard('{ArrowUp}');
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    selected
  );
});

it('moves by a visible page while the search keeps focus', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'arrow left');
  await user.keyboard('{Home}');
  const selected = screen
    .getByRole('textbox', { name: 'Search icons' })
    .getAttribute('aria-activedescendant');
  await user.keyboard('{PageDown}');
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveFocus();
  expect(screen.getByRole('textbox', { name: 'Search icons' })).not.toHaveAttribute(
    'aria-activedescendant',
    selected
  );
});

it('drops the offscreen highlight after manually scrolling the grid', async () => {
  const user = setup();
  await open(user);
  const input = screen.getByRole('textbox', { name: 'Search icons' });
  const viewport = screen
    .getByRole('listbox')
    .closest('.mantine-ScrollArea-viewport') as HTMLDivElement;
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  viewport.scrollTop = 1500;
  fireEvent.scroll(viewport);
  expect(input).not.toHaveAttribute('aria-activedescendant');
  await user.keyboard('{Enter}');
  expect(screen.getByText('null')).toBeInTheDocument();
});

it('shows a query-specific empty state', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'zzzx');
  expect(screen.getByText('Nothing found for “zzzx”')).toBeInTheDocument();
});

it('returns to the first option after clearing a no-match search from a scrolled grid', async () => {
  const user = setup();
  await open(user);
  const input = screen.getByRole('textbox', { name: 'Search icons' });
  const viewport = screen
    .getByRole('listbox')
    .closest('.mantine-ScrollArea-viewport') as HTMLDivElement;
  viewport.scrollTop = 1500;
  await user.type(input, 'zzzx');
  expect(screen.getByText('Nothing found for “zzzx”')).toBeInTheDocument();
  expect(viewport.isConnected).toBe(true);
  await user.clear(input);
  expect(viewport.scrollTop).toBe(0);
  expect(input).toHaveAttribute('aria-activedescendant', 'project-icon-outline-123');
  await user.keyboard('{Enter}');
  expect(screen.getByText(/"name": "123"/)).toBeInTheDocument();
});

it('keeps the latest choice in the recent row and clears the selected value', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'rocket');
  await user.keyboard('{Enter}');
  await open(user);
  await user.keyboard('{Home}');
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    'project-icon-recent-0'
  );
  await user.keyboard('{ArrowDown}{ArrowUp}{Enter}');
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveValue('Rocket');
  await open(user);
  await user.keyboard('{Escape}');
  await user.click(screen.getByRole('button', { name: 'Clear icon' }));
  expect(screen.getByText('null')).toBeInTheDocument();
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('keeps focus on the style control when changing it with arrow keys', async () => {
  const user = setup();
  await open(user);
  await user.tab();
  expect(screen.getByRole('radio', { name: 'Outline' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'Filled' })).toHaveFocus();
  expect(screen.getByRole('radio', { name: 'Filled' })).toBeChecked();
  await user.keyboard('{ArrowLeft}');
  expect(screen.getByRole('radio', { name: 'Outline' })).toHaveFocus();
});

it('keeps a recent filled icon navigable while the outline filter is selected', async () => {
  localStorage.setItem(
    'project-icon-picker:recent',
    JSON.stringify([{ name: 'Rocket', style: 'filled' }])
  );
  const user = setup();
  await open(user);
  expect(screen.getByRole('option', { name: 'Rocket (filled)' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Outline' })).toBeChecked();
  await user.keyboard('{Home}{Enter}');
  expect(screen.getByText(/"style": "filled"/)).toBeInTheDocument();
});

it('restores the selected icon and its name when the picker reopens', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'rocket');
  await user.keyboard('{Enter}');
  await open(user);
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    'project-icon-outline-Rocket'
  );
  expect(screen.getByText('Rocket', { selector: '[aria-live="polite"]' })).toBeInTheDocument();
});

it('shows a hovered icon name without changing the keyboard highlight', async () => {
  const user = setup();
  await open(user);
  await user.hover(screen.getByRole('option', { name: '12 Hours' }));
  expect(screen.getByText('12 Hours', { selector: '[aria-live="polite"]' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Search icons' })).toHaveAttribute(
    'aria-activedescendant',
    'project-icon-outline-123'
  );
});

it('closes on Escape without changing the chosen icon', async () => {
  const user = setup();
  await open(user);
  await user.type(screen.getByRole('textbox', { name: 'Search icons' }), 'rocket');
  await user.keyboard('{Enter}');
  await open(user);
  await user.keyboard('{Escape}');
  expect(screen.getByText(/"name": "Rocket"/)).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Project icon' })).toHaveFocus();
});
