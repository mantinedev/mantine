'use client';

import { useRef } from 'react';
import { Button, Group, Text, useModal } from '@mantine/core';

export interface ConfirmOptions {
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
}

export function useConfirm() {
  const resolver = useRef<((confirmed: boolean) => void) | null>(null);

  const settle = (confirmed: boolean) => {
    resolver.current?.(confirmed);
    resolver.current = null;
  };

  const modal = useModal({ onClose: () => settle(false) });

  return (options: ConfirmOptions) =>
    new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      modal.open({
        title: options.title,
        children: (
          <>
            <Text size="sm">{options.message}</Text>
            <Group justify="flex-end" mt="lg">
              <Button variant="default" onClick={modal.close}>
                {options.cancelLabel ?? 'Cancel'}
              </Button>
              <Button
                color={options.danger ? 'red' : undefined}
                data-autofocus
                onClick={() => {
                  settle(true);
                  modal.close();
                }}
              >
                {options.confirmLabel}
              </Button>
            </Group>
          </>
        ),
      });
    });
}
