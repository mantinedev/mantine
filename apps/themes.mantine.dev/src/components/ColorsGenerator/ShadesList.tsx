'use client';

import cx from 'clsx';
import { Badge, Tooltip, UnstyledButton } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import type { Palette } from './palette';
import classes from './ColorsGenerator.module.css';

interface ShadesListProps {
  palette: Palette;
  displayInfo: boolean;
}

export function ShadesList({ palette, displayInfo }: ShadesListProps) {
  const clipboard = useClipboard({ timeout: 1200 });

  return (
    <div className={classes.shades}>
      {palette.shadeInfo.map((shade) => (
        <Tooltip
          key={shade.index}
          label={clipboard.copied ? 'Copied' : 'Copy'}
          position="top"
          withinPortal={false}
        >
          <UnstyledButton
            className={classes.swatch}
            style={{ backgroundColor: shade.hex }}
            data-base={shade.index === palette.baseColorIndex || undefined}
            data-text={shade.textColor}
            aria-label={`Shade ${shade.index}, ${shade.value}`}
            onClick={() => clipboard.copy(shade.value)}
          >
            {displayInfo && (
              <>
                <span className={cx(classes.swatchIndex, classes.info)}>
                  {shade.contrast === null ? (
                    <Badge component="span" size="xs" color="monochrome">
                      {shade.index}
                    </Badge>
                  ) : (
                    shade.index
                  )}
                </span>
                {shade.contrast !== null && (
                  <span className={cx(classes.swatchContrast, classes.info)}>
                    <span className={classes.swatchSample}>Aa</span>
                    <span>{shade.contrast.toFixed(1)}</span>
                  </span>
                )}
              </>
            )}
          </UnstyledButton>
        </Tooltip>
      ))}
    </div>
  );
}
