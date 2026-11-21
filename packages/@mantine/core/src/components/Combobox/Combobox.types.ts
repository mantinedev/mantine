import { Primitive } from '../../core';
import { ComboboxProps, ComboboxStylesNames } from './Combobox';
import type { OptionsFilter } from './OptionsDropdown/OptionsDropdown';
import { PillReorderProps } from './use-pills-reorder/use-pills-reorder';

export interface ComboboxGenericItem<Value extends Primitive = string> {
  value: Value;
  disabled?: boolean;
}

export interface ComboboxItem<Value extends Primitive = string> extends ComboboxGenericItem<Value> {
  label: string;
}

export interface ComboboxItemGroup<T, Group extends React.ReactNode = React.ReactNode> {
  group: Group;
  items: T[];
}

export interface ComboboxParsedItemGroup<Value extends Primitive = string> {
  group: React.ReactNode;
  items: ComboboxItem<Value>[];
}

export type ComboboxGenericData<Value extends Primitive = string> =
  | Array<
      Value | ComboboxGenericItem<Value> | ComboboxItemGroup<Value | ComboboxGenericItem<Value>>
    >
  | ReadonlyArray<
      Value | ComboboxGenericItem<Value> | ComboboxItemGroup<Value | ComboboxGenericItem<Value>>
    >;

export type ComboboxData<Value extends Primitive = string> =
  | Array<
      | Value
      | ComboboxItem<Value>
      | ComboboxItemGroup<Value | ComboboxGenericItem<Value> | ComboboxItem<Value>>
    >
  | ReadonlyArray<
      | Value
      | ComboboxItem<Value>
      | ComboboxItemGroup<Value | ComboboxGenericItem<Value> | ComboboxItem<Value>>
    >;

export type ComboboxStringGroupData<Value extends Primitive = string> =
  | Array<
      | Value
      | ComboboxItem<Value>
      | ComboboxItemGroup<Value | ComboboxGenericItem<Value> | ComboboxItem<Value>, string>
    >
  | ReadonlyArray<
      | Value
      | ComboboxItem<Value>
      | ComboboxItemGroup<Value | ComboboxGenericItem<Value> | ComboboxItem<Value>, string>
    >;

export type ComboboxParsedItem<Value extends Primitive = string> =
  | ComboboxItem<Value>
  | ComboboxParsedItemGroup<Value>;

export type ComboboxLikeStylesNames = Exclude<ComboboxStylesNames, 'header' | 'footer' | 'search'>;

export interface ComboboxVirtualizerProps {
  /** Number of filtered rows, including group labels */
  count: number;
  /** Row to scroll into view during keyboard navigation, or -1 when no option is highlighted */
  selectedRowIndex: number;
  /** Renders the option or group label at the given row index */
  renderRow: (index: number) => React.ReactNode;
}

export interface ComboboxLikeProps<Value extends Primitive = string> {
  /** Data used to generate options. Values must be unique, otherwise an error will be thrown and component will not render. */
  data?: ComboboxData<Value>;

  /** Controlled dropdown opened state */
  dropdownOpened?: boolean;

  /** Uncontrolled dropdown initial opened state */
  defaultDropdownOpened?: boolean;

  /** Called when dropdown opens */
  onDropdownOpen?: () => void;

  /** Called when dropdown closes */
  onDropdownClose?: () => void;

  /** If set, the first option is selected when value changes @default false */
  selectFirstOptionOnChange?: boolean;

  /** If set, the first option is selected when dropdown opens @default false */
  selectFirstOptionOnDropdownOpen?: boolean;

  /** Called when option is submitted from dropdown with mouse click or `Enter` key */
  onOptionSubmit?: (value: Value) => void;

  /** Props passed down to `Combobox` component, `store` is ignored – use the `store` prop instead */
  comboboxProps?: ComboboxProps;

  /** Function based on which items are filtered and sorted */
  filter?: OptionsFilter<Value>;

  /** Maximum number of options displayed at a time @default Infinity */
  limit?: number;

  /** Determines whether the options should be wrapped with `ScrollArea.AutoSize`, `true` by default */
  withScrollArea?: boolean;

  /** Component that renders visible rows and manages scrolling in place of the dropdown ScrollArea */
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;

  /** `max-height` of the dropdown, only applicable when `withScrollArea` prop is `true` @default 220 */
  maxDropdownHeight?: number | string;

  /** If set to `'viewport'`, the dropdown grows to fill the available vertical space in the viewport. Disables the `flip` middleware. */
  floatingHeight?: 'viewport';

  /** `behavior` passed down to `element.scrollIntoView` when options are scrolled into view with keyboard navigation @default 'instant' */
  scrollBehavior?: ScrollBehavior;
}

export interface ComboboxLikeRenderOptionInput<T> {
  option: T;
  checked?: boolean;
}

export interface ComboboxRenderPillInput<Value extends Primitive = string> {
  option: ComboboxItem<Primitive>;
  value?: Value;
  onRemove?: () => void;
  disabled?: boolean;

  /** Props to spread into the pill element to enable drag-and-drop reordering. Defined only when `withPillsReorder` is set. */
  reorderProps?: PillReorderProps;
}
