# PrintCanvas Studio — Image Shape Layout Creator

PrintCanvas Studio is a single-page web application designed to arrange, crop, and layout images inside vector shapes for print layouts, stickers, passport photos, and badges. It features a custom drag-and-drop editor with support for grid auto-filling, page-based layouts, templates, and PNG/HTML export.

## Technology Stack

- **Frontend Core**: HTML5, CSS3 (with CSS variable themes), and vanilla JavaScript.
- **Libraries**: jQuery (used for DOM manipulation, AJAX saving, and drag-and-drop operations).
- **Backend**: PHP (handling image uploads and layout file saving/loading to disk).
- **Exporting**: HTML canvas rendering for PNG download, browser print styling for printing, and static HTML templates.

---

## File Structure

The project directory is structured as follows:

```
Image Shape Layout Creator/
│
├── index.php                # Main application entry point and HTML UI structure
├── upload.php               # PHP backend for handling image file uploads (max 15MB)
├── save-layout.php          # PHP backend for writing project state to layouts/ as JSON
├── load-layout.php          # PHP backend for listing and retrieving saved JSON layouts
│
├── css/                     # CSS stylesheets
│   ├── style.css            # Base layouts, layout variables, and visual design
│   ├── theme.css            # Theme variable configurations (light and dark theme support)
│   └── responsive.css       # Mobile and print responsive rules
│
├── js/                      # Modular application scripts
│   ├── app.js               # Main state manager, UI controller, and event dispatcher
│   ├── alignment.js         # Shape alignment and distribution logic
│   ├── crop-editor.js       # Offset and scale calculations for image cropping
│   ├── editor.js            # Drag-and-drop shape handlers, marquee selector, and resizing
│   ├── layers.js            # Layers panel manager with drag-and-drop layer reordering
│   ├── preview.js           # CSS-based preview rendering engine
│   ├── print.js             # Canvas/HTML exporters and print range handlers
│   ├── shape-gallery.js     # Configures and displays standard clip paths in side panel
│   ├── templates.js         # Pre-configured templates (passport, stickers, badges, ID photos)
│   ├── upload.js            # Controls client-side drag-drop zones and files list library
│   └── jquery.min.js        # Core dependency library
│
├── layouts/                 # Output folder for saving JSON files
│   └── .htaccess            # Security rules for layout directory
│
└── uploads/                 # Target folder for user uploaded images
```

---

## Architecture & State Management

PrintCanvas Studio utilizes a global singleton state structure managed in `js/app.js`:

### 1. State Schema
The core project configurations are represented by a global `state` object:
```javascript
var state = {
    shapes: [],          // Array of shape objects (position, rotation, border, image reference, etc.)
    selected: [],        // List of currently selected shape IDs
    curPage: 0,          // Current page index (0-based)
    pages: [],           // Config (background, margins) for each page
    pageSize: 'a4',      // Active paper standard
    customW: 210,        // Custom dimensions (if custom size is selected)
    customH: 297,
    unit: 'mm',          // Unit (mm, cm, inch, px)
    pageW: 794,          // Calculated page dimensions in pixels
    pageH: 1123,
    zoom: 1,             // Canvas scale multiplier
    gridOn: false,       // Grid visibility toggling
    snapOn: true,        // Toggle snapping shapes to the grid
    guidesOn: true,      // Toggle auto-alignment guides
    theme: 'light'       // Active theme stylesheet settings
};
```

### 2. State Actions and Lifecycle
- **Modifying State**: All state transformations (moving, duplicating, resizing, changing properties) occur through App namespace APIs (`App.upProp`, `App.upSelProp`, `App.addShape`).
- **Undo/Redo System**: History state is managed by pushing JSON snapshots of the `shapes` and `selected` structures to an internal memory stack (`undoStack` and `redoStack`).
- **Persistence**: Auto-saves state to `localStorage` under `pcs-autosave` every 30 seconds.
- **Export Pipeline**: Layout export outputs raw layout data to a JSON format, sent via `POST` to `save-layout.php` for write operations, or fetched via `load-layout.php`.

---

## Suggested Changes and Enhancements

For developers wishing to expand the layout editor, the following items are highly recommended:

1. **Implement Text Layers**:
   - Create a secondary shape class (e.g. `s.type = 'text'`).
   - Add a textarea in the properties panel to edit content, font, and text alignment.
   - Update `js/preview.js` and `js/print.js` to draw the text elements instead of images.

2. **Improve Crop Editor Interface**:
   - Integrate drag-and-drop directly on the image element within the crop modal.
   - Bind `mousedown` to calculate delta movement and update properties `cropX` and `cropY` in real-time.

3. **Multi-page Canvas Export**:
   - Expand `js/print.js` to export pages concurrently to canvas-based images or combine them into a single PDF download using `jsPDF`.

---

## Keyboard Shortcuts Cheat Sheet

- `Ctrl + N`: New Project
- `Ctrl + O`: Load Layout List
- `Ctrl + S`: Save Current Layout
- `Ctrl + Z`: Undo last action
- `Ctrl + Y`: Redo last action
- `Ctrl + D`: Duplicate selected shape(s)
- `Ctrl + P`: Open Print dialog
- `Ctrl + C` / `Ctrl + V`: Copy and Paste shapes via clipboard
- `Delete` / `Backspace`: Remove selected shape(s)
- `Arrow Keys`: Nudge shape(s) by 1px (Hold `Shift` to nudge by 10px)
- `+` / `-`: Zoom in / Zoom out of active canvas page
- `[` / `]`: Send Backward / Bring Forward layer index
- `Ctrl + [` / `Ctrl + ]`: Send to Back / Bring to Front
- `G`: Toggle canvas grid visibility
- `V`: Switch tool to Select mode
