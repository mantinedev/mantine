#!/usr/bin/env node
// Checks a Mantine project against the mechanical rules of the mantine-ui skill.
// Usage: node <skills>/mantine-ui/scripts/check.mjs [src folder]   (run from the project root)

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SRC = path.resolve(process.argv[2] || 'src');
const projectRequire = createRequire(path.join(process.cwd(), 'package.json'));
const CURRENT_YEAR = new Date().getFullYear();

const INPUTS = new Set([
  'TextInput',
  'Select',
  'NumberInput',
  'Textarea',
  'PasswordInput',
  'MultiSelect',
  'TagsInput',
  'Autocomplete',
  'DateInput',
  'DatePickerInput',
  'DateTimePicker',
  'TimeInput',
  'TimePicker',
  'MaskedDateInput',
  'MonthPickerInput',
  'YearPickerInput',
  'ColorInput',
  'FileInput',
  'JsonInput',
  'NativeSelect',
  'PhoneInput',
  'PillsInput',
  'InputBase',
  'MaskInput',
  'TreeSelect',
  'Cascader',
  'Input.Wrapper',
]);
const FIELDS = new Set([
  ...INPUTS,
  'Checkbox',
  'Checkbox.Group',
  'Radio.Group',
  'Switch',
  'Switch.Group',
  'SegmentedControl',
  'Chip.Group',
  'Slider',
  'RangeSlider',
  'Rating',
  'Dropzone',
]);
const ROW_CONTAINERS = new Set(['SimpleGrid', 'Group', 'Flex', 'Grid']);
const INTERNAL_LAYOUT = new Set([
  'Burger',
  'ActionIcon',
  'Button',
  'CloseButton',
  'Badge',
  'Chip',
  'Pill',
  'Avatar',
  'ThemeIcon',
  'Kbd',
  'NavLink',
  'SegmentedControl',
  'Switch',
  'Checkbox',
  'Radio',
  'Loader',
  'ColorSwatch',
  'Indicator',
  'CopyButton',
  'Stepper',
  'Tabs',
  'Input',
  'TextInput',
  'Select',
]);
const COUNT_LABEL =
  /\b(tickets?|guests?|seats?|quantity|people|persons?|rooms?|nights?|adults?|child(ren)?|kids?|teams?|players?|passengers?|travell?ers?|attendees?|bags?|copies)\b/i;
const DEFAULT_PROPS = [
  { tags: ['ThemeIcon', 'Button', 'Surface', ...INPUTS], prop: 'radius', value: 'md' },
  { tags: [...INPUTS], prop: 'size', value: 'sm' },
  { tags: ['Button', 'Badge'], prop: 'variant', value: 'filled' },
  { tags: ['Group'], prop: 'wrap', value: 'wrap' },
];

const RULES = {
  'light-variant': 'SKILL.md, principle "One filled action, everything else default"',
  'dimmed-text': 'SKILL.md, principle "Hierarchy by size and weight"',
  'badge-case': 'references/visual.md#words-on-a-pill-are-a-badge',
  'optional-marker': 'references/forms.md#optional-fields-are-not-marked',
  'row-anatomy': 'references/forms.md#inputs-sharing-a-row-share-their-anatomy',
  'fieldset-size': 'references/forms.md#fieldset-is-for-groups-not-pairs',
  'small-count': 'references/forms.md#small-counts-have-minus-and-plus-buttons',
  'display-on-component': 'references/code.md#show-and-hide-with-hiddenfrom-and-visiblefrom',
  'hand-made-badge': 'references/visual.md#words-on-a-pill-are-a-badge',
  'fixed-date': 'references/code.md#mock-data-is-relative-to-today',
  'cutout-icon': 'references/visual.md#status-marks-on-a-colored-circle-are-themeicons',
  'inline-style': 'references/code.md#styles-live-in-css-modules-one-per-component',
  'native-scroll': 'references/layout.md#scrolling-regions-use-scrollarea',
  'default-prop': 'references/code.md#no-props-that-repeat-the-default',
  'tooltip-group': 'references/layout.md#tooltips-in-a-row-share-a-group',
  'navlink-variant': 'references/layout.md#navigation-links-are-rail-or-filled',
  'popover-action': 'references/layout.md#an-action-in-a-popover-closes-it',
  'hotkey-in-inputs': 'references/layout.md#shortcuts-with-a-modifier-work-while-typing',
  'rail-radius': 'references/layout.md#navigation-links-are-rail-or-filled',
  'ring-label': 'references/components/ring-progress.md',
  'separator-border': 'references/visual.md#separators-are-dividers',
};

