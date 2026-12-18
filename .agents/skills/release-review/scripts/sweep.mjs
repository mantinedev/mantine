import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';

export function readOptions(defaultBrowser) {
  const { values } = parseArgs({
    options: {
      browser: { type: 'string', default: defaultBrowser },
      port: { type: 'string', default: '2358' },
      ids: { type: 'string' },
      out: { type: 'string', default: './out' },
      tabs: { type: 'string', default: '15' },
      viewport: { type: 'string', default: '1200x1000' },
      headed: { type: 'boolean' },
      ignore: { type: 'string' },
    },
  });

  if (!values.ids || !/^\d+$/.test(values.port) || !/^\d+$/.test(values.tabs)) {
    throw new Error('Expected --ids FILE [--port N] [--tabs N]');
  }
  if (!/^\d+x\d+$/.test(values.viewport)) {
    throw new Error('Expected --viewport WIDTHxHEIGHT');
  }
  const ids = fs.readFileSync(values.ids, 'utf8').split(/\s+/).filter(Boolean);
  if (!ids.length || ids.some((id) => !/^[a-z0-9_-]+$/i.test(id))) {
    throw new Error('Expected a nonempty list of Storybook IDs');
  }
  const [width, height] = values.viewport.split('x').map(Number);
  return { ...values, ids, width, height, tabs: Number(values.tabs) };
}

function inspectRoot() {
  if (document.body.classList.contains('sb-show-errordisplay')) {
    return { error: document.querySelector('#error-message')?.textContent || 'Storybook error' };
  }
  const root = document.getElementById('storybook-root');
  if (!root?.children.length) {
    return null;
  }
  const elements = root.querySelectorAll('a[href], button, input, select, textarea, [tabindex]');
  const controls = [...elements].filter(
    (el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length
  );
  const { width, height } = root.getBoundingClientRect();
  const { scrollWidth, clientWidth } = document.documentElement;
  document.activeElement?.blur?.();
  window.__sweepSeen = new Set();
  return {
    size: `${Math.round(width)}×${Math.round(height)}`,
    controls: controls.length,
    overflow: scrollWidth > clientWidth,
  };
}

function describeFocus() {
  const el = document.activeElement;
  if (!document.getElementById('storybook-root').contains(el) || window.__sweepSeen.has(el)) {
    return null;
  }
  window.__sweepSeen.add(el);
  const name =
    el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '';
  const attrs = ['role', 'tabindex']
    .filter((key) => el.hasAttribute(key))
    .map((key) => `[${key}=${el.getAttribute(key)}]`);
  return `${el.localName}${attrs.join('')} "${name.trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
}

async function inspectStory(page, tabs, problems) {
  const deadline = Date.now() + 30_000;
  let root;
  do {
    await delay(400);
    root = await page.evaluate(inspectRoot);
  } while (!root && Date.now() < deadline);
  if (!root || root.error) {
    problems.push(root?.error || 'Root did not render within 30s');
    return '';
  }
  if (root.overflow) {
    problems.push('Horizontal overflow');
  }

  const sequence = [];
  for (let i = 0; i < tabs; i += 1) {
    await page.tab();
    const focus = await page.evaluate(describeFocus);
    if (!focus) {
      break;
    }
    sequence.push(focus);
  }
  return `root ${root.size}; tab stops ${sequence.length} of ${root.controls}: ${sequence.join(' → ')}`;
}

export async function sweep(options, version, openPage) {
  const { browser, port, out, ids, tabs, viewport } = options;
  const directory = path.join(out, browser);
  fs.mkdirSync(directory, { recursive: true });
  const issues = [];
  const clean = [];

  for (const id of ids) {
    const problems = [];
    let page;
    let details = '';
    try {
      page = await openPage(problems);
      await page.goto(`http://127.0.0.1:${port}/iframe.html?id=${id}&viewMode=story`);
      details = await inspectStory(page, tabs, problems);
      await page.screenshot(path.join(directory, `${id}.png`));
    } catch (error) {
      problems.push(error.message);
    }
    try {
      await page?.close();
    } catch (error) {
      problems.push(`Page cleanup: ${error.message}`);
    }
    const result = `${id}: ${problems.length ? 'ISSUE' : 'OK'}`;
    process.stderr.write(`${browser} ${result}\n`);
    const lines = problems.map((problem) => `  - ${problem.slice(0, 250)}`);
    (problems.length ? issues : clean).push([`${result} ${details}`, ...lines].join('\n'));
  }

  const report = [
    `# ${browser} ${version} — ${new Date().toISOString()} — ${browser === 'safari' ? 'window' : 'viewport'} ${viewport} — port ${port}`,
    '',
    `${ids.length} stories, ${issues.length} with issues.`,
    '',
    ...issues,
    ...clean,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(out, `${browser}.md`), report);
  console.log(report);
  if (issues.length) {
    process.exitCode = 1;
  }
}
