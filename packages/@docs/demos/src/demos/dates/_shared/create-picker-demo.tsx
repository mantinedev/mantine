import { MantineDemo } from '@mantinex/demo';

export function createPickerDemo(Component: React.FC<any>, label?: string) {
  const name = Component.displayName!.replace('@mantine/dates/', '');
  const inputProps = label ? { label, placeholder: label } : {};
  const inputCode = label ? `\n      label="${label}"\n      placeholder="${label}"` : '';

  return function getDemo(
    props: Record<string, unknown>,
    code: string,
    imports = '',
    maxWidth = label ? 400 : 280
  ): MantineDemo {
    return {
      type: 'code',
      centered: true,
      maxWidth,
      component: () => <Component {...inputProps} {...props} />,
      code: `
${imports}import { ${name} } from '@mantine/dates';

function Demo() {
  return (
    <${name}${inputCode}
      ${code}
    />
  );
}
`,
    };
  };
}
