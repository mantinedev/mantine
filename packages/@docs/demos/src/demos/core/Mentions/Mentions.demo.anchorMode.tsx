import { Mentions, MentionsProps } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

const users = [{ id: 'walter', display: 'Walter White' }, { id: 'jesse', display: 'Jesse Pinkman' }];

function Demo() {
  return (
    <Mentions
      {{props}}
      label="Comment"
      description="Click after @ to see suggestions"
      defaultValue="Assigned to @"
    >
      <Mentions.Mention trigger="@" data={users} />
    </Mentions>
  );
}
`;

const users = [
  { id: 'walter', display: 'Walter White' },
  { id: 'jesse', display: 'Jesse Pinkman' },
];

function Demo(props: MentionsProps) {
  return (
    <Mentions
      {...props}
      label="Comment"
      description="Click after @ to see suggestions"
      defaultValue="Assigned to @"
    >
      <Mentions.Mention trigger="@" data={users} />
    </Mentions>
  );
}

export const anchorMode: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
  minHeight: 260,
  controls: [
    {
      prop: 'anchorMode',
      type: 'segmented',
      data: ['caret', 'left'],
      initialValue: 'caret',
      libraryValue: 'caret',
    },
    {
      prop: 'suggestionsPlacement',
      type: 'segmented',
      data: ['below', 'above', 'auto'],
      initialValue: 'below',
      libraryValue: 'below',
    },
  ],
};
