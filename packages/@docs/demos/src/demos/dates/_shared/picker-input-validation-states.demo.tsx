import { getInputValidationDemo } from '../../../shared';

export function getPickerInputValidationStatesDemo(Component: React.FC<any>) {
  const name = Component.displayName!.replace('@mantine/dates/', '');
  const code = `
import { ${name} } from '@mantine/dates';

function Demo() {
  return (
    <${name}
      label="Start date"
      defaultValue="2026-06-15"
      {{props}}
    />
  );
}
`;

  return getInputValidationDemo({
    code,
    error: 'This date is unavailable',
    warning: 'Limited availability on this date',
    success: 'This date is available',
    render: (props) => <Component label="Start date" defaultValue="2026-06-15" {...props} />,
  });
}
