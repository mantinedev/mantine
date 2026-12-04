import { IconCheck, IconCopy } from '@tabler/icons-react';
import { ActionIcon, CopyButton, Tooltip } from '@mantine/core';

interface CopyActionProps {
  value: string;
  label: string;
  size?: 'md' | 'lg' | 'input-sm';
}

export function CopyAction({ value, label, size = 'md' }: CopyActionProps) {
  return (
    <CopyButton value={value}>
      {({ copied, copy }) => (
        <Tooltip label={copied ? 'Copied' : 'Copy'} withArrow>
          <ActionIcon
            variant="default"
            size={size}
            onClick={copy}
            aria-label={copied ? 'Copied' : label}
          >
            {copied ? (
              <IconCheck size={16} color="var(--mantine-color-green-text)" />
            ) : (
              <IconCopy size={16} />
            )}
          </ActionIcon>
        </Tooltip>
      )}
    </CopyButton>
  );
}
