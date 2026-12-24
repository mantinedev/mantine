import { JsonViewer } from '@mantine/code-highlight';
import { MantineDemo } from '@mantinex/demo';

const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const dataCode = `export const data = ${JSON.stringify(data)};`;

const maxDisplayLengthCode = `
import { JsonViewer } from '@mantine/code-highlight';
import { data } from './data';

function Demo() {
  return <JsonViewer value={data} maxDisplayLength={5} />;
}
`;

const groupArraysCode = `
import { JsonViewer } from '@mantine/code-highlight';
import { data } from './data';

function Demo() {
  return <JsonViewer value={data} groupArraysAfterLength={5} />;
}
`;

function MaxDisplayLengthDemo() {
  return <JsonViewer value={data} maxDisplayLength={5} />;
}

function GroupArraysDemo() {
  return <JsonViewer value={data} groupArraysAfterLength={5} />;
}

export const maxDisplayLength: MantineDemo = {
  type: 'code',
  component: MaxDisplayLengthDemo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code: maxDisplayLengthCode },
    { fileName: 'data.ts', language: 'tsx', code: dataCode },
  ],
};

export const groupArrays: MantineDemo = {
  type: 'code',
  component: GroupArraysDemo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code: groupArraysCode },
    { fileName: 'data.ts', language: 'tsx', code: dataCode },
  ],
};
