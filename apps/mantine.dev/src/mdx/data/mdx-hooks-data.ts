import { Frontmatter } from '@/types';

function hDocs(hook: string, addedIn: string, description: string): Frontmatter {
  const name = hook.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  return {
    title: name,
    package: '@mantine/hooks',
    addedIn,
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
    ...hDocs(
      'useActiveElement',
      '9.8.0',
      'Tracks the currently focused element (document.activeElement)'
    ),
    searchTags: 'useActiveElement active element focus focused document.activeElement shadow dom',
  },

  useBroadcastChannel: {
    ...hDocs(
      'useBroadcastChannel',
      '10.0.0',
      'Cross-tab and cross-context messaging with the BroadcastChannel API'
    ),
    searchTags:
      'useBroadcastChannel broadcast channel cross tab message post structured clone same origin sync',
  },

  useBrowserLanguage: {
    ...hDocs(
      'useBrowserLanguage',
      '9.8.0',
      'Reads and subscribes to the browser language preferences'
    ),
    searchTags:
      'useBrowserLanguage usePreferredLanguages navigator.language navigator.languages locale i18n',
  },

  useClickOutside: hDocs(
    'useClickOutside',
    '1.0.0',
    'Detects click and touch events outside of given element or elements group'
  ),

  useClipboard: {
    ...hDocs(
      'useClipboard',
      '1.0.0',
      'Copy text, images and blobs to the clipboard with feedback timeout'
    ),
    searchTags: 'useClipboard clipboard copy ClipboardItem image blob write writeText',
  },

  useColorScheme: hDocs(
    'useColorScheme',
    '1.0.0',
    'Returns OS color scheme preference and subscribes to changes'
  ),

  useCounter: hDocs('useCounter', '5.0.0', 'Increments/decrements state within given boundaries'),
  useCountdown: {
    ...hDocs('useCountdown', '9.9.0', 'Counts down to a target date or from a given duration'),
    searchTags: 'useCountdown countdown timer sale ends resend otp cooldown remaining time',
  },
  useDebouncedEffect: {
    ...hDocs(
      'useDebouncedEffect',
      '10.0.0',
      'Runs an effect debounced when its dependencies change'
    ),
    searchTags: 'useDebouncedEffect debounce effect useEffect search fetch deps',
  },
  useDebouncedState: hDocs('useDebouncedState', '5.1.0', 'Debounces value changes'),
  useDebouncedValue: hDocs('useDebouncedValue', '1.1.0', 'Debounces value changes'),

  useDidUpdate: hDocs(
    'useDidUpdate',
    '2.0.0',
    'Calls given function in useEffect when value changes, but not when the component mounts'
  ),

  useDisclosure: hDocs(
    'useDisclosure',
    '4.0.0',
    'Manages boolean state, provides open, close and toggle handlers, usually used with modals, drawers and popovers'
  ),
  useDocumentTitle: hDocs('useDocumentTitle', '1.0.0', 'Sets document.title to given string'),
  useDocumentVisibility: hDocs(
    'useDocumentVisibility',
    '5.0.0',
    'Detects if the current tab is active'
  ),

  useElementSize: {
    title: 'use-element-size',
    package: '@mantine/hooks',
    addedIn: '3.5.0',
    slug: '/hooks/use-element-size',
    description: 'Returns element width and height and observes changes with ResizeObserver',
    source: '@mantine/hooks/src/use-resize-observer/use-resize-observer.ts',
    docs: 'hooks/use-element-size.mdx',
  },

  useEventListener: hDocs(
    'useEventListener',
    '3.6.0',
    'Subscribes to events of a given element with a ref'
  ),
  useEyeDropper: hDocs('useEyeDropper', '5.9.0', 'Pick color from any pixel on the screen'),
  useFavicon: hDocs('useFavicon', '5.6.0', 'Changes favicon'),

  useFocusReturn: hDocs(
    'useFocusReturn',
    '2.4.0',
    'Captures last focused element on the page and returns focus to it once given condition is met'
  ),

  useFocusTrap: hDocs('useFocusTrap', '1.0.0', 'Traps focus inside given element'),
  useFocusWithin: hDocs(
    'useFocusWithin',
    '4.2.0',
    'Detects if any element within the given element has focus'
  ),
  useForceUpdate: hDocs(
    'useForceUpdate',
    '2.0.0',
    'Forces the component to rerender without state change'
  ),
  useFormField: hDocs(
    'useFormField',
    '10.0.0',
    'Subscribes a component to a value store carried by its onChange handler'
  ),
  useFullscreen: hDocs(
    'useFullscreen',
    '2.2.0',
    'Enter/exit fullscreen mode with given element or entire page'
  ),
  useHash: hDocs('useHash', '2.1.0', 'Get and set hash value in the URL'),

  useHeadroom: hDocs(
    'useHeadroom',
    '6.0.0',
    'Create headers that are hidden after user scrolls past given distance'
  ),

  useScrollDirection: hDocs(
    'useScrollDirection',
    '9.0.0',
    'Detects whether the user is scrolling up or down'
  ),

  useHoldRepeat: {
    ...hDocs('useHoldRepeat', '10.0.0', 'Repeats an action while a control is held down'),
    searchTags: 'useHoldRepeat press and hold repeat stepper accelerate spinner auto repeat',
  },
  useHoldRepeatHandlers: {
    ...hDocs(
      'useHoldRepeatHandlers',
      '10.0.0',
      'Press-and-hold-to-repeat event handlers for pointer, mouse, touch and keyboard'
    ),
    searchTags:
      'useHoldRepeatHandlers press and hold repeat stepper pointer touch keyboard handlers',
  },
  useHotkeys: hDocs('useHotkeys', '2.1.0', 'Listen for keys combinations on document element'),
  useHover: hDocs('useHover', '3.0.0', 'Detects if given element is hovered'),
  useId: hDocs('useId', '1.0.0', 'Generates memoized random id'),
  useIdle: hDocs('useIdle', '2.2.0', 'Detects if the user does nothing on the page'),
  useInputState: hDocs('useInputState', '3.3.0', 'Manages input state'),
  useIntersection: hDocs(
    'useIntersection',
    '2.1.0',
    'Detects if given element is visible in the viewport or other element with IntersectionObserver'
  ),
  useInterval: hDocs('useInterval', '1.3.0', 'Calls function with a given interval'),

  useIsomorphicEffect: hDocs('useIsomorphicEffect', '1.1.0', 'useLayoutEffect replacement'),

  useListState: hDocs('useListState', '1.0.0', 'Manages array state'),

  useLocalStorage: hDocs(
    'useLocalStorage',
    '4.0.3',
    'Exposes localStorage value as react state, syncs state across opened tabs'
  ),

  useLogger: hDocs('useLogger', '2.2.0', 'Logs given values to console when component renders'),
  useMediaQuery: hDocs(
    'useMediaQuery',
    '1.0.0',
    'Subscribes to media queries with window.matchMedia'
  ),
  useMergedRef: hDocs(
    'useMergedRef',
    '1.0.0',
    'Merges multiple refs objects or functions into one ref callback'
  ),
  useMouse: hDocs('useMouse', '3.0.0', 'Tracks mouse position over the viewport or given element'),

  useMove: hDocs(
    'useMove',
    '2.2.0',
    'Handles move behavior over given element, can be used to build custom sliders'
  ),

  useTilt: {
    ...hDocs('useTilt', '9.9.0', 'Produces roll/tilt values from pointer and device orientation'),
    searchTags: 'useTilt useParallax tilt roll parallax mouse device orientation gyroscope 3d card',
  },

  useNetwork: hDocs('useNetwork', '4.2.0', 'Returns current connection status'),
  useOs: hDocs('useOs', '3.2.0', 'Detects user operating system'),
  usePageLeave: hDocs(
    'usePageLeave',
    '3.4.0',
    'Calls given function when the mouse leaves the page'
  ),
  usePrevious: hDocs('usePrevious', '5.3.0', 'Returns previous value of given state'),
  useQueue: hDocs('useQueue', '1.0.0', 'Manages queue of values'),
  useReducedMotion: hDocs('useReducedMotion', '1.0.0', 'Detects if user prefers to reduce motion'),
  useResizeObserver: hDocs(
    'useResizeObserver',
    '3.0.0',
    'Tracks element size and position changes with ResizeObserver'
  ),
  useScrollIntoView: hDocs('useScrollIntoView', '3.1.0', 'Scrolls given element into view'),
  useSetState: hDocs('useSetState', '3.2.0', 'Manages state with setState-like API'),

  useShallowEffect: hDocs(
    'useShallowEffect',
    '2.2.0',
    'useEffect drop in replacement with dependencies shallow comparison'
  ),

  useTextSelection: hDocs('useTextSelection', '5.1.0', 'Returns current selected text on the page'),
  useTimeout: hDocs('useTimeout', '5.0.0', 'Calls function in given timeout'),
  useToggle: hDocs('useToggle', '2.0.0', 'Switches between given values'),

  useUncontrolled: hDocs(
    'useUncontrolled',
    '2.0.0',
    'Manage state of both controlled and uncontrolled components'
  ),

  useValidatedState: hDocs('useValidatedState', '3.6.0', 'Manages state with validation'),
  useViewportSize: hDocs(
    'useViewportSize',
    '3.0.0',
    'Returns viewport width and height and subscribes to changes'
  ),

  useWindowEvent: hDocs(
    'useWindowEvent',
    '1.0.0',
    'Adds event listener to the window object on component mount and removes the event when the component unmounts'
  ),

  useWindowScroll: hDocs('useWindowScroll', '2.0.0', 'Tracks window scroll position'),
  usePagination: hDocs('usePagination', '2.5.0', 'Manages pagination state'),
  useInViewport: hDocs('useInViewport', '7.4.0', 'Detects if element is visible in the viewport'),
  useMutationObserver: hDocs(
    'useMutationObserver',
    '7.7.0',
    'Subscribe to changes being made to the DOM tree'
  ),
  useMounted: hDocs('useMounted', '7.7.0', 'Returns true if the component is mounted'),
  useStateHistory: hDocs('useStateHistory', '7.7.0', 'Move back/forward in state history'),
  useOrientation: hDocs(
    'useOrientation',
    '7.8.0',
    'Detects device orientation and subscribe to its changes'
  ),
  useFetch: hDocs('useFetch', '7.8.0', 'Fetch data with built-in loading and error states'),
  useIsFirstRender: hDocs(
    'useIsFirstRender',
    '7.8.0',
    'Detects if the component is rendered for the first time'
  ),
  useThrottledState: hDocs('useThrottledState', '7.8.0', 'Throttles state changes'),
  useThrottledValue: hDocs('useThrottledValue', '7.8.0', 'Throttles value changes'),
  useThrottledCallback: hDocs('useThrottledCallback', '7.8.0', 'Throttles function calls'),
  useThrottledEffect: {
    ...hDocs(
      'useThrottledEffect',
      '10.0.0',
      'Runs an effect throttled when its dependencies change'
    ),
    searchTags: 'useThrottledEffect throttle effect useEffect scroll pointer deps',
  },
  useDebouncedCallback: hDocs(
    'useDebouncedCallback',
    '7.8.0',
    'Creates debounced version of the given function'
  ),
  useSet: hDocs('useSet', '7.8.0', 'Use Set as React state'),
  useMap: hDocs('useMap', '7.8.0', 'Use Map as React state'),
  useRadialMove: hDocs(
    'useRadialMove',
    '7.15.0',
    'Handles radial move behavior over given element, can be used to build custom radial sliders'
  ),
  useScrollSpy: hDocs(
    'useScrollSpy',
    '7.16.0',
    'Track scroll position and detect which heading is currently in the viewport, can be used for table of contents'
  ),
  useScroller: hDocs(
    'useScroller',
    '9.0.0',
    'Manages horizontal scroll behavior with scroll state tracking and drag-to-scroll functionality'
  ),
  useFloatingWindow: hDocs('useFloatingWindow', '9.0.0', 'Create draggable floating area'),
  useFileDialog: hDocs('useFileDialog', '7.17.0', 'Capture one or more files from the user'),
  useLongPress: hDocs('useLongPress', '8.1.0', 'Call function on long press'),
  useSelection: hDocs('useSelection', '8.2.0', 'Manages selection state of given dataset'),
  useCollapse: hDocs('useCollapse', '9.0.0', 'Animate height from 0 to auto and vice versa'),
  useMask: hDocs('useMask', '9.1.0', 'Attach real-time input masking to any input element'),
  useRovingIndex: hDocs(
    'useRovingIndex',
    '9.1.0',
    'Implement roving tabindex keyboard navigation pattern'
  ),
  useDrag: hDocs(
    'useDrag',
    '9.2.0',
    'Handle pointer drag gestures with movement, velocity, direction and axis constraints'
  ),
  useSplitter: hDocs(
    'useSplitter',
    '9.3.0',
    'Create resizable split pane layouts with keyboard support, collapsible panels and constraints'
  ),
};
