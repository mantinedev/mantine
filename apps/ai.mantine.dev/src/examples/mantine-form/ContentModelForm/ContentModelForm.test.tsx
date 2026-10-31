import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { ContentModelForm } from './ContentModelForm';

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <ContentModelForm />
    </>
  );
  return user;
}

afterEach(() => {
  notifications.clean();
  jest.restoreAllMocks();
});

async function openType(user: ReturnType<typeof userEvent.setup>, type: string) {
  await user.click(screen.getByRole('button', { name: 'Add field' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: type }));
  return within(screen.getByRole('dialog'));
}

async function addText(user: ReturnType<typeof userEvent.setup>, label: string) {
  const dialog = await openType(user, 'Text');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), label);
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  await screen.findByRole('button', { name: `Edit field ${label}` });
}

it('moves focus into field options and back to the type picker', async () => {
  const user = setup();
  const dialog = await openType(user, 'Select');
  expect(dialog.getByRole('textbox', { name: 'Label' })).toHaveFocus();
  await user.click(dialog.getByRole('button', { name: 'Back' }));
  expect(dialog.getByRole('button', { name: 'Select' })).toHaveFocus();
});

it('shows a list error and focuses Add field when submitted empty', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox', { name: 'Model name' }), 'Blog post');
  await user.click(screen.getByRole('button', { name: 'Create model' }));
  expect(screen.getAllByText('Add at least one field')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Add field' })).toHaveFocus();
});

it('focuses Add field when the whole form is empty', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Create model' }));
  expect(screen.getByRole('button', { name: 'Add field' })).toHaveFocus();
  expect(screen.getByText('Add at least one field')).toBeInTheDocument();
});

it('generates a model key until the user edits it', async () => {
  const user = setup();
  const name = screen.getByRole('textbox', { name: 'Model name' });
  const key = screen.getByRole('textbox', { name: 'Model key' });
  await user.type(name, 'Blog post');
  expect(key).toHaveValue('blog_post');
  await user.clear(key);
  await user.type(key, 'custom');
  await user.type(name, 's');
  expect(key).toHaveValue('custom');
});

it('creates and edits a field without losing its identifier', async () => {
  const user = setup();
  await addText(user, 'Title');
  await user.click(screen.getByRole('button', { name: 'Edit field Title' }));
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByRole('textbox', { name: 'Key' })).toHaveValue('title');
  await user.clear(dialog.getByRole('textbox', { name: 'Label' }));
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Headline');
  await user.click(dialog.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByRole('button', { name: 'Edit field Headline' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^Edit field/ })).toHaveLength(1);
});

it('preserves a hand-edited key when the field label changes later', async () => {
  const user = setup();
  const dialog = await openType(user, 'Text');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Title');
  await user.clear(dialog.getByRole('textbox', { name: 'Key' }));
  await user.type(dialog.getByRole('textbox', { name: 'Key' }), 'heading');
  await user.clear(dialog.getByRole('textbox', { name: 'Label' }));
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Heading');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  await user.click(await screen.findByRole('button', { name: 'Edit field Heading' }));
  const editor = within(screen.getByRole('dialog'));
  await user.clear(editor.getByRole('textbox', { name: 'Label' }));
  await user.type(editor.getByRole('textbox', { name: 'Label' }), 'New heading');
  expect(editor.getByRole('textbox', { name: 'Key' })).toHaveValue('heading');
});

it('keeps a draft when navigating Back and choosing the same type', async () => {
  const user = setup();
  const dialog = await openType(user, 'Text');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Draft title');
  await user.click(dialog.getByRole('button', { name: 'Back' }));
  await user.click(dialog.getByRole('button', { name: 'Text' }));
  expect(dialog.getByRole('textbox', { name: 'Label' })).toHaveValue('Draft title');
  expect(dialog.getByRole('textbox', { name: 'Key' })).toHaveValue('draft_title');
});

