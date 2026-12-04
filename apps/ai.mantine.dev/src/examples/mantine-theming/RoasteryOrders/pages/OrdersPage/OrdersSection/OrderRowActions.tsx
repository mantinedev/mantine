import { IconBan, IconCopy, IconDots, IconEye } from '@tabler/icons-react';
import { ActionIcon, Box, Menu } from '@mantine/core';
import type { Order } from '../../../data/types';
import { isOpen } from '../../../lib/orders';
import { useOrderUi } from '../../../state/OrderUiContext';
import { CONTROL_SIZE } from './grid-size';

export function OrderRowActions({ order }: { order: Order }) {
  const { openOrder, duplicateOrder, confirmCancel } = useOrderUi();

  return (
    // The row opens the order on click: keep clicks in the menu from reaching it
    <Box onClick={(event) => event.stopPropagation()}>
      <Menu position="bottom-end" width={200}>
        <Menu.Target>
          <ActionIcon
            variant="default"
            size={CONTROL_SIZE}
            aria-label={`Actions for order ${order.number}`}
          >
            <IconDots size={16} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<IconEye size={16} />} onClick={() => openOrder(order)}>
            View
          </Menu.Item>
          <Menu.Item leftSection={<IconCopy size={16} />} onClick={() => duplicateOrder(order)}>
            Duplicate
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item
            color="red"
            leftSection={<IconBan size={16} />}
            disabled={!isOpen(order.status)}
            onClick={() => confirmCancel(order)}
          >
            Cancel order
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Box>
  );
}
