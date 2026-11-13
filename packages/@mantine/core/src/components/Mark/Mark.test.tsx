import { render, screen, tests } from '@mantine-tests/core';
import { Mark, MarkProps, MarkStylesNames } from './Mark';

const defaultProps: MarkProps = {};

describe('@mantine/core/Mark', () => {
  it.each(['neutral', 'neutral.6'])('uses scheme-aware text contrast for %s', (color) => {
    render(<Mark color={color}>Highlight</Mark>);
    expect(screen.getByText('Highlight')).toHaveStyle({
      '--mark-color': 'var(--mantine-color-neutral-contrast)',
    });
  });

  tests.itSupportsSystemProps<MarkProps, MarkStylesNames>({
    component: Mark,
    props: defaultProps,
    varsResolver: true,
    children: true,
    displayName: '@mantine/core/Mark',
    stylesApiSelectors: ['root'],
  });
});
