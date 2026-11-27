import { Frontmatter, MdxPagesCategory } from '@/types';
import { MDX_META_DATA } from './data/mdx-meta-data';
import { MDX_DATA } from './mdx-data';

function sortCategoriesPages(categories: MdxPagesCategory[]) {
  return categories.map((category) => ({
    ...category,
    pages: category.pages.sort(
      (a, b) =>
        Number(b.title === 'Getting started') - Number(a.title === 'Getting started') ||
        a.title.localeCompare(b.title)
    ),
  }));
}

const GETTING_STARTED_PAGES_GROUP: MdxPagesCategory[] = [
  {
    category: 'Overview',
    pages: [
      MDX_DATA.GettingStarted,
      MDX_DATA.BrowserSupport,
      MDX_DATA.Contribute,
      MDX_DATA.About,
      MDX_DATA.Support,
    ],
  },

  {
    category: 'Framework guides',
    pages: [MDX_DATA.NextJs, MDX_DATA.Vite, MDX_DATA.ReactRouter, MDX_DATA.TanStackStart],
  },

  {
    category: 'Integrations',
    pages: [
      MDX_DATA.Storybook,
      MDX_DATA.TypeScript,
      MDX_DATA.JavaScript,
      MDX_DATA.Jest,
      MDX_DATA.Vitest,
      MDX_DATA.OxcConfig,
      MDX_DATA.LLMDocumentation,
      MDX_DATA.Icons,
    ],
  },

  {
    category: 'Changelog',
    pages: [
      MDX_DATA.Changelog1000,
      MDX_DATA.Changelog990,
      MDX_DATA.Changelog980,
      MDX_DATA.Changelog970,
      MDX_DATA.Changelog960,
      MDX_DATA.Changelog950,
      MDX_DATA.Changelog940,
      MDX_DATA.Changelog930,
      MDX_DATA.Changelog920,
      MDX_DATA.Changelog910,
      MDX_DATA.Changelog900,
      MDX_DATA.Changelog830,
      MDX_DATA.Changelog820,
      MDX_DATA.Changelog810,
      MDX_DATA.Changelog800,
      MDX_DATA.Changelog7170,
      MDX_DATA.Changelog7160,
      MDX_DATA.Changelog7150,
      MDX_DATA.Changelog7140,
      MDX_DATA.Changelog7130,
      MDX_DATA.Changelog7120,
      MDX_DATA.Changelog7110,
      MDX_DATA.Changelog7100,
      MDX_DATA.Changelog790,
      MDX_DATA.Changelog780,
      MDX_DATA.Changelog770,
      MDX_DATA.Changelog760,
      MDX_DATA.Changelog750,
      MDX_DATA.Changelog740,
      MDX_DATA.Changelog730,
      MDX_DATA.Changelog720,
      MDX_DATA.Changelog710,
      MDX_DATA.Changelog700,
      MDX_DATA.AllReleases,
    ],
  },

  {
    category: 'Migration guides',
    pages: [
      MDX_DATA.SixToSeven,
      MDX_DATA.SevenToEight,
      MDX_DATA.EightToNine,
      MDX_DATA.NineToTen,
      MDX_DATA.Tiptap3Migration,
    ],
  },
];

