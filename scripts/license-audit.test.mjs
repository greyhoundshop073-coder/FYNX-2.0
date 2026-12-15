import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { auditLockfile, classifyLicense, packageNameFromLockPath } from './license-audit.mjs';

const policy = {
  allowedSpdx: ['MIT', 'ISC', 'Apache-2.0'],
  allowedExpressions: ['(MIT OR CC0-1.0)'],
  reviewRequired: { 'MPL-2.0': 'Review file-level copyleft obligations.' },
  metadataOverrides: {
    'busboy@1.6.0': { license: 'MIT', evidence: 'https://example.test/busboy-license' },
  },
  internalPackages: [
    { name: '@fynx/design-tokens', version: '0.1.0', license: 'UNLICENSED', manifest: 'packages/design-tokens/package.json', reason: 'private internal package' },
  ],
};

test('classifies approved SPDX identifiers and explicitly allowed expressions', () => {
  assert.deepEqual(classifyLicense('MIT', policy), { status: 'allowed' });
  assert.deepEqual(classifyLicense('(MIT OR CC0-1.0)', policy), { status: 'allowed' });
});

test('keeps copyleft and attribution licenses visible for owner/legal review', () => {
  assert.equal(classifyLicense('MPL-2.0', policy).status, 'review');
});

test('blocks unknown and unapproved licenses', () => {
  assert.equal(classifyLicense('AGPL-3.0-only', policy).status, 'blocked');
});

test('resolves missing upstream metadata only with an exact name/version source override', () => {
  const report = auditLockfile({
    packages: {
      '': {},
      'node_modules/busboy': { version: '1.6.0' },
      'node_modules/unknown-package': { version: '2.0.0' },
    },
  }, 'test/package-lock.json', policy, '/tmp');
  assert.equal(report.allowed.length, 1);
  assert.equal(report.allowed[0]?.metadataOverride?.evidence, 'https://example.test/busboy-license');
  assert.equal(report.blocked[0]?.name, 'unknown-package');
});

test('allows UNLICENSED only for the exact private first-party manifest', () => {
  const root = mkdtempSync(join(tmpdir(), 'fynx-license-'));
  try {
    mkdirSync(join(root, 'packages/design-tokens'), { recursive: true });
    writeFileSync(join(root, 'packages/design-tokens/package.json'), JSON.stringify({
      name: '@fynx/design-tokens', version: '0.1.0', private: true, license: 'UNLICENSED',
    }));
    const report = auditLockfile({
      packages: { '': {}, '../packages/design-tokens': { name: '@fynx/design-tokens', version: '0.1.0', license: 'UNLICENSED' },
      'node_modules/@fynx/design-tokens': { link: true, resolved: '../packages/design-tokens' } },
    }, 'test/package-lock.json', policy, root);
    assert.equal(report.allowed.length, 2);
    assert.equal(report.blocked.length, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('derives scoped and nested package names from lockfile paths', () => {
  assert.equal(packageNameFromLockPath('node_modules/@scope/name'), '@scope/name');
  assert.equal(packageNameFromLockPath('node_modules/a/node_modules/@scope/name'), '@scope/name');
});

test('preserves npm lockfile dev and optional flags for license review', () => {
  const report = auditLockfile({
    packages: {
      '': {},
      'node_modules/review-package': {
        version: '1.0.0',
        license: 'MPL-2.0',
        dev: true,
        optional: true,
        devOptional: false,
        inBundle: true,
      },
      'node_modules/required-package': {
        version: '2.0.0',
        license: 'MIT',
      },
    },
  }, 'test/package-lock.json', policy, '/tmp');

  assert.deepEqual(report.reviewRequired[0]?.dependencyFlags, {
    dev: true,
    optional: true,
    devOptional: false,
    inBundle: true,
  });
  assert.deepEqual(report.allowed[0]?.dependencyFlags, {
    dev: false,
    optional: false,
    devOptional: false,
    inBundle: false,
  });
});
