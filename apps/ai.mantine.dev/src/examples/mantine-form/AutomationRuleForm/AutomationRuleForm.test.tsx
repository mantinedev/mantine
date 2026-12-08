import { act, render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { AutomationRuleForm } from './AutomationRuleForm';

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <AutomationRuleForm />
    </>
  );
  return user;
}
async function choose(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  await user.click(screen.getByRole('combobox', { name: label }));
  await user.click(screen.getByRole('option', { name: option }));
}
afterEach(() => act(() => notifications.clean()));

describe('Automation rule builder', () => {
  it('starts with one condition and one action', () => {
    setup();
    expect(screen.getByRole('combobox', { name: 'Condition 1 field' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Action 1 type' })).toBeInTheDocument();
  });

  it('removes an unconfigured condition from the field right section without opening the select', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Add condition' }));
    const remove = screen.getAllByRole('button', { name: 'Remove condition 1' })[0];
    expect(remove.parentElement).toHaveAttribute('data-position', 'right');
    await user.click(remove);
    expect(screen.queryByRole('combobox', { name: 'Condition 2 field' })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Condition 1 field' })).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not offer an enabled switch for a new rule', () => {
    setup();
    expect(screen.queryByRole('switch', { name: 'Enabled' })).not.toBeInTheDocument();
  });

  it('places the event in the main form instead of a one-field group', () => {
    setup();
    expect(screen.getByRole('combobox', { name: 'Event' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'When — trigger' })).not.toBeInTheDocument();
  });

  it('shows status filters only for status-changed triggers', async () => {
    const user = setup();
    await choose(user, 'Event', 'Status changed');
    expect(screen.getByRole('combobox', { name: 'From status' })).toBeInTheDocument();
    await choose(user, 'Event', 'Issue created');
    expect(screen.queryByRole('combobox', { name: 'From status' })).not.toBeInTheDocument();
  });

  it('resets operator and value when a condition field changes', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Title');
    await choose(user, 'Condition 1 operator', 'contains');
    await user.type(screen.getByRole('textbox', { name: 'Condition 1 value' }), 'login');
    await choose(user, 'Condition 1 field', 'Story points');
    expect(screen.getByRole('combobox', { name: 'Condition 1 operator' })).toHaveValue('');
    expect(screen.queryByRole('textbox', { name: 'Condition 1 value' })).not.toBeInTheDocument();
  });

  it('keeps a condition value when its new operator uses the same input shape', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Title');
    await choose(user, 'Condition 1 operator', 'contains');
    await user.type(screen.getByRole('textbox', { name: 'Condition 1 value' }), 'login');
    await choose(user, 'Condition 1 operator', 'equals');
    expect(screen.getByRole('textbox', { name: 'Condition 1 value' })).toHaveValue('login');
  });

  it('clears a condition value when the operator changes its shape', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Story points');
    await choose(user, 'Condition 1 operator', 'equals');
    await user.type(screen.getByRole('textbox', { name: 'Condition 1 value' }), '5');
    await choose(user, 'Condition 1 operator', 'between');
    expect(screen.getByRole('textbox', { name: 'Minimum' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Maximum' })).toHaveValue('');
  });

  it('stops nesting groups at two levels', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Add group' }));
    expect(screen.getAllByRole('button', { name: 'Add group' })).toHaveLength(2);
    await user.click(screen.getAllByRole('button', { name: 'Add group' })[0]);
    expect(screen.getAllByRole('button', { name: 'Add group' })).toHaveLength(2);
  });

  it('rejects an empty nested group', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Add group' }));
    await user.click(screen.getAllByRole('button', { name: 'Remove condition 1' })[1]);
    await user.click(screen.getByRole('button', { name: 'Create rule' }));
    expect(screen.getAllByText('Add a condition to this group')).toHaveLength(2);
  });

  it('focuses the nested group add button when the group is empty', async () => {
    const user = setup();
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Triage');
    await choose(user, 'Event', 'Issue created');
    await choose(user, 'Condition 1 field', 'Is blocked');
    await choose(user, 'Condition 1 operator', 'Is false');
    await choose(user, 'Action 1 type', 'Set priority');
    await choose(user, 'Priority', 'High');
    await user.click(screen.getByRole('button', { name: 'Add group' }));
    await user.click(screen.getAllByRole('button', { name: 'Remove condition 1' })[1]);
    await user.click(screen.getByRole('button', { name: 'Create rule' }));
    expect(screen.getAllByRole('button', { name: 'Add condition' })[0]).toHaveFocus();
  });

  it('rejects a between range whose minimum is not below its maximum', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Story points');
    await choose(user, 'Condition 1 operator', 'between');
    await user.type(screen.getByRole('textbox', { name: 'Minimum' }), '8');
    await user.type(screen.getByRole('textbox', { name: 'Maximum' }), '3');
    await user.click(screen.getByRole('button', { name: 'Create rule' }));
    expect(screen.getAllByText('Minimum must be lower than maximum')).toHaveLength(2);
  });

  it('does not offer a second unique action type', async () => {
    const user = setup();
    await choose(user, 'Action 1 type', 'Assign to member');
    await user.click(screen.getByRole('button', { name: 'Add action' }));
    await user.click(screen.getByRole('combobox', { name: 'Action 2 type' }));
    expect(screen.queryByRole('option', { name: 'Assign to member' })).not.toBeInTheDocument();
  });

  it('limits actions to five', async () => {
    const user = setup();
    for (let index = 0; index < 4; index++) {
      await user.click(screen.getByRole('button', { name: 'Add action' }));
    }
    expect(screen.getByRole('button', { name: 'Add action' })).toBeDisabled();
  });

  it('reorders actions with the keyboard', async () => {
    const user = setup();
    await choose(user, 'Action 1 type', 'Assign to member');
    await user.click(screen.getByRole('button', { name: 'Add action' }));
    await choose(user, 'Action 2 type', 'Set priority');
    const rect = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const handle = this.querySelector?.('[aria-label^="Reorder action"]');
        if (this.style.position === 'relative' && handle) {
          const number = Number(handle.getAttribute('aria-label')?.at(-1));
          return DOMRect.fromRect({ x: 0, y: number * 100, width: 600, height: 80 });
        }
        return DOMRect.fromRect({ x: 0, y: 0, width: 600, height: 40 });
      });
    const handle = screen.getByRole('button', { name: 'Reorder action 1' });
    handle.focus();
    await user.keyboard('{Enter}');
    await act(async () => {});
    await user.keyboard('{ArrowDown}');
    await act(async () => {});
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Action 1 type' })).toHaveValue('Set priority')
    );
    rect.mockRestore();
  });

  it('focuses the first invalid input on submit', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Create rule' }));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    expect(screen.getByText('There is a problem')).toBeInTheDocument();
  });

  it('shows evaluated sample conditions in the test modal', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Is blocked');
    await choose(user, 'Condition 1 operator', 'Is false');
    await user.click(screen.getByRole('button', { name: 'Test rule' }));
    expect(
      within(screen.getByRole('dialog')).getByText(/Matched: is blocked is false/i)
    ).toBeInTheDocument();
  });

  it('does not run actions for incomplete conditions in the test modal', async () => {
    const user = setup();
    await choose(user, 'Condition 1 field', 'Title');
    await choose(user, 'Condition 1 operator', 'contains');
    await user.click(screen.getByRole('button', { name: 'Test rule' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(
      dialog.getByText('Complete the conditions before testing this rule.')
    ).toBeInTheDocument();
    expect(dialog.getByText('None — conditions did not match.')).toBeInTheDocument();
  });

  it('updates the summary while editing', async () => {
    const user = setup();
    await choose(user, 'Event', 'Comment added');
    expect(screen.getByText(/When comment added, if/)).toBeInTheDocument();
  });

  it('submits valid rule JSON without clearing the form', async () => {
    const user = setup();
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Triage bugs');
    await choose(user, 'Event', 'Issue created');
    await choose(user, 'Condition 1 field', 'Is blocked');
    await choose(user, 'Condition 1 operator', 'Is false');
    await choose(user, 'Action 1 type', 'Set priority');
    await choose(user, 'Priority', 'High');
    await user.click(screen.getByRole('button', { name: 'Create rule' }));
    expect(await screen.findByText('Rule created')).toBeInTheDocument();
    expect(screen.getByText('Created rule JSON')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Triage bugs');
  });
});
