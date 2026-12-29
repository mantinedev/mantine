import { em, rem } from './rem';

describe('@mantine/units-converters/rem', () => {
  it('returns undefined if input is undefined', () => {
    expect(rem(undefined)).toBe(undefined);
  });

  it('handles 0 correctly', () => {
    expect(rem(0)).toBe('0rem');
    expect(rem('0')).toBe('0rem');
  });

  it('converts numbers to rem', () => {
    expect(rem(16)).toBe('calc(1rem * var(--mantine-scale))');
    expect(rem(-32)).toBe('calc(-2rem * var(--mantine-scale))');
  });

  it('converts string px to rems', () => {
    expect(rem('32px')).toBe('calc(2rem * var(--mantine-scale))');
  });

  it('does not scale rem values', () => {
    expect(rem('2rem')).toBe('2rem');
  });

  it('does not modify other values', () => {
    expect(rem('10%')).toBe('10%');
    expect(rem('5vh')).toBe('5vh');
  });

  it('does not modify scaled values', () => {
    expect(rem('calc(2rem * var(--mantine-scale))')).toBe('calc(2rem * var(--mantine-scale))');
  });

  it('does not modify calc, var, clamp and other functions', () => {
    expect(rem('calc(2rem + 10px)')).toBe('calc(2rem + 10px)');
    expect(rem('var(--mantine-size-xs)')).toBe('var(--mantine-size-xs)');
    expect(rem('clamp(10px, 2rem, 20px)')).toBe('clamp(10px, 2rem, 20px)');
  });

  it('converts values separated by space', () => {
    expect(rem('10px 5px')).toBe(
      'calc(0.625rem * var(--mantine-scale)) calc(0.3125rem * var(--mantine-scale))'
    );

    expect(rem('16px 0.5rem')).toBe('calc(1rem * var(--mantine-scale)) 0.5rem');

    expect(rem('16px solid var(--mantine-color-primary)')).toBe(
      'calc(1rem * var(--mantine-scale)) solid var(--mantine-color-primary)'
    );
  });

  it('converts all values in space separated string and leaves non px values untouched', () => {
    expect(rem('10px 5px 1rem 2em')).toBe(
      'calc(0.625rem * var(--mantine-scale)) calc(0.3125rem * var(--mantine-scale)) 1rem 2em'
    );

    expect(rem('1px solid red')).toBe('calc(0.0625rem * var(--mantine-scale)) solid red');
    expect(rem('1px 1px 5px rgba(0, 0, 0, 0.5)')).toBe('1px 1px 5px rgba(0, 0, 0, 0.5)');
    expect(rem('0 0 5px 10px rgba(0, 0, 0, 0.5)')).toBe('0 0 5px 10px rgba(0, 0, 0, 0.5)');
  });

  it('correctly transforms values that are part of CSS variables', () => {
    expect(rem('var(--mantine-size-xs) 16px')).toBe(
      'var(--mantine-size-xs) calc(1rem * var(--mantine-scale))'
    );
  });

  it('converts values outside of color functions only', () => {
    expect(rem('rgb(0, 0, 0)')).toBe('rgb(0, 0, 0)');
    expect(rem('1px solid RGBA(0, 0, 0, 0.1)')).toBe(
      'calc(0.0625rem * var(--mantine-scale)) solid RGBA(0, 0, 0, 0.1)'
    );
    expect(rem('0 5px rgb(0 0 0 / 10%), 0 5px oklch(0.7 0.1 200)')).toBe(
      '0rem calc(0.3125rem * var(--mantine-scale)) rgb(0 0 0 / 10%), 0rem calc(0.3125rem * var(--mantine-scale)) oklch(0.7 0.1 200)'
    );
    expect(rem('1px solid light-dark(rgb(0 0 0), rgb(255 255 255))')).toBe(
      'calc(0.0625rem * var(--mantine-scale)) solid light-dark(rgb(0 0 0), rgb(255 255 255))'
    );
    expect(rem('min(100vw - 20px, 500px)')).toBe(
      'min(100vw - calc(1.25rem * var(--mantine-scale)), 500px)'
    );
  });

  it('correctly transforms a list of coma separated values', () => {
    expect(rem('0 0, 0 4px, 4px -4px, -4px 0')).toBe(
      '0rem 0rem, 0rem calc(0.25rem * var(--mantine-scale)), calc(0.25rem * var(--mantine-scale)) calc(-0.25rem * var(--mantine-scale)), calc(-0.25rem * var(--mantine-scale)) 0rem'
    );
  });
});

describe('@mantine/units-converters/em', () => {
  it('converts numbers to em', () => {
    expect(em(0)).toBe('0em');
    expect(em(16)).toBe('1em');
    expect(em(-32)).toBe('-2em');
  });

  it('converts string px to ems', () => {
    expect(em('32px')).toBe('2em');
  });

  it('does not modify other values', () => {
    expect(em('2em')).toBe('2em');
    expect(em('10%')).toBe('10%');
    expect(em('5vh')).toBe('5vh');
  });
});
