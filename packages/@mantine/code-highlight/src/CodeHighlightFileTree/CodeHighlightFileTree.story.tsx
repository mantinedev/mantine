import { getCodeFileIcon } from '@mantinex/dev-icons';
import { CodeHighlightFileTree } from './CodeHighlightFileTree';

export default { title: 'CodeHighlightFileTree' };

const code = [
  {
    fileName: 'JobApplicationForm.tsx',
    language: 'tsx',
    code: `import { useForm } from '@mantine/form';\nimport { PersonalStep } from './steps/PersonalStep';\n\nexport function JobApplicationForm() {\n  const form = useForm({ mode: 'uncontrolled' });\n  return <PersonalStep form={form} />;\n}`,
  },
  {
    fileName: 'steps/PersonalStep.tsx',
    language: 'tsx',
    code: `export function PersonalStep() {\n  return <TextInput label="Name" />;\n}`,
  },
  {
    fileName: 'steps/AddressStep.tsx',
    language: 'tsx',
    code: `export function AddressStep() {\n  return <TextInput label="Street" />;\n}`,
  },
  {
    fileName: 'steps/nested/DeepStep.tsx',
    language: 'tsx',
    code: `export function DeepStep() {\n  return null;\n}`,
  },
  {
    fileName: 'types.ts',
    language: 'tsx',
    code: `export interface Values {\n  name: string;\n  street: string;\n}`,
  },
  {
    fileName: 'validation.ts',
    language: 'tsx',
    code: `export const validation = {\n  name: (value: string) => (value.length < 2 ? 'Too short' : null),\n};`,
  },
  {
    fileName: 'JobApplicationForm.module.css',
    language: 'scss',
    code: `.root {\n  padding: var(--mantine-spacing-md);\n}`,
  },
  {
    fileName: 'JobApplicationForm.test.tsx',
    language: 'tsx',
    code: `it('renders', () => {\n  render(<JobApplicationForm />);\n});`,
  },
];

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <CodeHighlightFileTree code={code} getFileIcon={getCodeFileIcon} radius="md" withBorder />
    </div>
  );
}
