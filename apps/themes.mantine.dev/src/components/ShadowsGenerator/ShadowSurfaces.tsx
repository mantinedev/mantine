'use client';

import { Text, UnstyledButton } from '@mantine/core';
import { SHADOW_SIZES, type ShadowSize } from '@/preview';
import classes from './ShadowsGenerator.module.css';

interface ShadowSurfacesProps {
  shadows: Record<ShadowSize, string>;
  customSizes: ShadowSize[];
  selected: ShadowSize;
  onSelect: (size: ShadowSize) => void;
}

export function ShadowSurfaces({ shadows, customSizes, selected, onSelect }: ShadowSurfacesProps) {
  return (
    <div className={classes.surfaces}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} className={classes.surface} data-scheme={scheme}>
          <Text size="xs" className={classes.surfaceLabel}>
            {scheme === 'light' ? 'Light color scheme' : 'Dark color scheme'}
          </Text>
          <div className={classes.tiles}>
            {SHADOW_SIZES.map((size) => (
              <UnstyledButton
                key={size}
                className={classes.tile}
                style={{ boxShadow: shadows[size] }}
                data-selected={size === selected || undefined}
                aria-pressed={size === selected}
                aria-label={`Edit ${size} shadow`}
                onClick={() => onSelect(size)}
              >
                <span className={classes.tileSize}>{size}</span>
                {customSizes.includes(size) && <span className={classes.tileMarker}>edited</span>}
              </UnstyledButton>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