// ---------- parser ----------

function langOf(file) {
  return file.endsWith('.tsx')
    ? 'tsx'
    : file.endsWith('.jsx')
      ? 'jsx'
      : file.endsWith('.ts')
        ? 'ts'
        : 'js';
}

async function loadParser() {
  const tries = [
    async () => {
      const mod = await import(pathToFileURL(projectRequire.resolve('rolldown/utils')).href);
      return (file, code) => mod.parseSync(file, code, { lang: langOf(file) }).program;
    },
    async () => {
      const mod = await import(pathToFileURL(projectRequire.resolve('oxc-parser')).href);
      return (file, code) => mod.parseSync(file, code, { lang: langOf(file) }).program;
    },
    async () => {
      const babel = projectRequire('@babel/parser');
      return (file, code) =>
        babel.parse(code, { sourceType: 'module', plugins: ['jsx', 'typescript'] }).program;
    },
  ];
  for (const attempt of tries) {
    try {
      return await attempt();
    } catch {
      // try the next parser
    }
  }
  return null;
}

// ---------- helpers ----------

function walk(node, visit, parents = []) {
  if (!node || typeof node !== 'object') {
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visit, parents));
    return;
  }
  if (typeof node.type !== 'string') {
    return;
  }
  visit(node, parents);
  const nextParents = [...parents, node];
  for (const key of Object.keys(node)) {
    if (key === 'parent' || key === 'loc' || key === 'range') {
      continue;
    }
    const value = node[key];
    if (value && typeof value === 'object') {
      walk(value, visit, nextParents);
    }
  }
}

function jsxName(name) {
  if (!name) {
    return '';
  }
  if (name.type === 'JSXIdentifier') {
    return name.name;
  }
  if (name.type === 'JSXMemberExpression') {
    return `${jsxName(name.object)}.${jsxName(name.property)}`;
  }
  if (name.type === 'JSXNamespacedName') {
    return `${name.namespace.name}:${name.name.name}`;
  }
  return '';
}

function isString(node) {
  return (
    node &&
    ((node.type === 'Literal' && typeof node.value === 'string') || node.type === 'StringLiteral')
  );
}

function isNumber(node) {
  return (
    node &&
    ((node.type === 'Literal' && typeof node.value === 'number') || node.type === 'NumericLiteral')
  );
}

function attributes(element) {
  const result = new Map();
  for (const attr of element.openingElement?.attributes || element.attributes || []) {
    if (attr.type !== 'JSXAttribute') {
      continue;
    }
    const name = attr.name.type === 'JSXIdentifier' ? attr.name.name : jsxName(attr.name);
    result.set(name, attr);
  }
  return result;
}

function attrString(attr) {
  if (!attr) {
    return undefined;
  }
  if (attr.value === null || attr.value === undefined) {
    return true;
  }
  if (isString(attr.value)) {
    return attr.value.value;
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    const expression = attr.value.expression;
    if (isString(expression)) {
      return expression.value;
    }
    if (isNumber(expression)) {
      return expression.value;
    }
    if (expression.type === 'TemplateLiteral' && expression.expressions.length === 0) {
      return expression.quasis.map((quasi) => quasi.value.cooked).join('');
    }
  }
  return null;
}

