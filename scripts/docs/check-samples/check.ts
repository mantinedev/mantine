import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { hash, isScript, Sample } from './sample';

export interface Failure {
  key: string;
  source: string;
  name: string;
  diagnostics: string[];
}

function compilerOptions() {
  const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
  if (config.error) {
    throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
  }
  const options = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, process.cwd());
  if (options.errors.length) {
    throw new Error(ts.flattenDiagnosticMessageText(options.errors[0].messageText, '\n'));
  }
  return {
    ...options.options,
    target: ts.ScriptTarget.ES2022,
    checkJs: true,
    moduleDetection: ts.ModuleDetectionKind.Force,
  };
}

export function check(samples: Sample[], directory: string, cacheDirectory?: string) {
  const options = compilerOptions();
  const failures: Failure[] = [];
  const roots = new Map<string, Sample>();
  let batch = 0;
  let cachedFiles = 0;
  const occurrences = new Map<string, number>();
  function flush() {
    if (!roots.size) {
      return;
    }
    const rootNames = [...roots.keys(), '@types/extensions.d.ts'];
    const batchOptions = {
      ...options,
      skipLibCheck: !Array.from(roots.keys()).some((file) => /\.d\.[cm]?ts$/.test(file)),
    };
    const infoName = `${batch++}.tsbuildinfo`;
    const tsBuildInfoFile = path.join(directory, infoName);
    const cachedInfo = cacheDirectory && path.join(cacheDirectory, infoName);
    if (cachedInfo && existsSync(cachedInfo)) {
      copyFileSync(cachedInfo, tsBuildInfoFile);
    }
    const builder =
      cachedInfo &&
      ts.createIncrementalProgram({
        rootNames,
        options: { ...batchOptions, incremental: true, tsBuildInfoFile },
      });
    const program = builder ? builder.getProgram() : ts.createProgram(rootNames, batchOptions);
    if (builder) {
      const skipDependency = (file: ts.SourceFile) => !roots.has(file.fileName);
      let affected = 0;
      while (builder.getSemanticDiagnosticsOfNextAffectedFile(undefined, skipDependency)) {
        affected++;
      }
      cachedFiles += roots.size - affected;
    }
    const groups = new Map<Sample, string[]>();
    for (const error of [...program.getOptionsDiagnostics(), ...program.getGlobalDiagnostics()]) {
      throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
    }
    for (const [file, sample] of roots) {
      const sf = program.getSourceFile(file)!;
      for (const d of [
        ...program.getSyntacticDiagnostics(sf),
        ...ts.sortAndDeduplicateDiagnostics((builder || program).getSemanticDiagnostics(sf)),
      ]) {
        const { line, character } = sf.getLineAndCharacterOfPosition(d.start ?? 0);
        const message = ts
          .flattenDiagnosticMessageText(d.messageText, '\n')
          .replaceAll(directory.split(path.sep).join('/'), '<samples>')
          .replace(/<samples>\/[\w-]+\//g, './')
          .replaceAll(`${process.cwd().split(path.sep).join('/')}/`, '');
        const fileName = path.relative(directory, file).split(path.sep).slice(1).join('/');
        const diagnostics = groups.get(sample) ?? [];
        diagnostics.push(`${fileName}:${line + 1}:${character + 1} TS${d.code}: ${message}`);
        groups.set(sample, diagnostics);
      }
    }
    for (const [sample, diagnostics] of groups) {
      const fingerprint = diagnostics.map((diagnostic) =>
        diagnostic.replace(/TS2552: (Cannot find name '.+?'\.) Did you mean '.+?'\?$/, 'TS2304: $1')
      );
      failures.push({
        key: `${sample.source}#${sample.line ? '' : `${sample.name}:`}${hash([sample.files, fingerprint])}`,
        source: sample.source + (sample.line ? `:${sample.line}` : ''),
        name: sample.name,
        diagnostics,
      });
    }
    if (builder && cachedInfo) {
      builder.emit();
      mkdirSync(path.dirname(cachedInfo), { recursive: true });
      copyFileSync(tsBuildInfoFile, cachedInfo);
    }
    roots.clear();
  }
  for (const sample of samples) {
    const isolated = sample.files.some(
      ({ fileName, code }) =>
        /\.d\.[cm]?ts$/.test(fileName) ||
        /\bdeclare\s+(global|module)\b|\/\/\/\s*<reference/.test(code)
    );
    if (isolated || roots.size >= 500) {
      flush();
    }
    const id = hash([sample.source, sample.name]);
    const occurrence = occurrences.get(id) ?? 0;
    occurrences.set(id, occurrence + 1);
    const base = path.join(directory, `${id}-${occurrence}`);
    for (const { fileName, code } of sample.files) {
      const file = path.resolve(base, fileName);
      if (!file.startsWith(`${base}${path.sep}`)) {
        throw new Error(`Invalid tab name ${fileName} in ${sample.source}`);
      }
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, code, { flag: 'wx' });
      if (isScript(fileName)) {
        roots.set(file, sample);
      }
    }
    if (isolated) {
      flush();
    }
  }
  flush();
  return { failures, cachedFiles };
}
