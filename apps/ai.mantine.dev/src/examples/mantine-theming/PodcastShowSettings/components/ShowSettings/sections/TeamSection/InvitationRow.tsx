'use client';

import { IconMail, IconSend, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Group, Text, Tooltip } from '@mantine/core';
import { ROLE_LABELS } from '../../../../lib/constants';
import { formatRelative } from '../../../../lib/format';
import type { Invitation } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import classes from './TeamRow.module.css';

interface InvitationRowProps {
  invitation: Invitation;
  onResend: () => void;
  onRevoke: () => void;
}

export function InvitationRow({ invitation, onResend, onRevoke }: InvitationRowProps) {
  const { now } = useAppState();

  return (
    <div className={classes.row}>
      <Avatar className={classes.avatar} aria-hidden>
        <IconMail size={18} />
      </Avatar>
      <div className={classes.texts}>
        <Text size="sm" className={classes.name} truncate>
          {invitation.email}
        </Text>
        <Text size="xs">Invited {formatRelative(invitation.sentAt, now)}</Text>
      </div>
      <div className={classes.meta} />
      <div className={classes.role}>
        <Badge variant="default" size="sm" className={classes.roleBadge}>
          {ROLE_LABELS[invitation.role]}
        </Badge>
      </div>
      <Tooltip.Group openDelay={300}>
        <Group gap={6} wrap="nowrap" className={classes.actions}>
          <Tooltip label="Send again">
            <ActionIcon
              variant="default"
              size="input-sm"
              aria-label={`Send the invitation to ${invitation.email} again`}
              onClick={onResend}
            >
              <IconSend size={16} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Revoke">
            <ActionIcon
              variant="default"
              size="input-sm"
              aria-label={`Revoke the invitation for ${invitation.email}`}
              onClick={onRevoke}
            >
              <IconTrash size={16} color="var(--mantine-color-red-text)" />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Tooltip.Group>
    </div>
  );
}
