import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import ts from 'typescript';
import { getPackagesList } from '../../packages/get-packages-list';

const { values } = parseArgs({
  options: { baseline: { type: 'string' }, 'write-baseline': { type: 'string' } },
});

if (values.baseline && values['write-baseline']) {
  throw new Error('Choose either --baseline <file> or --write-baseline <file>');
}

const packages = getPackagesList().filter(
  ({ packageJson }) => !packageJson.private && packageJson.name?.startsWith('@mantine/')
);
const entries = packages.map((pkg) => {
  const entry = path.join(pkg.path, pkg.packageJson.types!);
  if (!existsSync(entry)) {
    throw new Error(`Missing ${entry}. Run npm run build first.`);
  }
  return entry;
});

const program = ts.createProgram([...entries, '@types/extensions.d.ts'], {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  types: ['node', 'react', 'react-dom'],
  strict: true,
  exactOptionalPropertyTypes: true,
  noEmit: true,
});
const checker = program.getTypeChecker();
const findings = new Set<string>();
const diagnostics: ts.Diagnostic[] = [
  ...program.getOptionsDiagnostics(),
  ...program.getGlobalDiagnostics(),
];

function rejectsUndefined(node: ts.PropertySignature | ts.MethodSignature) {
  if (!node.questionToken) {
    return false;
  }
  if (ts.isMethodSignature(node)) {
    return true;
  }
  const type = node.type && checker.getTypeFromTypeNode(node.type);
  return (
    type &&
    !(type.flags & ts.TypeFlags.Never) &&
    !checker.isTypeAssignableTo(checker.getUndefinedType(), type)
  );
}

for (const file of program.getSourceFiles()) {
  const filename = path.resolve(file.fileName);
  const pkg = packages.find((item) => filename.startsWith(`${item.path}${path.sep}lib${path.sep}`));
  if (!pkg || !file.isDeclarationFile) {
    continue;
  }

  diagnostics.push(
    ...program.getSyntacticDiagnostics(file),
    ...program.getSemanticDiagnostics(file)
  );
  const relativePath = path
    .relative(path.join(pkg.path, 'lib'), filename)
    .split(path.sep)
    .join('/')
    .replace(/\.d\.m?ts$/, '');
  const fileId = `${pkg.packageJson.name}/${relativePath}`;

  function visit(node: ts.Node, names: string[]) {
    const member = ts.isPropertySignature(node) || ts.isMethodSignature(node);
    if (
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node) ||
      ts.isModuleDeclaration(node) ||
      ts.isFunctionDeclaration(node) ||
      (names.length > 0 && (member || ts.isParameter(node)))
    ) {
      const current = node.name ? [...names, node.name.getText(file)] : names;
      if (member && rejectsUndefined(node)) {
        findings.add(`${fileId}: ${current.join('.')}`);
      }
      ts.forEachChild(node, (child) => visit(child, current));
      return;
    }

    ts.forEachChild(node, (child) => visit(child, names));
  }

  visit(file, []);
}

if (diagnostics.length) {
  process.stderr.write(
    ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (name) => name,
      getCurrentDirectory: process.cwd,
      getNewLine: () => '\n',
    })
  );
  process.exitCode = 1;
} else {
  const sorted = [...findings].sort();
  if (values['write-baseline']) {
    writeFileSync(values['write-baseline'], `${sorted.join('\n')}\n`);
    process.stdout.write(`Saved ${sorted.length} findings from ${packages.length} packages.\n`);
  } else {
    const baseline = new Set(
      values.baseline ? readFileSync(values.baseline, 'utf8').split(/\r?\n/) : []
    );
    const added = sorted.filter((key) => !baseline.has(key));
    process.stdout.write(
      [
        ...added,
        `${added.length} ${values.baseline ? 'new ' : ''}findings across ${packages.length} packages.\n`,
      ].join('\n')
    );
    if (values.baseline && added.length) {
      process.exitCode = 1;
    }
  }
}
