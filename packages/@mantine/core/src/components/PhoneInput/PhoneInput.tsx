import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useDidUpdate, useId, useMergedRef, useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  ElementProps,
  Factory,
  factory,
  StylesApiProps,
  useMatches,
  UseMatchesInput,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '../../core';
import { Combobox, ComboboxProps, ComboboxVirtualizerProps, useCombobox } from '../Combobox';
import { OptionsStatus } from '../Combobox/OptionsDropdown/OptionsStatus';
import { VirtualDropdown, type VirtualRowProps } from '../Combobox/OptionsDropdown/VirtualDropdown';
import { useComboboxPress } from '../Combobox/use-combobox-target-props/use-combobox-press';
import type { DrawerProps } from '../Drawer';
import { __BaseInputProps, __InputStylesNames, InputVariant } from '../Input';
import { InputBase } from '../InputBase';
import { PopoverScrollArea } from '../Popover/PopoverScrollArea/PopoverScrollArea';
import { UnstyledButton } from '../UnstyledButton';
import { buildRawValue } from './build-raw-value/build-raw-value';
import { computeCursorPosition } from './compute-cursor-position/compute-cursor-position';
import { CountryOptionContent } from './CountryOptionContent';
import {
  clampToMask,
  formatPhoneNumber,
  getMaskDigitCount,
} from './format-phone-number/format-phone-number';
import { filterCountries, getCountries } from './get-countries/get-countries';
import { getDigits } from './get-digits/get-digits';
import { guessCountry, matchesAreaCode } from './guess-country/guess-country';
import { parsePhoneValue } from './parse-phone-value/parse-phone-value';
import { ALL_COUNTRIES, PhoneInputCountryData } from './phone-data';
import { PhoneInputDrawer } from './PhoneInputDrawer';
import { PhoneInputGlobeIcon } from './PhoneInputGlobeIcon';
import classes from './PhoneInput.module.css';

export type PhoneInputStylesNames =
  | __InputStylesNames
  | 'countryButton'
  | 'countryButtonFlag'
  | 'countryButtonCode'
  | 'dropdown'
  | 'search'
  | 'countryOption'
  | 'optionDialCode'
  | 'optionName'
  | 'divider';

export interface PhoneInputChangeDetails {
  /** Formatted display string, e.g. "+1 (202) 555-1234" */
  formattedValue: string;
  /** Country data for the currently selected country, null when no country is selected */
  country: PhoneInputCountryData | null;
  /** Extension digits when `withExtension` is enabled, empty string when no extension is entered */
  extension?: string;
}

export interface PhoneInputProps
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<PhoneInputFactory>,
    ElementProps<'input', 'onChange' | 'size' | 'value' | 'defaultValue'> {
  /** Controlled value in `valueFormat`, with an optional "x1234" suffix when `withExtension` is enabled @category state */
  value?: string;

  /** Uncontrolled default value @category state */
  defaultValue?: string;

  /** Called when value changes @category state */
  onChange?: (rawValue: string, details: PhoneInputChangeDetails) => void;

  /** Whether `value`, `defaultValue` and `onChange` include the international dial code @default 'international' @category state */
  valueFormat?: 'international' | 'national';

  /** Default country ISO2 code, e.g. "us" @category state */
  defaultCountry?: string;

  /** Countries pinned to top of dropdown with separator, ISO2 codes @category appearance */
  preferredCountries?: string[];

  /** Only show these countries, ISO2 codes @category appearance */
  onlyCountries?: string[];

  /** Hide these countries, ISO2 codes @category appearance */
  excludeCountries?: string[];

  /** Called when selected country changes @category state */
  onCountryChange?: (country: PhoneInputCountryData) => void;

  /** Selects a country by ISO2 code when multiple countries share the detected dial code; return undefined to use the default area-code and priority detection @category behavior */
  resolveCountry?: (rawValue: string, countries: PhoneInputCountryData[]) => string | undefined;

  /** Enable search in country dropdown @default true @category behavior */
  searchable?: boolean;

  /** Show +dialCode in input @default true @category appearance */
  international?: boolean;

  /** Allow a phone extension separated by "x", e.g. "+12025551234x1234" @default false @category behavior */
  withExtension?: boolean;

  /** Auto-detect country from typed dial code digits @default false @category behavior */
  withCountryAutoDetect?: boolean;

  /** Handling of national trunk prefixes: 'auto' preserves ambiguous typed digits, 'strip' removes a typed prefix, 'preserve' disables prefix removal (the mask still applies) @default 'auto' @category behavior */
  nationalPrefixBehavior?: 'auto' | 'strip' | 'preserve';

  /** Custom flag renderer for country selector button and dropdown options, receives null when no country is selected @category appearance */
  renderFlag?: (country: PhoneInputCountryData | null) => React.ReactNode;

  /** Custom renderer for country dropdown options @category appearance */
  renderCountryOption?: (country: PhoneInputCountryData) => React.ReactNode;

  /** Maximum height of the country list in the popover @default 250 @category appearance */
  maxDropdownHeight?: number | string;

  /** Component that renders visible countries and manages scrolling in place of the dropdown ScrollArea @category behavior */
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;

  /** Controlled dropdown opened state @category state */
  dropdownOpened?: boolean;

  /** Country picker type, can be set per breakpoint @default { base: 'drawer', sm: 'popover' } @category behavior */
  dropdownType?: 'drawer' | 'popover' | UseMatchesInput<'drawer' | 'popover'>;

  /** Props passed down to the country picker `Drawer` */
  drawerProps?: Partial<Omit<DrawerProps, 'children' | 'opened'>>;

  /** Props passed down to the underlying Combobox component */
  comboboxProps?: ComboboxProps;

  /** Called when dropdown opens @category state */
  onDropdownOpen?: () => void;

  /** Called when dropdown closes @category state */
  onDropdownClose?: () => void;

  /** `behavior` passed down to `element.scrollIntoView` when options are scrolled into view with keyboard navigation @default 'instant' @category behavior */
  scrollBehavior?: ScrollBehavior;

  /** Display chevron in the country button @default false @category appearance */
  withChevron?: boolean;

  /** Message displayed when no countries match the search query @category appearance */
  nothingFoundMessage?: React.ReactNode;

  /** Placeholder of the search input in the dropdown @default 'Search countries' */
  searchPlaceholder?: string;

  /** Drawer title and `aria-label` of the country button when no country is selected @default 'Select country' */
  selectCountryLabel?: string;

  /** Returns a localized country name, used as the country button `aria-label` and matched in search in addition to the English name */
  getCountryLabel?: (country: PhoneInputCountryData) => string;
}

