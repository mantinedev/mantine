# Checking a release

Run `npm run build` first. `npm run typecheck:exact-optional` compiles the consumer examples in this directory against the built packages. `npm run audit:exact-optional` checks the declarations reached from every public `@mantine/*` package and lists optional members whose declared type rejects an explicit `undefined`.

To check for changes between releases, save the findings from a known-good build, then reuse the same file on the candidate build:

```sh
# Reference build
npm run audit:exact-optional -- --write-baseline ../mantine-optionals.txt

# Candidate build
npm run audit:exact-optional -- --baseline ../mantine-optionals.txt
```

Comparison exits with status 1 for new findings. Resolved findings do not fail it. Refresh the baseline after reviewing each release so a fixed property is protected in subsequent releases. A broken Mantine declaration fails all modes, even if it is in the baseline.

The list is for review: an optional property can intentionally distinguish omission from `undefined`. The audit checks explicit members of named interfaces, type aliases and function signatures; it does not enumerate every key produced by mapped types or every generic instantiation. It skips `prop?: never`, which explicitly forbids the property. Use a consumer example for contracts that rely on inference, overloads, or composed types.
