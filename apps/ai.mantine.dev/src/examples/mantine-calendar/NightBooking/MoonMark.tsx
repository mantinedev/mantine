interface MoonMarkProps {
  phase: number;
}

export function MoonMark({ phase }: MoonMarkProps) {
  const waxing = phase < 0.5;
  const moreThanHalf = phase > 0.25 && phase < 0.75;
  const terminator = Math.max(0.01, Math.abs(Math.cos(2 * Math.PI * phase)) * 5).toFixed(3);
  const lit = `M 6 1 A 5 5 0 0 ${waxing ? 1 : 0} 6 11 A ${terminator} 5 0 0 ${waxing === moreThanHalf ? 1 : 0} 6 1 Z`;

  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d={lit} fill="currentColor" />
    </svg>
  );
}
