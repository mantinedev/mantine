import { act, render, screen, userEvent, within } from '@test-utils';
import { notifications, Notifications } from '@mantine/notifications';
import { FolderPathInput } from './FolderPathInput';

afterEach(() => {
  act(() => notifications.clean());
});

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <FolderPathInput />
    </>
  );
  const field = screen.getByRole('combobox', { name: 'Save to' });
  return { user, field };
}

async function replacePath(
  user: ReturnType<typeof userEvent.setup>,
  field: HTMLElement,
  value: string
) {
  await user.clear(field);
  if (value) {
    await user.type(field, value);
  }
}

describe('FolderPathInput', () => {
  it('starts at the last saved location', () => {
    const { field } = setup();
    expect(field).toHaveValue('documents/drafts');
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('shows the last saved folder’s children when focused', async () => {
    const { user, field } = setup();
    await user.click(field);
    expect(screen.getByText('documents / drafts')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /articles/ })).toBeInTheDocument();
  });

  it('shows the current parent and its filtered subfolders', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/f');
    expect(screen.getByText('projects / web')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /forms/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /assets/ })).not.toBeInTheDocument();
  });

  it('completes a highlighted folder with Tab and stays in the input', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/we');
    await user.keyboard('{Tab}');
    expect(field).toHaveValue('projects/web/');
    expect(field).toHaveFocus();
    expect(screen.getByRole('option', { name: /forms/ })).toBeInTheDocument();
  });

  it('completes a highlighted folder with ArrowRight at the end', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/we');
    await user.keyboard('{ArrowRight}');
    expect(field).toHaveValue('projects/web/');
  });

  it('highlights the first child after ArrowRight so navigation can continue', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/we');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('option', { name: /assets/ })).toHaveAttribute(
      'data-combobox-selected'
    );
    await user.keyboard('{ArrowRight}');
    expect(field).toHaveValue('projects/web/assets/');
    expect(screen.getByRole('option', { name: /icons/ })).toHaveAttribute('data-combobox-selected');
  });

  it('does not complete with ArrowRight when the caret is inside the text', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/we');
    await user.keyboard('{Home}{ArrowRight}');
    expect(field).toHaveValue('projects/we');
  });

  it('enters an exact folder when a slash is typed', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web');
    await user.type(field, '/');
    expect(field).toHaveValue('projects/web/');
    expect(screen.getByRole('option', { name: /forms/ })).toBeInTheDocument();
  });

  it('removes the last complete segment with Backspace just after a slash', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/forms/');
    await user.keyboard('{Backspace}');
    expect(field).toHaveValue('projects/web/');
  });

  it('removes the preceding segment when Backspace is pressed after an interior slash', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/forms');
    (field as HTMLInputElement).setSelectionRange(13, 13);
    await user.keyboard('{Backspace}');
    expect(field).toHaveValue('projects/forms');
  });

  it('shows a create action for a missing valid segment', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/new plans');
    expect(
      screen.getByRole('option', { name: /Create folder “new plans” in projects \/ web/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('creates a folder that can be entered and saved', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/new plans');
    await user.click(screen.getByRole('option', { name: /Create folder “new plans”/ }));
    expect(field).toHaveValue('projects/web/new plans/');
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      within(screen.getByLabelText('Saved location')).getByText(/"createdFolders": \[/)
    ).toBeInTheDocument();
    expect(screen.getByText(/"projects\/web\/new plans"/)).toBeInTheDocument();
  });

  it('does not offer to create a folder with invalid characters', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/hello!');
    expect(screen.queryByRole('option', { name: /Create folder/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Folder names can only/)).toBeInTheDocument();
  });

  it('does not offer to create a folder beneath a malformed parent path', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects//new');
    expect(screen.queryByRole('option', { name: /Create folder/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('shows an error after leaving a path that does not exist', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'unknown/nested');
    await user.tab();
    expect(screen.getByText('This folder does not exist')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('lets Tab move to Save when the path is already complete', async () => {
    const { user, field } = setup();
    await user.click(field);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
  });

  it('saves the existing path with Enter when no option is highlighted', async () => {
    const { user, field } = setup();
    await user.click(field);
    await user.keyboard('{Enter}');
    expect(screen.getByText('Document saved')).toBeInTheDocument();
    expect(screen.getByText(/"savedPath": "documents\/drafts"/)).toBeInTheDocument();
  });

  it('keeps a selected leaf folder reachable by keyboard', async () => {
    const { user, field } = setup();
    await replacePath(user, field, 'projects/web/forms/check');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(field).toHaveValue('projects/web/forms/checkout/');
    expect(screen.getByText('No subfolders here')).toBeInTheDocument();
  });

  it('shows the saved path separately from the notification', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Document saved')).toBeInTheDocument();
    expect(screen.getByText(/"savedPath": "documents\/drafts"/)).toBeInTheDocument();
  });
});
