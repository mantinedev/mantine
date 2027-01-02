import { act, render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { AccountSettings } from './AccountSettings';

async function renderSettings() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <AccountSettings />
    </>
  );
  await screen.findByRole('textbox', { name: 'Full name' });
  return user;
}

afterEach(() => {
  act(() => notifications.clean());
});

describe('Account settings', () => {
  it('shows loading skeletons before the async settings arrive', async () => {
    render(<AccountSettings />);
    expect(screen.getByLabelText('Loading profile')).toBeInTheDocument();
    expect(screen.getByLabelText('Loading danger zone')).toBeInTheDocument();
    await screen.findByRole('textbox', { name: 'Full name' });
  });

  it('shows a save bar only in the dirty section', async () => {
    const user = await renderSettings();
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), ' Jr.');
    expect(screen.getAllByRole('button', { name: 'Save changes' })).toHaveLength(1);
    await user.type(screen.getByRole('textbox', { name: 'Tax ID' }), '123');
    expect(screen.getAllByRole('button', { name: 'Save changes' })).toHaveLength(2);
  });

  it('cancel resets only its own section to the last saved values', async () => {
    const user = await renderSettings();
    await user.clear(screen.getByRole('textbox', { name: 'Full name' }));
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), 'Grace Hopper');
    await user.type(screen.getByRole('textbox', { name: 'Tax ID' }), '123');
    await user.click(
      within(screen.getByRole('region', { name: 'Profile' })).getByRole('button', {
        name: 'Cancel',
      })
    );
    expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveValue('Ada Lovelace');
    expect(screen.getByRole('textbox', { name: 'Tax ID' })).toHaveValue('123');
  });

  it('validates the profile email and focuses it on submit', async () => {
    const user = await renderSettings();
    await user.clear(screen.getByRole('textbox', { name: 'Email' }));
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();
  });

  it('requires a nonblank full name', async () => {
    const user = await renderSettings();
    await user.clear(screen.getByRole('textbox', { name: 'Full name' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Full name is required')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveFocus();
  });

  it('limits the bio to 200 characters and shows its counter', async () => {
    const user = await renderSettings();
    await user.type(screen.getByRole('textbox', { name: 'Bio' }), 'x'.repeat(201));
    expect(screen.getByText('201/200')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Bio must be 200 characters or fewer')).toBeInTheDocument();
  });

  it('shows the simulated server error on the taken email field', async () => {
    const user = await renderSettings();
    await user.clear(screen.getByRole('textbox', { name: 'Email' }));
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'taken@example.com');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('This email is already in use')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();
  });

  it('uses successful saves as the new Cancel baseline', async () => {
    const user = await renderSettings();
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), ' Jr.');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument()
    );
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), ' III');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveValue('Ada Lovelace Jr.');
  });

  it('rejects an invalid organization website', async () => {
    const user = await renderSettings();
    const website = screen.getByRole('textbox', { name: 'Website' });
    await user.clear(website);
    await user.type(website, 'not-a-url');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Enter a valid URL')).toBeInTheDocument();
    expect(website).toHaveFocus();
  });

  it('requires a billing email', async () => {
    const user = await renderSettings();
    const billing = screen.getByRole('textbox', { name: 'Billing email' });
    await user.clear(billing);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(billing).toHaveFocus();
  });

  it('requires the organization street when saving its address', async () => {
    const user = await renderSettings();
    const organization = within(screen.getByRole('region', { name: 'Organization' }));
    const street = organization.getByRole('textbox', { name: 'Street' });
    await user.clear(street);
    await user.click(organization.getByRole('button', { name: 'Save changes' }));
    expect(organization.getByText('Street is required')).toBeInTheDocument();
    expect(street).toHaveFocus();
  });

  it('requires the billing street only when it has its own address', async () => {
    const user = await renderSettings();
    const billing = within(screen.getByRole('region', { name: 'Billing' }));
    await user.click(billing.getByRole('checkbox', { name: 'Same as organization address' }));
    const street = billing.getByRole('textbox', { name: 'Street' });
    await user.clear(street);
    await user.click(billing.getByRole('button', { name: 'Save changes' }));
    expect(billing.getByText('Street is required')).toBeInTheDocument();
    expect(street).toHaveFocus();
  });

  it('clears own-address errors when billing switches to the organization address', async () => {
    const user = await renderSettings();
    const billing = within(screen.getByRole('region', { name: 'Billing' }));
    const toggle = billing.getByRole('checkbox', { name: 'Same as organization address' });
    await user.click(toggle);
    await user.clear(billing.getByRole('textbox', { name: 'Street' }));
    await user.click(billing.getByRole('button', { name: 'Save changes' }));
    expect(billing.getByText('Street is required')).toBeInTheDocument();
    await user.click(toggle);
    expect(billing.queryByText('Street is required')).not.toBeInTheDocument();
  });

  it('keeps copied billing address disabled and synchronizes organization edits', async () => {
    const user = await renderSettings();
    const streets = screen.getAllByRole('textbox', { name: 'Street' });
    expect(streets[1]).toBeDisabled();
    await user.clear(streets[0]);
    await user.type(streets[0], '42 New Street');
    await waitFor(() => expect(streets[1]).toHaveValue('42 New Street'));
  });

  it('retains the copied address when same-address is switched off', async () => {
    const user = await renderSettings();
    const streets = screen.getAllByRole('textbox', { name: 'Street' });
    await user.click(screen.getByRole('checkbox', { name: 'Same as organization address' }));
    expect(streets[1]).toBeEnabled();
    expect(streets[1]).toHaveValue('12 Engine Road');
    await user.type(streets[1], ' Suite 5');
    expect(streets[1]).toHaveValue('12 Engine Road Suite 5');
  });

  it('does not restore a stale billing address after canceling while linked', async () => {
    const user = await renderSettings();
    const streets = screen.getAllByRole('textbox', { name: 'Street' });
    await user.clear(streets[0]);
    await user.type(streets[0], 'New Street');
    await user.click(
      within(screen.getByRole('region', { name: 'Organization' })).getByRole('button', {
        name: 'Save changes',
      })
    );
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Organization' })).queryByRole('button', {
          name: 'Save changes',
        })
      ).not.toBeInTheDocument()
    );
    await user.click(
      within(screen.getByRole('region', { name: 'Billing' })).getByRole('button', {
        name: 'Cancel',
      })
    );
    expect(streets[1]).toHaveValue('New Street');
    expect(
      within(screen.getByRole('region', { name: 'Billing' })).queryByRole('button', {
        name: 'Save changes',
      })
    ).not.toBeInTheDocument();
  });

  it('always keeps email security alerts enabled', async () => {
    await renderSettings();
    const emailAlerts = screen.getByRole('checkbox', { name: 'Security alerts by email' });
    expect(emailAlerts).toBeChecked();
    expect(emailAlerts).toBeDisabled();
  });

  it('shows digest day only while a weekly digest channel is on', async () => {
    const user = await renderSettings();
    expect(screen.getByRole('combobox', { name: 'Digest day' })).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Weekly digest by email' }));
    expect(screen.queryByRole('combobox', { name: 'Digest day' })).not.toBeInTheDocument();
  });

  it('places the digest day before the notification matrix', async () => {
    await renderSettings();
    const digest = screen.getByRole('combobox', { name: 'Digest day' });
    const matrix = screen.getByRole('table', { name: 'Notification channels' });
    expect(digest.compareDocumentPosition(matrix) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('saves notification changes independently', async () => {
    const user = await renderSettings();
    const updates = screen.getByRole('checkbox', { name: 'Product updates by email' });
    await user.click(updates);
    await user.click(
      within(screen.getByRole('region', { name: 'Notifications' })).getByRole('button', {
        name: 'Save changes',
      })
    );
    expect(await screen.findByText('Notifications saved')).toBeInTheDocument();
    expect(updates).toBeChecked();
    expect(
      within(screen.getByRole('region', { name: 'Notifications' })).queryByRole('button', {
        name: 'Save changes',
      })
    ).not.toBeInTheDocument();
  });

  it('requires the exact organization name to delete', async () => {
    const user = await renderSettings();
    await user.click(screen.getByRole('button', { name: 'Delete organization' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete organization' });
    const confirm = within(dialog).getByRole('button', { name: 'Delete organization' });
    expect(confirm).toBeDisabled();
    await user.type(
      within(dialog).getByRole('textbox', { name: 'Organization name' }),
      'Analytical Engines'
    );
    expect(confirm).toBeEnabled();
  });

  it('uses the last saved name rather than unsaved edits for deletion confirmation', async () => {
    const user = await renderSettings();
    await user.clear(screen.getByRole('textbox', { name: 'Organization name' }));
    await user.click(screen.getByRole('button', { name: 'Delete organization' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete organization' });
    expect(within(dialog).getByRole('button', { name: 'Delete organization' })).toBeDisabled();
    expect(within(dialog).getByText(/Analytical Engines/)).toBeInTheDocument();
  });

  it('prompts on unload only when any section has unsaved changes', async () => {
    const user = await renderSettings();
    const clean = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(clean);
    expect(clean.defaultPrevented).toBe(false);
    await user.type(screen.getByRole('textbox', { name: 'Tax ID' }), '123');
    const dirty = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(dirty);
    expect(dirty.defaultPrevented).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    const restored = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(restored);
    expect(restored.defaultPrevented).toBe(false);
  });
});
