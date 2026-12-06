# Release builds — Image Shape & Layout Creator

The Windows binaries are **not** stored in this source tree (a 100 MB executable in git history would slow every
clone for everyone, forever). They are published as **GitHub Release assets**, which are versioned, downloadable
and don't bloat the repository.

**Latest release:** <https://github.com/mrbusy1/Image-Shape-Layout-Creator/releases/latest>

## Files in each release

| File | What it is | Use it when |
|---|---|---|
| `ImageShapeLayoutCreator-Setup-<version>.exe` | NSIS installer for Windows x64 | You want a normal installed app with a Start-menu entry, desktop shortcut and an uninstaller |
| `ImageShapeLayoutCreator-Portable-<version>.exe` | Single self-contained executable | You want to run it from a USB stick or a `Downloads` folder without installing anything |

Both are the same application — same version, same features, both fully offline.

## Installing

1. Download the file you want from the release page.
2. Windows SmartScreen may warn about an unfamiliar publisher the first time, because the build is **not
   code-signed** — signing costs an annual EV/OV certificate and this is a free, single-author app.
   Choose **More info → Run anyway**, or right-click → **Properties → Unblock**.
3. **Setup:** run the `.exe`, pick a folder, finish. A desktop shortcut called
   *Image Shape & Layout Creator* is created.
4. **Portable:** just double-click the `.exe`. Nothing is written to the registry.

## Where your data lives

* Project files are plain `.islc` JSON with your images embedded — you own them, move them wherever you like.
* Autosave: `%APPDATA%\Image Shape & Layout Creator\autosave.islc`
* Preferences (theme, grid defaults, recent settings): the app's `localStorage` in the same folder.
* **No image ever leaves your machine.** The only network request the app can make is an optional, cached
  `api.github.com` call for the star count shown in the footer; it sends no user data and fails silently offline.

## Uninstalling

* **Setup:** Windows **Settings → Apps → Image Shape & Layout Creator → Uninstall**.
  Delete `%APPDATA%\Image Shape & Layout Creator` afterwards to remove autosave and preferences.
* **Portable:** delete the `.exe`.

## Building from source

```bash
npm install
npm run dist:win        # -> dist/ImageShapeLayoutCreator-Setup-2.1.0.exe
                        # -> dist/ImageShapeLayoutCreator-Portable-2.1.0.exe
```

macOS (`.dmg`) and Linux (AppImage, `.deb`) targets are configured in `package.json` and build on their own OS.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## Licensing reminder

These binaries are covered by the [LICENSE](../LICENSE): free to install and use, **not** free to copy, clone,
re-host, resell or strip the credit from. Contributions are by request only — write to
[hello@mrbusy.me](mailto:hello@mrbusy.me) before submitting code.
