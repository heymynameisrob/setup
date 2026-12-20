# Milos for OpenCode Desktop

Registers the **Milos** colour theme (light and dark) in OpenCode Desktop, in
Settings → Appearance → Theme. Derived from the Zed themes in
`milos-zed-theme/themes`.

OpenCode Desktop has no theme folder of its own: a theme reaches the picker
through a GUI plugin. This directory is such a plugin, discovered automatically
from `~/.config/opencode/plugins/`.

## Files

- `src/milos.json` — the theme (`name`, `id`, `light`, `dark`). Edit this.
- `src/gui.tsx` — registers the theme with `ctx.add(Theme, milos)`.
- `dist/gui-experimental.cjs` — the built bundle the app loads.
- `vite.config.ts` — builds the bundle with the plugin SDK's preset.

## Rebuild after changing the theme

```sh
cd ~/.config/opencode/plugins/milos-theme
bun install        # once, installs the build toolchain
bun run build      # writes dist/gui-experimental.cjs
```

The app reloads a rebuilt bundle in open windows. If it does not, open
Settings → Extensions → Plugins and press **Reload** (or restart the app).

## How the colours map

- `palette.neutral` / `palette.ink` anchor the background and text ramps.
- `palette.primary` is tangerine, `interactive` the blue accent;
  `success`, `warning`, `error` and `info` are the Milos state colours.
- `overrides` pins the UI surfaces, borders and `syntax-*` / `markdown-*`
  tokens to the values the Zed theme declares.
- `v2Overrides` pins the desktop's newer grey ladder (`v2-grey-*`) and text /
  icon tones to the Milos surfaces.

## Terminal theme

The terminal UI uses a separate file, `~/.config/opencode/themes/milos.json`,
selected with `/themes` or `theme.name` in `cli.json`.
