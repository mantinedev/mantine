'use client';

import { Fragment } from 'react';
import { IconUserPlus } from '@tabler/icons-react';
import { Button, Divider, Group, Text, useModal } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CURRENT_USER_ID, type Invitation } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import { useConfirm } from '../../../ConfirmModal/useConfirm';
import { SettingsSection } from '../../SettingsSection';
import type { SettingsFormType } from '../../types';
import { InvitationRow } from './InvitationRow';
import { InviteForm } from './InviteForm';
import { MemberRow } from './MemberRow';

export function TeamSection({ form, showId }: { form: SettingsFormType; showId: string }) {
  const { getSettings, updateSettings } = useAppState();
  const confirm = useConfirm();
  const inviteModal = useModal({ closeOnClickOutside: false, title: 'Invite a team member' });
  const saved = getSettings(showId);
  const members = form.useWatchValue('team.members');
  const isOwner = saved.members.some(
    (member) => member.id === CURRENT_USER_ID && member.role === 'owner'
  );

  const removeMember = async (index: number) => {
    const member = form.getValues().team.members[index];
    const confirmed = await confirm({
      title: `Remove ${member.name}?`,
      message: `${member.name} loses access to ${saved.title} once you save your changes.`,
      confirmLabel: 'Remove member',
      danger: true,
    });
    if (confirmed) {
      form.removeListItem('team.members', index);
    }
  };

  const setInvitations = (update: (invitations: Invitation[]) => Invitation[]) =>
    updateSettings(showId, (settings) => ({
      ...settings,
      invitations: update(settings.invitations),
    }));

  const openInvite = () =>
    inviteModal.open({
      children: (
        <InviteForm
          takenEmails={[
            ...saved.members.map((member) => member.email),
            ...saved.invitations.map((invitation) => invitation.email),
          ]}
          onInvite={(invitation) => {
            setInvitations((current) => [...current, invitation]);
            inviteModal.close();
            notifications.show({
              title: 'Invitation sent',
              message: `We emailed ${invitation.email}.`,
            });
          }}
        />
      ),
    });

  return (
    <SettingsSection
      id="team"
      title="Team"
      description="People who can publish episodes and manage the show. Editors manage episodes, admins also manage settings."
    >
      <div>
        {members.map((member, index) => (
          <Fragment key={member.id}>
            {index > 0 && <Divider />}
            <MemberRow
              form={form}
              index={index}
              member={member}
              canManage={isOwner && member.role !== 'owner'}
              onRemove={() => removeMember(index)}
            />
          </Fragment>
        ))}
      </div>

      {!isOwner && (
        <Text size="xs" mt="sm">
          Only the owner of the show can change roles and remove members.
        </Text>
      )}

      {saved.invitations.length > 0 && (
        <>
          <Text size="sm" fw={600} mt="lg">
            Pending invitations
          </Text>
          <div>
            {saved.invitations.map((invitation, index) => (
              <Fragment key={invitation.id}>
                {index > 0 && <Divider />}
                <InvitationRow
                  invitation={invitation}
                  onResend={() =>
                    notifications.show({
                      title: 'Invitation sent again',
                      message: `We emailed ${invitation.email}.`,
                    })
                  }
                  onRevoke={async () => {
                    const confirmed = await confirm({
                      title: 'Revoke invitation?',
                      message: `The link sent to ${invitation.email} stops working.`,
                      confirmLabel: 'Revoke invitation',
                      danger: true,
                    });
                    if (confirmed) {
                      setInvitations((current) =>
                        current.filter((item) => item.id !== invitation.id)
                      );
                    }
                  }}
                />
              </Fragment>
            ))}
          </div>
        </>
      )}

      <Group mt="lg">
        <Button variant="default" leftSection={<IconUserPlus size={16} />} onClick={openInvite}>
          Invite member
        </Button>
      </Group>
    </SettingsSection>
  );
}