const THEMING_PAGES_GROUP: MdxPagesCategory[] = [
  {
    category: 'Theming',
    pages: [
      MDX_DATA.MantineProvider,
      MDX_DATA.ThemeObject,
      MDX_DATA.Colors,
      MDX_DATA.ColorSchemes,
      MDX_DATA.TypographyTheming,
      MDX_DATA.DefaultProps,
    ],
  },
  {
    category: 'Styling',
    pages: [
      MDX_DATA.StylesOverview,
      MDX_DATA.MantineStyles,
      MDX_DATA.CSSFilesList,
      MDX_DATA.CSSModules,
      MDX_DATA.PostCSSPreset,
      MDX_DATA.GlobalStyles,
      MDX_DATA.CssVariables,
      MDX_DATA.CSSVariablesList,
      MDX_DATA.Rem,
      MDX_DATA.StyleProp,
      MDX_DATA.ResponsiveStyles,
      MDX_DATA.StylesApi,
      MDX_DATA.DataAttributes,
      MDX_DATA.VariantsAndSizes,
      MDX_DATA.StyleProps,
      MDX_DATA.ColorFunctions,
      MDX_DATA.Rtl,
      MDX_DATA.UnstyledComponents,
    ],
  },
  {
    category: 'Styles integrations',
    pages: [MDX_DATA.Emotion, MDX_DATA.UsageWithSass, MDX_DATA.VanillaExtract, MDX_DATA.StyleX],
  },
  {
    category: 'Other',
    pages: [
      MDX_DATA.StylesPerformance,
      MDX_DATA.Polymorphic,
      MDX_DATA.CustomComponents,
      MDX_DATA.ControlledVsUncontrolled,
      MDX_DATA.Controllers,
    ],
  },
];

const HOOKS_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: '',
    pages: [MDX_DATA.HooksPackage],
  },
  {
    category: 'UI and Dom',
    pages: [
      MDX_DATA.useActiveElement,
      MDX_DATA.useClickOutside,
      MDX_DATA.useCollapse,
      MDX_DATA.useColorScheme,
      MDX_DATA.useElementSize,
      MDX_DATA.useEventListener,
      MDX_DATA.useFocusReturn,
      MDX_DATA.useFocusTrap,
      MDX_DATA.useFocusWithin,
      MDX_DATA.useFullscreen,
      MDX_DATA.useHotkeys,
      MDX_DATA.useHover,
      MDX_DATA.useIntersection,
      MDX_DATA.useMediaQuery,
      MDX_DATA.useMouse,
      MDX_DATA.useMove,
      MDX_DATA.useTilt,
      MDX_DATA.useRadialMove,
      MDX_DATA.useFloatingWindow,
      MDX_DATA.useScroller,
      MDX_DATA.useReducedMotion,
      MDX_DATA.useResizeObserver,
      MDX_DATA.useMutationObserver,
      MDX_DATA.useScrollIntoView,
      MDX_DATA.useScrollSpy,
      MDX_DATA.useViewportSize,
      MDX_DATA.useWindowEvent,
      MDX_DATA.useWindowScroll,
      MDX_DATA.useInViewport,
      MDX_DATA.useOrientation,
      MDX_DATA.useFileDialog,
      MDX_DATA.useLongPress,
      MDX_DATA.useHoldRepeat,
      MDX_DATA.useHoldRepeatHandlers,
      MDX_DATA.useDrag,
      MDX_DATA.useSplitter,
      MDX_DATA.useMask,
      MDX_DATA.useRovingIndex,
    ],
  },

  {
    category: 'State management',
    pages: [
      MDX_DATA.useCounter,
      MDX_DATA.useDebouncedState,
      MDX_DATA.useDebouncedValue,
      MDX_DATA.useDebouncedCallback,
      MDX_DATA.useThrottledState,
      MDX_DATA.useThrottledValue,
      MDX_DATA.useThrottledCallback,
      MDX_DATA.useDisclosure,
      MDX_DATA.useId,
      MDX_DATA.useInputState,
      MDX_DATA.useListState,
      MDX_DATA.useLocalStorage,
      MDX_DATA.usePrevious,
      MDX_DATA.useQueue,
      MDX_DATA.useSetState,
      MDX_DATA.useToggle,
      MDX_DATA.useUncontrolled,
      MDX_DATA.useFormField,
      MDX_DATA.useValidatedState,
      MDX_DATA.usePagination,
      MDX_DATA.useStateHistory,
      MDX_DATA.useMap,
      MDX_DATA.useSet,
      MDX_DATA.useSelection,
    ],
  },

  {
    category: 'Utilities',
    pages: [
      MDX_DATA.useBroadcastChannel,
      MDX_DATA.useBrowserLanguage,
      MDX_DATA.useClipboard,
      MDX_DATA.useCountdown,
      MDX_DATA.useDocumentTitle,
      MDX_DATA.useDocumentVisibility,
      MDX_DATA.useEyeDropper,
      MDX_DATA.useFavicon,
      MDX_DATA.useHash,
      MDX_DATA.useHeadroom,
      MDX_DATA.useScrollDirection,
      MDX_DATA.useIdle,
      MDX_DATA.useInterval,
      MDX_DATA.useMergedRef,
      MDX_DATA.useNetwork,
      MDX_DATA.useOs,
      MDX_DATA.usePageLeave,
      MDX_DATA.useTextSelection,
      MDX_DATA.useTimeout,
      MDX_DATA.useFetch,
    ],
  },

  {
    category: 'Lifecycle',
    pages: [
      MDX_DATA.useDidUpdate,
      MDX_DATA.useDebouncedEffect,
      MDX_DATA.useThrottledEffect,
      MDX_DATA.useForceUpdate,
      MDX_DATA.useIsomorphicEffect,
      MDX_DATA.useLogger,
      MDX_DATA.useShallowEffect,
      MDX_DATA.useMounted,
      MDX_DATA.useIsFirstRender,
    ],
  },
]);

