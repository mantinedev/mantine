import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { getSessionTiming, parseSession } from './session';

const help = `Test a page with Safari and VoiceOver on macOS. Leave Safari in front during the run.

  npm run vo -- doctor
  npm run vo -- run <url> <step> ...
  npm run vo -- run 'http://localhost:2358/iframe.html?id=select--usage&viewMode=story' wait:3000 Tab VO+F4

Set MANTINE_VO_UNTIL to an absolute ISO timestamp with Z or a UTC offset to
limit doctor and run. The last 10 seconds are reserved for cleanup.

Steps:
  Tab Enter Space Escape Backspace Delete Home End PageUp PageDown
  ArrowUp ArrowDown ArrowLeft ArrowRight (Shift+, Option+, Option+Shift+)
  VO+ArrowRight / VO+ArrowLeft    Navigate the VoiceOver cursor
  VO+Shift+ArrowDown             Interact
  VO+Shift+ArrowUp               Stop interacting
  VO+Space                       Activate
  VO+F3 / VO+F4                  Describe VoiceOver cursor / keyboard focus
  text:hello                     Type text (quote the step if it contains spaces)
  wait:4000                      Listen for another 4000 ms

Page keys go directly to Safari, bypassing system shortcuts. VO+ steps use
Control-Option system-wide. Silence notifications; VoiceOver may read them
into the transcript. Use a final URL without redirects. Navigation
outside the page (except fragments) stops the run and leaves the new page open.
Use npm run --silent vo -- ... for JSON.
Confirm the page title and check focus after each step. Steps report Safari's
focused role, value and expanded state when available, VoiceOver and keyboard
cursors, and changes in the last spoken phrase.
Rapid or repeated phrases may be missed. An empty array is not proof of silence.`;

const setup = `In VoiceOver Utility → General, allow VoiceOver to be controlled with AppleScript.
In System Settings → Privacy & Security → Accessibility, enable the app running this
command (terminal or IDE). Allow its Automation prompts for System Events, Safari
and VoiceOver. Dismiss the VoiceOver welcome dialog, then retry npm run vo -- doctor.`;

function main() {
  const args = process.argv.slice(2);
  if (!args.length || args[0] === '--help' || args[0] === '-h') {
    process.stdout.write(`${help}\n`);
    return;
  }

  const session = parseSession(args);
  const { deadline, timeout } = getSessionTiming(process.env.MANTINE_VO_UNTIL);
  if (process.platform !== 'darwin') {
    throw new Error('VoiceOver requires an interactive macOS desktop with Safari.');
  }

  const result = spawnSync(
    '/usr/bin/osascript',
    [
      '-l',
      'JavaScript',
      path.join(__dirname, 'safari.js'),
      JSON.stringify({ ...session, deadline }),
    ],
    { encoding: 'utf8', timeout, killSignal: 'SIGKILL' }
  );
  if (result.error) {
    if ('code' in result.error && result.error.code === 'ETIMEDOUT') {
      throw new Error(
        'Desktop deadline reached. Safari and VoiceOver cleanup could not be confirmed.'
      );
    }
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `VoiceOver interrupted (${result.signal})`);
  }

  const report = JSON.parse(result.stdout);
  if (!report.error || report.steps?.length) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  }
  if (report.error) {
    throw new Error(report.setup ? `${report.error}\n${setup}` : report.error);
  }
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
