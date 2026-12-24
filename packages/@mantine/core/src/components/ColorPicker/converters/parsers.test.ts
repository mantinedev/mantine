import { isColorValid, parseColor, parseHex, parseHexa } from './parsers';

describe('@mantine/core/ColorPicker/converters/parsers', () => {
  it('validates hsl colors', () => {
    expect(isColorValid('hsl(210, 50%, 40%)')).toBe(true);
    expect(isColorValid('hsl( 210 , 50.5%, 40%)')).toBe(true);
    expect(isColorValid('HSL(210, 50%, 40%)')).toBe(true);
  });

  it('does not treat strings that only contain an hsl color as valid', () => {
    expect(isColorValid('hsl(210, 50%, 40%)abc')).toBe(false);
    expect(isColorValid('abc hsl(210, 50%, 40%)')).toBe(false);
    expect(isColorValid('not a color: hsl(210, 50%, 40%);')).toBe(false);
  });

  it('does not parse strings that only contain an hsl color', () => {
    expect(parseColor('hsl(210, 50%, 40%)abc')).toStrictEqual({ h: 0, s: 0, v: 0, a: 1 });
  });

  it.each(['rgb', 'rgba'])('parses alpha of %s colors', (format) => {
    const red = { h: 0, s: 100, v: 100 };

    expect(parseColor(`${format}(255, 0, 0, .5)`)).toStrictEqual({ ...red, a: 0.5 });
    expect(parseColor(`${format}(255, 0, 0, 0.5)`)).toStrictEqual({ ...red, a: 0.5 });
    expect(parseColor(`${format}(255, 0, 0, 50%)`)).toStrictEqual({ ...red, a: 0.5 });
    expect(parseColor(`${format}(255, 0, 0)`)).toStrictEqual({ ...red, a: 1 });
    expect(isColorValid(`${format}(255, 0, 0, .5)`)).toBe(true);
    expect(isColorValid(`${format}(255, 0, 0, 50%)`)).toBe(true);
    expect(isColorValid(`${format}(255, 0, 0, )`)).toBe(false);
    expect(isColorValid(`${format}(255, 0, 0, .)`)).toBe(false);
  });

  it('parses alpha of hsla colors', () => {
    const red = { h: 0, s: 100, v: 100 };

    expect(parseColor('hsla(0, 100%, 50%, .5)')).toStrictEqual({ ...red, a: 0.5 });
    expect(parseColor('hsla(0, 100%, 50%, 50%)')).toStrictEqual({ ...red, a: 0.5 });
    expect(isColorValid('hsla(0, 100%, 50%, 50%)')).toBe(true);
    expect(isColorValid('hsla(0, 100%, 50%, )')).toBe(false);
  });

  it('distinguishably parses nearly identical 24bit hex colors', () => {
    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#123457'));
    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#123455'));

    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#123556'));
    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#123356'));

    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#133456'));
    expect(parseHex('#123456')).not.toStrictEqual(parseHex('#113456'));
  });

  it('distinguishably parses nearly identical 32bit hex colors', () => {
    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12345679'));
    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12345677'));

    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12345778'));
    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12345578'));

    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12355678'));
    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#12335678'));

    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#13345678'));
    expect(parseHexa('#12345678')).not.toStrictEqual(parseHexa('#11345678'));
  });
});