function stringsIn(node) {
  const strings = [];
  walk(node, (child) => {
    if (isString(child)) {
      strings.push(child.value);
    }
    if (child.type === 'TemplateElement') {
      strings.push(child.value.cooked || '');
    }
    if (child.type === 'JSXText') {
      strings.push(child.value);
    }
  });
  return strings;
}

function childElements(element) {
  const result = [];
  for (const child of element.children || []) {
    if (child.type === 'JSXElement') {
      result.push(child);
    } else if (child.type === 'JSXFragment') {
      result.push(...childElements(child));
    } else if (child.type === 'JSXExpressionContainer') {
      const expression = child.expression;
      if (expression?.type === 'LogicalExpression' && expression.right?.type === 'JSXElement') {
        result.push(expression.right);
      }
      if (expression?.type === 'ConditionalExpression') {
        for (const branch of [expression.consequent, expression.alternate]) {
          if (branch?.type === 'JSXElement') {
            result.push(branch);
          }
        }
      }
    }
  }
  return result;
}

function tagOf(element) {
  return jsxName(element.openingElement.name);
}

function lineOf(code, offset) {
  let line = 1;
  for (let index = 0; index < offset && index < code.length; index += 1) {
    if (code.charCodeAt(index) === 10) {
      line += 1;
    }
  }
  return line;
}

function listFiles(dir, extensions) {
  const out = [];
  if (!fs.existsSync(dir)) {
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full, extensions));
    } else if (extensions.some((extension) => entry.name.endsWith(extension))) {
      out.push(full);
    }
  }
  return out;
}

function isThemeFile(file) {
  const relative = path.relative(SRC, file).split(path.sep);
  return relative.includes('theme') || /^theme\./.test(path.basename(file));
}

// ---------- CSS ----------

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function cssBlocks(css) {
  const blocks = [];
  const text = stripComments(css);
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf('{', index);
    if (open === -1) {
      break;
    }
    const selector = text.slice(index, open).trim();
    let depth = 1;
    let cursor = open + 1;
    while (cursor < text.length && depth > 0) {
      if (text[cursor] === '{') {
        depth += 1;
      } else if (text[cursor] === '}') {
        depth -= 1;
      }
      cursor += 1;
    }
    const body = text.slice(open + 1, cursor - 1);
    if (selector.startsWith('@')) {
      blocks.push(
        ...cssBlocks(body).map((block) => ({ ...block, offset: block.offset + open + 1 }))
      );
    } else {
      blocks.push({ selector, body, offset: index });
    }
    index = cursor;
  }
  return blocks;
}

