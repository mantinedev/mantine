import { useMediaQuery } from '@mantine/hooks';

/** From this width the notes sit in the margin next to their line */
export const SIDENOTES_QUERY = '(min-width: 75em)';

export function useSidenotes() {
  return useMediaQuery(SIDENOTES_QUERY, false, { getInitialValueInEffect: false });
}
