# Image Shape & Layout Creator — Desktop v2.1

Offline desktop app for putting photos into shapes, building photo grids, collages and social/print layouts.
Rebuilt from *PrintCanvas Studio* (PHP + jQuery) as a standalone **Electron** app. No server, no external APIs,
no uploads: every image is processed on your computer with HTML5 Canvas.

**Design and developed by Mr.Busy — [Muhammad Sufian Amjad](https://mrbusy.me/) · [github.com/mrbusy1](https://github.com/mrbusy1) · [ai-1.art](https://ai-1.art/)**

![Image Shape & Layout Creator — collage editor](docs/screenshots/15-hero.png)

---

## Who made this

| | |
|---|---|
| **Author** | Muhammad Sufian Amjad, known as **Mr. Busy** |
| **GitHub** | [github.com/mrbusy1](https://github.com/mrbusy1) — this same account is behind [mrbusy.me](https://mrbusy.me/) |
| **Website** | [mrbusy.me](https://mrbusy.me/) — portfolio, services and case studies |
| **Studio** | [ai-1.art](https://ai-1.art/) — Founder & CEO of AI-1 ART, CEO of Extras GID Studio |
| **Based in** | Multan, Pakistan (PKT GMT+5) · working since 2013 |
| **Contact** | [hello@mrbusy.me](mailto:hello@mrbusy.me) |

## Download

Windows builds are published as **GitHub Releases** (not committed into the source tree, which would bloat the repo):

* Latest release: <https://github.com/mrbusy1/Image-Shape-Layout-Creator/releases/latest>
* `ImageShapeLayoutCreator-Setup-2.1.0.exe` — NSIS installer (desktop shortcut, uninstall entry)
* `ImageShapeLayoutCreator-Portable-2.1.0.exe` — single-file portable, no installation
* See [release/README.md](release/README.md) for install and troubleshooting notes.

Prefer to build it yourself? Run `npm run dist:win` and the same two files appear in `dist/`.

## License

**Copyright © 2026 Muhammad Sufian Amjad (Mr.Busy). All rights reserved.** See [LICENSE](LICENSE).

This is **proprietary, closed-source software** — not MIT, Apache, GPL or BSD.

* ✅ **Free to install and use**, personally or internally.
* ✅ **Everything you design is yours** — exported PNG/JPG/WebP files carry no restrictions.
* ❌ **Do not copy, clone, fork, mirror, re-host, resell or redistribute** this project or its binaries.
* ❌ **Do not remove or alter** the copyright notice or the “Design and developed by Mr.Busy” credit.
* 📬 **Want to contribute?** Send a request to [hello@mrbusy.me](mailto:hello@mrbusy.me) or open an
  Issue **before** writing code. Unsolicited pull requests and forks are not accepted — see
  section 3 of the [LICENSE](LICENSE).

## Contributing

Feature ideas, shape/layout/template additions, translations and bug reports are genuinely welcome —
but **ask first**. Describe what you want to build, wait for a written “yes”, then we agree how it lands.
Read the full policy in [LICENSE](LICENSE) §3 before opening anything.

## Screenshots

| | |
|---|---|
| ![New project — 105 page sizes](docs/screenshots/01-new-project.png) | **New project** — 105 sizes in 9 groups, search, templates, custom size in px/mm/cm/in at any DPI |
| ![Photo grid collage](docs/screenshots/04-collage-layout.png) | **Collage layout** — 6-photo masonry built from the Layouts panel |
| ![Shapes](docs/screenshots/05-shapes.png) | **Shapes** — 64 searchable shape masks plus freehand, SVG-path and polygon shapes |
| ![Grid creator](docs/screenshots/06-grid-creator.png) | **Grid creator** — rows, columns, gap, margin, radius, cell shape, scatter and shadows |
| ![Templates](docs/screenshots/07-templates.png) | **Templates** — 27 ready-made cards, posters, covers and banners |
| ![Text effects](docs/screenshots/08-text-effects.png) | **Text** — 8 combos and 14 effects (Gold, Retro, Glitch, Sticker, Neon…) |
| ![Crop and adjustments](docs/screenshots/09-crop-mode.png) | **Crop mode** — drag/wheel/pinch repositioning with zoom, rotation and image adjustments |
| ![Export](docs/screenshots/11-export-modal.png) | **Export** — PNG, JPG, WebP at 25–400 %, transparent background, all pages |
| ![Light theme](docs/screenshots/12-light-theme.png) | **Light theme** — full light/dark UI, remembered between sessions |
| ![GitHub star and share](docs/screenshots/13-github-widget.png) | **Star & Share** — bottom-left of the app window |

## Run / build

```bash
npm install          # once
npm start            # run the app
npm run dist:win     # Windows installer + portable .exe  -> dist/
npm run dist:mac     # macOS .dmg (run on a Mac)
npm run dist:linux   # AppImage + .deb
```
`src/index.html` also runs directly in Chrome/Edge (browser fallback: downloads instead of save dialogs).

## What's new vs. the old app (limitations removed)
| Old (PrintCanvas Studio) | New desktop app |
|---|---|
| Needed PHP server, uploaded images to `uploads/` | Fully offline, images never leave the computer |
| CSS clip-path previews, PNG export only | One Canvas renderer for editor + export: PNG, JPG, WebP, 25–400% size, transparent BG, all pages |
| 16 shapes | 38 shapes + custom SVG path, polygon points and freehand-drawn masks |
| No text layers | Text with fonts, weight, italic/underline/caps, spacing, line height, outline, highlight, shadow, effects |
| Basic crop modal | Inline crop mode: drag/wheel/pinch, Fit/Fill/Center/Reset, rotate, flip, arrow pad, image adjustments (brightness, contrast, saturation, hue, grayscale, sepia, blur, invert + presets) |
| Fixed print templates | 80+ layouts (1–12 images), Grid Creator (rows/cols/gap/margin/radius/border/cell shape), 12 designed templates, 27 canvas presets (social, screen, print) + custom size |
| — | Smart alignment guides, align/distribute/match size, layers panel (drag reorder, hide, lock, rename), multi-select, marquee, context menu, multi-page designs, gradient/image/transparent backgrounds, canvas border & rounded corners, shadows |
| — | Native Open/Save `.islc` project files (images embedded), autosave + restore, 150-step undo/redo, print, light/dark theme, keyboard shortcuts, touch & pinch |

## New in v2.1
- **New Project screen** (at startup and on New): 105 page sizes in 9 groups (social, video, screens, web, A0–A7/B4/B5/Letter/Legal/Tabloid, photo prints, passport, cards & stationery, marketing & print), search, start from a template, or a custom size in px/mm/cm/in at any DPI.
- **Page size editor** (Canvas panel): units px/mm/cm/in, DPI 72–600, portrait/landscape, lock ratio, scale content, quick ratios (½×, 2×, square, 16:9, 4:5, 9:16, 3:2, A-ratio), searchable preset list.
- **Upload**: import a whole folder, search & sort library, use any image as background, auto collage, shuffle photos, one photo per page, remove unused.
- **Shapes**: 64 shapes (26 new: squircle, decagon, 8/12-point stars, sun, plus, X, tag, ribbon, bookmark, house, kite, egg, scallop, wave, arched window, puzzle, film frame…) with search.
- **Layouts**: 114 layouts incl. diagonal splits, triangle cross, masonry, polaroid scatter, pinwheel, magazine, honeycomb, L-shape; filter by image count and search.
- **Grid**: alternate shape, scatter rotation, cell shadow, square cells, checkerboard, 8 one-click grid styles, more quick grids.
- **Templates**: 27 templates (birthday card, wedding invitation, sale post, event poster, podcast cover, real estate, travel collage, carousel, thank-you card, business card, recipe, family page, testimonial, LinkedIn banner…) with categories.
- **Text**: 8 text combos (title, quote, CTA button, price burst, date, caption, sale, handle), 14 effects (Glitch, 3D, Retro, Sticker, Gradient, Gold, Emboss…), gradient text, 10 font styles.
- **Background**: 13 patterns (dots, grid, stripes, checker, zigzag, waves, hearts, stars, confetti…), vignette, film grain, tint, random gradient.
- **Border**: page border styles (solid, dashed, dotted, double) with inset, 9 presets; frame border styles; shadows on all frames.
- **Elements**: lines, dashed lines, arrows, dividers, 6 badges/stickers, emoji, layer search, select by type, lock/unlock/show all; blend modes on every element.

## Architecture (`src/js`)
- `shapes.js` — shape registry. Add a shape with `Shapes.register(id, {label, cat, build(path, w, h, obj)})`.
- `layouts.js` — canvas presets, layouts (normalised cells), grid generator, templates. Add a layout to `groups`, a template to `templates`.
- `core.js` — document model, asset store, history, renderer (`renderPage`, `renderToCanvas`), project serialisation.
- `editor.js` — interactive canvas: selection, handles, rotate, smart guides, crop mode, freehand, pinch/touch.
- `app.js` — all undoable actions (add, layout, grid, crop, align, layers, pages, export, print, save/open, autosave).
- `ui.js` — sidebar drawers, properties panel, toolbar, layers, pages, modals, shortcuts.
- `upload.js` — local file intake (picker, drag & drop, paste) with type/size/dimension validation; GIF → first frame.
- `main.js` / `preload.js` — Electron window, native menus, file dialogs, autosave file, print, GitHub star count.

## Repository history

The first commit of this repository held the original **PrintCanvas Studio** — the PHP + jQuery browser app this
desktop version was rebuilt from. It was replaced at the tip of `master` by the Electron app, but the PHP source is
still intact in that first commit (`git show 535c413`) if you want to look at how it started.
