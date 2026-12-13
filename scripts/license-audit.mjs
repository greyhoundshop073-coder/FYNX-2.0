import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function packageNameFromLockPath(packagePath) {
  const marker = 'node_modules/';
  const index = packagePath.lastIndexOf(marker);
  return index < 0 ? packagePath : packagePath.slice(index + marker.length);
}

export function classifyLicense(license, policy) {
  if (policy.allowedSpdx.includes(license) || policy.allowedExpressions.includes(license)) {
    return { status: 'allowed' };
  }
  if (Object.hasOwn(policy.reviewRequired, license)) {
    return { status: 'review', reason: policy.reviewRequired[license] };
  }
  return { status: 'blocked', reason: 'License is not in the approved or review-required policy.' };
}

function dependencyFlags(metadata) {
  return {
    dev: metadata.dev === true,
    optional: metadata.optional === true,
    devOptional: metadata.devOptional === true,
    inBundle: metadata.inBundle === true,
  };
}

export function auditLockfile(lock, lockfilePath, policy, rootDir) {
  const packages = Object.entries(lock.packages ?? {}).filter(([packagePath]) => packagePath !== '');
  const allowed = [];
  const review = [];
  const blocked = [];

  for (const [packagePath, metadata] of packages) {
    const name = typeof metadata.name === 'string' ? metadata.name : packageNameFromLockPath(packagePath);
    const version = typeof metadata.version === 'string' ? metadata.version : 'unknown';
    const flags = dependencyFlags(metadata);

    if (metadata.link === true) {
      const targetPath = typeof metadata.resolved === 'string' ? metadata.resolved : '';
      const target = lock.packages?.[targetPath];
      const internalTarget = target && policy.internalPackages.find((entry) =>
        entry.name === target.name && entry.version === target.version && entry.license === target.license,
      );
      const targetDirectory = targetPath === '' ? null : resolve(dirname(resolve(rootDir, lockfilePath)), targetPath);
      if (internalTarget === undefined || targetDirectory !== dirname(resolve(rootDir, internalTarget.manifest))) {
        blocked.push({ lockfile: lockfilePath, name, version, license: null, dependencyFlags: flags, reason: 'Workspace link does not resolve to an approved private first-party package.' });
      } else {
        allowed.push({ lockfile: lockfilePath, name: internalTarget.name, version: internalTarget.version, license: internalTarget.license, dependencyFlags: flags, internal: true, workspaceLink: true, reason: internalTarget.reason });
      }
      continue;
    }
    let license = typeof metadata.license === 'string' ? metadata.license : null;
    let override = null;

    if (license === null) {
      override = policy.metadataOverrides[name + '@' + version] ?? null;
      if (override !== null) license = override.license;
    }

    if (license === 'UNLICENSED') {
      const internal = policy.internalPackages.find((entry) =>
        entry.name === name && entry.version === version && entry.license === license,
      );
      if (internal === undefined) {
        blocked.push({ lockfile: lockfilePath, name, version, license, dependencyFlags: flags, reason: 'UNLICENSED is permitted only for an explicitly private first-party package.' });
        continue;
      }
      const manifestPath = resolve(rootDir, internal.manifest);
      const packageDirectory = resolve(dirname(resolve(rootDir, lockfilePath)), packagePath);
      if (packageDirectory !== dirname(manifestPath)) {
        blocked.push({ lockfile: lockfilePath, name, version, license, dependencyFlags: flags, reason: 'Workspace package path does not resolve to the approved first-party package directory.' });
        continue;
      }
      let manifest;
      try {
        manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      } catch {
        blocked.push({ lockfile: lockfilePath, name, version, license, dependencyFlags: flags, reason: 'Internal package manifest could not be read.' });
        continue;
      }
      if (manifest.name !== name || manifest.version !== internal.version || manifest.private !== true || manifest.license !== 'UNLICENSED') {
        blocked.push({ lockfile: lockfilePath, name, version, license, dependencyFlags: flags, reason: 'Internal package manifest does not confirm the private first-party exception.' });
        continue;
      }
      allowed.push({ lockfile: lockfilePath, name, version: manifest.version, license, dependencyFlags: flags, internal: true, reason: internal.reason });
      continue;
    }

    if (license === null) {
      blocked.push({ lockfile: lockfilePath, name, version, license: null, dependencyFlags: flags, reason: 'License metadata is missing and no version-specific source override exists.' });
      continue;
    }

    const classification = classifyLicense(license, policy);
    if (classification.status === 'allowed') {
      allowed.push({
        lockfile: lockfilePath, name, version, license, dependencyFlags: flags,
        ...(override === null ? {} : { metadataOverride: override }),
      });
    } else if (classification.status === 'review') {
      review.push({
        lockfile: lockfilePath, name, version, license, dependencyFlags: flags,
        reason: classification.reason,
        ...(override === null ? {} : { metadataOverride: override }),
      });
    } else {
      blocked.push({ lockfile: lockfilePath, name, version, license, dependencyFlags: flags, reason: classification.reason });
    }
  }

  return { lockfile: lockfilePath, packageCount: packages.length, allowed, reviewRequired: review, blocked };
}

export function auditAll(rootDir, policy) {
  const reports = policy.lockfiles.map((lockfilePath) => {
    const absolutePath = resolve(rootDir, lockfilePath);
    const lock = JSON.parse(readFileSync(absolutePath, 'utf8'));
    return auditLockfile(lock, lockfilePath, policy, rootDir);
  });
  return {
    policyVersion: policy.schemaVersion,
    lockfiles: reports,
    summary: {
      packages: reports.reduce((sum, report) => sum + report.packageCount, 0),
      allowed: reports.reduce((sum, report) => sum + report.allowed.length, 0),
      reviewRequired: reports.reduce((sum, report) => sum + report.reviewRequired.length, 0),
      blocked: reports.reduce((sum, report) => sum + report.blocked.length, 0),
    },
  };
}

function main() {
  const rootDir = resolve(process.cwd());
  const policy = JSON.parse(readFileSync(resolve(rootDir, 'scripts/license-policy.json'), 'utf8'));
  const report = auditAll(rootDir, policy);
  const outputPath = resolve(rootDir, 'artifacts/supply-chain/license-audit.json');
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

  console.log('FYNX third-party license audit: ' + JSON.stringify(report.summary));
  for (const lockfile of report.lockfiles) {
    console.log(lockfile.lockfile + ': ' + lockfile.allowed.length + ' allowed, ' + lockfile.reviewRequired.length + ' review-required, ' + lockfile.blocked.length + ' blocked');
    for (const item of lockfile.reviewRequired) {
      console.warn('REVIEW REQUIRED ' + item.name + '@' + item.version + ' — ' + item.license + ': ' + item.reason);
    }
    for (const item of lockfile.blocked) {
      console.error('BLOCKED ' + item.name + '@' + item.version + ' — ' + String(item.license) + ': ' + item.reason);
    }
  }
  if (report.summary.blocked > 0) {
    console.error('License audit failed: resolve every blocked package before release.');
    process.exitCode = 1;
  } else {
    console.log('License metadata is complete or explicitly sourced. Review-required licenses remain visible for owner/legal disposition.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
