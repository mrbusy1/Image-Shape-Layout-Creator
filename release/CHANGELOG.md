# Changelog

## v2.1.0

The desktop rebuild. Everything below runs offline in Electron; no server, no uploads, no external APIs.

### Added
- **New Project screen** at startup and on New: 105 page sizes in 9 groups (social, video, screens, web,
  A0–A7 / B4 / B5 / Letter / Legal / Tabloid, photo prints, passport, cards & stationery, marketing & print),
  search, start from a template, or a custom size in px/mm/cm/in at any DPI.
- **Page size editor** with unit conversion, DPI 72–600, portrait/landscape, ratio lock, content scaling and
  quick ratios (½×, 2×, square, 16:9, 4:5, 9:16, 3:2, A-ratio).
- **64 shapes** including squircle, decagon, 8/12-point stars, sun, tag, ribbon, bookmark, house, kite, egg,
  scallop, wave, arched window, puzzle, film frame — plus freehand-drawn masks, SVG paths and polygon points.
- **114 layouts** including diagonal splits, triangle cross, masonry, polaroid scatter, pinwheel, magazine,
  honeycomb and L-shape, filterable by image count and searchable.
- **27 templates** with categories: birthday card, wedding invitation, sale post, event poster, podcast cover,
  real estate, travel collage, carousel, thank-you card, business card, recipe, family page, testimonial,
  LinkedIn banner and more.
- **Grid Creator**: rows, columns, gap, margin, radius, border, cell shape, alternate shape, scatter rotation,
  cell shadow, square cells, checkerboard and 8 one-click grid styles.
- **Text**: 8 combos (title, quote, CTA, price burst, date, caption, sale, handle) and 14 effects
  (Glitch, 3D, Retro, Sticker, Gradient, Gold, Emboss, Neon, Hollow, Lift…), gradient text, 10 font styles.
- **Backgrounds**: 13 patterns, vignette, film grain, tint, random gradient, gradients and image backgrounds.
- **Borders**: solid / dashed / dotted / double page borders with inset and 9 presets; frame borders and shadows.
- **Elements**: lines, dashed lines, arrows, dividers, 6 badges/stickers, emoji, blend modes on every element.
- **GitHub widget** in the bottom-left footer: repository link, Star button with a cached star count, and a
  Share dialog (copy link, X, Facebook, WhatsApp, Telegram, LinkedIn, Email).
- **Windows installer** (NSIS, x64) and a **portable** single-file executable, published as GitHub Release assets.
- File association for `.islc` project files, native Open/Save dialogs, autosave with restore on relaunch.
- Smart alignment guides, align / distribute / match size, layers panel with drag reorder, hide, lock and rename,
  multi-select, marquee selection, context menu, print, light/dark theme, keyboard shortcuts, touch and pinch.
- 150-step undo/redo. Export to PNG, JPG or WebP at 25–400 %, optional transparent background, current or all pages.

### Changed
- Rebuilt from the PHP + jQuery *PrintCanvas Studio* browser app into a standalone Electron desktop application.
- Previews moved from CSS `clip-path` to a single Canvas renderer shared by the editor and the exporter, so what
  you see is what you export.
- Crop moved from a modal dialog to an inline edit mode with drag, wheel and pinch, Fit / Fill / Center / Reset,
  rotation, flip, an arrow pad and per-image adjustments (brightness, contrast, saturation, hue, grayscale,
  sepia, blur, invert plus presets).
- Author identity standardised on **Muhammad Sufian Amjad (Mr.Busy)** — [mrbusy.me](https://mrbusy.me/),
  [github.com/mrbusy1](https://github.com/mrbusy1), [ai-1.art](https://ai-1.art/).

### Licensing
- Proprietary `All Rights Reserved` licence added ([LICENSE](LICENSE)): free to install and use, no copying,
  cloning, forking, re-hosting or redistribution, and contributions by prior request only.
- The licence is bundled with the app as `resources/LICENSE.txt` and shown in the NSIS installer.

## Pre-desktop (PrintCanvas Studio)
PHP + jQuery browser app. 16 shapes, CSS `clip-path` previews, PNG-only export, 12 basic templates, images
uploaded to a server `uploads/` folder. Source is preserved in the first commit of this repository
(`git show 535c413`).