it('rejects a duplicate field key', async () => {
  const user = setup();
  await addText(user, 'Title');
  const dialog = await openType(user, 'JSON');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Title');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Field key must be unique')).toBeInTheDocument();
});

it('validates JSON defaults', async () => {
  const user = setup();
  const dialog = await openType(user, 'JSON');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Config');
  await user.type(dialog.getByRole('textbox', { name: 'Default JSON' }), 'not json');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Enter valid JSON')).toBeInTheDocument();
});

it('rejects a text default longer than its character limit', async () => {
  const user = setup();
  const dialog = await openType(user, 'Text');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Title');
  await user.type(dialog.getByRole('textbox', { name: 'Max characters' }), '3');
  await user.type(dialog.getByRole('textbox', { name: 'Default value' }), 'hello');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Default value exceeds the character limit')).toBeInTheDocument();
});

it('requires two distinct select values', async () => {
  const user = setup();
  const dialog = await openType(user, 'Select');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Status');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Add at least two options')).toBeInTheDocument();
  await user.type(dialog.getByRole('textbox', { name: 'Value 1' }), 'draft');
  await user.type(dialog.getByRole('textbox', { name: 'Option label 1' }), 'Draft');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.type(dialog.getByRole('textbox', { name: 'Value 2' }), 'draft');
  await user.type(dialog.getByRole('textbox', { name: 'Option label 2' }), 'Another draft');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Values must be unique')).toBeInTheDocument();
});

it('renders Select column captions with Input.Label without associating them to individual inputs', async () => {
  const user = setup();
  const dialog = await openType(user, 'Select');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  expect(dialog.getByText('Options', { exact: true }).tagName).toBe('DIV');
  for (const caption of ['Value', 'Label']) {
    const labels = dialog
      .getAllByText(caption, { exact: true })
      .filter((node) => node.tagName === 'DIV');
    expect(labels).toHaveLength(2);
    expect(labels.every((node) => node.classList.contains('mantine-InputWrapper-label'))).toBe(
      true
    );
  }
});

it('reorders fields using the keyboard', async () => {
  const user = setup();
  await addText(user, 'Title');
  await addText(user, 'Body');
  const handle = screen.getByRole('button', { name: 'Reorder field Title' });
  const firstRow = handle.parentElement!.parentElement!.parentElement!;
  const secondRow = screen.getByRole('button', { name: 'Reorder field Body' }).parentElement!
    .parentElement!.parentElement!;
  const rect = (top: number) => ({
    top,
    bottom: top + 56,
    left: 0,
    right: 600,
    x: 0,
    y: top,
    height: 56,
    width: 600,
    toJSON: () => ({}),
  });
  const firstRect = jest.spyOn(firstRow, 'getBoundingClientRect').mockImplementation(() => rect(0));
  const secondRect = jest
    .spyOn(secondRow, 'getBoundingClientRect')
    .mockImplementation(() => rect(60));
  handle.focus();
  await user.keyboard('{Enter}');
  await act(async () => {});
  await user.keyboard('{ArrowDown}');
  await act(async () => {});
  await user.keyboard('{Enter}');
  expect(
    screen
      .getAllByRole('button', { name: /^Edit field/ })
      .map((item) => item.getAttribute('aria-label'))
  ).toEqual(['Edit field Body', 'Edit field Title']);
  firstRect.mockRestore();
  secondRect.mockRestore();
});

it('keeps the form after submission and shows ordered model JSON', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox', { name: 'Model name' }), 'Blog post');
  await addText(user, 'Title');
  await addText(user, 'Body');
  await user.click(screen.getByRole('button', { name: 'Create model' }));
  const alert = await screen.findByText('Content model created');
  expect(alert).toBeInTheDocument();
  expect(within(screen.getByRole('alert')).queryByText(/"fields":/)).not.toBeInTheDocument();
  const payload = JSON.parse(screen.getByLabelText('Model JSON').textContent!);
  expect(payload.fields.map((field: { key: string }) => field.key)).toEqual(['title', 'body']);
  expect(screen.getByRole('textbox', { name: 'Model name' })).toHaveValue('Blog post');
});

