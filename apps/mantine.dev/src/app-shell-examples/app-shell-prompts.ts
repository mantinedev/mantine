import type { AppShellExampleId } from './examples';

const padding = "Set AppShell padding to { base: 'md', sm: 'xl' }.";
const header = 'Use a 60px AppShell.Header.';
const navbar =
  "Use a 260px AppShell.Navbar with breakpoint 'sm'. Keep it open on desktop. Below 'sm', start it closed and toggle navbar.collapsed.mobile from the header.";
const sections =
  'In the navbar, put the scrollable region in a growing AppShell.Section and keep the bottom section outside it.';
const fullLayout =
  "Add a 60px AppShell.Footer and a 300px AppShell.Aside with breakpoint 'md' and collapsed.mobile set to true.";
const altLayout =
  'Set layout="alt" so the side sections span the viewport height. Provide a way to close the mobile navbar from inside it.';
const resize =
  'Pass the controller from useAppShellResize to the AppShell resize prop. Limit navbar width to 200–500px and header height to 48–120px. Provide a reset action with resize.resetAll.';

const instructions: Record<AppShellExampleId, string[]> = {
  BasicAppShell: [header, navbar, sections, padding],
  ResponsiveSizes: [
    'Set header.height to { base: 60, md: 70, lg: 80 } and navbar.width to { base: 200, md: 300, lg: 400 }. Render AppShell.Header and AppShell.Navbar.',
    "Use navbar breakpoint 'sm'. Keep the navbar open on desktop and toggle collapsed.mobile from the header, initially closed.",
    sections,
    padding,
  ],
  MobileNavbar: [
    header,
    "Configure a 300px AppShell.Navbar with breakpoint 'sm' and collapsed.desktop set to true. Show navigation in the header from 'sm' upward. Below 'sm', use the header to toggle collapsed.mobile, initially closed.",
    'Use a growing AppShell.Section above a pinned bottom section in the navbar.',
    padding,
  ],
  MobileTabBar: [
    header,
    "Configure a 260px AppShell.Navbar with breakpoint 'sm' and collapsed.mobile set to true.",
    'Move navigation to AppShell.Footer below \'sm\'. Set footer.height to { base: 60, sm: 0 } and hiddenFrom="sm" on the footer so it takes no desktop space.',
    padding,
  ],
  CollapseDesktop: [
    header,
    "Use a 260px AppShell.Navbar with breakpoint 'sm'. Track collapsed.mobile and collapsed.desktop independently: initially closed on mobile and open on desktop. In the header, toggle only the state for the current breakpoint.",
    sections,
    padding,
  ],
  MiniNavbar: [
    header,
    "Configure AppShell.Navbar with breakpoint 'sm'. On desktop, toggle navbar.width between 260 and 72 to keep a narrow rail visible instead of collapsing the section. Below 'sm', toggle collapsed.mobile independently, initially closed.",
    sections,
    padding,
  ],
  AsideDetails: [
    header,
    navbar,
    "Add a 320px AppShell.Aside with breakpoint 'sm'. Drive both aside.collapsed.desktop and aside.collapsed.mobile from the same selection state. Open it on selection and collapse it when the selection is cleared.",
    padding,
  ],
  FullLayout: [header, navbar, fullLayout, padding],
  AltLayout: [altLayout, header, navbar, fullLayout, padding],
  NoTransitions: [header, navbar, 'Set transitionDuration={0} on AppShell.', padding],
  Disabled: [
    header,
    navbar,
    'Toggle the AppShell disabled prop to hide the shell sections and remove their offsets. Keep the toggle in AppShell.Main so the user can restore the layout.',
    padding,
  ],
  Headroom: [
    header,
    'Read pinned from useHeadroom({ fixedAt: 120 }). Set header.collapsed to !pinned so the header hides on downward scroll and reappears on upward scroll.',
    'Set header.offset to false and give AppShell.Main stable top padding of var(--app-shell-header-height) so the page does not jump as the header moves.',
    padding,
  ],
  NavbarSection: [
    header,
    navbar,
    'Split the navbar into three AppShell.Section elements. Keep the first and last at their natural height. Give the middle section grow and component={ScrollArea} so only that section scrolls.',
    padding,
  ],
  ChatLayout: [
    header,
    "Use a 300px AppShell.Navbar with breakpoint 'sm'. Toggle collapsed.mobile from the header, initially closed, and close it after navigation.",
    'Put a fixed-height section above a growing scrollable AppShell.Section in the navbar. Make AppShell.Main a 100dvh flex column with no extra shell padding. Keep the top and bottom regions from shrinking and let only the middle region scroll with flex: 1 and min-height: 0.',
  ],
  StaticMode: [
    'Set mode="static" so the shell sections occupy a CSS grid in normal document flow.',
    header,
    navbar,
    sections,
    padding,
  ],
  NestedAppShell: [
    'Use an outer AppShell with mode="fixed" and a 60px AppShell.Header.',
    padding,
    'Inside the outer AppShell.Main, add a second AppShell with mode="static", withBorder, padding="md", and a 50px header. Render its Header and Main with component="div" to avoid nested page landmarks.',
    "Give the inner shell a 250px AppShell.Navbar with breakpoint 'sm'. Keep it open on desktop and toggle collapsed.mobile from the inner header, initially closed.",
  ],
  ResizableAppShell: [header, navbar, resize, padding],
  ResizableAltLayout: [
    altLayout,
    header,
    navbar,
    "Add a 260px AppShell.Aside with breakpoint 'sm' and collapsed.mobile set to true.",
    resize,
    'Configure the same controller to resize the aside between 200 and 500px.',
    padding,
  ],
  PersistedResize: [
    header,
    "Use a 260px AppShell.Navbar with breakpoint 'sm' and independent mobile and desktop collapse state. Start open on desktop and closed on mobile, with a header toggle at each breakpoint.",
    'Pass useAppShellResize to AppShell via the resize prop. Configure navbar min: 200, max: 500, collapseThreshold: 120. In onCollapseChange, update navbar.collapsed.desktop when the navbar crosses the threshold.',
    'Store AppShellResizeSizes in local storage. Supply them as initialSizes and save changes in onResizeEnd. To reset, call resetAll, remove the stored sizes and reopen the desktop navbar.',
    padding,
  ],
};

export function getAppShellPrompt(exampleId: AppShellExampleId) {
  return [
    'Adapt the existing application layout using AppShell from @mantine/core. Place the existing page content in AppShell.Main.',
    ...instructions[exampleId],
  ].join('\n\n');
}
