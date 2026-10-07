<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>PrintCanvas Studio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/theme.css">
<link rel="stylesheet" href="css/responsive.css">
</head>
<body><div id="app">

<div id="ctx-m" class="h"></div>

<!-- Top Bar -->
<header id="hdr">
 <div class="hdr-l">
  <span class="logo">
   <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 8h-5v5h-2v-5H6V9h5V4h2v5h5v2z"/></svg>
   <span>PrintCanvas</span>
  </span>
  <div class="collab-badge">
   <div class="collab-avatars">
    <span class="avatar-sm" style="background-image: url('assets/images/user1.jpg'); background-color: #3a86ff;" title="Alex">A</span>
    <span class="avatar-sm" style="background-image: url('assets/images/user2.jpg'); background-color: #2ecc71;" title="Jane">J</span>
    <span class="avatar-sm" style="background-image: url('assets/images/user3.jpg'); background-color: #f1c40f;" title="Sam">S</span>
   </div>
   <span class="collab-status"><span class="pulse-dot"></span>Live Collaboration</span>
  </div>
 </div>
 <div class="hdr-c">
  <div class="menu-actions">
   <button class="btn-action" data-cmd="save" title="Save (Ctrl+S)"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/></svg><span>Save</span></button>
   <button class="btn-action" data-cmd="export" title="Export"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg><span>Export</span></button>
   <button class="btn-action" data-cmd="open" title="Open Layout (Ctrl+O)"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></svg><span>Open</span></button>
   <button class="btn-action" data-cmd="clear" title="Clear Canvas (Ctrl+K)"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg><span>Clear</span></button>
  </div>
  <div class="v-divider"></div>
  <div class="history-actions">
   <button class="btn-icon" data-cmd="undo" title="Undo (Ctrl+Z)"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/></svg></button>
   <button class="btn-icon" data-cmd="redo" title="Redo (Ctrl+Y)"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M11.5 8c-4.65 0-8.58 3.03-9.97 7.22l2.37.78c1.05-3.19 4.06-5.5 7.6-5.5 1.96 0 3.73.72 5.12 1.88L13 15h9V6l-3.62 3.62C16.55 8.99 14.15 8 11.5 8z"/></svg></button>
  </div>
  <div class="v-divider"></div>
  <div class="zoom-widget">
   <button class="btn-icon btn-zoom-out" data-cmd="zoom-out" title="Zoom Out"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 13H5v-2h14v2z"/></svg></button>
   <span id="zi-header" class="zoom-value">100%</span>
   <button class="btn-icon btn-zoom-in" data-cmd="zoom-in" title="Zoom In"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></button>
  </div>
 </div>
 <div class="hdr-r">
  <div class="search-box">
   <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
   <input type="text" placeholder="Search templates...">
  </div>
  <button class="btn-publish" data-cmd="print">Publish</button>
  <div class="hdr-actions">
   <button class="btn-icon" data-cmd="help" title="Help (?)"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg></button>
   <button class="btn-icon theme-ic" data-cmd="theme" title="Toggle Theme">
    <svg class="sun" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>
    <svg class="moon" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>
   </button>
  </div>
  <div class="user-avatar" style="background-image: url('assets/images/user-profile.jpg'); background-color: #333;" title="User Profile">U</div>
 </div>
</header>