const CORE_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: '',
    pages: [MDX_DATA.CorePackage],
  },
  {
    category: 'Layout',
    pages: [
      MDX_DATA.Container,
      MDX_DATA.Center,
      MDX_DATA.Group,
      MDX_DATA.Stack,
      MDX_DATA.AspectRatio,
      MDX_DATA.AppShell,
      MDX_DATA.SimpleGrid,
      MDX_DATA.Grid,
      MDX_DATA.Space,
      MDX_DATA.Flex,
      MDX_DATA.Splitter,
    ],
  },
  {
    category: 'Inputs',
    pages: [
      MDX_DATA.Input,
      MDX_DATA.ColorPicker,
      MDX_DATA.AlphaSlider,
      MDX_DATA.HueSlider,
      MDX_DATA.NativeSelect,
      MDX_DATA.SegmentedControl,
      MDX_DATA.Slider,
      MDX_DATA.RangeSlider,
      MDX_DATA.Switch,
      MDX_DATA.TextInput,
      MDX_DATA.MaskInput,
      MDX_DATA.Checkbox,
      MDX_DATA.Radio,
      MDX_DATA.Fieldset,
      MDX_DATA.PinInput,
      MDX_DATA.Chip,
      MDX_DATA.Rating,
      MDX_DATA.Textarea,
      MDX_DATA.Editable,
      MDX_DATA.JsonInput,
      MDX_DATA.PasswordInput,
      MDX_DATA.FileInput,
      MDX_DATA.ColorInput,
      MDX_DATA.NumberInput,
      MDX_DATA.PhoneInput,
      MDX_DATA.AngleSlider,
      MDX_DATA.ColorWheel,
    ],
  },
  {
    category: 'Combobox',
    pages: [
      MDX_DATA.Combobox,
      MDX_DATA.Pill,
      MDX_DATA.PillsInput,
      MDX_DATA.Autocomplete,
      MDX_DATA.TagsInput,
      MDX_DATA.Select,
      MDX_DATA.MultiSelect,
      MDX_DATA.Mentions,
      MDX_DATA.ComboboxPopover,
      MDX_DATA.TreeSelect,
      MDX_DATA.Cascader,
    ],
  },
  {
    category: 'Buttons',
    pages: [
      MDX_DATA.ActionIcon,
      MDX_DATA.Button,
      MDX_DATA.CloseButton,
      MDX_DATA.CopyButton,
      MDX_DATA.DownloadTrigger,
      MDX_DATA.FileButton,
      MDX_DATA.Toggle,
      MDX_DATA.UnstyledButton,
    ],
  },
  {
    category: 'Navigation',
    pages: [
      MDX_DATA.Anchor,
      MDX_DATA.Tabs,
      MDX_DATA.Breadcrumbs,
      MDX_DATA.Burger,
      MDX_DATA.Pagination,
      MDX_DATA.Stepper,
      MDX_DATA.NavLink,
      MDX_DATA.TableOfContents,
      MDX_DATA.Tree,
    ],
  },
  {
    category: 'Feedback',
    pages: [
      MDX_DATA.Loader,
      MDX_DATA.Alert,
      MDX_DATA.Notification,
      MDX_DATA.Skeleton,
      MDX_DATA.EmptyState,
      MDX_DATA.Progress,
      MDX_DATA.RingProgress,
      MDX_DATA.SemiCircleProgress,
    ],
  },
  {
    category: 'Overlays',
    pages: [
      MDX_DATA.Popover,
      MDX_DATA.Tooltip,
      MDX_DATA.Overlay,
      MDX_DATA.Affix,
      MDX_DATA.Modal,
      MDX_DATA.Drawer,
      MDX_DATA.HoverCard,
      MDX_DATA.Menu,
      MDX_DATA.Menubar,
      MDX_DATA.LoadingOverlay,
      MDX_DATA.Dialog,
      MDX_DATA.ActionBar,
      MDX_DATA.FloatingIndicator,
      MDX_DATA.FloatingWindow,
      MDX_DATA.Tour,
    ],
  },
  {
    category: 'Data display',
    pages: [
      MDX_DATA.BackgroundImage,
      MDX_DATA.ColorSwatch,
      MDX_DATA.Kbd,
      MDX_DATA.Badge,
      MDX_DATA.Avatar,
      MDX_DATA.Persona,
      MDX_DATA.Accordion,
      MDX_DATA.Indicator,
      MDX_DATA.Card,
      MDX_DATA.Image,
      MDX_DATA.ImageCropper,
      MDX_DATA.CompareSlider,
      MDX_DATA.ThemeIcon,
      MDX_DATA.Timeline,
      MDX_DATA.Timer,
      MDX_DATA.QRCode,
      MDX_DATA.Spoiler,
      MDX_DATA.NumberFormatter,
      MDX_DATA.FileSize,
      MDX_DATA.RollingNumber,
      MDX_DATA.Stat,
      MDX_DATA.OverflowList,
      MDX_DATA.DataList,
    ],
  },
  {
    category: 'Typography',
    pages: [
      MDX_DATA.Blockquote,
      MDX_DATA.Code,
      MDX_DATA.Highlight,
      MDX_DATA.Mark,
      MDX_DATA.Table,
      MDX_DATA.Text,
      MDX_DATA.Title,
      MDX_DATA.Typography,
      MDX_DATA.List,
    ],
  },
  {
    category: 'Miscellaneous',
    pages: [
      MDX_DATA.Toolbar,
      MDX_DATA.Collapse,
      MDX_DATA.FocusTrap,
      MDX_DATA.Marquee,
      MDX_DATA.Paper,
      MDX_DATA.Portal,
      MDX_DATA.ScrollArea,
      MDX_DATA.Scroller,
      MDX_DATA.Surface,
      MDX_DATA.Tilt,
      MDX_DATA.Transition,
      MDX_DATA.VisuallyHidden,
      MDX_DATA.Divider,
      MDX_DATA.Box,
    ],
  },
]);

