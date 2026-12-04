import { Select } from '@mantine/core';
import { MEMBERS } from '../data';
import type { RuleForm } from '../types';

export function AssignMember({ form, path }: { form: RuleForm; path: string }) {
  return (
    <Select
      label="Member"
      placeholder="Choose member"
      data={MEMBERS}
      {...form.getInputProps(`${path}.memberId`)}
    />
  );
}
