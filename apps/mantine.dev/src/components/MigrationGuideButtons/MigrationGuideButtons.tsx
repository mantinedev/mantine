import { ArrowUpRightIcon, CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { Button, Group } from '@mantine/core';
import { CopyLabel } from '@/components/CopyLabel/CopyLabel';
import { useCopyMarkdown } from '@/hooks/use-copy-markdown';

export function MigrationGuideButtons({ href }: { href: string }) {
  const { copy, copied } = useCopyMarkdown(href);
  const CopyStateIcon = copied ? CheckIcon : CopyIcon;

  return (
    <Group gap="sm">
      <Button
        component="a"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        variant="default"
        rightSection={<ArrowUpRightIcon size={18} />}
      >
        Open migration guide
      </Button>
      <Button variant="default" onClick={copy} leftSection={<CopyStateIcon size={18} />}>
        <CopyLabel copied={copied}>Copy migration guide</CopyLabel>
      </Button>
    </Group>
  );
}