it('reorders select options with the keyboard', async () => {
  const user = setup();
  const dialog = await openType(user, 'Select');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.type(dialog.getByRole('textbox', { name: 'Value 1' }), 'draft');
  await user.type(dialog.getByRole('textbox', { name: 'Value 2' }), 'published');
  const handle = dialog.getByRole('button', { name: 'Reorder option 1' });
  const firstRow = handle.parentElement!;
  const secondRow = dialog.getByRole('button', { name: 'Reorder option 2' }).parentElement!;
  const rect = (top: number) => ({
    top,
    bottom: top + 36,
    left: 0,
    right: 500,
    x: 0,
    y: top,
    height: 36,
    width: 500,
    toJSON: () => ({}),
  });
  const firstRect = jest.spyOn(firstRow, 'getBoundingClientRect').mockImplementation(() => rect(0));
  const secondRect = jest
    .spyOn(secondRow, 'getBoundingClientRect')
    .mockImplementation(() => rect(40));
  handle.focus();
  await user.keyboard('{Enter}');
  await act(async () => {});
  await user.keyboard('{ArrowDown}');
  await act(async () => {});
  await user.keyboard('{Enter}');
  expect(dialog.getByRole('textbox', { name: 'Value 1' })).toHaveValue('published');
  firstRect.mockRestore();
  secondRect.mockRestore();
});

it('serializes a Boolean default as a boolean', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox', { name: 'Model name' }), 'Blog post');
  const dialog = await openType(user, 'Boolean');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Featured');
  await user.click(dialog.getByRole('combobox', { name: 'Default value' }));
  await user.click(screen.getByRole('option', { name: 'True' }));
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  await user.click(screen.getByRole('button', { name: 'Create model' }));
  expect(await screen.findByText(/"defaultValue": true/)).toBeInTheDocument();
});

it('requires a field again after removing the last row', async () => {
  const user = setup();
  await addText(user, 'Title');
  await user.click(screen.getByRole('button', { name: 'Remove field Title' }));
  await user.type(screen.getByRole('textbox', { name: 'Model name' }), 'Blog post');
  await user.click(screen.getByRole('button', { name: 'Create model' }));
  expect(screen.getByRole('button', { name: 'Add field' })).toHaveFocus();
});

it('requires a target for reference fields', async () => {
  const user = setup();
  const dialog = await openType(user, 'Reference');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Author');
  await user.click(dialog.getByRole('button', { name: 'Save field' }));
  expect(dialog.getByText('Choose a model')).toBeInTheDocument();
});

it('clears a select default when its option is removed', async () => {
  const user = setup();
  const dialog = await openType(user, 'Select');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.type(dialog.getByRole('textbox', { name: 'Value 1' }), 'draft');
  await user.type(dialog.getByRole('textbox', { name: 'Option label 1' }), 'Draft');
  await user.click(dialog.getByRole('button', { name: 'Add option' }));
  await user.type(dialog.getByRole('textbox', { name: 'Value 2' }), 'published');
  await user.type(dialog.getByRole('textbox', { name: 'Option label 2' }), 'Published');
  await user.click(dialog.getByRole('combobox', { name: 'Default option' }));
  await user.click(screen.getByRole('option', { name: 'Draft' }));
  await user.click(dialog.getByRole('button', { name: 'Remove option 1' }));
  expect(dialog.getByRole('combobox', { name: 'Default option' })).toHaveValue('');
});

it('asks before discarding an edited field', async () => {
  const user = setup();
  const dialog = await openType(user, 'Text');
  await user.type(dialog.getByRole('textbox', { name: 'Label' }), 'Draft');
  await user.click(dialog.getByRole('button', { name: 'Cancel' }));
  expect(
    await screen.findByRole('heading', { name: 'Discard field changes?' })
  ).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Keep editing' }));
  expect(dialog.getByRole('textbox', { name: 'Label' })).toHaveValue('Draft');
});