<div id="ws">
 <!-- Left Toolbar -->
 <nav id="tsb">
  <button class="tb active" data-tool="select" title="Select (V)">
   <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M19.98 11.23l-16-9c-.77-.43-1.68.27-1.49 1.13l3.5 15.5c.16.71.97.98 1.51.5l3.85-3.4 3.73 6.9c.27.5.9.69 1.4.42l1.86-1c.5-.27.7-.9.43-1.4l-3.73-6.9 4.88-.43c.73-.06 1.06-.97.5-1.5z"/></svg>
  </button>
  <button class="tb" data-tool="move" data-cmd="grid" title="Move Snapping (G)">
   <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5 5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 2h-4v3H7l5 5 5-5h-3v-3z"/></svg>
  </button>
  <button class="tb" data-drawer="shapes" title="Shapes Gallery">
   <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2L2 22h20L12 2zM5.7 19L12 6.3 18.3 19H5.7z"/></svg>
  </button>
  <button class="tb" data-drawer="templates" title="Templates">
   <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 16h-4v-4h4v4zm0-6h-4V7h4v6zm5 6h-3v-4h3v4zm0-6h-3V7h3v6zM7 19H4v-4h3v4zm0-6H4V7h3v6z"/></svg>
  </button>
  <div class="td"></div>
  <button class="tb" data-cmd="zoom-in" title="Zoom In"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/><path fill="currentColor" d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z"/></svg></button>
  <button class="tb" data-cmd="zoom-out" title="Zoom Out"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/><path fill="currentColor" d="M7 9h5v1H7z"/></svg></button>
  <button class="tb" data-cmd="guides" title="Toggle Guides"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M17 12H7v-2h10v2zm0-4H7V6h10v2zm0 8H7v-2h10v2zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg></button>
 </nav>

 <!-- Slide Out Left Drawer -->
 <div id="left-drawer" class="collapsed">
  <div class="drawer-header">
   <h3 id="drawer-title">Drawer</h3>
   <button class="btn-close-drawer">&times;</button>
  </div>
  <div class="drawer-body">
   <!-- Shapes Drawer Content -->
   <div id="drawer-content-shapes" class="drawer-pane h">
    <div id="sg" class="sg"></div>
   </div>
   <!-- Templates Drawer Content -->
   <div id="drawer-content-templates" class="drawer-pane h">
    <div id="tpl" class="tpl"></div>
   </div>
  </div>
 </div>

 <!-- Canvas Area -->
 <main id="cv">
  <!-- Alignment bar -->
  <div id="align-bar" class="h" style="gap:2px;flex-wrap:wrap;padding:6px 12px;background:var(--c);border-bottom:1px solid var(--b);position:absolute;top:0;left:0;right:0;z-index:50;display:flex;align-items:center">
   <button class="btn-s" data-cmd="align-left" title="Align Left"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z"/></svg></button>
   <button class="btn-s" data-cmd="align-center" title="Align Center"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M7 15v2h10v-2H7zm-4 4h18v-2H3v2zm0-8h18V9H3v2zm4-6v2h10V5H7z"/></svg></button>
   <button class="btn-s" data-cmd="align-right" title="Align Right"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M3 21h18v-2H3v2zm6-4h12v-2H9v2zm-6-4h18v-2H3v2zm6-4h12V7H9v2zM3 3v2h18V3H3z"/></svg></button>
   <button class="btn-s" data-cmd="align-top" title="Align Top"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M21 3H3v2h18V3zM9 21h6V9H9v12zm-4 0h2V9H5v12zm10 0h2V9h-2v12z"/></svg></button>
   <button class="btn-s" data-cmd="align-middle" title="Align Middle"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M21 11H3v2h18v-2zM7 21h10V7H7v14zM5 21h2V7H5v14zm12-14v14h2V7h-2z"/></svg></button>
   <button class="btn-s" data-cmd="align-bottom" title="Align Bottom"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M21 21H3v-2h18v2zM9 3v12h6V3H9zm-4 0v12h2V3H5zm10 0v12h2V3h-2z"/></svg></button>
   <button class="btn-s" data-cmd="distribute-h" title="Distribute Horizontally"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M3 3v18h2V3H3zm16 0v18h2V3h-2zM7 9v6h4V9H7zm6 0v6h4V9h-4z"/></svg></button>
   <button class="btn-s" data-cmd="distribute-v" title="Distribute Vertically"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M3 3h18v2H3V3zm0 16h18v2H3v-2zM9 7v4h6V7H9zm0 6v4h6v-4H9z"/></svg></button>
  </div>

  <div id="cv-wrap">
   <div id="cv-stage">
    <div id="cv-page">
     <div id="cv-shapes"></div>
     <div id="cv-guides"></div>
     <div id="cv-grid" class="show"></div>
    </div>
   </div>
  </div>
 </main>

 <!-- Right Sidebar -->
 <aside id="sbar">
  <div class="sidebar-tabs">
   <button class="tab-btn active" data-tab="inspector">Inspector</button>
   <button class="tab-btn" data-tab="layers">Layers</button>
   <button class="tab-btn" data-tab="assets">Assets</button>
  </div>

  <div class="sidebar-content">
   <!-- Inspector Panel -->
   <div class="tab-pane active" data-pane="inspector">
    <!-- Page Properties -->
    <div id="pp">
     <div class="sidebar-section-title">PAGE SETTINGS</div>
     <div class="spg"><label>Page Size</label><select id="pr-ps">
      <option value="a4">A4 Portrait (210×297mm)</option><option value="a4-landscape">A4 Landscape (297×210mm)</option>
      <option value="a3">A3 Portrait (297×420mm)</option><option value="a3-landscape">A3 Landscape (420×297mm)</option>
      <option value="a5">A5 (148×210mm)</option><option value="letter">Letter (216×279mm)</option>
      <option value="legal">Legal (216×356mm)</option><option value="tabloid">Tabloid (279×432mm)</option>
      <option value="4x6">4×6" (102×152mm)</option><option value="custom">Custom</option>
     </select></div>
     <div class="spr cs h"><div class="hf spg"><label>W</label><input type="number" id="pr-cw" value="210"></div><div class="hf spg"><label>H</label><input type="number" id="pr-ch" value="297"></div></div>
     <div class="spg"><label>Unit</label><select id="pr-unit"><option value="mm">mm</option><option value="cm">cm</option><option value="inch">inch</option><option value="px">px</option></select></div>
     <div class="spg"><label>Page Background</label><input type="color" id="pr-pbg" value="#ffffff"></div>
     
     <div class="sidebar-section-title">AUTO-FILL GRID</div>
     <div class="spr"><div class="hf spg"><label>Rows</label><input type="number" id="pr-rows" value="2" min="1"></div><div class="hf spg"><label>Cols</label><input type="number" id="pr-cols" value="2" min="1"></div></div>
     <div class="spg"><label>Gap <span class="rv" id="gap-v">10</span></label><div class="sl"><input type="range" id="pr-gap" min="0" max="50" value="10"></div></div>
     <div class="spr"><div class="hf spg"><label>Per Page</label><input type="number" id="pr-spp" value="4" min="1"></div></div>
     <div class="scb"><label><input type="checkbox" id="pr-auto" checked> Auto-fill</label></div>
     <div class="scb"><label><input type="checkbox" id="pr-center" checked> Center</label></div>
     
     <div class="sidebar-section-title">MARGINS (MM)</div>
     <div class="spr"><div class="hf spg"><label>Top</label><input type="number" id="pr-pmt" value="20" min="0"></div><div class="hf spg"><label>Left</label><input type="number" id="pr-pml" value="20" min="0"></div></div>
     <div class="spr"><div class="hf spg"><label>Right</label><input type="number" id="pr-pmr" value="20" min="0"></div><div class="hf spg"><label>Bottom</label><input type="number" id="pr-pmb" value="20" min="0"></div></div>
    </div>

    <!-- Shape Properties -->
    <div id="sp" class="h">
     <div class="sidebar-section-title">TOOL SETTINGS</div>
     <div class="spg"><label>Size / Stroke</label>
      <div class="sl"><input type="range" id="size-slider" min="10" max="300" value="120"></div>
     </div>
     <div class="spr">
      <div class="hf spg"><label>Color</label><input type="color" id="pr-bg" value="#f0f0f0"></div>
      <div class="hf spg"><label>Stroke Color</label><input type="color" id="pr-bc" value="#ffffff"></div>
     </div>
     <div class="spg"><label>Opacity <span class="rv" id="op-v">100</span></label><div class="sl"><input type="range" id="pr-op" min="0" max="100" value="100"></div></div>

     <div class="sidebar-section-title">TRANSFORM</div>
     <div class="spr"><div class="hf spg"><label>X</label><input type="number" id="pr-x" value="0"></div><div class="hf spg"><label>Y</label><input type="number" id="pr-y" value="0"></div></div>
     <div class="spr"><div class="hf spg"><label>W</label><input type="number" id="pr-w" value="120" min="10"></div><div class="hf spg"><label>H</label><input type="number" id="pr-h" value="120" min="10"></div></div>
     <div class="spg"><label>Rotation <span class="rv" id="rot-v">0</span></label><div class="sl"><input type="range" id="pr-rot" min="0" max="360" value="0"></div></div>

     <div class="sidebar-section-title">MASK & SVG SHAPES</div>
     <div class="spg"><label>Type</label><select id="pr-type">
      <option value="circle">Circle</option><option value="square">Square</option>
      <option value="rounded-square">Rounded Square</option><option value="oval">Oval</option>
      <option value="rectangle">Rectangle</option><option value="hexagon">Hexagon</option>
      <option value="triangle">Triangle</option><option value="diamond">Diamond</option>
      <option value="heart">Heart</option><option value="star">Star</option>
      <option value="custom-polygon">Polygon</option>
     </select></div>
     <div class="spg"><label>Fill Image</label><select id="pr-img"></select></div>
     <div class="spr"><div class="hf spg"><label>Border</label><input type="number" id="pr-bw" value="0" min="0"></div><div class="hf spg"><label>Border Rad</label><input type="number" id="pr-br" value="0" min="0" max="100"></div></div>
     <div class="spg"><label>Shadow</label><select id="pr-sh"><option value="none">None</option><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></div>
     <div class="spr"><div class="hf spg"><label>Padding</label><input type="number" id="pr-pad" value="0" min="0"></div><div class="hf spg"><label>Lock</label><select id="pr-lock"><option value="0">No</option><option value="1">Yes</option></select></div></div>
     <div class="spr"><div class="hf spg"><label>Flip H</label><select id="pr-fliph"><option value="0">No</option><option value="1">Yes</option></select></div><div class="hf spg"><label>Flip V</label><select id="pr-flipv"><option value="0">No</option><option value="1">Yes</option></select></div></div>
     
     <div class="spr" style="margin-top: 10px; gap: 4px;">
      <button class="btn-s" id="btn-use-mask" style="flex:1; font-size:9px;">Use as Mask</button>
      <button class="btn-s" id="btn-crop-mask" style="flex:1; font-size:9px;">Apply Crop</button>
     </div>
    </div>
   </div>

   <!-- Layers Panel -->
   <div class="tab-pane" data-pane="layers">
    <div class="sidebar-section-title">LAYERS</div>
    <div id="ly"></div>
    <div class="lz">
     <button data-cmd="to-front" title="Bring to Front"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M2 2h10v10H2V2zm5 7l4-4-4-4v3H4v2h3v3zm9-5v2h3v10h-3v2l5-7-5-7z"/></svg>Front</button>
     <button data-cmd="forward" title="Bring Forward"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M6 6h8v8H6V6zm5 7l4-4-4-4v3H8v2h3v3zm9-5v10H10v-2h7V8h2z"/></svg>Fwd</button>
     <button data-cmd="backward" title="Send Backward"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M8 14V6h8v8H8zm-1 7l5-7-5-7v5H2v4h5v5zm12-5h2V6h-9v2h7v8z"/></svg>Bwd</button>
     <button data-cmd="to-back" title="Send to Back"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M12 16l5-7H7l5 7zm-5 4h10v2H7v-2zM2 2h20v10H2V2zm2 2v6h16V4H4z"/></svg>Back</button>
    </div>
   </div>

   <!-- Assets Panel -->
   <div class="tab-pane" data-pane="assets">
    <div class="sidebar-section-title">UPLOAD IMAGES</div>
    <div id="dz">
     <input type="file" id="fi" accept=".jpg,.jpeg,.png,.webp" multiple hidden>
     <div class="dc">
      <svg viewBox="0 0 24 24" width="36" height="36"><path fill="currentColor" d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>
      <p class="dt">Drag & drop files</p>
      <p class="ds">or click to browse</p>
     </div>
     <div id="up-err" class="h"></div>
    </div>
    <div class="sidebar-section-title" style="margin-top: 15px;">ASSETS LIBRARY</div>
    <div id="up-lib" class="h"></div>
   </div>
  </div>
 </aside>
