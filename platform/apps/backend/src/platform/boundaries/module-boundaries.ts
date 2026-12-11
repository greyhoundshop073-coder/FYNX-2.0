import path from 'node:path';

/**
 * Module boundary rules (ADR-002, P2-003).
 *
 * 1. A domain module may import the platform, and its own files.
 * 2. A domain module may NOT import another domain module's internals.
 * 3. Nothing outside the platform may import a module's controller into another
 *    module's provider graph.
 * 4. The platform may not import domain modules (dependency inversion).
 *
 * These are checked by reading the real source tree in a unit test, so a new
 * cross-module import fails the build instead of quietly coupling modules.
 */
export interface SourceFile {
  /** Repository-relative path, using forward slashes. */
  path: string;
  source: string;
}

export interface BoundaryViolation {
  file: string;
  imported: string;
  rule: string;
}

const MODULE_PATH = /^(?:\.\.\/)*modules\/([a-z0-9-]+)\//;
const PLATFORM_PATH = /^(?:\.\.\/)*platform\//;

function moduleOf(filePath: string): string | null {
  const match = MODULE_PATH.exec(filePath);
  return match?.[1] ?? null;
}

function isPlatformFile(filePath: string): boolean {
  return PLATFORM_PATH.test(filePath);
}

function resolveImport(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) return null;
  const fromDir = path.posix.dirname(fromFile);
  const resolved = path.posix.normalize(path.posix.join(fromDir, specifier));
  return resolved.replace(/\.(ts|tsx|js)$/, '');
}

function importedModules(fromFile: string, specifier: string): string[] {
  const resolved = resolveImport(fromFile, specifier);
  if (resolved === null) return [];
  const normalised = resolved.replace(/^.*?\/modules\//, 'modules/');
  const match = /^modules\/([a-z0-9-]+)\//.exec(normalised);
  return match?.[1] === undefined ? [] : [match[1]];
}

export function findBoundaryViolations(files: readonly SourceFile[]): BoundaryViolation[] {
  const violations: BoundaryViolation[] = [];

  for (const file of files) {
    const owningModule = moduleOf(file.path);
    const platformFile = isPlatformFile(file.path.replace(/^.*?\/(?=platform\/)/, ''));

    for (const specifier of importSpecifiers(file.source)) {
      const targets = importedModules(file.path, specifier);
      for (const target of targets) {
        if (owningModule !== null && target !== owningModule) {
          violations.push({
            file: file.path,
            imported: specifier,
            rule: `module "${owningModule}" must not import module "${target}" directly; go through its public service`,
          });
        }
        if (owningModule === null && platformFile) {
          violations.push({
            file: file.path,
            imported: specifier,
            rule: 'the platform must not depend on a domain module',
          });
        }
      }
    }
  }

  return violations;
}

export function importSpecifiers(source: string): string[] {
  const found: { index: number; specifier: string }[] = [];
  const patterns = [
    /import\s+(?:type\s+)?[^'"]*?from\s*['"]([^'"]+)['"]/g,
    /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /export\s+(?:type\s+)?[^'"]*?from\s*['"]([^'"]+)['"]/g,
    /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const specifier = match[1];
      if (specifier !== undefined) found.push({ index: match.index ?? 0, specifier });
    }
  }
  // Source order, so a reported violation points at the import a reader sees.
  return found.sort((a, b) => a.index - b.index).map((entry) => entry.specifier);
}
