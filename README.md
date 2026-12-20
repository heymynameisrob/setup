# heymynameisrob

Personal macOS and Pi machine starter. Use this repository to install packages and copy an initial configuration. Files in `$HOME` are independent local files, not links to this repository. Local edits do not change the repository, and repository edits do not change your machine unless you run `setup copy` again.

## Structure

```text
.
├── setup                       Setup and copy command
├── setup.sh                  New machine: Xcode tools, Homebrew, nvm, Brewfile, dev-setup
├── .config/                  Application configuration, copied to ~/.config by dev-setup.mjs
├── home/                     Mirrors the home directory
│   ├── AGENTS.md             Shared agent instructions (Pi and OpenCode)
│   ├── skills/               Shared skills
│   ├── themes/{pi,opencode}/ Agent themes
│   ├── .pi/agent/            Pi package.json, lockfile and mcp.json
│   ├── commands/             Shared prompts for Pi and OpenCode
│   ├── plugins/pi/           Pi extensions
│   ├── plugins/opencode/     OpenCode plugins
│   └── .gitconfig
├── dev-setup.mjs           Installs agent configuration
└── packages/Brewfile         Homebrew packages and applications
```

`node dev-setup.mjs` (or `setup agents`) installs the agent configuration. Skills and `AGENTS.md` are copied to `~/.agents/` and symlinked into `~/.pi/agent/` and `~/.config/opencode/`. Plugins and themes are copied to each tool, replacing same-named entries. Pi MCP servers live in `.pi/agent/mcp.json` and are copied to `~/.pi/agent/mcp.json`. OpenCode MCP servers live only in `.config/opencode/opencode.json`.

The Pi package manifest stays at `.pi/agent/package.json` and is copied by `setup copy`; its extensions live in `plugins/pi/` and shared prompts live in `commands/`. Pi dependencies and installed resources belong in the local `~/.pi/agent`, not in this repository. Authentication, sessions, logs, caches, and other generated Pi state must not be committed.

The active OpenCode configuration file remains excluded because it contains a local credential. `examples/opencode.json` is a sanitized reference that reads `CONTEXT7_API_KEY` from the environment. The rest of `~/.config/opencode/` stays excluded.

## Start a machine

Install Homebrew first. macOS Ruby is also required for the copy command. Review the package list and configuration before use. Back up local configuration that you want to keep: matching files will be overwritten.

```bash
cd ~/code/heymynameisrob
./setup copy --dry-run
./setup init
```

`init` installs Homebrew packages, copies configuration, runs `npm ci` in the local `~/.pi/agent`, registers that local Pi package, and runs `doctor`. `setup.sh` sets up a new machine: it installs the Xcode Command Line Tools, Homebrew, nvm with the newest Node, and the Brewfile packages, copies `.gitconfig` to `~/.gitconfig` and `zshrc` to `~/.zshrc`, then runs `dev-setup.mjs`. No installation or copy command pulls repository changes or creates repository links.

You can run each step separately. Copying is optional if you only want packages:

```bash
./setup packages
./setup copy --dry-run
./setup copy
./setup pi
./setup doctor
```

`setup pi` requires a local Pi package with its lockfile. Run `setup copy` first on a new machine. Pi must also be installed and available on your PATH for `doctor` to pass.

Remove any old `PI_CODING_AGENT_DIR` entry that points to `~/code/pi-config/.pi`. Pi should use its normal `~/.pi/agent` directory. Keep the old repository until the local Pi configuration works.

## Commands

```text
setup init             Install Brew packages, copy configuration, and configure local Pi
setup copy [--dry-run] Copy .gitconfig and .pi/ to matching paths in $HOME
setup packages         Install packages from packages/Brewfile
setup pi               Run npm ci and register the local ~/.pi/agent package
setup doctor           Check tools, old Pi paths, and local Pi files
setup help             Show command help
```

The old `stow`, `unstow`, `check-stow`, `sync`, `sync-pi`, and `update` commands have been removed. This is a machine starter, not an ongoing linked configuration system.

## Copy behavior

`setup copy` adds new files and overwrites matching files with regular, independent copies. It never deletes destination-only files. Directory/file conflicts stop the command rather than remove existing directories or files. `--dry-run` checks paths and lists planned copies and link conversions without changing files.

Existing file links at matching paths are replaced, not written through. Existing directory links into this repository are converted to local directories before copying. Their contents are preserved, including files that are not part of the copy set. Nested repository links are also converted to local contents. Unrelated links within preserved contents are retained, but a directory link outside this repository on a required copy path stops the command with a message. Replace that link with a local directory before trying again.

The command checks path conflicts before making changes. Files are replaced through temporary files in the destination directory, so an existing link or hard link cannot cause an overwrite in the repository. The whole operation is not a transaction; an I/O error can stop it after some files have been copied. Do not edit the source or destination while copying.

Source links are skipped. Dependencies, known secret files, and generated state are excluded: `node_modules`, `.git`, caches, logs, sessions, history, build output, database files, backup files, `.env*`, `.npmrc`, known authentication files, Pi settings and todos, `.zshrc`, `.claude`, OpenCode configuration, and Zed prompts. These exclusions apply to source copying; link conversion preserves existing directory contents. Filename exclusions cannot detect credentials embedded in other files. Review new source files before copying or committing them.

## Adding configuration

Place a regular file under `` at the same relative path that it uses under `$HOME`.

```text
.config/hunk/config.toml -> ~/.config/hunk/config.toml
.config/ghostty/config  -> ~/.config/ghostty/config
.config/zed/keymap.json -> ~/.config/zed/keymap.json
```

Hunk uses the `milos-dark` theme in `.config/hunk/config.toml`. Its interface and syntax colors come from `.config/zed/themes/milos-dark.json`. Diff backgrounds blend the added and deleted colors with the editor background because Hunk requires six-digit hex colors. The theme inherits unspecified syntax scopes from `github-dark-default`. See the [Hunk theme documentation](https://www.hunk.dev/docs/configure/themes/).

OpenCode uses the same palette. `themes/opencode/milos.json` is the terminal theme, selected with `/themes` or `theme.name` in `cli.json`. `plugins/opencode/milos-theme/` is a GUI plugin that registers the desktop theme under **Settings → Appearance → Theme**; rebuild its `dist/gui-experimental.cjs` with `bun install && bun run build` after editing `src/milos.json`.

Run `./setup copy --dry-run`, then `./setup copy` when you want to apply these files. Local changes are not copied back. If a local edit should become part of the starter, copy it into the repository yourself and review the diff.

## Secrets and runtime state

Do not commit:

- API keys, tokens, private keys, or `.env` files
- Pi authentication, MCP authentication, sessions, history, logs, or caches
- `node_modules`
- application databases or generated state

Use environment variables, interactive login, or a private secret manager for credentials.
