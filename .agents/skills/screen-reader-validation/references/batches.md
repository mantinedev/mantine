# Screen reader audit batches

Use the [overnight plan](overnight-plan.md) to choose a batch and budget a 10-hour session.

## Coordinate one batch

1. Use the requested targets in priority order. A planning request does not start an audit. For unattended runs, confirm fix authorization and a desktop window up front. The Mac needs an awake, unlocked session. Only inside that window, prefix **every** `doctor` and `run` command with `MANTINE_VO_UNTIL="${end:?}"`, where `end` is the same approved ISO timestamp with UTC offset. The CLI reserves the last 10 seconds for cleanup. Report any forced timeout as incomplete, including unconfirmed cleanup.
2. Follow [steps 1–8](../SKILL.md#1-research-and-build-stories) per target. When using subagents, parallelize research, story and route preparation, and transcript analysis. After baseline, delegate fixes to disjoint files. Assign one owner per shared primitive. Workers return evidence and proposed checks; only the coordinator runs browsers, `vo`, heavy checks and review.
3. Serve the batch together, e.g. `COMPONENT='@(ModalVoiceOver|DrawerVoiceOver)' npm run storybook:worktree`. Verify each ID in `/index.json`. Check decorator overrides: Storybook disables focus trapping on its `ModalsProvider`. Freeze the serving checkout during browser runs to prevent hot reloads.
4. Run heavy jobs serially. Collect baselines for affected targets before editing shared code. Check the combined diff for visual or public API changes, freeze writes and run [parallel-review](../../parallel-review/SKILL.md) once for the batch of fixes as in step 5. Recheck affected consumers, including previously passing ones, before cleanup. The coordinator verifies results against the original expectations.
5. Track per-route commands, results, timings, fixture paths and the next step outside the checkout. Budget final runs using baseline times. Stop taking new targets early enough for review, replays and cleanup. Stop desktop input on interruption or at the cutoff. Never start a route too late to finish.
6. Report passed, fixed and revalidated, unresolved, blocked and unstarted targets separately. Missing review coverage or inconclusive VoiceOver evidence is not a pass. Keep unresolved fixtures and give the next command to resume. Leave fixes uncommitted unless requested.

## Audit queue

Prioritize shared behavior before consumers. Each row groups related scenarios, not interchangeable results. Test each requested component. Cover simple controls only inside these interactions. Split large targets by mode. Record unsupported CLI actions (for example, Command shortcuts or native file dialogs) as gaps even when headless checks pass.

### First: shared focus and selection

| Targets | Distinct checks |
| --- | --- |
| FocusTrap, Modal, Drawer, ModalsProvider | Initial focus, nested stacks, inactive layers, dismiss and return |
| Popover, HoverCard, Tooltip | Trigger relationships, focus access, portals, nested Escape |
| Menu, Menubar | Submenus, context triggers, search, typeahead, checked items |
| Combobox, Select, Autocomplete, ComboboxPopover | Button vs editable targets, active vs committed value, virtual and async results |
| PillsInput, MultiSelect, TagsInput | Create, remove, reorder, overflow and limits |
| Tree, FlatTreeNode | Hierarchy, checking, async children, virtual rows, keyboard drag and drop |
| TreeSelect, Cascader | Partial selections, column navigation, filtered paths |
| Mentions, PhoneInput | Text caret and suggestions, country search, drawer transfer |
| Tabs, Toolbar, Accordion | Roving focus, activation, groups, panel visibility |

### Next: specialized workflows

| Targets | Distinct checks |
| --- | --- |
| Calendar, MiniCalendar, DatePicker, WeekPicker, MonthPicker, QuarterPicker, YearPicker | Grid boundaries, level changes, disabled dates, ranges and multiple selection |
| DatePickerInput, WeekPickerInput, MonthPickerInput, QuarterPickerInput, YearPickerInput | Draft vs committed dates, presets, popup variants and cancellation |
| DateInput, MaskedDateInput, TimePicker, TimeGrid, InlineDateTimePicker, DateTimePicker | Typed values, segments, time formats, date-to-time handoff |
| Spotlight, Tour | Command search, result counts, guided steps, cancellation |
| EmojiPicker, EmojiPickerPopover, EmojiPickerInput | Virtual grid, search, skin-tone popup and selection |
| DataGrid | Table, grid and list modes, virtualization, sort/filter, selection, editing, reorder |
| Schedule, ResourcesSchedule | Day/week/month, year, agenda, mobile, events, resource navigation, drag alternatives |
| RichTextEditor | Editing, selection preservation, formatting, links, tables, contextual controls |
| Carousel, Lightbox | Hidden slides, announcements, autoplay, fullscreen and zoom |
| JsonViewer, CodeHighlightTabs, CodeHighlightFileTree, Diff | Tree and tab navigation, collapsed content, focus after reveal |
| Notifications, ActionBar, Dialog | Dynamic announcements, queues, updates, dismissal and focus |

### Then: other composite interactions

| Targets | Distinct checks |
| --- | --- |
| Editable, PinInput, MaskInput, NumberInput | Edit and cancel, automatic focus, paste, formatting and stepping |
| FileInput, Dropzone | Keyboard alternatives, cancellation, rejection, clear, fullscreen |
| Checkbox.Group, Radio.Group, Switch.Group, Chip.Group, SegmentedControl, Rating | Group labels, cards, mixed state, limits, fractional values |
| Slider, RangeSlider, AngleSlider, CompareSlider | Bounds, values, distinct thumbs, orientation |
| ColorWheel, HueSlider, AlphaSlider, ColorPicker, ColorInput | Nonvisual value adjustment, swatches and popup access |
| ImageCropper, FloatingWindow, Splitter, AppShell | Keyboard move, zoom, resize, pane state and collapsed navigation |
| Stepper, Pagination, NavLink, TableOfContents | Current item, nested links, disabled steps, destination focus |
| Breadcrumbs, OverflowList, ScrollArea, Scroller | Overflow menu, focus recovery, keyboard scrolling |
| AreaChart, BarChart, LineChart, CompositeChart, CandlestickChart, ChartBrush | Arrow navigation, series, units, range changes |
| PieChart, DonutChart, RadarChart, RadialBarChart, FunnelChart, ScatterChart, BubbleChart | Point and category announcements, tooltip alternatives |
