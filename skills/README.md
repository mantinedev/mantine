# Mantine Skills for AI Agents

A collection of [Claude Code skills](https://docs.anthropic.com/en/docs/claude-code/skills) for building with [Mantine](https://mantine.dev/).
These skills target Mantine 10.x. Other agents can install them via [skills.sh](https://skills.sh/).

## Claude Code Plugin

The `mantine` plugin installs every skill below together with the [Mantine MCP server](https://mantine.dev/guides/llms/#mcp-server), which lets the agent search and read the Mantine documentation. Run in Claude Code:

```
/plugin install mantine --marketplace mantinedev/skills
```

On Claude Code versions before 2.1.275, add the marketplace first:

```
/plugin marketplace add mantinedev/skills
/plugin install mantine@mantine
```

- The MCP server runs with `npx` and needs Node.js 22 or later.
- Skills load automatically when a task matches them. To call one by name, prefix it with the plugin name: `/mantine:mantine-form`.
- If you installed the skills with `npx skills add` or the server with `claude mcp add mantine`, remove them, or Claude Code loads both copies.
- Plugins from this marketplace do not update automatically. Run `/plugin`, open Marketplaces and enable auto-update for `mantine`, or update by hand with `claude plugin update mantine@mantine`.

The same plugin installs in Codex, GitHub Copilot CLI and Qwen Code. Commands for these and other agents are in the [Get started with agents](https://mantine.dev/getting-started/#get-started-with-agents) section of the Mantine documentation.

## Available Skills

### `mantine-combobox`

Build custom dropdown/select/autocomplete/multiselect components using Mantine's Combobox primitives.

Use when: creating a custom select-like component, building a searchable dropdown, implementing multi-select or tags input, customizing option rendering, adding custom filtering logic, or working with `useCombobox`, `Combobox.Target`, `Combobox.Option`, or `Combobox.Dropdown`.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-combobox
```

Example prompts:

- "Build a searchable user picker with avatars in the options and server-side search"
- "Add a branch switcher dropdown to the toolbar: button trigger, search inside, long list"

---

### `mantine-form`

Build forms using `@mantine/form`.

Use when: setting up a form with `useForm`, adding validation rules or async validation, working with nested object or array fields, reading values or dirty state during render (`useWatchValue`, `useDirty`), splitting a form into components or reusing field components across forms (`createFormContext`, `getField`), building custom inputs with `useFormField`, using the standalone `useField` hook, or any task involving `useForm`, `getInputProps`, `onSubmit`, `insertListItem`, or form validation.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-form
```

Example prompts:

- "Build a checkout form validated with zod: billing address is required only when it differs from shipping"
- "Add an invoice form with a list of line items, per-line validation and server errors shown on fields"

---

### `mantine-data-grid`

Build data tables with `@mantine/data-grid` (DataGrid on TanStack Table v9).

Use when: building an admin list, orders table or any table with sorting, filtering or pagination, connecting a grid to an API with server-side sorting, filtering and pagination, adding row selection with bulk actions, row actions or inline cell/row editing, rendering grouped rows, tree data, pinned or resizable columns or virtualized large datasets, adding a toolbar, filter controls, export or a custom footer, or working with `DataGrid`, `useDataGrid`, `DataGridColumnDef` or `@tanstack/react-table` in a Mantine app.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-data-grid
```

Example prompts:

- "Build an orders table loaded from /api/orders with server-side sorting, a status filter, search by customer and pagination"
- "Make the products table editable inline: price as a number input, status as a select, save each row to the API and show errors"

---

### `mantine-calendar`

Build custom calendars and date pickers with `@mantine/dates`: per-day content and states, your own selection rules, custom periods and display-only calendars.

Use when: a calendar shows data per day (prices, free slots, event dots, an activity heatmap), days are unavailable with a reason or a range must not cross booked days, the selection is not a plain date or range (stays, fixed-length periods, fiscal quarters, week or custom-period pickers), a calendar sits next to time slots, presets or a toolbar, or working with `Calendar`, `useCalendar`, `getDayProps`, `renderDay`, `excludeDate`, `getMonthControlProps`, `Month`, `Day`, `CalendarHeader` or `PickerControl`.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-calendar
```

Example prompts:

- "Build a booking calendar for a holiday flat: two months, nightly price under each day, booked nights unavailable, check-out allowed on the morning of a booked night"
- "Add an appointment picker: calendar on the left, free time slots of the picked day on the right, days without slots disabled"

---

### `mantine-custom-components`

Build custom components that integrate with Mantine's theming, Styles API, and core features.

Use when: creating a new component using `factory()`, `polymorphicFactory()`, or `genericFactory()`, adding Styles API support (`classNames`, `styles`, `vars`, `unstyled`), implementing CSS variables via `createVarsResolver`, building compound components, registering a component with `MantineProvider` via `Component.extend()`, or working with `Factory`, `useProps`, `useStyles`, `BoxProps`, `StylesApiProps`, or `ElementProps`.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-custom-components
```

Example prompts:

- "Create a StatCard component with variants, sizes and Styles API that can be configured from the theme"
- "Convert src/AvatarStack.tsx to a Mantine-style component: CSS module, CSS variables, no inline styles"

### `mantine-ui`

Visual and component decisions for interfaces built with Mantine: which component fits a piece of data, button and action variants, text hierarchy, surfaces and nesting, lists of repeated rows, icons and spacing. Use it together with the task skills (`mantine-form`, `mantine-combobox`): they cover the logic, `mantine-ui` covers how it looks. It ships a checker (`scripts/check.mjs`) that the agent runs on the project, and a review pass that checks screenshots against a checklist before the work is handed back.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-ui
```

Example prompts:

- "Review this settings page and make it consistent with the Mantine look"
- "Build a pricing table with three plans, one of them highlighted"

### `mantine-testing`

Component tests for Mantine interfaces with React Testing Library in jsdom: render setup and stubs, how to interact with every Mantine input, modals and notifications, dnd-kit reordering, forms built with `@mantine/form`, and test structure (one behavior per test). Use it with the task skills whenever tests are part of the job.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-testing
```

Example prompts:

- "Write tests for the checkout form: validation, conditional shipping address, submit payload"
- "The date picker tests fail in jsdom, fix them"

### `mantine-schedule`

Build calendar and scheduling interfaces with `@mantine/schedule`: day, week, month, year and agenda views, and resources views with people, rooms or machines as rows.

Use when: adding a calendar with `Schedule`, `DayView`, `WeekView`, `MonthView`, `YearView`, `AgendaView` or `MobileMonthView`, building a booking page, team rota or room planner with `ResourcesSchedule` and the `Resources*View` components, creating events from slot clicks or drag selection, moving and resizing events with validation, recurring events, business hours and blocked time, or custom event rendering.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-schedule
```

Example prompts:

- "Build a room booking page: rooms as rows, drag across free slots to book, no double booking"
- "Add a clinic appointments calendar with recurring lunch breaks that cannot be booked and an edit modal"

### `mantine-theming`

Create or apply a Mantine theme with [themes.mantine.dev](https://themes.mantine.dev/): pick a preset, tweak colors, fonts and sizes in the theme editor and share the link, or describe the look you want and let the agent build the theme. The skill wires the theme, CSS variables resolver, preset component styles and fonts into your `MantineProvider`. Includes scripts that generate palettes, gray and dark ramps and shadows exactly like the site.

Use when: sharing a themes.mantine.dev preset, editor, colors generator, typography or shadows generator link, pasting a prompt copied from the site, naming a preset, handing over the theme ZIP from the editor, asking for a new theme from a description, changing the app's colors, fonts, sizes or shadows, generating a palette from a brand color, or building pages in a preset's style.

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-theming
```

Example prompts:

- "Apply this theme to my app: https://themes.mantine.dev/?preset=slate&colors=brand:%23176d75&primary=brand"
- "Use the Saltwater Pass preset, but with our brand color #e8590c as the primary color"
- "Create a theme for our invoicing app: brand color #6d28d9, warm grays, compact, serif headings"

## Install All Skills

```sh
npx skills add https://github.com/mantinedev/skills --skill mantine-combobox
npx skills add https://github.com/mantinedev/skills --skill mantine-form
npx skills add https://github.com/mantinedev/skills --skill mantine-custom-components
npx skills add https://github.com/mantinedev/skills --skill mantine-ui
npx skills add https://github.com/mantinedev/skills --skill mantine-testing
npx skills add https://github.com/mantinedev/skills --skill mantine-schedule
npx skills add https://github.com/mantinedev/skills --skill mantine-calendar
npx skills add https://github.com/mantinedev/skills --skill mantine-data-grid
npx skills add https://github.com/mantinedev/skills --skill mantine-theming
```

## Maintainers

Edit skills in `skills/<name>/` on [Mantine’s `10.0` branch](https://github.com/mantinedev/mantine/tree/10.0/skills). Users install them from [mantinedev/skills](https://github.com/mantinedev/skills); do not edit the mirror by hand.

To publish, open [Actions → Sync skills](https://github.com/mantinedev/mantine/actions/workflows/sync-skills.yml), select **Run workflow**, and leave the branch set to `master`. The workflow reads the latest skills from `10.0`, including the public README and plugin files. It pushes one commit to the mirror’s `master` branch if anything changed, including skill removals.

For initial setup, add a write-enabled SSH deploy key to `mantinedev/skills` and store its private key in the `SKILLS_DEPLOY_KEY` Actions secret in `mantinedev/mantine`.

- Each skill is a folder with `SKILL.md` (frontmatter `name` and `description`, then the instructions) and `references/` with the API summary and the patterns the skill links to.
- Skills describe the public API of the published packages only. They are installed by users who do not have this repository, so never reference monorepo paths, Storybook or internal tooling.
- Target only the latest Mantine version. Update examples and references together. Omit compatibility notes and workarounds for older releases.
- Validate changes with example prompts from this README in a clean project that has only the skill installed, then review the output.
- The folder name `skills/` is not read by Claude Code (`.claude/skills/`) or Codex (`.codex/skills/`, `.agents/skills/`), so the skills are not loaded automatically while working on this repository.
- Scripts are referenced as `${CLAUDE_SKILL_DIR}/scripts/...` in `SKILL.md` (Claude Code substitutes the skill's folder, other agents are told what it means) and as `<skill folder>/scripts/...` in reference files. A bare `scripts/...` path breaks when the skill is installed as a plugin, because the agent runs scripts from the project directory.
- The mirror is also a Claude Code plugin and its marketplace. Sync: skill folders go to `skills/` in the mirror; this README without the Maintainers section, `.claude-plugin/` and `.mcp.json` go to the mirror root. Validate with `claude plugin validate <mirror path>`. `plugin.json` has no `version` on purpose, so installed plugins follow the mirror's latest commit.
- The MCP server is declared twice with the same name, in `plugin.json` (`mcpServers`) and in `.mcp.json`: Qwen Code reads only the first when it installs the plugin from the marketplace, VS Code reads only the second. Claude Code and Codex start one server. Codex, GitHub Copilot and Qwen Code install the same plugin, so keep it in the Claude Code plugin format they all read.