const cssCache = new Map();
function cssClasses(file) {
  if (cssCache.has(file)) {
    return cssCache.get(file);
  }
  const classes = new Map();
  if (fs.existsSync(file)) {
    for (const block of cssBlocks(fs.readFileSync(file, 'utf8'))) {
      const names = [...block.selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((match) => match[1]);
      const subject = names[names.length - 1];
      if (!subject) {
        continue;
      }
      classes.set(subject, `${classes.get(subject) || ''}\n${block.body}`);
    }
  }
  cssCache.set(file, classes);
  return classes;
}

// ---------- report ----------

const findings = [];
function report(file, line, severity, rule, message) {
  findings.push({ file: path.relative(process.cwd(), file), line, severity, rule, message });
}

// ---------- checks on CSS files ----------

function checkCss(file) {
  if (isThemeFile(file)) {
    return;
  }
  const raw = fs.readFileSync(file, 'utf8');
  const text = stripComments(raw);
  for (const match of text.matchAll(
    /var\(--mantine-(?:primary-color|color-[a-z0-9]+)-light(?:-hover|-color)?\)/g
  )) {
    report(
      file,
      lineOf(text, match.index),
      'error',
      'light-variant',
      `${match[0]} is the light variant tint. Mark a selected or current item with a border, a check or the filled color.`
    );
  }
  for (const match of text.matchAll(/overflow(?:-x|-y)?\s*:\s*(auto|scroll)/g)) {
    report(
      file,
      lineOf(text, match.index),
      'warning',
      'native-scroll',
      `\`${match[0]}\` shows the native scrollbar. Wrap the scrolling region in ScrollArea, unless it is a code or log block that must scroll sideways.`
    );
  }
}

// ---------- checks on TSX files ----------

function checkScript(file, parse, project) {
  const code = fs.readFileSync(file, 'utf8');
  let program;
  try {
    program = parse(file, code);
  } catch (error) {
    report(file, 1, 'warning', 'parse', `could not parse: ${error.message}`);
    return;
  }
  const theme = isThemeFile(file);
  const mantine = new Map();
  const cssModules = new Map();
  const line = (node) => node.loc?.start?.line ?? lineOf(code, node.start ?? 0);

  for (const statement of program.body) {
    if (statement.type !== 'ImportDeclaration') {
      continue;
    }
    const source = statement.source.value;
    if (source.startsWith('@mantine/')) {
      for (const specifier of statement.specifiers) {
        if (specifier.type === 'ImportSpecifier') {
          mantine.set(specifier.local.name, specifier.imported.name || specifier.imported.value);
        }
      }
    }
    if (source.endsWith('.module.css')) {
      const local = statement.specifiers.find(
        (specifier) => specifier.type === 'ImportDefaultSpecifier'
      );
      if (local) {
        cssModules.set(local.local.name, path.resolve(path.dirname(file), source));
      }
    }
    if (source.startsWith('@tabler/icons-react') || source.startsWith('@phosphor-icons/react')) {
      for (const specifier of statement.specifiers) {
        const name = specifier.imported?.name || '';
        if (/^Icon(Circle|Square|Hexagon)(Check|X|Minus|Plus|Dot)\w*Filled$/.test(name)) {
          report(
            file,
            line(specifier),
            'warning',
            'cutout-icon',
            `${name} has a cut-out glyph that shows the page through it and turns black in the dark scheme. Use ThemeIcon radius="xl" with an outline icon (IconCheck, IconX).`
          );
        }
      }
    }
  }

  const base = (tag) => {
    const [first, ...rest] = tag.split('.');
    const imported = mantine.get(first);
    return imported ? [imported, ...rest].join('.') : null;
  };

  walk(program, (node, parents) => {
    if (!theme && (isString(node) || node.type === 'TemplateElement')) {
      const value = isString(node) ? node.value : node.value.cooked || '';
      const iso = /^(\d{4})-\d{2}-\d{2}(?:[T ]|$)/.exec(value);
      if (iso && Number(iso[1]) >= CURRENT_YEAR - 1) {
        report(
          file,
          line(node),
          'warning',
          'fixed-date',
          `"${value}" is a fixed date in mock data. Compute dates from today (new Date()) so the demo never expires.`
        );
      }
    }
    if (
      !theme &&
      node.type === 'NewExpression' &&
      node.callee?.name === 'Date' &&
      isNumber(node.arguments?.[0]) &&
      node.arguments.length > 1
    ) {
      const year = node.arguments[0].value;
      if (year >= CURRENT_YEAR - 1) {
        report(
          file,
          line(node),
          'warning',
          'fixed-date',
          `new Date(${year}, …) is a fixed date in mock data. Compute dates from today so the demo never expires.`
        );
      }
    }

    if (node.type === 'JSXText' && /\(\s*optional\s*\)|^\s*optional\s*$/i.test(node.value)) {
      report(
        file,
        line(node),
        'error',
        'optional-marker',
        `"${node.value.trim()}": optional fields are not marked. Required fields have the asterisk, everything else is optional.`
      );
    }

    if (
      node.type === 'CallExpression' &&
      node.callee?.type === 'Identifier' &&
      node.callee.name === 'useHotkeys' &&
      node.arguments.length < 2 &&
      stringsIn(node.arguments[0]).some((value) => /^(mod|ctrl|meta|alt|cmd)\+/i.test(value))
    ) {
      report(
        file,
        line(node),
        'warning',
        'hotkey-in-inputs',
        'useHotkeys with a modifier shortcut and the default ignored tags: the shortcut does nothing while the focus is in a text field. Pass [] as the second argument.'
      );
    }

    if (node.type !== 'JSXElement') {
      return;
    }
    const tag = tagOf(node);
    const mantineTag = base(tag);
    const attrs = attributes(node);

    const variantAttr = attrs.get('variant');
    if (variantAttr) {
      const values =
        attrString(variantAttr) !== null ? [attrString(variantAttr)] : stringsIn(variantAttr.value);
      for (const value of values) {
        if (value === 'light' || value === 'subtle') {
          report(
            file,
            line(node),
            'error',
            'light-variant',
            `<${tag} variant="${value}">: secondary actions and everything else are variant="default"; the light and subtle variants are not used.`
          );
        }
      }
    }

    for (const prop of ['c', 'color']) {
      if (attrString(attrs.get(prop)) === 'dimmed') {
        report(
          file,
          line(node),
          'error',
          'dimmed-text',
          `<${tag} ${prop}="dimmed">: make secondary text smaller (size="sm" or "xs") instead of dimmed.`
        );
      }
    }

    for (const prop of ['label', 'description', 'legend', 'placeholder', 'title']) {
      const attr = attrs.get(prop);
      if (!attr) {
        continue;
      }
      const values = attrString(attr) !== null ? [attrString(attr)] : stringsIn(attr.value);
      for (const value of values) {
        if (typeof value === 'string' && /\(\s*optional\s*\)|^\s*optional\.?\s*$/i.test(value)) {
          report(
            file,
            line(node),
            'error',
            'optional-marker',
            `<${tag} ${prop}="${value}">: optional fields are not marked. Required fields have the asterisk, everything else is optional.`
          );
        }
      }
    }

    if (
      mantineTag === 'Badge' &&
      (attrs.has('tt') || stringsIn(attrs.get('style')?.value).length)
    ) {
      if (attrs.has('tt')) {
        report(
          file,
          line(node),
          'error',
          'badge-case',
          '<Badge tt=…>: badge labels display uppercase, the Badge default. Do not change their case.'
        );
      }
    }

    if (mantineTag && ROW_CONTAINERS.has(mantineTag)) {
      let children = childElements(node);
      if (mantineTag === 'Grid') {
        children = children.flatMap((child) =>
          base(tagOf(child)) === 'Grid.Col' ? childElements(child) : [child]
        );
      }
      const inputs = children.filter((child) => INPUTS.has(base(tagOf(child)) || ''));
      if (inputs.length >= 2) {
        const states = inputs.map((input) => {
          const description = attributes(input).get('description');
          if (!description) {
            return 'none';
          }
          const expression =
            description.value?.type === 'JSXExpressionContainer'
              ? description.value.expression
              : null;
          const conditional =
            expression &&
            (expression.type === 'ConditionalExpression' ||
              expression.type === 'LogicalExpression');
          return conditional ? 'sometimes' : 'always';
        });
        if (new Set(states).size > 1 || states.includes('sometimes')) {
          const detail = states.includes('sometimes')
            ? 'one of them gets a description only for some values'
            : 'some have a description and some do not';
          report(
            file,
            line(node),
            'error',
            'row-anatomy',
            `<${tag}> puts ${inputs.map((input) => tagOf(input)).join(', ')} in one row and ${detail}: the inputs do not line up. Move the note into the label, under the row as text, or give the input its own row.`
          );
        }
      }
    }

    if (mantineTag === 'Fieldset') {
      let fields = 0;
      let mapped = false;
      walk(node.children, (child) => {
        if (child.type === 'JSXElement' && FIELDS.has(base(tagOf(child)) || '')) {
          fields += 1;
        }
        if (child.type === 'CallExpression' && child.callee?.property?.name === 'map') {
          mapped = true;
        }
        if (child.type === 'JSXElement' && /^[A-Z]/.test(tagOf(child)) && !base(tagOf(child))) {
          mapped = true;
        }
      });
      if (!mapped && fields < 3) {
        report(
          file,
          line(node),
          'warning',
          'fieldset-size',
          `<Fieldset> holds ${fields} field${fields === 1 ? '' : 's'}. A fieldset is for a group (a list of rows, several related fields); two fields are a section with a heading, or just fields.`
        );
      }
    }

    if (mantineTag === 'NumberInput' && attrString(attrs.get('controlsPosition')) !== 'sides') {
      const label = attrString(attrs.get('label'));
      const labelText =
        typeof label === 'string' ? label : stringsIn(attrs.get('label')?.value).join(' ');
      const max = attrString(attrs.get('max'));
      const smallMax = typeof max === 'number' && max <= 30;
      const noDecimals =
        attrString(attrs.get('allowDecimal')) === null &&
        /false/.test(
          code.slice(attrs.get('allowDecimal')?.start ?? 0, attrs.get('allowDecimal')?.end ?? 0)
        );
      if (COUNT_LABEL.test(labelText) || (smallMax && noDecimals)) {
        report(
          file,
          line(node),
          'warning',
          'small-count',
          `<NumberInput label="${labelText || '…'}"> looks like a small count. Counts people step through (tickets, guests, seats) use controlsPosition="sides": − on the left, + on the right.`
        );
      }
    }

    if (mantineTag === 'Popover' && !attrs.has('opened')) {
      let action = false;
      walk(node.children, (child) => {
        if (child.type !== 'JSXElement' || action) {
          return;
        }
        const childTag = base(tagOf(child)) || tagOf(child);
        if (
          ['Button', 'ActionIcon', 'Anchor', 'UnstyledButton', 'button', 'a'].includes(childTag) &&
          attributes(child).has('onClick')
        ) {
          action = true;
        }
      });
      if (action) {
        report(
          file,
          line(node),
          'warning',
          'popover-action',
          '<Popover> without `opened` has a button with onClick inside. If the action opens another view (a modal, a page, a full-screen step), make the popover controlled and close it in the handler: an uncontrolled popover stays open above it.'
        );
      }
    }

    if (mantineTag === 'RingProgress' && attrs.get('label')?.value) {
      let elements = 0;
      const words = [];
      walk(attrs.get('label').value, (child) => {
        if (child.type === 'JSXElement') {
          elements += 1;
        }
      });
      const visibleText = (value) => {
        if (!value || typeof value !== 'object') {
          return;
        }
        if (Array.isArray(value)) {
          value.forEach(visibleText);
          return;
        }
        if (value.type === 'JSXAttribute') {
          return;
        }
        if (value.type === 'JSXText') {
          words.push(...(value.value.match(/[A-Za-z]{2,}/g) || []));
        }
        if (value.type === 'JSXExpressionContainer' && isString(value.expression)) {
          words.push(...(value.expression.value.match(/[A-Za-z]{2,}/g) || []));
        }
        if (value.type === 'TemplateElement') {
          words.push(...((value.value.cooked || '').match(/[A-Za-z]{2,}/g) || []));
        }
        for (const key of Object.keys(value)) {
          if (key !== 'parent' && value[key] && typeof value[key] === 'object') {
            visibleText(value[key]);
          }
        }
      };
      visibleText(attrs.get('label').value);
      if (elements > 1 || words.length > 0) {
        report(
          file,
          line(node),
          'warning',
          'ring-label',
          `<RingProgress label> holds more than the value${words.length ? ` ("${words.join(' ')}")` : ''}. The label area is small: show only the number inside the ring and put the caption next to it.`
        );
      }
    }

    if (mantineTag === 'NavLink' && !attrs.has('variant') && !project.navLinkVariantInTheme) {
      report(
        file,
        line(node),
        'warning',
        'navlink-variant',
        '<NavLink> without variant renders the light variant. Set variant="rail" (or "filled"), or set it once in the theme.'
      );
    }

    if (mantineTag && DEFAULT_PROPS.length) {
      for (const rule of DEFAULT_PROPS) {
        if (rule.tags.includes(mantineTag) && attrString(attrs.get(rule.prop)) === rule.value) {
          report(
            file,
            line(node),
            'warning',
            'default-prop',
            `<${tag} ${rule.prop}="${rule.value}"> repeats the default. Leave it out.`
          );
        }
      }
    }

    const style = attrs.get('style');
    if (
      style?.value?.type === 'JSXExpressionContainer' &&
      style.value.expression.type === 'ObjectExpression'
    ) {
      const keys = style.value.expression.properties.map(
        (property) => property.key?.name ?? property.key?.value ?? ''
      );
      if (keys.some((key) => !String(key).startsWith('--'))) {
        report(
          file,
          line(node),
          'warning',
          'inline-style',
          `<${tag} style={{ ${keys.join(', ')} }}>: move the styles to the component's CSS module (CSS variables for dynamic values are fine).`
        );
      }
    }

    const tooltips = childElements(node).filter((child) => base(tagOf(child)) === 'Tooltip');
    if (
      tooltips.length >= 2 &&
      !parents.some(
        (parent) => parent.type === 'JSXElement' && base(tagOf(parent)) === 'Tooltip.Group'
      ) &&
      base(tag) !== 'Tooltip.Group'
    ) {
      report(
        file,
        line(node),
        'warning',
        'tooltip-group',
        `${tooltips.length} tooltips side by side without Tooltip.Group: wrap them in one group so moving between them does not replay the open delay.`
      );
    }

    const borderSides = childElements(node)
      .map((child) => {
        const sides = new Set();
        walk(attributes(child).get('className')?.value, (part) => {
          if (
            part.type === 'MemberExpression' &&
            part.object?.type === 'Identifier' &&
            cssModules.has(part.object.name)
          ) {
            const name = part.property?.name ?? part.property?.value;
            const body = cssClasses(cssModules.get(part.object.name)).get(name) || '';
            for (const match of body.matchAll(/border-(top|bottom)\s*:\s*(?!0|none)[^;]+/g)) {
              sides.add(match[1]);
            }
          }
        });
        return sides;
      })
      .filter((sides) => sides.size > 0);
    for (const side of ['top', 'bottom']) {
      const count = borderSides.filter((sides) => sides.has(side)).length;
      if (count >= 2) {
        report(
          file,
          line(node),
          'warning',
          'separator-border',
          `<${tag}> draws one ${side} line as a border on ${count} separate children. Cells of different heights put the pieces at different heights: put one Divider between the rows instead.`
        );
      }
    }

    const classRefs = [];
    const collectRefs = (value) => {
      walk(value, (child) => {
        if (
          child.type === 'MemberExpression' &&
          child.object?.type === 'Identifier' &&
          cssModules.has(child.object.name)
        ) {
          const name = child.property?.name ?? child.property?.value;
          if (name) {
            classRefs.push({ css: cssModules.get(child.object.name), name });
          }
        }
      });
    };
    collectRefs(attrs.get('className')?.value);
    const classNamesValue = attrs.get('classNames')?.value?.expression;
    if (classNamesValue?.type === 'ObjectExpression') {
      for (const property of classNamesValue.properties) {
        const key = property.key?.name ?? property.key?.value;
        if (key === 'root') {
          collectRefs(property.value);
        }
      }
    }
    for (const ref of classRefs) {
      const body = cssClasses(ref.css).get(ref.name);
      if (!body) {
        continue;
      }
      if (mantineTag && /(^|[\s;{])display\s*:/.test(body)) {
        const component = mantineTag.includes('.') ? mantineTag : mantineTag.split('.')[0];
        if (INTERNAL_LAYOUT.has(component) && /display\s*:\s*(?!none)[a-z-]+/.test(body)) {
          report(
            file,
            line(node),
            'error',
            'display-on-component',
            `<${tag} className={…${ref.name}}> sets display in ${path.basename(ref.css)}. It replaces the component's own display and breaks its inner layout; show and hide it with hiddenFrom / visibleFrom.`
          );
        } else if (/display\s*:\s*none/.test(body)) {
          report(
            file,
            line(node),
            'warning',
            'display-on-component',
            `<${tag} className={…${ref.name}}> hides the component with display: none in ${path.basename(ref.css)}. Use hiddenFrom / visibleFrom.`
          );
        }
      }
      const rail =
        mantineTag === 'NavLink' &&
        (attrString(attrs.get('variant')) === 'rail' ||
          (!attrs.has('variant') && project.navLinkRailInTheme));
      if (rail && /(^|[\s;{])border-radius\s*:/.test(body) && !/box-shadow\s*:\s*none/.test(body)) {
        report(
          file,
          line(node),
          'warning',
          'rail-radius',
          `<${tag} className={…${ref.name}}> sets border-radius on a rail NavLink: it rounds the bar's side too. Set only the end corners, or for a list of items (conversations, documents) remove the bar and mark the current item with its background.`
        );
      }
      const pill =
        /border-radius\s*:\s*(?:9{3,}px|[1-9]\d{2,}px|\d{2,}rem|100vmax|var\(--mantine-radius-(?:xl|full)\))/.test(
          body
        );
      const small =
        /font-size\s*:\s*(?:var\(--mantine-font-size-(?:xs|sm)\)|1[0-3]px|0?\.\d+r?em)/.test(body);
      if (
        pill &&
        small &&
        /padding/.test(body) &&
        (!mantineTag || ['Text', 'Box'].includes(mantineTag))
      ) {
        report(
          file,
          line(node),
          'warning',
          'hand-made-badge',
          `<${tag} className={…${ref.name}}> is styled as a pill with small text. Words on a pill are a Badge: hand-made pills miss the theme's case, size and dark colors.`
        );
      }
    }
  });
}

// ---------- main ----------

const parse = await loadParser();
if (!parse) {
  console.error(
    'mantine-ui check: no TSX parser found in this project. Install one as a dev dependency and run again: npm install -D oxc-parser'
  );
  process.exit(2);
}

const scripts = listFiles(SRC, ['.tsx', '.jsx', '.ts', '.js']).filter(
  (file) => !/\.(test|spec|story|stories|d)\.[jt]sx?$/.test(file)
);
const styles = listFiles(SRC, ['.css']);
const project = {
  navLinkRailInTheme: scripts.some((file) =>
    /NavLink\.extend\([\s\S]*?variant\s*:\s*['"]rail['"]/.test(fs.readFileSync(file, 'utf8'))
  ),
  navLinkVariantInTheme: scripts.some((file) =>
    /NavLink\.extend\([\s\S]*?variant\s*:/.test(fs.readFileSync(file, 'utf8'))
  ),
};

scripts.forEach((file) => checkScript(file, parse, project));
styles.forEach((file) => checkCss(file));

const errors = findings.filter((finding) => finding.severity === 'error');
const warnings = findings.filter((finding) => finding.severity === 'warning');
const byFile = new Map();
for (const finding of findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
  byFile.set(finding.file, [...(byFile.get(finding.file) || []), finding]);
}
for (const [file, list] of byFile) {
  console.log(`\n${file}`);
  for (const finding of list) {
    console.log(
      `  ${String(finding.line).padStart(4)}  ${finding.severity.padEnd(7)}  ${finding.rule.padEnd(20)}  ${finding.message}`
    );
  }
}
const usedRules = [...new Set(findings.map((finding) => finding.rule))].filter(
  (rule) => RULES[rule]
);
if (usedRules.length) {
  console.log('\nRules (paths relative to the mantine-ui skill):');
  usedRules.forEach((rule) => console.log(`  ${rule.padEnd(20)}  ${RULES[rule]}`));
}
console.log(
  `\nmantine-ui check: ${errors.length} error(s), ${warnings.length} warning(s) in ${scripts.length + styles.length} files (theme files are skipped).`
);
console.log(
  'Fix every error and every warning that applies, run the check again, then do the review pass: references/review.md in the mantine-ui skill.'
);
process.exit(errors.length ? 1 : 0);
