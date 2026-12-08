import { Frontmatter } from '@/types';

function hDocs(hook: string, description: string): Frontmatter {
  const name = hook.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  return {
    title: name,
    package: '@mantine/hooks',
    slug: `/hooks/${name}`,
    description,
    source: `@mantine/hooks/src/${name}/${name}.ts`,
    docs: `hooks/${name}.mdx`,
    searchTags: `${hook} ${name.split('-').join(' ')}`,
  };
}

export const MDX_HOOKS_DATA: Record<string, Frontmatter> = {
  HooksPackage: {
    title: 'Getting started',
    package: '@mantine/hooks',
    slug: '/hooks/package',
    searchPrefix: 'Hooks',
    hideHeader: true,
  },

  useActiveElement: {
    ...hDocs('useActiveElement', 'Tracks the currently focused element (document.activeElement)'),
    searchTags: 'useActiveElement active element focus focused document.activeElement shadow dom',
  },

  useBroadcastChannel: {
    ...hDocs(
      'useBroadcastChannel',
      'Cross-tab and cross-context messaging with the BroadcastChannel API'
    ),
    searchTags:
      'useBroadcastChannel broadcast channel cross tab message post structured clone same origin sync',
  },

  useBrowserLanguage: {
    ...hDocs('useBrowserLanguage', 'Reads and subscribes to the browser language preferences'),
    searchTags:
      'useBrowserLanguage usePreferredLanguages navigator.language navigator.languages locale i18n',
  },

  useClickOutside: hDocs(
    'useClickOutside',
    'Detects click and touch events outside of given element or elements group'
  ),

  useClipboard: {
    ...hDocs('useClipboard', 'Copy text, images and blobs to the clipboard with feedback timeout'),
    searchTags: 'useClipboard clipboard copy ClipboardItem image blob write writeText',
  },

  useColorScheme: hDocs(
    'useColorScheme',
    'Returns OS color scheme preference and subscribes to changes'
  ),

  useCounter: hDocs('useCounter', 'Increments/decrements state within given boundaries'),
  useCountdown: {
    ...hDocs('useCountdown', 'Counts down to a target date or from a given duration'),
    searchTags: 'useCountdown countdown timer sale ends resend otp cooldown remaining time',
  },
  useDebouncedEffect: {
    ...hDocs('useDebouncedEffect', 'Runs an effect debounced when its dependencies change'),
    searchTags: 'useDebouncedEffect debounce effect useEffect search fetch deps',
  },
  useDebouncedState: hDocs('useDebouncedState', 'Debounces value changes'),
  useDebouncedValue: hDocs('useDebouncedValue', 'Debounces value changes'),

  useDidUpdate: hDocs(
    'useDidUpdate',
    'Calls given function in useEffect when value changes, but not when the component mounts'
  ),

  useDisclosure: hDocs(
    'useDisclosure',
    'Manages boolean state, provides open, close and toggle handlers, usually used with modals, drawers and popovers'
  ),
  useDocumentTitle: hDocs('useDocumentTitle', 'Sets document.title to given string'),
  useDocumentVisibility: hDocs('useDocumentVisibility', 'Detects if the current tab is active'),

  useElementSize: {
    title: 'use-element-size',
    package: '@mantine/hooks',
    slug: '/hooks/use-element-size',
    description: 'Returns element width and height and observes changes with ResizeObserver',
    source: '@mantine/hooks/src/use-resize-observer/use-resize-observer.ts',
    docs: 'hooks/use-element-size.mdx',
  },

  useEventListener: hDocs('useEventListener', 'Subscribes to events of a given element with a ref'),
  useEyeDropper: hDocs('useEyeDropper', 'Pick color from any pixel on the screen'),
  useFavicon: hDocs('useFavicon', 'Changes favicon'),

  useFocusReturn: hDocs(
    'useFocusReturn',
    'Captures last focused element on the page and returns focus to it once given condition is met'
  ),

  useFocusTrap: hDocs('useFocusTrap', 'Traps focus inside given element'),
  useFocusWithin: hDocs(
    'useFocusWithin',
    'Detects if any element within the given element has focus'
  ),
  useForceUpdate: hDocs('useForceUpdate', 'Forces the component to rerender without state change'),
  useFormField: hDocs(
    'useFormField',
    'Subscribes a component to a value store carried by its onChange handler'
  ),
  useFullscreen: hDocs(
    'useFullscreen',
    'Enter/exit fullscreen mode with given element or entire page'
  ),
  useHash: hDocs('useHash', 'Get and set hash value in the URL'),

  useHeadroom: hDocs(
    'useHeadroom',
    'Create headers that are hidden after user scrolls past given distance'
  ),

  useScrollDirection: hDocs(
    'useScrollDirection',
    'Detects whether the user is scrolling up or down'
  ),

  useHoldRepeat: {
    ...hDocs('useHoldRepeat', 'Repeats an action while a control is held down'),
    searchTags: 'useHoldRepeat press and hold repeat stepper accelerate spinner auto repeat',
  },
  useHoldRepeatHandlers: {
    ...hDocs(
      'useHoldRepeatHandlers',
      'Press-and-hold-to-repeat event handlers for pointer, mouse, touch and keyboard'
    ),
    searchTags:
      'useHoldRepeatHandlers press and hold repeat stepper pointer touch keyboard handlers',
  },
  useHotkeys: hDocs('useHotkeys', 'Listen for keys combinations on document element'),
  useHover: hDocs('useHover', 'Detects if given element is hovered'),
  useId: hDocs('useId', 'Generates memoized random id'),
  useIdle: hDocs('useIdle', 'Detects if the user does nothing on the page'),
  useInputState: hDocs('useInputState', 'Manages input state'),
  useIntersection: hDocs(
    'useIntersection',
    'Detects if given element is visible in the viewport or other element with IntersectionObserver'
  ),
  useInterval: hDocs('useInterval', 'Calls function with a given interval'),

  useIsomorphicEffect: hDocs('useIsomorphicEffect', 'useLayoutEffect replacement'),

  useListState: hDocs('useListState', 'Manages array state'),

  useLocalStorage: hDocs(
    'useLocalStorage',
    'Exposes localStorage value as react state, syncs state across opened tabs'
  ),

  useLogger: hDocs('useLogger', 'Logs given values to console when component renders'),
  useMediaQuery: hDocs('useMediaQuery', 'Subscribes to media queries with window.matchMedia'),
  useMergedRef: hDocs(
    'useMergedRef',
    'Merges multiple refs objects or functions into one ref callback'
  ),
  useMouse: hDocs('useMouse', 'Tracks mouse position over the viewport or given element'),

  useMove: hDocs(
    'useMove',
    'Handles move behavior over given element, can be used to build custom sliders'
  ),

  useTilt: {
    ...hDocs('useTilt', 'Produces roll/tilt values from pointer and device orientation'),
    searchTags: 'useTilt useParallax tilt roll parallax mouse device orientation gyroscope 3d card',
  },

  useNetwork: hDocs('useNetwork', 'Returns current connection status'),
  useOs: hDocs('useOs', 'Detects user operating system'),
  usePageLeave: hDocs('usePageLeave', 'Calls given function when the mouse leaves the page'),
  usePrevious: hDocs('usePrevious', 'Returns previous value of given state'),
  useQueue: hDocs('useQueue', 'Manages queue of values'),
  useReducedMotion: hDocs('useReducedMotion', 'Detects if user prefers to reduce motion'),
  useResizeObserver: hDocs(
    'useResizeObserver',
    'Tracks element size and position changes with ResizeObserver'
  ),
  useScrollIntoView: hDocs('useScrollIntoView', 'Scrolls given element into view'),
  useSetState: hDocs('useSetState', 'Manages state with setState-like API'),

  useShallowEffect: hDocs(
    'useShallowEffect',
    'useEffect drop in replacement with dependencies shallow comparison'
  ),

  useTextSelection: hDocs('useTextSelection', 'Returns current selected text on the page'),
  useTimeout: hDocs('useTimeout', 'Calls function in given timeout'),
  useToggle: hDocs('useToggle', 'Switches between given values'),

  useUncontrolled: hDocs(
    'useUncontrolled',
    'Manage state of both controlled and uncontrolled components'
  ),

  useValidatedState: hDocs('useValidatedState', 'Manages state with validation'),
  useViewportSize: hDocs(
    'useViewportSize',
    'Returns viewport width and height and subscribes to changes'
  ),

  useWindowEvent: hDocs(
    'useWindowEvent',
    'Adds event listener to the window object on component mount and removes the event when the component unmounts'
  ),

  useWindowScroll: hDocs('useWindowScroll', 'Tracks window scroll position'),
  usePagination: hDocs('usePagination', 'Manages pagination state'),
  useInViewport: hDocs('useInViewport', 'Detects if element is visible in the viewport'),
  useMutationObserver: hDocs(
    'useMutationObserver',
    'Subscribe to changes being made to the DOM tree'
  ),
  useMounted: hDocs('useMounted', 'Returns true if the component is mounted'),
  useStateHistory: hDocs('useStateHistory', 'Move back/forward in state history'),
  useOrientation: hDocs(
    'useOrientation',
    'Detects device orientation and subscribe to its changes'
  ),
  useFetch: hDocs('useFetch', 'Fetch data with built-in loading and error states'),
  useIsFirstRender: hDocs(
    'useIsFirstRender',
    'Detects if the component is rendered for the first time'
  ),
  useThrottledState: hDocs('useThrottledState', 'Throttles state changes'),
  useThrottledValue: hDocs('useThrottledValue', 'Throttles value changes'),
  useThrottledCallback: hDocs('useThrottledCallback', 'Throttles function calls'),
  useThrottledEffect: {
    ...hDocs('useThrottledEffect', 'Runs an effect throttled when its dependencies change'),
    searchTags: 'useThrottledEffect throttle effect useEffect scroll pointer deps',
  },
  useDebouncedCallback: hDocs(
    'useDebouncedCallback',
    'Creates debounced version of the given function'
  ),
  useSet: hDocs('useSet', 'Use Set as React state'),
  useMap: hDocs('useMap', 'Use Map as React state'),
  useRadialMove: hDocs(
    'useRadialMove',
    'Handles radial move behavior over given element, can be used to build custom radial sliders'
  ),
  useScrollSpy: hDocs(
    'useScrollSpy',
    'Track scroll position and detect which heading is currently in the viewport, can be used for table of contents'
  ),
  useScroller: hDocs(
    'useScroller',
    'Manages horizontal scroll behavior with scroll state tracking and drag-to-scroll functionality'
  ),
  useFloatingWindow: hDocs('useFloatingWindow', 'Create draggable floating area'),
  useFileDialog: hDocs('useFileDialog', 'Capture one or more files from the user'),
  useLongPress: hDocs('useLongPress', 'Call function on long press'),
  useSelection: hDocs('useSelection', 'Manages selection state of given dataset'),
  useCollapse: hDocs('useCollapse', 'Animate height from 0 to auto and vice versa'),
  useMask: hDocs('useMask', 'Attach real-time input masking to any input element'),
  useRovingIndex: hDocs('useRovingIndex', 'Implement roving tabindex keyboard navigation pattern'),
  useDrag: hDocs(
    'useDrag',
    'Handle pointer drag gestures with movement, velocity, direction and axis constraints'
  ),
  useSplitter: hDocs(
    'useSplitter',
    'Create resizable split pane layouts with keyboard support, collapsible panels and constraints'
  ),
};
