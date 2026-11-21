import { Menu } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MenuStylesApi } from '@docs/styles-api';
import { previewPopoverProps } from '../../../shared/styles-api';
import { DemoMenuItems } from './_menu-items';

const code = `
import { Menu } from '@mantine/core';

function Demo() {
  return (
    <Menu{{props}} opened withArrow trapFocus={false}>
      {/* ... menu items */}
    </Menu>
  );
}
`;

function Demo(props: any) {
  return (
    <Menu {...props} {...previewPopoverProps} opened withArrow trapFocus={false}>
      <DemoMenuItems />
    </Menu>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: MenuStylesApi,
  selectors: ['dropdown', 'arrow', 'divider', 'label', 'item', 'itemLabel', 'itemSection'],
  component: Demo,
  code,
  centered: true,
  maxWidth: 240,
};
