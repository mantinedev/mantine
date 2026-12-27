import { UnstyledButtonProps, useProps } from '@mantine/core';

type NameProps = Pick<
  React.HTMLAttributes<HTMLElement>,
  'aria-label' | 'aria-labelledby' | 'title' | 'id'
>;

function hasOtherName(props?: NameProps) {
  return props?.['aria-labelledby'] !== undefined || props?.title !== undefined || !!props?.id;
}

export function getCalendarControlLabel(attributes: NameProps | undefined, fallback?: string) {
  return attributes?.['aria-label'] ?? (hasOtherName(attributes) ? undefined : fallback);
}

export function getNativeSelectLabels(locale: string) {
  const defaults = { month: 'Month', year: 'Year' };
  if (locale === 'en') {
    return defaults;
  }

  try {
    const names = new Intl.DisplayNames([locale, 'en'], {
      type: 'dateTimeField',
      fallback: 'none',
    });
    return {
      month: names.of('month') ?? defaults.month,
      year: names.of('year') ?? defaults.year,
    };
  } catch {
    return defaults;
  }
}

export function useCalendarPagerLabel(attributes?: NameProps) {
  const defaults = useProps<UnstyledButtonProps & NameProps, null>('UnstyledButton', null, {});
  const hasThemeName = [defaults, defaults.attributes?.root].some(
    (props) => props?.['aria-label'] !== undefined || hasOtherName(props)
  );

  return (fallback: string, content: React.ReactNode, props?: NameProps) =>
    getCalendarControlLabel(
      attributes,
      content || hasThemeName || hasOtherName(props) ? undefined : fallback
    );
}
