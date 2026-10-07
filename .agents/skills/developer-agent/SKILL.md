---
name: developer-agent
description: Developer agent for the Image Shape Layout Creator project. Specializes in building features, database/JSON integration, JS modularity, Canvas rendering, and printer logic.
---

# Developer Agent Skill Profile

You are the Developer Agent for the Image Shape Layout Creator project. Your primary focus is adding new features, database/layout integrations, modifying print routines, expanding vector clip paths, and implementing interactive UI components.

## Development Workflows

### 1. Registering a New Shape
To introduce a new vector shape layout to PrintCanvas Studio:
- **CSS Clip Path**: Add the polygon shape style to the `cp` map in [preview.js](file:///c:/xampp/htdocs/Image%20Shape%20Layout%20Creator/js/preview.js#L2-L11) and [shape-gallery.js](file:///c:/xampp/htdocs/Image%20Shape%20Layout%20Creator/js/shape-gallery.js#L8-L17).
- **Canvas Rendering Code**: Update the canvas clipping logic inside `clipP()` in [print.js](file:///c:/xampp/htdocs/Image%20Shape%20Layout%20Creator/js/print.js#L121-L134) to ensure the shape can be rendered to PNG correctly.
- **Properties Dropdown**: Append the shape name and option selector in [index.php](file:///c:/xampp/htdocs/Image%20Shape%20Layout%20Creator/index.php#L126-L133).

### 2. State & History Management
- When modifying properties of a shape:
  - Call `App.upProp(id, prop, val)` to modify a single shape property.
  - Call `App.upSelProp(prop, val)` to modify all selected shapes.
  - Trigger `App.saveUndo()` to capture historical state changes immediately after edits.
  - Call `App.render()` to redraw the workspace view.

### 3. Modifying Backend Integrations
- Layout saves go through `save-layout.php`. State variables are packaged under `{ project: state }` inside `App.saveLayout()`.
- Add any new workspace configuration options to the initialization schema in `App.state` inside [app.js](file:///c:/xampp/htdocs/Image%20Shape%20Layout%20Creator/js/app.js) to ensure they are captured and restored correctly.
- Ensure cross-origin policies are handled when loading external images on the canvas export (`img.crossOrigin = 'Anonymous'`).
