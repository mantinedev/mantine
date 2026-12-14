import { Flex, Menu } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MenuStylesApi } from '@docs/styles-api';
import { previewPopoverProps } from '../../../shared/styles-api';
import { DemoMenuItems } from './_menu-items';

const code = `
import { Menu } from '@mantine/core';

function Demo() {
  return (
    <Menu{{props}} position="left" opened withArrow trapFocus={false}>
      {/* ... menu items */}
    </Menu>
  );
}
`;

function Demo(props: any) {
  return (
    <Flex direction="row-reverse" align="center" gap="xs">
      <Menu
        {...props}
        {...previewPopoverProps}
        styles={{ dropdown: { ...previewPopoverProps.styles.dropdown, flex: 1, marginTop: 0 } }}
        position="left"
        opened
        withArrow
        trapFocus={false}
      >
        <DemoMenuItems />
      </Menu>
    </Flex>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: MenuStylesApi,
  selectors: ['dropdown', 'arrow', 'divider', 'label', 'item', 'itemLabel', 'itemSection'],
  component: Demo,
  code,
  centered: true,
  maxWidth: 375,
};