</div>

<!-- Bottom Bar -->
<footer id="bar">
 <div class="bl">
  <div id="pts" style="display:flex;gap:4px;align-items:center"></div>
 </div>
 <div class="bc">
  <span class="st" id="pi">Page 1 of 1</span>
  <div style="display:flex;gap:4px">
   <button class="bb" data-cmd="prev-page" title="Previous Page"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg></button>
   <button class="bb" data-cmd="next-page" title="Next Page"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></button>
   <button class="bb" data-cmd="add-page" title="Add Page"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 15h-2v-4H7v-2h4V7h2v4h4v2h-4v4z"/></svg></button>
   <button class="bb" data-cmd="dup-page" title="Duplicate Page"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2z"/></svg></button>
   <button class="bb" data-cmd="del-page" title="Delete Page"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
  </div>
 </div>
 <div class="br">
  <span class="st" id="cc">0, 0</span>
  <span class="st" id="zi-bottom">100%</span>
  <input type="range" id="zs" min="10" max="300" value="100">
 </div>
</footer>

<!-- Modals -->
<div id="mo" class="h"></div>

<div id="save-m" class="mod h">
 <div class="mw"><div class="mh"><h3>Save Layout</h3><button class="mx" data-close="save-m">&times;</button></div>
 <div class="mb"><div class="spg"><label>Name</label><input type="text" id="sv-name" placeholder="My Layout"></div><button class="btn-p" id="sv-btn">Save</button></div></div>
