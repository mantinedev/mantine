import { getMaskDigitCount } from '../format-phone-number/format-phone-number';
import { getDigits } from '../get-digits/get-digits';
import type { PhoneInputCountryData } from '../phone-data';

interface BuildRawValueOptions {
  canAutoDetect: boolean;
  international: boolean;
  selectedCountry: PhoneInputCountryData | null;
  normalizeNationalPrefix?: boolean;
  forceNationalPrefix?: boolean;
  preferSelectedCountry?: boolean;
  pastedWholeNumber?: boolean;
}

export function buildRawValue(inputValue: string, options: BuildRawValueOptions): string {
  const {
    canAutoDetect,
    international,
    selectedCountry,
    normalizeNationalPrefix = true,
    forceNationalPrefix = false,
    preferSelectedCountry = false,
    pastedWholeNumber = false,
  } = options;
  const raw = getDigits(inputValue);
  const digitsOnly = raw.replace(/^\+/, '');
  const startsWithDialCode =
    !!selectedCountry &&
    digitsOnly.startsWith(selectedCountry.dialCode) &&
    (raw.startsWith('+') ||
      selectedCountry.iso2 !== 'kz' ||
      digitsOnly.length > getMaskDigitCount(selectedCountry.format));
  const stripNationalPrefix = (digits: string) =>
    normalizeNationalPrefix &&
    selectedCountry?.nationalPrefix &&
    digits.startsWith(selectedCountry.nationalPrefix) &&
    (forceNationalPrefix ||
      selectedCountry.nationalPrefix === '0' ||
      digits.length > getMaskDigitCount(selectedCountry.format))
      ? digits.slice(selectedCountry.nationalPrefix.length)
      : digits;

  if (!international && selectedCountry && !(canAutoDetect && raw.startsWith('+'))) {
    const { dialCode, format } = selectedCountry;
    const includesDialCode =
      digitsOnly.startsWith(dialCode) &&
      (raw.startsWith('+') ||
        (pastedWholeNumber && digitsOnly.length === dialCode.length + getMaskDigitCount(format)));
    const nationalDigits = includesDialCode ? digitsOnly.slice(dialCode.length) : digitsOnly;
    return `+${dialCode}${stripNationalPrefix(nationalDigits)}`;
  }

  if (preferSelectedCountry && selectedCountry && !raw.startsWith('+')) {
    const nationalDigits =
      international && startsWithDialCode
        ? digitsOnly.slice(selectedCountry.dialCode.length)
        : digitsOnly;
    return `+${selectedCountry.dialCode}${stripNationalPrefix(nationalDigits)}`;
  }

  if (canAutoDetect || !selectedCountry) {
    if (selectedCountry?.nationalPrefix) {
      if (raw.startsWith(`+${selectedCountry.dialCode}`)) {
        return `+${selectedCountry.dialCode}${stripNationalPrefix(digitsOnly.slice(selectedCountry.dialCode.length))}`;
      }
      if (!raw.startsWith('+') && digitsOnly.startsWith(selectedCountry.nationalPrefix)) {
        return `+${selectedCountry.dialCode}${stripNationalPrefix(digitsOnly)}`;
      }
    }
    if (
      selectedCountry &&
      !raw.startsWith('+') &&
      digitsOnly.startsWith(selectedCountry.dialCode) &&
      !startsWithDialCode
    ) {
      return `+${selectedCountry.dialCode}${stripNationalPrefix(digitsOnly)}`;
    }
    return raw.startsWith('+') ? raw : `+${raw}`;
  }

  const nationalDigits = startsWithDialCode
    ? digitsOnly.slice(selectedCountry.dialCode.length)
    : digitsOnly;
  return `+${selectedCountry.dialCode}${stripNationalPrefix(nationalDigits)}`;
}