const DATES_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: 'Dates',
    pages: [
      MDX_DATA.GettingStartedDates,
      MDX_DATA.DatePicker,
      MDX_DATA.DatePickerInput,
      MDX_DATA.WeekPicker,
      MDX_DATA.WeekPickerInput,
      MDX_DATA.DateTimePicker,
      MDX_DATA.InlineDateTimePicker,
      MDX_DATA.DateInput,
      MDX_DATA.MaskedDateInput,
      MDX_DATA.MonthPicker,
      MDX_DATA.MonthPickerInput,
      MDX_DATA.QuarterPicker,
      MDX_DATA.QuarterPickerInput,
      MDX_DATA.YearPicker,
      MDX_DATA.YearPickerInput,
      MDX_DATA.TimeInput,
      MDX_DATA.TimePicker,
      MDX_DATA.TimeGrid,
      MDX_DATA.TimeValue,
      MDX_DATA.MiniCalendar,
      MDX_DATA.Calendar,
    ],
  },
]);

const DATA_GRID_PAGES_GROUP: MdxPagesCategory[] = [
  {
    category: 'Data Grid',
    pages: [
      MDX_DATA.DataGrid,
      MDX_DATA.DataGridSorting,
      MDX_DATA.DataGridFiltering,
      MDX_DATA.DataGridPagination,
      MDX_DATA.DataGridColumnFeatures,
      MDX_DATA.DataGridColumnSizing,
      MDX_DATA.DataGridColumnVisibility,
      MDX_DATA.DataGridRowSelection,
      MDX_DATA.DataGridRowFeatures,
      MDX_DATA.DataGridPinning,
      MDX_DATA.DataGridEditing,
      MDX_DATA.DataGridGrouping,
      MDX_DATA.DataGridTreeData,
      MDX_DATA.DataGridStates,
      MDX_DATA.DataGridCustomization,
      MDX_DATA.DataGridVirtualization,
      MDX_DATA.DataGridPerformance,
      MDX_DATA.DataGridTanStackCompat,
      MDX_DATA.DataGridAccessibility,
      MDX_DATA.DataGridServerSide,
    ],
  },
];

