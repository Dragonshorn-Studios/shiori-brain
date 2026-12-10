import { link, lstat, mkdir, mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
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

async function install(filename) {
  const definition = await loadDefinition(filename);
  const destination = join(directory, filename);
  await mkdir(directory, { recursive: true });
  const staging = await mkdtemp(join(directory, '.shiori-'));
  const stagedFile = join(staging, filename);

  try {
    await writeFile(stagedFile, definition, 'utf8');
    // Publish the complete file without replacing an existing definition.
    await link(stagedFile, destination);
    console.log(`Installed ${destination}`);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const installed = await lstat(destination);
    if (installed.isFile()) {
      const current = await readFile(destination, 'utf8');
      if (current.replaceAll('\r\n', '\n') === definition.replaceAll('\r\n', '\n')) {
        console.log(`Already installed ${destination}`);
        return;
      }
    }
    throw new Error(`Existing workflow at ${destination} differs from Shiori's copy. Compare definitions and retain any versions needed by unfinished runs before upgrading.`);
  } finally {
    await unlink(stagedFile).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(staging);
  }
}

async function main() {
  const requested = process.argv.slice(2);
  const names = requested.length ? requested : ['issue-to-pr'];
  for (const name of names) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
      throw new Error(`Invalid workflow name "${name}". Use a filename stem with lowercase letters, digits, or hyphens.`);
    }
  }
  for (const name of new Set(names)) {
    await install(`${name}.ts`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
