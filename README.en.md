# Quiet composer

Hide the buttons that plugins place in DSH's message composer and restore a clean, native input bar. This is a client-only DSH bundle: it only changes how certain composer controls are presented. It does not uninstall, disable, or delete plugins, and it never patches the installed app.

## What it hides

Only these known plugin-added controls are covered:

- Right side: the prompt-enhancer pill (`✦ 基础`, slot id `prompt-enhance`), the image-provider pill (`image-provider`), the Image Studio shortcut (`image-studio`), and the vision toggle (`vision-router-mode-toggle`).
- Left side: the Design Studio toggle (`dsh-design-studio-toggle`) and the EAC Design World mode selector (`eac-design-world/modes`).
- Bottom activity cell: the visible voice-input microphone (`conversation.input.activity`).

Built-in composer controls such as send and attachments are left alone. The headless voice hotkey component is deliberately kept; only the microphone button is hidden. Buttons added by other plugins, or controls whose slot ids change in a future release, are not covered automatically.

## Usage

Install and enable; there is nothing to configure. To bring every button back, open **Plugins**, disable or remove **Quiet composer**, then refresh the page.

## How it works and its limits

The bundle registers `null` renderers with a lower `priority` in the same slot cells. For `list` cells it reuses the existing entry ids; for `single` cells it registers an empty renderer. It does not read or modify another plugin's DOM, styles, settings, or data, and it never touches the sidebars, workspaces, or session data.

- No host services, network requests, third-party dependencies, storage writes, or telemetry.
- It does not change any plugin's enabled state. Disabling this bundle and refreshing restores the composer as it was.
- The entry ids come from DSH 0.3.0-rc.4. If a contributing plugin changes its control placement or id in a later release, this bundle may need an update. `engines.dsh` declares the host range it was written against.

## Development

```sh
node --test test/composer-quiet.test.mjs
```

## Files

- `client.js` — all behavior, a dependency-free browser module.
- `index.js` — inert host half.
- `cordis.patch.yml` — DSH bundle registration patch.
- `locale/zh.json`, `locale/en.json` — localized plugin title and description.
- `icon.svg` — original transparent-background composer glyph.
- `test/composer-quiet.test.mjs` — behavior and manifest tests with fake slots.

## License

[MIT](LICENSE)