export type PhoneInputFactory = Factory<{
  props: PhoneInputProps;
  ref: HTMLInputElement;
  stylesNames: PhoneInputStylesNames;
  variant: InputVariant;
}>;

const leftSectionWidth: Record<string, number> = {
  xs: 42,
  sm: 42,
  md: 50,
  lg: 54,
  xl: 58,
};

const defaultProps = {
  size: 'sm',
  searchable: true,
  international: true,
  valueFormat: 'international',
  nationalPrefixBehavior: 'auto',
  maxDropdownHeight: 250,
  dropdownType: { base: 'drawer', sm: 'popover' },
  searchPlaceholder: 'Search countries',
  selectCountryLabel: 'Select country',
} satisfies Partial<PhoneInputProps>;

export const PhoneInput = factory<PhoneInputFactory>((_props) => {
  const props = useProps('PhoneInput', defaultProps, _props);
  const {
    classNames,
    styles,
    unstyled,
    vars,
    value,
    defaultValue,
    onChange,
    valueFormat,
    defaultCountry,
    preferredCountries,
    onlyCountries,
    excludeCountries,
    onCountryChange,
    resolveCountry,
    searchable,
    international,
    withExtension,
    withCountryAutoDetect,
    nationalPrefixBehavior,
    renderFlag,
    renderCountryOption,
    readOnly,
    disabled,
    size,
    error,
    attributes,
    maxDropdownHeight,
    virtualizer,
    dropdownOpened,
    dropdownType,
    drawerProps,
    comboboxProps,
    onDropdownOpen,
    onDropdownClose,
    scrollBehavior,
    withChevron,
    nothingFoundMessage,
    searchPlaceholder,
    selectCountryLabel,
    getCountryLabel,
    autoComplete,
    onKeyDown,
    onPaste,
    ref,
    ...others
  } = props;

  const getStyles = useStyles<PhoneInputFactory>({
    name: 'PhoneInput',
    props,
    classes,
    classNames,
    styles,
    unstyled,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<PhoneInputFactory>({
    classNames,
    styles,
    props,
  });

  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = useMergedRef(ref, internalRef);
  const countryButtonRef = useRef<HTMLButtonElement>(null);
  const drawerId = useId(drawerProps?.id);
  const listId = useId();
  const isDrawer =
    useMatches(typeof dropdownType === 'object' ? dropdownType : { base: dropdownType }) ===
    'drawer';
  const countryLockedRef = useRef(false);
  const nationalPrefixConsumedRef = useRef(false);
  const nationalPrefixAmbiguousRef = useRef(false);
  const userEnteredDialCodeRef = useRef(false);
  const pasteReplacesInputRef = useRef(false);
  const lastEmittedValueRef = useRef<string | undefined>(undefined);
  const lastEmittedResolverRef = useRef(resolveCountry);
  const lastEmittedDetectedCountryRef = useRef<string | undefined>(undefined);

  const { countries: filteredCountries, preferredList } = useMemo(
    () =>
      getCountries(ALL_COUNTRIES, {
        onlyCountries,
        excludeCountries,
        preferredCountries,
      }),
    [onlyCountries, excludeCountries, preferredCountries]
  );

  const findCountryByIso2 = useCallback(
    (iso2: string) => filteredCountries.find((c) => c.iso2 === iso2.toLowerCase()),
    [filteredCountries]
  );

  const detectCountry = useCallback(
    (rawValue: string) => {
      const { phoneNumber } = parsePhoneValue(rawValue, withExtension);
      const detected = guessCountry(phoneNumber, filteredCountries);
      if (!detected || !resolveCountry) {
        return { country: detected, resolvedByCallback: false };
      }

      const candidates = filteredCountries.filter(
        (country) => country.dialCode === detected.dialCode
      );
      if (candidates.length < 2) {
        return { country: detected, resolvedByCallback: false };
      }

      const iso2 = resolveCountry(phoneNumber, candidates);
      const resolved = candidates.find((country) => country.iso2 === iso2?.toLowerCase());
      return { country: resolved ?? detected, resolvedByCallback: !!resolved };
    },
    [filteredCountries, resolveCountry, withExtension]
  );

  const initialValue = value ?? defaultValue;
  const national = valueFormat === 'national';
  const initialDetection = initialValue && !national ? detectCountry(initialValue) : undefined;
  const inferredFromValue = initialDetection?.country;
  const defaultCountryData = defaultCountry ? findCountryByIso2(defaultCountry) : undefined;
  const initialCountry = inferredFromValue || defaultCountryData || null;

  const [selectedCountry, setSelectedCountry] = useState<PhoneInputCountryData | null>(
    initialCountry
  );
  const countryResolvedByCallbackRef = useRef(initialDetection?.resolvedByCallback ?? false);
  const [search, setSearch] = useState('');
  const [navigatingFromInput, setNavigatingFromInput] = useState(false);

  const [storedValue, setValue, controlled] = useUncontrolled({
    value,
    defaultValue,
    finalValue: !national && initialCountry && international ? `+${initialCountry.dialCode}` : '',
    onChange,
  });
  const [dialCodeDraft, setDialCodeDraft] = useState(
    national && initialValue === undefined && international && initialCountry
      ? `+${initialCountry.dialCode}`
      : ''
  );
  if (dialCodeDraft && (storedValue || !national)) {
    setDialCodeDraft('');
  }
  const _value = national
    ? storedValue && selectedCountry
      ? `+${selectedCountry.dialCode}${storedValue}`
      : storedValue || dialCodeDraft
    : storedValue;
  const { phoneNumber: phoneValue, extension } = parsePhoneValue(_value, withExtension);

  const formatValue = (rawValue: string, country: PhoneInputCountryData | null) => {
    const { phoneNumber, extension: phoneExtension } = parsePhoneValue(rawValue, withExtension);
    const formatted =
      phoneNumber === '+' ? '+' : country ? formatPhoneNumber(phoneNumber, country) : phoneNumber;
    return phoneExtension === undefined ? formatted : `${formatted.trimEnd()} x${phoneExtension}`;
  };

  const closedWithKeyboard = useRef(false);
  const pendingSelection = useRef<{ country: PhoneInputCountryData; rawValue: string } | null>(
    null
  );
  const store = useCombobox({
    opened: dropdownOpened && !disabled && !readOnly,
    scrollBehavior,
    onDropdownOpen: () => onDropdownOpen?.(),
    onDropdownClose: (source) => {
      closedWithKeyboard.current = source === 'keyboard';
      onDropdownClose?.();
    },
  });
  const countryButtonProps = useComboboxPress<HTMLButtonElement>({
    store,
    targetType: 'button',
    toggleOnPress: true,
    disabled:
      disabled || readOnly || comboboxProps?.readOnly || (!isDrawer && comboboxProps?.disabled),
  });
  const activeOptionId = useSyncExternalStore(
    store.subscribeToSelectedOptionId,
    searchable && !navigatingFromInput ? () => null : store.getSelectedOptionId,
    () => null
  );

  useDidUpdate(() => {
    if (disabled || readOnly) {
      store.closeDropdown();
    }
  }, [disabled, readOnly]);

  useDidUpdate(() => {
    if (!store.dropdownOpened) {
      setSearch('');
      setNavigatingFromInput(false);
      store.resetSelectedOption();
      const button = countryButtonRef.current;
      const doc = button?.ownerDocument;
      if (pendingSelection.current) {
        focusInputAfterDialCode(
          pendingSelection.current.country,
          pendingSelection.current.rawValue
        );
        pendingSelection.current = null;
      } else if (
        isDrawer
          ? drawerProps?.returnFocus !== false &&
            doc &&
            (doc.activeElement === doc.body ||
              doc.getElementById(drawerId)?.contains(doc.activeElement))
          : closedWithKeyboard.current
      ) {
        button?.focus({ preventScroll: true });
      }
      closedWithKeyboard.current = false;
    }
  }, [store.dropdownOpened]);

  const selectedOptionIndex = store.getSelectedOptionIndex();
  useDidUpdate(() => {
    if (!store.dropdownOpened) {
      return;
    }

    if (!isDrawer) {
      if (searchable) {
        store.focusSearchInput();
      } else {
        store.focusTarget();
      }
    }

    if (selectedOptionIndex !== -1) {
      const timeout = window.setTimeout(() => {
        store.selectOption(selectedOptionIndex);
      }, 0);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [isDrawer, store.dropdownOpened]);

  const isDetectedCountryDifferent = (
    detected: PhoneInputCountryData,
    current: PhoneInputCountryData | null,
    rawValue: string,
    resolvedByCallback = false
  ) =>
    detected.iso2 !== current?.iso2 &&
    (detected.dialCode !== current?.dialCode ||
      matchesAreaCode(detected, parsePhoneValue(rawValue, withExtension).phoneNumber) ||
      resolvedByCallback ||
      countryResolvedByCallbackRef.current);

  const controlledValue = controlled ? storedValue : undefined;

  useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== lastEmittedValueRef.current) {
      userEnteredDialCodeRef.current = false;
      nationalPrefixConsumedRef.current = false;
      nationalPrefixAmbiguousRef.current = false;
    }

    const isOwnEcho =
      !national &&
      controlledValue !== undefined &&
      controlledValue === lastEmittedValueRef.current &&
      (countryLockedRef.current ||
        resolveCountry === lastEmittedResolverRef.current ||
        detectCountry(controlledValue).country?.iso2 === lastEmittedDetectedCountryRef.current);
    const { country: detected, resolvedByCallback } =
      controlledValue && !national && !isOwnEcho
        ? detectCountry(controlledValue)
        : { country: undefined, resolvedByCallback: false };

    if (detected) {
      if (
        isDetectedCountryDifferent(
          detected,
          selectedCountry,
          controlledValue ?? '',
          resolvedByCallback
        )
      ) {
        countryResolvedByCallbackRef.current = resolvedByCallback;
        setSelectedCountry(detected);
        onCountryChange?.(detected);
      } else if (detected.iso2 === selectedCountry?.iso2) {
        countryResolvedByCallbackRef.current = resolvedByCallback;
      }
      return;
    }

    if (selectedCountry && !filteredCountries.find((c) => c.iso2 === selectedCountry.iso2)) {
      const fallback = filteredCountries[0] || null;
      countryResolvedByCallbackRef.current = false;
      setSelectedCountry(fallback);
      if (fallback) {
        onCountryChange?.(fallback);
      }
    }
  }, [controlledValue, filteredCountries, detectCountry, national]);

  useEffect(() => {
    if (store.dropdownOpened) {
      store.selectFirstOption();
    }
  }, [search]);

  const toDisplayValue = (formatted: string, country: PhoneInputCountryData | null) =>
    international || !country ? formatted : formatted.replace(`+${country.dialCode} `, '');

  const focusInputAfterDialCode = useCallback(
    (country: PhoneInputCountryData, rawValue: string) => {
      requestAnimationFrame(() => {
        const input = internalRef.current;
        if (!input) {
          return;
        }
        input.focus();
        if (!international) {
          input.setSelectionRange(0, 0);
          return;
        }
        const formatted = formatPhoneNumber(rawValue, country);
        const dialCodePrefix = `+${country.dialCode} `;
        const cursorPos = formatted.startsWith(dialCodePrefix)
          ? dialCodePrefix.length
          : formatted.length;
        input.setSelectionRange(cursorPos, cursorPos);
      });
    },
    [international]
  );

  const emitChange = (rawValue: string, details: PhoneInputChangeDetails) => {
    let nextValue = rawValue;
    if (national) {
      const prefix = details.country && `+${details.country.dialCode}`;
      nextValue =
        prefix && rawValue.startsWith(prefix)
          ? rawValue.slice(prefix.length)
          : rawValue.startsWith('+')
            ? ''
            : rawValue;
      setDialCodeDraft(nextValue ? '' : rawValue);
    }

    lastEmittedValueRef.current = nextValue;
    lastEmittedResolverRef.current = resolveCountry;
    lastEmittedDetectedCountryRef.current = national
      ? undefined
      : detectCountry(rawValue).country?.iso2;
    setValue(
      nextValue,
      withExtension
        ? { ...details, extension: parsePhoneValue(rawValue, true).extension ?? '' }
        : details
    );
  };

  const handleValueChange = (rawValue: string, country: PhoneInputCountryData | null) => {
    const formattedValue = formatValue(rawValue, country);
    emitChange(rawValue, { formattedValue, country });
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const nativeEvent = event.nativeEvent as InputEvent;
    const pastedWholeNumber =
      nativeEvent.inputType === 'insertFromPaste' &&
      (pasteReplacesInputRef.current || nativeEvent.data === input.value);
    pasteReplacesInputRef.current = false;
    const restartIndex = Math.max(input.value.lastIndexOf('+'), 0);
    const inputValue = input.value.slice(restartIndex);
    const { phoneNumber: inputNumber, extension: inputExtension } = parsePhoneValue(
      inputValue,
      withExtension
    );
    const cursorPos = Math.max((input.selectionStart ?? input.value.length) - restartIndex, 0);
    const digitsOnly = getDigits(inputNumber).replace(/^\+/, '');
    const hasPlus = inputNumber.includes('+');
    const autoDetectEnabled = withCountryAutoDetect || !selectedCountry;
    const canAutoDetect = autoDetectEnabled && !countryLockedRef.current;

    if (!digitsOnly) {
      nationalPrefixConsumedRef.current = false;
      nationalPrefixAmbiguousRef.current = false;
      userEnteredDialCodeRef.current = hasPlus;
      if (withCountryAutoDetect || !selectedCountry) {
        countryLockedRef.current = false;
      }

      if (hasPlus) {
        emitChange('+', { formattedValue: '+', country: selectedCountry });
        requestAnimationFrame(() => {
          input.setSelectionRange(1, 1);
        });
      } else {
        handleValueChange('', selectedCountry);
      }
      return;
    }

    const typedRaw = getDigits(inputNumber);
    const hasInternationalPrefix = typedRaw.startsWith('+');
    const nationalWithoutCountry = national && !selectedCountry && !hasInternationalPrefix;
    const typedCountry =
      selectedCountry && hasInternationalPrefix && (countryLockedRef.current || !autoDetectEnabled)
        ? detectCountry(typedRaw).country
        : undefined;
    const dialCodeChanged = !!typedCountry && typedCountry.dialCode !== selectedCountry?.dialCode;
    const dialCodeIncomplete = hasInternationalPrefix && !canAutoDetect && !typedCountry;
    const detectNow = canAutoDetect || dialCodeChanged || dialCodeIncomplete;

    if (dialCodeChanged) {
      countryLockedRef.current = false;
    }

    const preferSelectedCountry = !!selectedCountry && !hasInternationalPrefix;

    const nationalDigits =
      international && typedRaw.startsWith(`+${selectedCountry?.dialCode}`)
        ? typedRaw.slice((selectedCountry?.dialCode.length ?? 0) + 1)
        : typedRaw.replace(/^\+/, '');
    const hasNationalPrefix =
      !!selectedCountry?.nationalPrefix &&
      nationalDigits.startsWith(selectedCountry.nationalPrefix);
    const previousDisplay = selectedCountry
      ? toDisplayValue(formatPhoneNumber(phoneValue, selectedCountry), selectedCountry)
      : phoneValue;
    const addedLength = inputNumber.length - previousDisplay.length;
    const isInsertion =
      addedLength > 0 &&
      Array.from({ length: previousDisplay.length + 1 }, (_, index) => index).some(
        (index) =>
          inputNumber.slice(0, index) + inputNumber.slice(index + addedLength) === previousDisplay
      );
    const replacesValue =
      !inputNumber.startsWith(previousDisplay) &&
      !previousDisplay.startsWith(inputNumber) &&
      !isInsertion;
    if (!previousDisplay || replacesValue || restartIndex > 0 || phoneValue === '+') {
      userEnteredDialCodeRef.current = hasInternationalPrefix;
    }

    if (!hasNationalPrefix || replacesValue || restartIndex > 0 || userEnteredDialCodeRef.current) {
      nationalPrefixAmbiguousRef.current = false;
    }
    if (
      hasNationalPrefix &&
      phoneValue === `+${selectedCountry.dialCode}` &&
      !userEnteredDialCodeRef.current
    ) {
      nationalPrefixAmbiguousRef.current = true;
    }

    const forceNationalPrefix =
      (nationalPrefixBehavior === 'strip' ||
        (nationalPrefixBehavior === 'auto' && international && !hasInternationalPrefix)) &&
      hasNationalPrefix &&
      !userEnteredDialCodeRef.current &&
      !nationalPrefixConsumedRef.current &&
      (!phoneValue ||
        phoneValue === `+${selectedCountry.dialCode}` ||
        (replacesValue &&
          (nationalDigits.length === selectedCountry.nationalPrefix?.length ||
            inputNumber[0] !== previousDisplay[0]))) &&
      (!hasInternationalPrefix || nationalDigits === selectedCountry.nationalPrefix);
    const normalizeNationalPrefix =
      nationalPrefixBehavior !== 'preserve' &&
      (!hasNationalPrefix ||
        selectedCountry.nationalPrefix === '0' ||
        forceNationalPrefix ||
        (nationalDigits.length > getMaskDigitCount(selectedCountry.format) &&
          (!phoneValue ||
            phoneValue === `+${selectedCountry.dialCode}` ||
            replacesValue ||
            nationalPrefixAmbiguousRef.current)));

    const fullRaw = buildRawValue(inputNumber, {
      canAutoDetect: detectNow,
      international,
      selectedCountry,
      normalizeNationalPrefix,
      forceNationalPrefix,
      preferSelectedCountry,
      pastedWholeNumber,
    });
    if (hasNationalPrefix && fullRaw !== `+${selectedCountry.dialCode}${nationalDigits}`) {
      nationalPrefixAmbiguousRef.current = false;
    }
    let country = selectedCountry;

    if (detectNow && !nationalWithoutCountry) {
      const { country: detected, resolvedByCallback } = detectCountry(fullRaw);
      if (
        detected &&
        isDetectedCountryDifferent(detected, selectedCountry, fullRaw, resolvedByCallback)
      ) {
        country = detected;
        countryResolvedByCallbackRef.current = resolvedByCallback;
        setSelectedCountry(detected);
        onCountryChange?.(detected);
      } else if (detected?.iso2 === country?.iso2) {
        countryResolvedByCallbackRef.current = resolvedByCallback;
      }
    }

    const newRaw = nationalWithoutCountry ? digitsOnly : clampToMask(fullRaw, country);
    if (international && !hasInternationalPrefix && fullRaw === `+${typedRaw}`) {
      userEnteredDialCodeRef.current = true;
    }

    nationalPrefixConsumedRef.current = forceNationalPrefix && newRaw === `+${country?.dialCode}`;
    const newValue = inputExtension === undefined ? newRaw : `${newRaw}x${inputExtension}`;
    const newFormatted = formatValue(newValue, country);
    const formattedNumber = country ? formatPhoneNumber(newRaw, country) : newRaw;
    const newDisplayRaw =
      international || !country ? newRaw : newRaw.slice(country.dialCode.length + 1);
    const extensionIndex = inputExtension === undefined ? -1 : inputValue.search(/x/i);
    const newCursor =
      inputExtension !== undefined && cursorPos > extensionIndex
        ? toDisplayValue(newFormatted, country).length -
          inputExtension.length +
          inputValue.slice(extensionIndex + 1, cursorPos).replace(/\D/g, '').length
        : computeCursorPosition(
            inputNumber,
            Math.min(cursorPos, inputNumber.length),
            newDisplayRaw,
            toDisplayValue(formattedNumber, country),
            nativeEvent.inputType?.startsWith('delete')
          );

    emitChange(newValue, { formattedValue: newFormatted, country });

    requestAnimationFrame(() => {
      input.setSelectionRange(newCursor, newCursor);
    });
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);

    if (readOnly || event.defaultPrevented || event.nativeEvent.isComposing) {
      return;
    }

    const input = event.currentTarget;
    const cursor = input.selectionStart;
    if (
      cursor !== null &&
      cursor === input.selectionEnd &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey
    ) {
      if (event.key === 'Backspace' && cursor > 0) {
        let start = cursor - 1;
        while (start > 0 && !/[\d+x]/i.test(input.value[start])) {
          start--;
        }
        input.setSelectionRange(start, cursor);
      } else if (event.key === 'Delete' && cursor < input.value.length) {
        let start = cursor;
        while (start < input.value.length && !/[\dx]/i.test(input.value[start])) {
          start++;
        }
        if (start < input.value.length) {
          input.setSelectionRange(start, start + 1);
        } else if (input.value !== '+') {
          event.preventDefault();
        }
      }
    }

    if (store.dropdownOpened && !isDrawer) {
      if (searchable && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        setNavigatingFromInput(true);
      }
      handlePickerKeyDown(event);
    }
  };

  const handlePickerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      store.selectNextOption();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      store.selectPreviousOption();
    } else if (event.key === 'Enter' && store.getSelectedOptionIndex() !== -1) {
      event.preventDefault();
      store.clickSelectedOption();
    } else if (event.key === 'Escape' && !isDrawer) {
      store.closeDropdown('keyboard');
    }
  };

  const handleCountrySelect = (iso2: string) => {
    if (!store.isDropdownOpened()) {
      return;
    }

    const country = findCountryByIso2(iso2);
    if (!country) {
      return;
    }

    countryLockedRef.current = true;
    countryResolvedByCallbackRef.current = false;
    nationalPrefixConsumedRef.current = false;
    nationalPrefixAmbiguousRef.current = false;
    userEnteredDialCodeRef.current = false;
    setSelectedCountry(country);
    onCountryChange?.(country);

    const currentDigits = phoneValue.replace(/\D/g, '');
    const oldDialCode = selectedCountry?.dialCode;
    let newRaw: string;

    if (oldDialCode && currentDigits.startsWith(oldDialCode)) {
      newRaw = `+${country.dialCode}${currentDigits.slice(oldDialCode.length)}`;
    } else if (national && !oldDialCode && !phoneValue.startsWith('+')) {
      newRaw = `+${country.dialCode}${currentDigits}`;
    } else {
      newRaw = `+${country.dialCode}`;
    }

    const clamped = clampToMask(newRaw, country);
    handleValueChange(extension === undefined ? clamped : `${clamped}x${extension}`, country);
    pendingSelection.current = { country, rawValue: clamped };
    store.closeDropdown();
  };

  const formattedValue = formatValue(_value, selectedCountry);
  const displayValue = toDisplayValue(formattedValue, selectedCountry);

  const preferredIso2Set = useMemo(
    () => new Set(preferredList.map((c) => c.iso2)),
    [preferredList]
  );

  const mainCountries = useMemo(
    () =>
      preferredIso2Set.size > 0
        ? filteredCountries.filter((c) => !preferredIso2Set.has(c.iso2))
        : filteredCountries,
    [filteredCountries, preferredIso2Set]
  );

  const searchedCountries = search
    ? filterCountries(mainCountries, search, getCountryLabel)
    : mainCountries;

  const searchedPreferred = search
    ? filterCountries(preferredList, search, getCountryLabel)
    : preferredList;

  const countryButtonLabel = selectedCountry
    ? (getCountryLabel?.(selectedCountry) ?? selectedCountry.name)
    : selectCountryLabel;

  const countryRows = searchedPreferred.length
    ? [...searchedPreferred, null, ...searchedCountries]
    : searchedCountries;
  const countryCount = searchedPreferred.length + searchedCountries.length;
  const hasCountries = countryCount > 0;
  const popoverListId = !isDrawer && store.dropdownOpened && hasCountries ? listId : undefined;
  const statusId = !hasCountries && nothingFoundMessage ? `${listId}-status` : undefined;
  const renderCountryRow = (index: number, virtualProps?: VirtualRowProps) => {
    const country = countryRows[index];
    return country ? (
      <Combobox.Option
        {...virtualProps}
        key={country.iso2}
        value={country.iso2}
        aria-selected={country.iso2 === selectedCountry?.iso2}
        {...(!virtualizer &&
          searchedPreferred.length > 0 && {
            'aria-posinset': index < searchedPreferred.length ? index + 1 : index,
            'aria-setsize': countryCount,
          })}
      >
        <CountryOptionContent
          country={country}
          renderFlag={renderFlag}
          renderCountryOption={renderCountryOption}
          getStyles={getStyles}
        />
      </Combobox.Option>
    ) : (
      <div key="divider" aria-hidden {...getStyles('divider')} />
    );
  };

  const countryButtonContent = renderFlag ? (
    <span {...getStyles('countryButtonFlag')}>{renderFlag(selectedCountry)}</span>
  ) : selectedCountry ? (
    <span {...getStyles('countryButtonCode')}>{selectedCountry.iso2.toUpperCase()}</span>
  ) : (
    <span {...getStyles('countryButtonFlag')}>
      <PhoneInputGlobeIcon />
    </span>
  );

  const options = virtualizer ? (
    <VirtualDropdown
      rows={countryRows.map((country) =>
        country ? { value: country.iso2, label: country.name } : { group: null }
      )}
      virtualizer={virtualizer}
      renderRow={renderCountryRow}
    />
  ) : (
    countryRows.map((_, index) => renderCountryRow(index))
  );

  const focusList = isDrawer && !searchable;
  const focusStatus = focusList && !hasCountries;
  const previousFocusTarget = useRef<HTMLDivElement | null>(null);
  const focusListRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      const previous = previousFocusTarget.current;
      const { activeElement, body } = node.ownerDocument;
      if (previous && (activeElement === body || activeElement === previous)) {
        node.focus({ preventScroll: true });
      }
      previousFocusTarget.current = null;
      return () => {
        previousFocusTarget.current = node.matches(':focus') ? node : null;
      };
    }
  }, []);

  useDidUpdate(() => {
    if (!store.dropdownOpened || !focusList) {
      previousFocusTarget.current = null;
    }
  }, [store.dropdownOpened, focusList]);

  useDidUpdate(() => {
    if (!hasCountries) {
      store.resetSelectedOption();
    }
  }, [hasCountries]);

  const optionsClassName = isDrawer && !unstyled ? classes.drawerOptions : undefined;
  const picker = (
    <>
      {searchable && (
        <Combobox.Search
          value={search}
          onFocus={() => setNavigatingFromInput(false)}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            store.resetSelectedOption();
          }}
          data-autofocus={isDrawer || undefined}
          data-mantine-stop-propagation={!isDrawer && store.dropdownOpened}
          onKeyDownCapture={(event) => {
            if (isDrawer && event.key === 'Escape') {
              event.stopPropagation();
            }
          }}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          attributes={statusId ? { input: { 'aria-describedby': statusId } } : undefined}
          autoComplete="search-countries"
        />
      )}
      {hasCountries && (
        <Combobox.Options
          ref={focusList ? focusListRef : undefined}
          id={listId}
          aria-label={selectCountryLabel}
          className={optionsClassName}
          data-autofocus={focusList || undefined}
          tabIndex={focusList ? 0 : -1}
          aria-activedescendant={focusList ? activeOptionId || undefined : undefined}
          onKeyDown={focusList ? handlePickerKeyDown : undefined}
        >
          {isDrawer || virtualizer ? (
            options
          ) : (
            <PopoverScrollArea mah={maxDropdownHeight}>{options}</PopoverScrollArea>
          )}
        </Combobox.Options>
      )}
      {(!!nothingFoundMessage || focusStatus) && (
        <OptionsStatus
          visible={!!statusId}
          id={statusId}
          className={optionsClassName}
          aria-label={!nothingFoundMessage ? selectCountryLabel : undefined}
          ref={focusStatus ? focusListRef : undefined}
          data-autofocus={focusStatus || undefined}
          tabIndex={focusStatus ? -1 : undefined}
        >
          <Combobox.Empty>{nothingFoundMessage}</Combobox.Empty>
        </OptionsStatus>
      )}
    </>
  );

  return (
    <Combobox
      store={store}
      __staticSelector="PhoneInput"
      classNames={resolvedClassNames}
      styles={resolvedStyles}
      unstyled={unstyled}
      size={size}
      readOnly={readOnly}
      onOptionSubmit={handleCountrySelect}
      {...comboboxProps}
      {...(isDrawer && { disabled: true, withOverlay: false })}
    >
      <Combobox.DropdownTarget refProp="rootRef">
        <Combobox.EventsTarget
          targetType="input"
          withKeyboardNavigation={false}
          withAriaAttributes={false}
          withExpandedAttribute={false}
          {...others}
        >
          <InputBase
            ref={inputRef}
            type="tel"
            inputMode={withExtension ? 'text' : undefined}
            __staticSelector="PhoneInput"
            autoComplete={autoComplete ?? 'off'}
            aria-controls={popoverListId}
            aria-activedescendant={popoverListId ? activeOptionId || undefined : undefined}
            data-expanded={store.dropdownOpened || undefined}
            data-mantine-stop-propagation={store.dropdownOpened || undefined}
            leftSection={
              <UnstyledButton
                ref={countryButtonRef}
                type="button"
                disabled={disabled || readOnly}
                mod={{ disabled, 'read-only': readOnly }}
                {...countryButtonProps}
                aria-label={countryButtonLabel}
                aria-haspopup={isDrawer ? 'dialog' : 'listbox'}
                aria-expanded={store.dropdownOpened}
                aria-controls={
                  isDrawer && store.dropdownOpened ? `${drawerId}-body` : popoverListId
                }
                {...getStyles('countryButton', { focusable: true })}
              >
                {countryButtonContent}
                {withChevron && <Combobox.Chevron size={size} />}
              </UnstyledButton>
            }
            leftSectionPointerEvents="all"
            leftSectionWidth={leftSectionWidth[size]}
            size={size}
            classNames={resolvedClassNames}
            styles={resolvedStyles}
            unstyled={unstyled}
            disabled={disabled}
            readOnly={readOnly}
            error={error}
            value={displayValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onPaste={(event) => {
              onPaste?.(event);
              const { selectionStart, selectionEnd, value: inputValue } = event.currentTarget;
              pasteReplacesInputRef.current =
                !event.defaultPrevented &&
                selectionStart === 0 &&
                selectionEnd === inputValue.length;
            }}
            attributes={attributes}
          />
        </Combobox.EventsTarget>
      </Combobox.DropdownTarget>

      {isDrawer ? (
        <PhoneInputDrawer
          title={selectCountryLabel}
          aria-describedby={`${drawerId}-country`}
          unstyled={unstyled}
          {...drawerProps}
          id={drawerId}
          opened={store.dropdownOpened}
          onClose={() => {
            drawerProps?.onClose?.();
            store.closeDropdown();
          }}
        >
          <span hidden id={`${drawerId}-country`}>
            {selectedCountry && `${countryButtonLabel} +${selectedCountry.dialCode}`}
          </span>
          {picker}
        </PhoneInputDrawer>
      ) : (
        <Combobox.Dropdown hidden={readOnly || disabled}>{picker}</Combobox.Dropdown>
      )}
    </Combobox>
  );
});

PhoneInput.classes = { ...InputBase.classes, ...Combobox.classes, ...classes };
PhoneInput.displayName = '@mantine/core/PhoneInput';

export namespace PhoneInput {
  export type Props = PhoneInputProps;
  export type StylesNames = PhoneInputStylesNames;
  export type Factory = PhoneInputFactory;
}