</div>

<div id="load-m" class="mod h">
 <div class="mw"><div class="mh"><h3>Open Layout</h3><button class="mx" data-close="load-m">&times;</button></div>
 <div class="mb"><div id="layouts-list"></div></div></div>
</div>

<div id="print-m" class="mod h">
 <div class="mw"><div class="mh"><h3>Print</h3><button class="mx" data-close="print-m">&times;</button></div>
 <div class="mb">
  <div class="spg"><label>Pages</label><select id="prn-r"><option value="all">All</option><option value="current">Current</option><option value="custom">Custom</option></select></div>
  <div class="spg h" id="prn-cus"><label>Page numbers (e.g. 1-3,5)</label><input type="text" id="prn-inp" placeholder="1-3, 5, 7-9"></div>
  <button class="btn-p" id="prn-btn">Print</button>
 </div></div>
</div>

<div id="export-m" class="mod h">
 <div class="mw"><div class="mh"><h3>Export</h3><button class="mx" data-close="export-m">&times;</button></div>
 <div class="mb"><div class="eo">
  <button class="eob" data-fmt="html"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg><span>HTML</span></button>
  <button class="eob" data-fmt="pdf"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/></svg><span>PDF</span></button>
  <button class="eob" data-fmt="png"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg><span>PNG</span></button>
 </div></div></div>
