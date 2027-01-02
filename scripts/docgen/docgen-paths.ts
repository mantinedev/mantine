import { getPath, getPaths } from '../utils/get-path';
import { getDeclarationsPaths } from './get-declarations-paths';

const FILES_PATHS = getPaths([
  // Input
  'packages/@mantine/core/src/components/Input/InputLabel/InputLabel.tsx',
  'packages/@mantine/core/src/components/Input/InputWrapper/InputWrapper.tsx',
  'packages/@mantine/core/src/components/Input/InputDescription/InputDescription.tsx',
  'packages/@mantine/core/src/components/Input/InputError/InputError.tsx',
  'packages/@mantine/core/src/components/Input/InputWarning/InputWarning.tsx',
  'packages/@mantine/core/src/components/Input/InputSuccess/InputSuccess.tsx',

  // Button
  'packages/@mantine/core/src/components/Button/ButtonGroup/ButtonGroup.tsx',
  'packages/@mantine/core/src/components/Button/ButtonGroupSection/ButtonGroupSection.tsx',

  // Avatar
  'packages/@mantine/core/src/components/Avatar/AvatarGroup/AvatarGroup.tsx',

  // ActionIcon
  'packages/@mantine/core/src/components/ActionIcon/ActionIconGroup/ActionIconGroup.tsx',

  // Popover
  'packages/@mantine/core/src/components/Popover/PopoverTarget/PopoverTarget.tsx',
  'packages/@mantine/core/src/components/Popover/PopoverDropdown/PopoverDropdown.tsx',
  'packages/@mantine/core/src/components/Popover/PopoverContextMenu/PopoverContextMenu.tsx',
  'packages/@mantine/core/src/components/Popover/PopoverScrollArea/PopoverScrollArea.tsx',

  // Slider
  'packages/@mantine/core/src/components/Slider/Slider/Slider.tsx',
  'packages/@mantine/core/src/components/Slider/RangeSlider/RangeSlider.tsx',

  // Switch
  'packages/@mantine/core/src/components/Switch/SwitchGroup/SwitchGroup.tsx',

  // Checkbox
  'packages/@mantine/core/src/components/Checkbox/CheckboxGroup/CheckboxGroup.tsx',
  'packages/@mantine/core/src/components/Checkbox/CheckboxIndicator/CheckboxIndicator.tsx',
  'packages/@mantine/core/src/components/Checkbox/CheckboxCard/CheckboxCard.tsx',

  // Radio
  'packages/@mantine/core/src/components/Radio/RadioGroup/RadioGroup.tsx',
  'packages/@mantine/core/src/components/Radio/RadioIndicator/RadioIndicator.tsx',
  'packages/@mantine/core/src/components/Radio/RadioCard/RadioCard.tsx',

  // Tabs
  'packages/@mantine/core/src/components/Tabs/TabsTab/TabsTab.tsx',
  'packages/@mantine/core/src/components/Tabs/TabsList/TabsList.tsx',
  'packages/@mantine/core/src/components/Tabs/TabsPanel/TabsPanel.tsx',

  // Table
  'packages/@mantine/core/src/components/Table/TableScrollContainer.tsx',

  // Toolbar
  'packages/@mantine/core/src/components/Toolbar/ToolbarToggle/ToolbarToggle.tsx',
  'packages/@mantine/core/src/components/Toolbar/ToolbarToggleGroup/ToolbarToggleGroup.tsx',
  'packages/@mantine/core/src/components/Toolbar/ToolbarToggleItem/ToolbarToggleItem.tsx',

  // Tour
  'packages/@mantine/core/src/components/Tour/TourStep/TourStep.tsx',
  'packages/@mantine/core/src/components/Tour/TourRoot/TourRoot.tsx',
  'packages/@mantine/core/src/components/Tour/TourTooltip/TourTooltip.tsx',
  'packages/@mantine/core/src/components/Tour/TourOverlay/TourOverlay.tsx',
  'packages/@mantine/core/src/components/Tour/TourBeacon/TourBeacon.tsx',

  // Accordion
  'packages/@mantine/core/src/components/Accordion/AccordionItem/AccordionItem.tsx',
  'packages/@mantine/core/src/components/Accordion/AccordionControl/AccordionControl.tsx',
  'packages/@mantine/core/src/components/Accordion/AccordionPanel/AccordionPanel.tsx',

  // Pill
  'packages/@mantine/core/src/components/Pill/PillGroup/PillGroup.tsx',

  // PillsInput
  'packages/@mantine/core/src/components/PillsInput/PillsInputField/PillsInputField.tsx',

  // Pagination
  'packages/@mantine/core/src/components/Pagination/PaginationRoot/PaginationRoot.tsx',
  'packages/@mantine/core/src/components/Pagination/PaginationItems/PaginationItems.tsx',
  'packages/@mantine/core/src/components/Pagination/PaginationDots/PaginationDots.tsx',
  'packages/@mantine/core/src/components/Pagination/PaginationEdges/PaginationEdges.tsx',
  'packages/@mantine/core/src/components/Pagination/PaginationControl/PaginationControl.tsx',

  // Combobox
  'packages/@mantine/core/src/components/Combobox/ComboboxOption/ComboboxOption.tsx',
  'packages/@mantine/core/src/components/Combobox/ComboboxDropdown/ComboboxDropdown.tsx',
  'packages/@mantine/core/src/components/Combobox/ComboboxTarget/ComboboxTarget.tsx',
  'packages/@mantine/core/src/components/Combobox/ComboboxDropdownTarget/ComboboxDropdownTarget.tsx',
  'packages/@mantine/core/src/components/Combobox/ComboboxEventsTarget/ComboboxEventsTarget.tsx',
  'packages/@mantine/core/src/components/Combobox/ComboboxGroup/ComboboxGroup.tsx',

  // AppShell
  'packages/@mantine/core/src/components/AppShell/AppShellAside/AppShellAside.tsx',
  'packages/@mantine/core/src/components/AppShell/AppShellNavbar/AppShellNavbar.tsx',
  'packages/@mantine/core/src/components/AppShell/AppShellHeader/AppShellHeader.tsx',
  'packages/@mantine/core/src/components/AppShell/AppShellFooter/AppShellFooter.tsx',
  'packages/@mantine/core/src/components/AppShell/AppShellSection/AppShellSection.tsx',

  // Grid
  'packages/@mantine/core/src/components/Grid/GridCol/GridCol.tsx',

  // HoverCard
  'packages/@mantine/core/src/components/HoverCard/HoverCardTarget/HoverCardTarget.tsx',
  'packages/@mantine/core/src/components/HoverCard/HoverCardGroup/HoverCardGroup.tsx',

  // Menu
  'packages/@mantine/core/src/components/Menu/MenuItem/MenuItem.tsx',
  'packages/@mantine/core/src/components/Menu/MenuTarget/MenuTarget.tsx',
  'packages/@mantine/core/src/components/Menu/MenuSearch/MenuSearch.tsx',
  'packages/@mantine/core/src/components/Menu/MenuLoadMore/MenuLoadMore.tsx',
  'packages/@mantine/core/src/components/Menu/MenuCheckboxItem/MenuCheckboxItem.tsx',
  'packages/@mantine/core/src/components/Menu/MenuRadioItem/MenuRadioItem.tsx',
  'packages/@mantine/core/src/components/Menu/MenuRadioGroup/MenuRadioGroup.tsx',
  'packages/@mantine/core/src/components/Menu/MenuCheckboxGroup/MenuCheckboxGroup.tsx',
  'packages/@mantine/core/src/components/Menu/MenuContextMenu/MenuContextMenu.tsx',
  'packages/@mantine/core/src/components/Menu/MenuSub/MenuSub.tsx',
  'packages/@mantine/core/src/components/Menu/MenuSubItem/MenuSubItem.tsx',
  'packages/@mantine/core/src/components/Menu/MenuSubTarget/MenuSubTarget.tsx',

  // Progress
  'packages/@mantine/core/src/components/Progress/ProgressSection/ProgressSection.tsx',
  'packages/@mantine/core/src/components/Progress/ProgressRoot/ProgressRoot.tsx',

  // Chip
  'packages/@mantine/core/src/components/Chip/ChipGroup/ChipGroup.tsx',

  // Card
  'packages/@mantine/core/src/components/Card/CardSection/CardSection.tsx',

  // Stepper
  'packages/@mantine/core/src/components/Stepper/StepperStep/StepperStep.tsx',

  // Timeline
  'packages/@mantine/core/src/components/Timeline/TimelineItem/TimelineItem.tsx',

  // Timer
  'packages/@mantine/core/src/components/Timer/TimerSegment.tsx',
  'packages/@mantine/core/src/components/Timer/TimerSeparator.tsx',
  'packages/@mantine/core/src/components/Timer/TimerControl.tsx',

  // Editable
  'packages/@mantine/core/src/components/Editable/EditableArea.tsx',
  'packages/@mantine/core/src/components/Editable/EditablePreview.tsx',
  'packages/@mantine/core/src/components/Editable/EditableInput.tsx',
  'packages/@mantine/core/src/components/Editable/EditableTextarea.tsx',
  'packages/@mantine/core/src/components/Editable/EditableControl.tsx',
  'packages/@mantine/core/src/components/Editable/EditableEditTrigger.tsx',
  'packages/@mantine/core/src/components/Editable/EditableSubmitTrigger.tsx',
  'packages/@mantine/core/src/components/Editable/EditableCancelTrigger.tsx',

  // Persona
  'packages/@mantine/core/src/components/Persona/PersonaAvatar.tsx',
  'packages/@mantine/core/src/components/Persona/PersonaPresence.tsx',
  'packages/@mantine/core/src/components/Persona/PersonaText.tsx',

  // Stat
  'packages/@mantine/core/src/components/Stat/StatLabel.tsx',
  'packages/@mantine/core/src/components/Stat/StatValue.tsx',
  'packages/@mantine/core/src/components/Stat/StatDiff.tsx',
  'packages/@mantine/core/src/components/Stat/StatIcon.tsx',
  'packages/@mantine/core/src/components/Stat/StatCountdown.tsx',

  // Tilt
  'packages/@mantine/core/src/components/Tilt/TiltLayer.tsx',

  // List
  'packages/@mantine/core/src/components/List/ListItem/ListItem.tsx',

  // DataList
  'packages/@mantine/core/src/components/DataList/DataListItem/DataListItem.tsx',
  'packages/@mantine/core/src/components/DataList/DataListItemLabel/DataListItemLabel.tsx',
  'packages/@mantine/core/src/components/DataList/DataListItemValue/DataListItemValue.tsx',

  // EmptyState
  'packages/@mantine/core/src/components/EmptyState/EmptyStateIndicator/EmptyStateIndicator.tsx',
  'packages/@mantine/core/src/components/EmptyState/EmptyStateTitle/EmptyStateTitle.tsx',
  'packages/@mantine/core/src/components/EmptyState/EmptyStateDescription/EmptyStateDescription.tsx',
  'packages/@mantine/core/src/components/EmptyState/EmptyStateActions/EmptyStateActions.tsx',

  // Menubar
  'packages/@mantine/core/src/components/Menubar/MenubarMenu/MenubarMenu.tsx',
  'packages/@mantine/core/src/components/Menubar/MenubarTarget/MenubarTarget.tsx',
  'packages/@mantine/core/src/components/Menubar/MenubarDropdown/MenubarDropdown.tsx',

  // Mentions
  'packages/@mantine/core/src/components/Mentions/Mention.tsx',

  // Splitter
  'packages/@mantine/core/src/components/Splitter/SplitterPane/SplitterPane.tsx',

  // Tilt
  'packages/@mantine/core/src/components/Tilt/TiltLayer.tsx',

  // ColorPicker
  'packages/@mantine/core/src/components/ColorPicker/AlphaSlider/AlphaSlider.tsx',
  'packages/@mantine/core/src/components/ColorPicker/HueSlider/HueSlider.tsx',
  'packages/@mantine/core/src/components/Mentions/Mention.tsx',

  // Spotlight
  'packages/@mantine/spotlight/src/Spotlight.tsx',
  'packages/@mantine/spotlight/src/SpotlightAction.tsx',
  'packages/@mantine/spotlight/src/SpotlightActionsGroup.tsx',
  'packages/@mantine/spotlight/src/SpotlightRoot.tsx',
  'packages/@mantine/spotlight/src/SpotlightSearch.tsx',

  // Carousel
  'packages/@mantine/carousel/src/Carousel.tsx',

  // Dropzone
  'packages/@mantine/dropzone/src/Dropzone.tsx',
  'packages/@mantine/dropzone/src/DropzoneFullScreen.tsx',

  // CodeHighlight
  'packages/@mantine/code-highlight/src/CodeHighlight/CodeHighlight.tsx',
  'packages/@mantine/code-highlight/src/CodeHighlightTabs/CodeHighlightTabs.tsx',
  'packages/@mantine/code-highlight/src/CodeHighlightFileTree/CodeHighlightFileTree.tsx',
  'packages/@mantine/code-highlight/src/CodeHighlight/InlineCodeHighlight.tsx',
  'packages/@mantine/code-highlight/src/JsonViewer/JsonViewer.tsx',
  'packages/@mantine/code-highlight/src/Diff/Diff.tsx',

  // Nprogress
  'packages/@mantine/nprogress/src/NavigationProgress.tsx',

  // Emoji
  'packages/@mantine/emoji/src/components/EmojiPicker/EmojiPicker.tsx',
  'packages/@mantine/emoji/src/components/EmojiPickerInput/EmojiPickerInput.tsx',
  'packages/@mantine/emoji/src/components/EmojiPickerPopover/EmojiPickerPopover.tsx',

  // Modals
  'packages/@mantine/modals/src/ModalsProvider.tsx',

  // Tiptap
  'packages/@mantine/tiptap/src/RichTextEditor.tsx',

  // Notifications
  'packages/@mantine/notifications/src/Notifications.tsx',

  // Lightbox
  'packages/@mantine/lightbox/src/Lightbox.tsx',
  'packages/@mantine/lightbox/src/LightboxRoot/LightboxRoot.tsx',
  'packages/@mantine/lightbox/src/LightboxToolbar/LightboxToolbar.tsx',
  'packages/@mantine/lightbox/src/LightboxSlides/LightboxSlides.tsx',
  'packages/@mantine/lightbox/src/LightboxSlide/LightboxSlide.tsx',
  'packages/@mantine/lightbox/src/LightboxThumbnails/LightboxThumbnails.tsx',
  'packages/@mantine/lightbox/src/LightboxNavigation/LightboxNavigation.tsx',
  'packages/@mantine/lightbox/src/LightboxCaption/LightboxCaption.tsx',
  'packages/@mantine/lightbox/src/LightboxCloseButton/LightboxCloseButton.tsx',
  'packages/@mantine/lightbox/src/LightboxProvider/LightboxProvider.tsx',

  // Schedule
  'packages/@mantine/schedule/src/components/DayView/DayView.tsx',
  'packages/@mantine/schedule/src/components/AgendaView/AgendaView.tsx',
  'packages/@mantine/schedule/src/components/MonthView/MonthView.tsx',
  'packages/@mantine/schedule/src/components/WeekView/WeekView.tsx',
  'packages/@mantine/schedule/src/components/YearView/YearView.tsx',
  'packages/@mantine/schedule/src/components/Schedule/Schedule.tsx',
  'packages/@mantine/schedule/src/components/MobileMonthView/MobileMonthView.tsx',
  'packages/@mantine/schedule/src/components/ResourcesDayView/ResourcesDayView.tsx',
  'packages/@mantine/schedule/src/components/ResourcesWeekView/ResourcesWeekView.tsx',
  'packages/@mantine/schedule/src/components/ResourcesMonthView/ResourcesMonthView.tsx',
  'packages/@mantine/schedule/src/components/ResourcesSchedule/ResourcesSchedule.tsx',

  // DataGrid
  'packages/@mantine/data-grid/src/DataGrid.tsx',
]);

export const DOCGEN_PATHS = getDeclarationsPaths([
  { type: 'package', path: getPath('packages/@mantine/core/src/components') },
  { type: 'package', path: getPath('packages/@mantine/dates/src/components') },
  { type: 'package', path: getPath('packages/@mantine/charts/src') },
  { type: 'package', path: getPath('packages/@mantine/data-grid/src') },
  ...FILES_PATHS.map((filePath) => ({ type: 'file' as const, path: filePath })),
]);
