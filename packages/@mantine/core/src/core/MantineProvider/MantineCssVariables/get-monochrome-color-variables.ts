export function getMonochromeColorVariables(name: string, colorScheme: 'light' | 'dark') {
  const color = 'var(--mantine-color-bright)';
  const light = colorScheme === 'light';

  return {
    [`--mantine-color-${name}-contrast`]: `var(--mantine-color-${light ? 'white' : 'black'})`,
    [`--mantine-color-${name}-text`]: color,
    [`--mantine-color-${name}-filled`]: color,
    [`--mantine-color-${name}-filled-hover`]: `color-mix(in srgb, ${color}, var(--mantine-color-body) 15%)`,
    [`--mantine-color-${name}-light`]: `color-mix(in srgb, ${color} ${light ? 8 : 12}%, transparent)`,
    [`--mantine-color-${name}-light-hover`]: `color-mix(in srgb, ${color} ${light ? 12 : 18}%, transparent)`,
    [`--mantine-color-${name}-light-color`]: color,
    [`--mantine-color-${name}-subtle-hover`]: `color-mix(in srgb, var(--mantine-color-${name}-light-hover) 50%, transparent)`,
    [`--mantine-color-${name}-subtle-color`]: color,
    [`--mantine-color-${name}-outline`]: color,
    [`--mantine-color-${name}-outline-hover`]: `color-mix(in srgb, ${color} ${light ? 8 : 12}%, transparent)`,
  };
}
