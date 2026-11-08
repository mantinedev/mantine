import { IconCheck, IconCopy } from '@tabler/icons-react';
import { Button, CopyButton, Surface, Text, Tooltip } from '@mantine/core';
import type { HOTELS } from '../../data/content';
import classes from './HotelCard.module.css';

interface HotelCardProps {
  hotel: (typeof HOTELS)[number];
}

export function HotelCard({ hotel }: HotelCardProps) {
  return (
    <Surface withBorder className={classes.root}>
      <div>
        <Text className={classes.name}>{hotel.name}</Text>
        <Text className={classes.walk}>{hotel.walk}</Text>
      </div>
      <Text className={classes.offer}>{hotel.offer}</Text>
      <CopyButton value={hotel.code} timeout={2000}>
        {({ copied, copy }) => (
          <Tooltip label={copied ? 'Copied' : 'Copy code'} opened={copied || undefined}>
            <Button
              variant="default"
              fullWidth
              justify="space-between"
              className={classes.code}
              onClick={copy}
              rightSection={
                copied ? (
                  <IconCheck size={18} stroke={2} color="var(--mantine-color-green-text)" />
                ) : (
                  <IconCopy size={18} stroke={1.8} />
                )
              }
              aria-label={
                copied ? `Discount code ${hotel.code} copied` : `Copy discount code ${hotel.code}`
              }
            >
              <span className={classes.codeText}>{hotel.code}</span>
            </Button>
          </Tooltip>
        )}
      </CopyButton>
    </Surface>
  );
}
