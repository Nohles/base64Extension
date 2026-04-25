# Base64 Decoder Context Extension

A Chrome Manifest V3 extension that decodes highlighted Base64 text from the right-click menu.

## Features

- Context submenu for selected text: `Base64 Decoder`.
- Default action uses your saved settings from the options page.
- Extra quick actions in context menu:
  - Decode + Copy
  - Decode + Open URL
  - Double Decode
  - Double Decode + Copy
  - Double Decode + Open URL
- Best-effort decode behavior: if decoding fails, the original input is used.

## Project Files

- `manifest.json` - MV3 config, permissions, background worker, and options page.
- `src/background.js` - context menu actions, decoding logic, output routing.
- `options.html`, `src/options.js`, `src/options.css` - settings UI and persistence.
- `offscreen.html`, `src/offscreen.js` - clipboard copy bridge for MV3 service worker.

## Load Unpacked Extension

1. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this project folder.

## Usage

1. Highlight text on any webpage.
2. Right click and choose an option under **Base64 Decoder**.
3. Output behavior follows your options page settings.

## Settings

Open extension options and configure defaults:

- `Double decode`
- `Copy decoded result to clipboard`
- `Open decoded result in new tab`

## Permissions

- `contextMenus`: add right-click action on selected text.
- `storage`: store user preferences for default action behavior.
- `offscreen` + `clipboardWrite`: copy decoded output from background flow.
- `tabs`: open decoded URL in a new tab.

## Manual Verification Checklist

- [ ] Single decode works with valid Base64 text.
- [ ] Double decode works for twice-encoded inputs.
- [ ] Copy mode puts decoded text on clipboard.
- [ ] New tab mode opens the decoded URL.
- [ ] Copy + new tab works together.
- [ ] Invalid Base64 falls back to original selected text.
