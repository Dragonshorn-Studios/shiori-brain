import { randomUUID } from 'node:crypto';
import { link, lstat, mkdir, readFile, rename, rmdir, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const t3Home = process.env.T3CODE_HOME || join(homedir(), '.t3');
const directory = resolve(process.env.T3CODE_WORKFLOWS || join(t3Home, 'workflows'));

async function loadDefinition(filename) {
  if (process.argv[1] !== '-') {
    return readFile(new URL(`./t3-workflows/${filename}`, import.meta.url), 'utf8');
  }

  const ref = process.env.SHIORI_WORKFLOW_REF || 'main';
  const segments = ref.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) {
    throw new Error('SHIORI_WORKFLOW_REF must be a Git branch, tag, or commit.');
  }
  const revision = segments.map(encodeURIComponent).join('/');
  const url = `https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/${revision}/scripts/t3-workflows/${filename}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${filename} from Shiori Brain at ${ref} (HTTP ${response.status}).`);
  return response.text();
}

function workflowVersions(source, path) {
  const registrations = [...source.matchAll(/^\s*(?:T3\.)?workflow\(\s*(["'])([^"'\r\n]+)\1\s*,\s*\{\s*version:\s*([1-9]\d*)\s*,/gm)];
  const name = registrations[0]?.[2];
  const versions = registrations.map(match => Number(match[3])).sort((a, b) => a - b);
  if (!name || registrations.some(match => match[2] !== name) ||
      versions.some(version => !Number.isSafeInteger(version)) || new Set(versions).size !== versions.length) {
    throw new Error(`Could not determine workflow versions in ${path}. Use literal workflow registrations for a single workflow name.`);
  }
  return { name, versions };
}

function report(status, destination, { name, versions }) {
  const latest = versions.at(-1);
  const older = versions.slice(0, -1).map(version => `v${version}`);
  console.log(`${status} ${name} v${latest}${older.length ? ` (also includes ${older.join(', ')})` : ''} at ${destination}`);
}

async function install(filename, update) {
  const definition = await loadDefinition(filename);
  const destination = join(directory, filename);
  const incoming = workflowVersions(definition, filename);
  await mkdir(directory, { recursive: true });
  const staging = join(directory, `.shiori-${filename}.lock`);
  await mkdir(staging).catch(error => {
    if (error.code !== 'EEXIST') throw error;
    throw new Error(`Installer lock exists at ${staging}. Check whether another install is running before clearing it.`);
  });
  const stagedFile = join(staging, filename);

  try {
    await writeFile(stagedFile, definition, 'utf8');
    try {
      await link(stagedFile, destination);
      report('Installed', destination, incoming);
      return;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }

    const installed = await lstat(destination);
    if (!installed.isFile()) throw new Error(`Expected a regular workflow file at ${destination}.`);
    const current = await readFile(destination, 'utf8');
    if (current.replaceAll('\r\n', '\n') === definition.replaceAll('\r\n', '\n')) {
      report('Already installed', destination, incoming);
      return;
    }
    const existing = workflowVersions(current, destination);
    if (!update) {
      throw new Error(`Installed ${existing.name} v${existing.versions.at(-1)} at ${destination} differs from Shiori's copy. Run with --update to install a newer version.`);
    }
    if (existing.name !== incoming.name || existing.versions.some(version => !incoming.versions.includes(version)) ||
        incoming.versions.at(-1) <= existing.versions.at(-1)) {
      throw new Error(`Cannot update ${existing.name} v${existing.versions.at(-1)} at ${destination}. The new definition must add a higher version and retain every installed version of the same workflow.`);
    }

    const backup = join(directory, `.${filename}.v${existing.versions.at(-1)}.${randomUUID()}.bak`);
    await writeFile(backup, current, { flag: 'wx' });
    await rename(stagedFile, destination);
    report('Updated', destination, incoming);
    console.log(`Previous definition saved to ${backup}`);
  } finally {
    await unlink(stagedFile).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(staging);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const update = args.includes('--update');
  const requested = args.filter(arg => arg !== '--update');
  const names = requested.length ? requested : ['issue-to-pr'];
  for (const name of names) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
      throw new Error(`Invalid workflow name "${name}". Use a filename stem with lowercase letters, digits, or hyphens.`);
    }
  }
  for (const name of new Set(names)) {
    await install(`${name}.ts`, update);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