const CHARTS_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: 'Charts',
    pages: [
      MDX_DATA.GettingStartedCharts,
      MDX_DATA.AreaChart,
      MDX_DATA.BarChart,
      MDX_DATA.LineChart,
      MDX_DATA.CompositeChart,
      MDX_DATA.CandlestickChart,
      MDX_DATA.DonutChart,
      MDX_DATA.PieChart,
      MDX_DATA.FunnelChart,
      MDX_DATA.RadarChart,
      MDX_DATA.ScatterChart,
      MDX_DATA.BubbleChart,
      MDX_DATA.RadialBarChart,
      MDX_DATA.Sparkline,
      MDX_DATA.Heatmap,
      MDX_DATA.BarsList,
      MDX_DATA.BulletChart,
      MDX_DATA.GaugeChart,
      MDX_DATA.WaffleChart,
      MDX_DATA.Treemap,
      MDX_DATA.SunburstChart,
      MDX_DATA.SankeyChart,
      MDX_DATA.MatrixChart,
    ],
  },
]);

const SCHEDULE_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: 'Schedule',
    pages: [
      MDX_DATA.GettingStartedSchedule,
      MDX_DATA.Schedule,
      MDX_DATA.DayView,
      MDX_DATA.MonthView,
      MDX_DATA.WeekView,
      MDX_DATA.YearView,
      MDX_DATA.MobileMonthView,
      MDX_DATA.AgendaView,
      MDX_DATA.ResourcesDayView,
      MDX_DATA.ResourcesWeekView,
      MDX_DATA.ResourcesMonthView,
      MDX_DATA.ResourcesSchedule,
      MDX_DATA.RecurringEventsSchedule,
      MDX_DATA.ScheduleEventsData,
    ],
  },
]);

