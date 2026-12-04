'use client';

import { Button, Divider, Stack, useModal } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CURRENT_USER_ID, type Member } from '../../../../lib/mock-data';
import { useRouter } from '../../../../lib/router';
import { useAppState } from '../../../AppState/AppStateProvider';
import { useConfirm } from '../../../ConfirmModal/useConfirm';
import { SettingsSection } from '../../SettingsSection';
import type { SettingsFormType } from '../../types';
import { DangerRow } from './DangerRow';
import { DeleteShowForm } from './DeleteShowForm';
import { TransferShowForm } from './TransferShowForm';

const swapOwner = (members: Member[], newOwnerId: string) =>
  members.map((member) =>
    member.id === newOwnerId
      ? { ...member, role: 'owner' as const }
      : member.role === 'owner'
        ? { ...member, role: 'admin' as const }
        : member
  );

export function DangerZoneSection({ form, showId }: { form: SettingsFormType; showId: string }) {
  const router = useRouter();
  const { shows, getSettings, updateSettings, deleteShow } = useAppState();
  const confirm = useConfirm();
  const transferModal = useModal({ closeOnClickOutside: false, title: 'Transfer show' });
  const deleteModal = useModal({ closeOnClickOutside: false, title: 'Delete show' });
  const settings = getSettings(showId);
  const isOwner = settings.members.some(
    (member) => member.id === CURRENT_USER_ID && member.role === 'owner'
  );
  const candidates = settings.members.filter((member) => member.role !== 'owner');

  const transfer = (newOwnerId: string) => {
    const newOwner = settings.members.find((member) => member.id === newOwnerId)!;
    updateSettings(showId, (current) => ({
      ...current,
      members: swapOwner(current.members, newOwnerId),
    }));

    // Keep unsaved edits in other sections: move the baseline and the current values together
    const initial = form.getInitialValues();
    const nextInitial = {
      ...initial,
      team: { members: swapOwner(initial.team.members, newOwnerId) },
    };
    const nextMembers = swapOwner(form.getValues().team.members, newOwnerId);
    form.setInitialValues(nextInitial);
    form.setFieldValue('team.members', nextMembers);
    form.resetDirty(nextInitial);

    transferModal.close();
    notifications.show({
      title: 'Show transferred',
      message: `${newOwner.name} now owns ${settings.title}. You are an admin.`,
    });
  };

  const togglePublished = async () => {
    if (settings.published) {
      const confirmed = await confirm({
        title: 'Unpublish show?',
        message: `${settings.title} and its RSS feed go offline. Podcast apps stop showing new episodes until you publish it again.`,
        confirmLabel: 'Unpublish show',
        danger: true,
      });
      if (!confirmed) {
        return;
      }
    }
    updateSettings(showId, (current) => ({ ...current, published: !current.published }));
    notifications.show({
      title: settings.published ? 'Show unpublished' : 'Show published',
      message: settings.published
        ? 'The feed is offline. Publish the show again at any time.'
        : 'The feed is back online.',
    });
  };

  const handleDelete = () => {
    deleteModal.close();
    deleteShow(showId);
    router.push('/dashboard');
    notifications.show({
      title: 'Show deleted',
      message: `${settings.title} and its episodes were deleted.`,
    });
  };

  return (
    <SettingsSection
      id="danger"
      title="Danger zone"
      description="Actions that change who owns the show or whether listeners can reach it."
    >
      <Stack gap={0}>
        <DangerRow
          title="Transfer ownership"
          description={
            isOwner
              ? 'Make another team member the owner. You stay on the team as an admin.'
              : 'Only the owner can transfer the show.'
          }
        >
          <Button
            variant="default"
            disabled={!isOwner || candidates.length === 0}
            onClick={() =>
              transferModal.open({
                children: (
                  <TransferShowForm
                    showTitle={settings.title}
                    members={candidates}
                    onTransfer={transfer}
                  />
                ),
              })
            }
          >
            Transfer show
          </Button>
        </DangerRow>
        <Divider />
        <DangerRow
          title={settings.published ? 'Unpublish show' : 'Publish show'}
          description={
            settings.published
              ? 'Take the show and its feed offline. Episodes and settings are kept.'
              : 'The show is unpublished and its feed is offline. Publish it to make it available again.'
          }
        >
          <Button
            variant="default"
            c={settings.published ? 'red' : undefined}
            onClick={togglePublished}
          >
            {settings.published ? 'Unpublish show' : 'Publish show'}
          </Button>
        </DangerRow>
        <Divider />
        <DangerRow
          title="Delete show"
          description={
            shows.length > 1
              ? 'Delete the show with all episodes, statistics and the feed. This cannot be undone.'
              : 'This is your only show. Create another show before deleting this one.'
          }
        >
          <Button
            variant="default"
            c="red"
            disabled={!isOwner || shows.length === 1}
            onClick={() =>
              deleteModal.open({
                children: <DeleteShowForm showTitle={settings.title} onDelete={handleDelete} />,
              })
            }
          >
            Delete show
          </Button>
        </DangerRow>
      </Stack>
    </SettingsSection>
  );
}
