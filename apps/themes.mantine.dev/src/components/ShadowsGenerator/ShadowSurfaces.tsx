'use client';

import { SHADOW_SIZES, type ShadowSize } from '@/preview';
import classes from './ShadowsGenerator.module.css';

interface ShadowSurfacesProps {
  shadows: Record<ShadowSize, string>;
}

export function ShadowSurfaces({ shadows }: ShadowSurfacesProps) {
  return (
    <div className={classes.surface}>
      <div className={classes.tiles}>
        {SHADOW_SIZES.map((size) => (
          <div key={size} className={classes.tile} style={{ boxShadow: shadows[size] }}>
            {size}
          </div>
        ))}
      </div>
    </div>
  );
}
