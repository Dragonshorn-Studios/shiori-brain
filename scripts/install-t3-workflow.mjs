import { link, lstat, mkdir, mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const filename = 'issue-to-pr.ts';
const t3Home = process.env.T3CODE_HOME || join(homedir(), '.t3');
const directory = resolve(process.env.T3CODE_WORKFLOWS || join(t3Home, 'workflows'));
const destination = join(directory, filename);

async function install() {
  const definition = await readFile(new URL(`./t3-workflows/${filename}`, import.meta.url), 'utf8');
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

install().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