</div>

<!-- Crop Modal -->
<div id="crop-m" class="mod h">
 <div class="mw" style="width:600px"><div class="mh"><h3>Crop Image</h3><button class="mx" data-close="crop-m">&times;</button></div>
 <div class="mb">
  <div id="crop-area" style="width:100%;height:360px;background:var(--cb);border-radius:var(--r-md);overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;margin-bottom:10px">
   <img id="crop-img" alt="" style="max-width:100%;max-height:100%;object-fit:contain">
  </div>
  <div class="spg"><label>Zoom <span class="rv" id="crop-zv">100%</span></label><div class="sl"><input type="range" id="crop-zoom" min="50" max="300" value="100"></div></div>
  <div class="spr"><div class="hf spg"><label>Offset X</label><input type="number" id="crop-ox" value="0"></div><div class="hf spg"><label>Offset Y</label><input type="number" id="crop-oy" value="0"></div></div>
  <div class="spr"><button class="btn-s" id="crop-reset" style="flex:1">Reset</button><button class="btn-p" id="crop-apply" style="flex:1">Apply</button></div>
 </div></div>
</div>

<!-- Help Modal -->
<div id="help-m" class="mod h">
 <div class="mw" style="width:460px;max-width:95%"><div class="mh"><h3>Help & Shortcuts</h3><button class="mx" data-close="help-m">&times;</button></div>
 <div class="mb">
  <div style="max-height:360px;overflow-y:auto;padding-right:8px">
   <h4 style="margin-bottom:6px;color:var(--p)">Keyboard Shortcuts</h4>
   <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:11px">
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + N</td><td style="padding:5px 0">New Project</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + O</td><td style="padding:5px 0">Open Layout List</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + S</td><td style="padding:5px 0">Save Layout</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + K</td><td style="padding:5px 0">Clear Canvas</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + Z / Y</td><td style="padding:5px 0">Undo / Redo</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + D</td><td style="padding:5px 0">Duplicate Selection</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Ctrl + P</td><td style="padding:5px 0">Print Dialog</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Delete / Backspace</td><td style="padding:5px 0">Delete Selection</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">Arrow Keys</td><td style="padding:5px 0">Nudge 1px (Hold Shift for 10px)</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">G</td><td style="padding:5px 0">Toggle Grid</td></tr>
    <tr style="border-bottom:1px solid var(--b)"><td style="padding:5px 0;font-weight:600;color:var(--t)">?</td><td style="padding:5px 0">Open Help Modal</td></tr>
   </table>
   <h4 style="margin-bottom:6px;color:var(--p)">Quick Guide</h4>
   <p style="margin-bottom:6px;font-size:11.5px">1. <strong>Upload Images</strong>: Drag and drop or browse files in the images panel.</p>
   <p style="margin-bottom:6px;font-size:11.5px">2. <strong>Create Shapes</strong>: Click on standard shapes in the Shape Gallery. They will automatically fill with your active image.</p>
   <p style="margin-bottom:6px;font-size:11.5px">3. <strong>Edit Position & Style</strong>: Drag, resize, rotate, or modify borders, shadows, and flips in the Properties panel.</p>
   <p style="margin-bottom:6px;font-size:11.5px">4. <strong>Interactive Crop</strong>: Double click a shape or choose "Open in Crop Editor" from the right-click context menu. Click and drag the image inside the crop window to offset it.</p>
  </div>
 </div></div>
</div>

<!-- Toast -->
<div id="tc"></div>

</div>
<script src="js/jquery.min.js"></script>
<script src="js/upload.js"></script>
<script src="js/templates.js"></script>
<script src="js/shape-gallery.js"></script>
<script src="js/layers.js"></script>
<script src="js/alignment.js"></script>
<script src="js/editor.js"></script>
<script src="js/crop-editor.js"></script>
<script src="js/preview.js"></script>
<script src="js/print.js"></script>
<script src="js/app.js"></script>
</body>
</html>
