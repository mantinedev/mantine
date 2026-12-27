import { Box, BoxProps, ElementProps, useDirection } from '../../../core';
import { useRatingContext } from '../Rating.context';
import { StarSymbol } from '../StarSymbol/StarSymbol';

export interface RatingItemProps extends BoxProps, ElementProps<'input', 'value' | 'size'> {
  getSymbolLabel: ((value: number) => string) | undefined;
  emptyIcon?: React.ReactNode | ((value: number) => React.ReactNode);
  fullIcon?: React.ReactNode | ((value: number) => React.ReactNode);
  full: boolean;
  active: boolean;
  fractionValue: number;
  value: number;
  id: string;
  arrowPressed: React.RefObject<boolean>;
  onChange: (event: React.ChangeEvent<HTMLInputElement> | number) => void;
  onInputChange: (event: React.ChangeEvent<HTMLInputElement> | number) => void;
}

export function RatingItem({
  getSymbolLabel,
  emptyIcon,
  fullIcon,
  full,
  active,
  value,
  readOnly,
  disabled,
  fractionValue,
  color,
  id,
  onBlur,
  onChange,
  onInputChange,
  arrowPressed,
  style,
  ...others
}: RatingItemProps) {
  const ctx = useRatingContext();
  const _fullIcon = typeof fullIcon === 'function' ? fullIcon(value) : fullIcon;
  const _emptyIcon = typeof emptyIcon === 'function' ? emptyIcon(value) : emptyIcon;
  const { dir } = useDirection();
  const inputProps: React.ComponentProps<'input'> = ctx.getStyles('input');

  return (
    <>
      {!readOnly && (
        <input
          {...inputProps}
          onKeyDown={(event) => {
            arrowPressed.current = event.key.startsWith('Arrow');
            if (event.key === ' ') {
              event.preventDefault();
            }
            if (event.key === ' ' || event.key === 'Enter') {
              onChange(value);
            }
          }}
          onKeyUp={(event) => {
            arrowPressed.current = false;
            inputProps.onKeyUp?.(event);
          }}
          onClick={(event) => {
            inputProps.onClick?.(event);
            if (!event.defaultPrevented && !(arrowPressed.current && event.detail === 0)) {
              onChange(value);
            }
          }}
          id={id}
          type="radio"
          data-active={active || undefined}
          aria-label={getSymbolLabel?.(value)}
          value={value}
          onBlur={onBlur}
          onChange={onInputChange}
          disabled={disabled}
          {...others}
        />
      )}

      <Box
        component={readOnly ? 'div' : 'label'}
        {...ctx.getStyles('label')}
        data-read-only={readOnly || undefined}
        htmlFor={readOnly ? undefined : id}
        __vars={{
          '--rating-item-z-index': (fractionValue === 1 ? undefined : active ? 2 : 0)?.toString(),
        }}
      >
        <Box
          {...ctx.getStyles('symbolBody')}
          __vars={{
            '--rating-symbol-clip-path':
              fractionValue === 1
                ? undefined
                : dir === 'ltr'
                  ? `inset(0 ${active ? 100 - fractionValue * 100 : 100}% 0 0)`
                  : `inset(0 0 0 ${active ? 100 - fractionValue * 100 : 100}% )`,
          }}
        >
          {full
            ? _fullIcon || <StarSymbol type="full" />
            : _emptyIcon || <StarSymbol type="empty" />}
        </Box>
      </Box>
    </>
  );
}

RatingItem.displayName = '@mantine/core/RatingItem';
