# Shiori Brain 🌸

Shared, versioned knowledge for Dragonshorn Studios coding agents.

AFFiNE is the source of truth. The `Sync AFFiNE knowledge` workflow exports the
linked document graph rooted at **Shared Architecture — Start Here**, opens an
update pull request, and generates installable skills and marketplaces for the
supported coding agents.

Do not edit generated files by hand. Change the source documents in AFFiNE and
run the sync workflow instead.

## Install for an agent

Run the read-only setup doctor without cloning the repository. It detects local
agent CLIs and configuration, handles cloud-only agents such as Devin, and
prints the native installation step for each host:

```powershell
irm https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.ps1 | iex
```

```bash
curl -fsSL https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.sh | sh
```

The same scripts can be run directly from `scripts/` in a checkout; they then
also verify that the generated project adapters are present.

Install selected hosts. OpenCode, MCode, and Vibe share one managed checkout;
Codex and Claude use plugin management when their client/account exposes it:

```powershell
$env:SHIORI_INSTALL='opencode,mcode,vibe,codex,claude'; irm https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.ps1 | iex
```

```bash
curl -fsSL https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.sh | sh -s -- --install opencode mcode vibe codex claude
```

The installer preflights every selection before changing anything. Unsupported
or gated clients stop with an explanation; the default invocation remains
read-only.

Later, update every previously selected host without remembering the list:

```powershell
$env:SHIORI_UPDATE='all'; irm https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.ps1 | iex
```

```bash
curl -fsSL https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/shiori-doctor.sh | sh -s -- --update
```

See [AGENT-SETUP.md](AGENT-SETUP.md) for the complete OpenCode, Codex, Claude
Code, ZCode, Cursor, MCode/MiniMax, Windsurf, Vibe, and Devin matrix.

## Install T3 Code workflows

Run the installer as the account running the T3 server that owns the workflow
run. For a Linux server, SSH in and run this there with Node.js 20 or newer.

```sh
curl -fsSL https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/install-t3-workflow.mjs |
  node --input-type=module - issue-to-pr
```

From a Shiori Brain checkout on Linux or Windows, run
`node scripts/install-t3-workflow.mjs issue-to-pr` to install the local definition.
Both commands accept multiple workflow names, separated by spaces. Each name is
the filename without its `.ts` extension in [scripts/t3-workflows](scripts/t3-workflows).
The download command fetches definitions from `main` by default. To pin an
installation, use a tag or commit in the curl URL and pass that same revision to
Node as `SHIORI_WORKFLOW_REF`.

The installer uses
`~/.t3/workflows` by default. If the T3 server uses a custom home or workflow
directory, pass its `T3CODE_HOME` or `T3CODE_WORKFLOWS` to the installer in
the shell where you run it. Set `T3CODE_WORKFLOWS` to the exact workflow
directory if the service uses an explicit base directory. Installing again
reports the installed version. To upgrade an existing definition, add
`--update` after the stdin marker or script path.

```sh
curl -fsSL https://raw.githubusercontent.com/Dragonshorn-Studios/shiori-brain/main/scripts/install-t3-workflow.mjs |
  node --input-type=module - --update issue-to-pr
```

An update saves a backup and swaps the file in one operation. Shiori includes
previous registrations in updated definitions so existing T3 workflow runs
can finish. Each definition file uses a single workflow name with a literal
`version` as the first option of each `workflow(...)` registration.

Enable Workflows on that server and open **Workflows → Definitions** to
confirm that the installed definitions have loaded.

The `issue-to-pr` definition registers **issue to pr**, which the
`$issue-to-pr` skill launches. Use the absolute project path on the server.
Configure its provider instances there, including `antigravity` for Gemini Neon,
`acpRegistry_devin` for SWE-2, and `opencode` for GLM review.

## Repository settings

Configure these GitHub Actions values:

- Variable `AFFINE_BASE_URL`
- Variable `AFFINE_WORKSPACE_ID`
- Variable `AFFINE_ROOT_DOCUMENT_ID`
- Secret `AFFINE_EMAIL` — dedicated AFFiNE service-account email
- Secret `AFFINE_PASSWORD` — dedicated AFFiNE service-account password

This repository exports workspace `82dbcbba-c52a-4539-be3f-133ea6ebcb9d`
from root document `j4IXQ9l6wz` (`Shared Architecture — Start Here`).

The sync can then be started from **Actions → Sync AFFiNE knowledge → Run
workflow**. After the generated pull request is merged, the Pages workflow
publishes the browsable archive.
