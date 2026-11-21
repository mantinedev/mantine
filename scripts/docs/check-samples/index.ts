import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { check } from './check';
import expectedFailures from './expected.json';
import { extract } from './extract';

async function main() {
  const {
    values: { filter = '', json, cache },
  } = parseArgs({
    options: { filter: { type: 'string' }, json: { type: 'boolean' }, cache: { type: 'boolean' } },
  });
  mkdirSync('.cache', { recursive: true });
  const directory = mkdtempSync(path.resolve('.cache/docs-samples-'));
  try {
    const samples = await extract(directory, filter);
    if (!samples.length) {
      throw new Error(`No code samples matched "${filter}"`);
    }
    const { failures, cachedFiles } = check(
      samples,
      directory,
      cache ? path.resolve('.cache/docs-sample-types') : undefined
    );
    const expected: Record<string, string> = expectedFailures;
    const seen = new Set(failures.map((f) => f.key));
    const unexpected = failures.filter((f) => !expected[f.key]);
    const stale = Object.keys(expected).filter(
      (key) => key.split('#')[0].includes(filter) && !seen.has(key)
    );
    const summary = {
      samples: samples.length,
      cachedFiles,
      expected: failures.length - unexpected.length,
      unexpected: unexpected.length,
      stale: stale.length,
    };
    if (json) {
      process.stdout.write(`${JSON.stringify({ summary, unexpected, stale }, null, 2)}\n`);
    } else {
      for (const failure of unexpected) {
        process.stderr.write(
          `${failure.source} (${failure.name})\n  ${failure.diagnostics.join('\n  ')}\n  Key: ${failure.key}\n\n`
        );
      }
      for (const key of stale) {
        process.stderr.write(`Remove stale exception: ${key}\n`);
      }
      process.stdout.write(
        `Checked ${summary.samples} samples: ${summary.expected} expected failures, ${summary.unexpected} unexpected failures, ${summary.stale} stale exceptions.\n`
      );
      if (cache) {
        process.stdout.write(`Reused semantic diagnostics for ${cachedFiles} sample files.\n`);
      }
    }
    if (unexpected.length || stale.length) {
      process.exitCode = 1;
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack : error}\n`);
  process.exitCode = 1;
});