const EXTENSIONS_PAGES_GROUP: MdxPagesCategory[] = sortCategoriesPages([
  {
    category: '',
    pages: [MDX_DATA.ExtensionsPackage],
  },
  {
    category: 'Code highlight',
    pages: [
      MDX_DATA.GettingStartedCodeHighlight,
      MDX_DATA.CodeHighlight,
      MDX_DATA.JsonViewer,
      MDX_DATA.Diff,
    ],
  },

  {
    category: 'Emoji',
    pages: [
      MDX_DATA.GettingStartedEmoji,
      MDX_DATA.EmojiPicker,
      MDX_DATA.EmojiPickerPopover,
      MDX_DATA.EmojiPickerInput,
    ],
  },

  {
    category: 'Other extensions',
    pages: [
      MDX_DATA.Notifications,
      MDX_DATA.Spotlight,
      MDX_DATA.Carousel,
      MDX_DATA.Lightbox,
      MDX_DATA.Dropzone,
      MDX_DATA.Nprogress,
      MDX_DATA.Modals,
      MDX_DATA.TipTap,
    ],
  },
]);

const FORM_PAGES_GROUP: MdxPagesCategory[] = [
  {
    category: '',
    pages: [MDX_DATA.FormPackage],
  },
  {
    category: 'Usage',
    pages: [
      MDX_DATA.useForm,
      MDX_DATA.formUncontrolled,
      MDX_DATA.formGetInputProps,
      MDX_DATA.formValues,
      MDX_DATA.formWatch,
      MDX_DATA.formSubmission,
      MDX_DATA.formNested,
      MDX_DATA.formStatus,
    ],
  },
  {
    category: 'Validation',
    pages: [
      MDX_DATA.formValidation,
      MDX_DATA.formSchemaValidation,
      MDX_DATA.formValidators,
      MDX_DATA.formErrors,
    ],
  },
  {
    category: 'Advanced',
    pages: [
      MDX_DATA.createFormContext,
      MDX_DATA.formReusableFields,
      MDX_DATA.formActions,
      MDX_DATA.formTypescript,
      MDX_DATA.useField,
    ],
  },
  {
    category: 'Examples',
    pages: [MDX_DATA.formExamples, MDX_DATA.formAllInputs],
  },
];

export const MDX_NAV_DATA = {
  gettingStarted: GETTING_STARTED_PAGES_GROUP,
  theming: THEMING_PAGES_GROUP,
  hooks: HOOKS_PAGES_GROUP,
  form: FORM_PAGES_GROUP,
  core: CORE_PAGES_GROUP,
  dates: DATES_PAGES_GROUP,
  dataGrid: DATA_GRID_PAGES_GROUP,
  charts: CHARTS_PAGES_GROUP,
  schedule: SCHEDULE_PAGES_GROUP,
  extensions: EXTENSIONS_PAGES_GROUP,
};

export type MdxNavCategory = keyof typeof MDX_NAV_DATA;

export const FLAT_MDX_NAV_DATA = Object.entries(MDX_NAV_DATA).reduce(
  (acc, [group, categories]) => {
    const groupPages = categories.reduce(
      (groupAcc, { pages }) => [...groupAcc, ...pages],
      [] as Frontmatter[]
    );
    return { ...acc, [group]: groupPages };
  },
  {} as Record<MdxNavCategory, Frontmatter[]>
);

export const MDX_NAV_DATA_PAGES = Object.values(MDX_NAV_DATA).reduce<Frontmatter[]>(
  (acc, categories) => {
    const groupPages = categories.reduce(
      (groupAcc, { pages }) => [...groupAcc, ...pages],
      [] as Frontmatter[]
    );
    return [...acc, ...groupPages];
  },
  [] as Frontmatter[]
);

export const MDX_NAV_SEARCH_PAGES: Frontmatter[] = [
  ...MDX_NAV_DATA_PAGES,
  ...Object.values(MDX_META_DATA),
  {
    title: 'Combobox examples',
    slug: '/combobox/BasicSelect',
    search: '50+ examples of Combobox usage',
    package: '@mantine/core',
  },
  {
    title: 'AppShell examples',
    slug: '/app-shell/BasicAppShell',
    search: '10+ examples of AppShell usage',
    package: '@mantine/core',
  },
].reduce<Frontmatter[]>((acc, item) => {
  if (!acc.some((accItem) => accItem.slug === item.slug)) {
    acc.push(item);
  }
  return acc;
}, []);
