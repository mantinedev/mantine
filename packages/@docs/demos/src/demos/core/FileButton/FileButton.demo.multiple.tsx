import { useState } from 'react';
import { Button, FileButton, Group, List, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Button, FileButton, Group, List, Text } from '@mantine/core';

function Demo() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <Group justify="center">
        <FileButton onChange={setFiles} accept="image/png,image/jpeg" multiple>
          {(props) => <Button {...props}>Upload image</Button>}
        </FileButton>
      </Group>

      {files.length > 0 && (
        <>
          <Text size="sm" mt="sm">
            Picked files:
          </Text>
          <List size="sm">
            {files.map((file, index) => (
              <List.Item key={index}>{file.name}</List.Item>
            ))}
          </List>
        </>
      )}
    </>
  );
}
`;

function Demo() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <Group justify="center">
        <FileButton onChange={setFiles} accept="image/png,image/jpeg" multiple>
          {(props) => <Button {...props}>Upload image</Button>}
        </FileButton>
      </Group>

      {files.length > 0 && (
        <>
          <Text size="sm" mt="sm">
            Picked files:
          </Text>
          <List size="sm">
            {files.map((file, index) => (
              <List.Item key={index}>{file.name}</List.Item>
            ))}
          </List>
        </>
      )}
    </>
  );
}

export const multiple: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
