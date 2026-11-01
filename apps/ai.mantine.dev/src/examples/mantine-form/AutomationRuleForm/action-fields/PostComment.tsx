import { Textarea } from '@mantine/core';
import type { RuleForm } from '../types';

export function PostComment({ form, path }: { form: RuleForm; path: string }) {
  return (
    <Textarea
      label="Comment"
      placeholder="Write a comment; use {{issue.title}} or {{issue.assignee}}"
      autosize
      minRows={2}
      {...form.getInputProps(`${path}.body`)}
    />
  );
}
