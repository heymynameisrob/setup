# heymynameisrob

Setup for a new macOS machine.

## Get started

```bash
git clone https://github.com/heymynameisrob/heymynameisrob.git ~/code/heymynameisrob
cd ~/code/heymynameisrob
./setup.sh
```

You can run `./setup.sh` again at any time. It skips steps that are already done, and asks before it replaces files that you changed.

To install only the agent and app configuration:

```bash
node dev-setup.mjs
```

## What it sets up

- Xcode Command Line Tools
- Homebrew
- nvm, with the newest Node version
- Packages and apps from `packages/Brewfile`
- `~/.gitconfig` from `.gitconfig`
- `~/.zshrc` from `zshrc`
- App configuration from `.config/` into `~/.config/` (Zed, Neovim, Ghostty, Git)
- Agent configuration for Pi and OpenCode:
  - `AGENTS.md`, `GLOSSARY.md`, `skills/` and `commands/` in `~/.agents/`
  - Plugins, themes and MCP servers in `~/.pi/agent/` and `~/.config/opencode/`

If your home folder is not named `heymynameisrob`, setup uses the n8n version of a file if one exists. For example, it installs `opencode.n8n.json` as `opencode.json`.
