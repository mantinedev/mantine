'use client';

import { IconTrash } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Select, Text } from '@mantine/core';
import { ASSIGNABLE_ROLES, ROLE_LABELS } from '../../../../lib/constants';
import { formatRelative } from '../../../../lib/format';
import { CURRENT_USER_ID, type Member } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import type { SettingsFormType } from '../../types';
import classes from './TeamRow.module.css';

interface MemberRowProps {
  form: SettingsFormType;
  index: number;
  member: Member;
  canManage: boolean;
  onRemove: () => void;
}

export function MemberRow({ form, index, member, canManage, onRemove }: MemberRowProps) {
  const { now } = useAppState();
  const isYou = member.id === CURRENT_USER_ID;

  return (
    <div className={classes.row}>
      <Avatar src={member.avatar} name={member.name} color="initials" className={classes.avatar} />
      <div className={classes.texts}>
        <Text size="sm" className={classes.name} truncate>
          {member.name}
          {isYou && ' (you)'}
        </Text>
        <Text size="xs" truncate>
          {member.email}
        </Text>
      </div>
      <Text size="xs" className={classes.meta}>
        {isYou ? 'Active now' : `Active ${formatRelative(member.lastActive, now)}`}
      </Text>
      <div className={classes.role}>
        {canManage ? (
          <Select
            aria-label={`Role of ${member.name}`}
            placeholder="Role"
            data={ASSIGNABLE_ROLES}
            allowDeselect={false}
            comboboxProps={{ width: 140, position: 'bottom-end' }}
            {...form.getInputProps(`team.members.${index}.role`)}
          />
        ) : (
          <Badge variant="default" size="sm" className={classes.roleBadge}>
            {ROLE_LABELS[member.role]}
          </Badge>
        )}
      </div>
      <div className={classes.actions}>
        {canManage && (
          <ActionIcon
            variant="default"
            size="input-sm"
            aria-label={`Remove ${member.name}`}
            onClick={onRemove}
          >
            <IconTrash size={16} color="var(--mantine-color-red-text)" />
          </ActionIcon>
        )}
      </div>
    </div>
  );
}
