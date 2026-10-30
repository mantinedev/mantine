interface MoonIconProps {
  /** 0 = new moon, 0.5 = full moon */
  phase: number;
  size?: number;
}

export function MoonIcon({ phase, size = 12 }: MoonIconProps) {
  const r = 5;
  const terminator = Math.abs(Math.cos(2 * Math.PI * phase)) * r;
  const waxing = phase < 0.5;
  const gibbous = phase > 0.25 && phase < 0.75;
  // Lit limb (right when waxing, left when waning), then back along the terminator ellipse
  const limbSweep = waxing ? 1 : 0;
  const terminatorSweep = waxing === gibbous ? 1 : 0;
  const lit = `M 6 1 A ${r} ${r} 0 0 ${limbSweep} 6 11 A ${terminator} ${r} 0 0 ${terminatorSweep} 6 1 Z`;

  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r={r} fill="none" stroke="currentColor" strokeWidth="1" />
      <path d={lit} fill="currentColor" />
    </svg>
  );
}
