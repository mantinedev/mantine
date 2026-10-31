import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { ContentEntryDemo } from './ContentEntryDemo';
import { ContentEntryForm } from './ContentEntryForm';
import { MODELS } from './models';

function setup(model = MODELS[0]) {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <ContentEntryForm key={model.key} model={model} />
    </>
  );
  return user;
}

afterEach(() => act(() => notifications.clean()));

it('builds initial fields and defaults from the model', () => {
  setup();
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('');
  expect(screen.getByRole('textbox', { name: /SEO metadata/ })).toHaveValue('{}');
  expect(screen.getByRole('checkbox', { name: 'Featured' })).not.toBeChecked();
});

it('focuses the first invalid entry field on submit', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getAllByText('Use lowercase letters, digits and dashes')).toHaveLength(2);
  expect(screen.getByRole('textbox', { name: 'Content key' })).toHaveFocus();
});

it('rejects text over the model limit', async () => {
  const user = setup(MODELS[1]);
  await user.type(screen.getByRole('textbox', { name: 'Headline' }), 'a'.repeat(81));
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getAllByText('Headline must be 80 characters or less')).toHaveLength(2);
});

it('prettifies valid JSON on blur and rejects invalid JSON on submit', async () => {
  const user = setup();
  await user.clear(screen.getByRole('textbox', { name: 'SEO metadata' }));
  await user.click(screen.getByRole('textbox', { name: 'SEO metadata' }));
  await user.paste('{"foo":1}');
  await user.tab();
  expect(screen.getByRole('textbox', { name: 'SEO metadata' })).toHaveValue('{\n  "foo": 1\n}');
  await user.clear(screen.getByRole('textbox', { name: 'SEO metadata' }));
  await user.click(screen.getByRole('textbox', { name: 'SEO metadata' }));
  await user.paste('{bad');
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getAllByText('SEO metadata must contain valid JSON')).toHaveLength(2);
});

it('filters reference entries by target model', async () => {
  const user = setup();
  await user.click(screen.getByRole('textbox', { name: 'Author' }));
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByRole('radio', { name: /ada-lovelace/ })).toBeInTheDocument();
  expect(dialog.queryByRole('radio', { name: /pricing/ })).not.toBeInTheDocument();
  await user.click(dialog.getByRole('radio', { name: /ada-lovelace/ }));
  await user.click(dialog.getByRole('button', { name: 'Select entries' }));
  expect(screen.getByRole('textbox', { name: 'Author' })).toHaveValue('ada-lovelace');
});

it('clears an optional single reference with a pointer control', async () => {
  const user = setup(MODELS[1]);
  await user.click(screen.getByRole('textbox', { name: 'Button destination' }));
  const dialog = within(screen.getByRole('dialog'));
  await user.click(dialog.getByRole('radio', { name: /pricing/ }));
  await user.click(dialog.getByRole('button', { name: 'Select entries' }));
  expect(screen.getByRole('textbox', { name: 'Button destination' })).toHaveValue('pricing');
  await user.click(screen.getByLabelText('Clear Button destination'));
  expect(screen.getByRole('textbox', { name: 'Button destination' })).toHaveValue('');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('builds the alternate model with its own defaults', () => {
  setup(MODELS[1]);
  expect(screen.getByRole('textbox', { name: 'Headline' })).toHaveValue('Make something great');
  expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument();
});

it('places character counters in the text input and textarea sections', async () => {
  const user = setup();
  const title = screen.getByRole('textbox', { name: 'Title' });
  const excerpt = screen.getByRole('textbox', { name: 'Excerpt' });
  expect(title.parentElement).toHaveTextContent('0 / 120');
  expect(excerpt.parentElement).toHaveTextContent('0 / 240');
  await user.type(title, 'Hello');
  await user.type(excerpt, 'Summary');
  expect(title.parentElement).toHaveTextContent('5 / 120');
  expect(excerpt.parentElement).toHaveTextContent('7 / 240');
});

it('switches models and rebuilds fields and defaults', async () => {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <ContentEntryDemo />
    </>
  );
  await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Draft');
  await user.click(screen.getByRole('combobox', { name: 'Content model' }));
  await user.click(await screen.findByRole('option', { name: 'Landing page hero' }));
  expect(screen.getByRole('textbox', { name: 'Headline' })).toHaveValue('Make something great');
  await user.click(screen.getByRole('combobox', { name: 'Content model' }));
  await user.click(await screen.findByRole('option', { name: 'Blog post' }));
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('');
});

it('rebuilds the form when its model prop changes directly', async () => {
  const user = userEvent.setup();
  const view = render(
    <>
      <ContentEntryForm model={MODELS[0]} />
    </>
  );
  await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Draft');
  view.rerender(
    <>
      <ContentEntryForm model={MODELS[1]} />
    </>
  );
  expect(screen.getByRole('textbox', { name: 'Headline' })).toHaveValue('Make something great');
  expect(screen.getByRole('textbox', { name: 'Button destination' })).toHaveValue('');
});

it('focuses a required image dropzone when it is the first invalid field', async () => {
  const user = setup(MODELS[1]);
  await user.type(screen.getByRole('textbox', { name: 'Content key' }), 'hero');
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getByRole('button', { name: /Drag an image here/ })).toHaveFocus();
});

it('focuses the rich text editor when its required content is empty', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox', { name: 'Content key' }), 'blog');
  await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Post');
  await user.click(screen.getByRole('textbox', { name: 'Author' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('radio', { name: /ada-lovelace/ }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Select entries' })
  );
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getByRole('textbox', { name: 'Body' })).toHaveFocus();
});

it('submits an entry and displays its JSON without clearing the form', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox', { name: 'Content key' }), 'launch-post');
  await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Launch post');
  await user.click(screen.getByRole('textbox', { name: 'Author' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('radio', { name: /ada-lovelace/ }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Select entries' })
  );
  await user.type(screen.getByRole('textbox', { name: 'Body' }), 'Hello world');
  await user.click(screen.getByRole('button', { name: 'Create entry' }));
  expect(screen.getByText('Entry created')).toBeInTheDocument();
  const output = JSON.parse(screen.getByLabelText('Entry JSON').textContent!);
  expect(output).toMatchObject({
    key: 'launch-post',
    model: 'blog_post',
    values: { title: 'Launch post', author: 'ada-lovelace', body: '<p>Hello world</p>' },
  });
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Launch post');
});
