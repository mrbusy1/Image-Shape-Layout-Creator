/* UI — side rail, drawers, properties panel, toolbar, pages, layers, modals, shortcuts. */
var UI = (function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var st = Object.assign({ tab: 'upload', gap: 12, margin: 24, radius: 0, strokeW: 0, stroke: '#ffffff', autofill: true, reshape: false, keepRatio: false, addAs: 'frame', layoutShape: '',
    grid: { rows: 3, cols: 3, gap: 10, margin: 20, radius: 0, strokeW: 0, stroke: '#ffffff', shape: 'rectangle', shape2: '', scatter: 0, shadow: 0, squareCells: false, checker: false }, filters: {}, libSort: 'new', sizeLock: true, scaleContent: false, startup: true, layoutN: 'All', tplCat: 'All', theme: 'dark', exp: { format: 'png', quality: 0.92, scale: 1, pages: 'current', transparent: false } }, JSON.parse(localStorage.getItem('islc-ui') || '{}'));
  st.filters = {}; st.grid = Object.assign({ shape2: '', scatter: 0, shadow: 0, squareCells: false, checker: false }, st.grid);
  function persist() { try { localStorage.setItem('islc-ui', JSON.stringify(st)); } catch (e) {} }

  var TABS = [
    { id: 'upload', label: 'Upload', icon: 'upload' }, { id: 'shapes', label: 'Shapes', icon: 'shapes' }, { id: 'layouts', label: 'Layouts', icon: 'layout' },
    { id: 'grid', label: 'Grid', icon: 'grid' }, { id: 'templates', label: 'Templates', icon: 'template' }, { id: 'text', label: 'Text', icon: 'text' },
    { id: 'background', label: 'Background', icon: 'bg' }, { id: 'border', label: 'Border', icon: 'border' }, { id: 'canvas', label: 'Canvas', icon: 'canvas' }, { id: 'elements', label: 'Elements', icon: 'layers' }
  ];
  var FONTS = ['Inter, Segoe UI, Arial, sans-serif', 'Arial', 'Helvetica', 'Segoe UI', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Georgia', 'Times New Roman', 'Garamond', 'Palatino Linotype', 'Book Antiqua', 'Courier New', 'Consolas', 'Impact', 'Arial Black', 'Comic Sans MS', 'Segoe Script, Brush Script MT, cursive', 'Lucida Handwriting, cursive', 'Franklin Gothic Medium', 'Century Gothic', 'Gill Sans MT', 'Candara', 'Calibri', 'Cambria', 'Rockwell', 'Bahnschrift', 'system-ui'];
  var SWATCH = ['#ffffff', '#f8fafc', '#e5e7eb', '#9ca3af', '#4b5563', '#111827', '#000000', '#fef3c7', '#fde68a', '#fbbf24', '#f97316', '#ef4444', '#be123c', '#fecdd3', '#f472b6', '#d946ef', '#a855f7', '#7c3aed', '#4f46e5', '#2563eb', '#0ea5e9', '#06b6d4', '#14b8a6', '#22c55e', '#84cc16', '#a16207', '#78350f', '#1e3a8a'];
  var GRADS = [['#6366f1', '#ec4899'], ['#f59e0b', '#ef4444'], ['#06b6d4', '#3b82f6'], ['#22c55e', '#14b8a6'], ['#fde68a', '#f472b6'], ['#0f172a', '#334155'], ['#1e1b4b', '#7c3aed'], ['#fb7185', '#fdba74'], ['#a7f3d0', '#93c5fd'], ['#f5f5f4', '#d6d3d1'], ['#000000', '#434343'], ['#ff9a9e', '#fecfef']];
  var FILTER_PRESETS = { None: {}, 'B&W': { grayscale: 100, contrast: 110 }, Sepia: { sepia: 80 }, Vivid: { saturate: 160, contrast: 115 }, Fade: { contrast: 80, brightness: 112, saturate: 80 }, Warm: { sepia: 25, saturate: 130, hue: -8 }, Cool: { hue: 15, saturate: 110, brightness: 103 }, Drama: { contrast: 150, brightness: 90, saturate: 90 }, Noir: { grayscale: 100, contrast: 160, brightness: 85 }, Invert: { invert: 100 } };

  // ---------- small builders ----------
  function row(label, inner, cls) { return '<div class="row ' + (cls || '') + '"><label>' + label + '</label><div class="ctl">' + inner + '</div></div>'; }
  function num(prop, min, max, step, attr) { return '<input type="number" ' + (attr || 'data-prop') + '="' + prop + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '">'; }
  function rng(label, prop, min, max, step, attr, unit) { return row(label, '<input type="range" ' + (attr || 'data-prop') + '="' + prop + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '"><input type="number" class="sm" ' + (attr || 'data-prop') + '="' + prop + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '">' + (unit ? '<em>' + unit + '</em>' : '')); }
  function col(label, prop, attr, clear) { return row(label, '<input type="color" ' + (attr || 'data-prop') + '="' + prop + '"><input type="text" class="hex" ' + (attr || 'data-prop') + '="' + prop + '" spellcheck="false">' + (clear ? '<button class="mini" data-act="clear" data-key="' + prop + '" title="None">' + Icons.svg('x', 14) + '</button>' : '')); }
  function sel(label, prop, opts, attr) { return row(label, '<select ' + (attr || 'data-prop') + '="' + prop + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>'); }
  function chk(label, prop, attr) { return '<label class="chk"><input type="checkbox" ' + (attr || 'data-prop') + '="' + prop + '"><span>' + label + '</span></label>'; }
  function btn(act, icon, label, extra, title) { return '<button class="btn" data-act="' + act + '" ' + (extra || '') + ' title="' + esc(title || label || '') + '">' + (icon ? Icons.svg(icon, 16) : '') + (label ? '<span>' + label + '</span>' : '') + '</button>'; }
  function ibtn(act, icon, title, extra) { return '<button class="ib" data-act="' + act + '" title="' + esc(title) + '" ' + (extra || '') + '>' + Icons.svg(icon, 17) + '</button>'; }
  function section(title, body, open) { return '<details class="sec" ' + (open === false ? '' : 'open') + '><summary>' + title + '</summary><div class="sec-b">' + body + '</div></details>'; }
  function shapeOptions() { return Shapes.list().map(function (s) { return [s.id, s.label]; }).concat([['custom', 'Custom']]); }

  // ---------- thumbnails ----------
  var thumbCache = {};
  function shapeThumb(id, size) {
    var key = id + size + (Object.keys(Core.assets)[0] || '') + st.theme; if (thumbCache[key]) return thumbCache[key];
    var c = document.createElement('canvas'); c.width = c.height = size; var x = c.getContext('2d'), m = size * 0.1, o = { shape: id, w: size - 2 * m, h: size - 2 * m, radius: 0 };
    if (id === 'oval' || id === 'rectangle' || id === 'ticket' || id === 'parallelogram' || id === 'arrow' || id === 'chevron') { o.h *= 0.7; }
    x.translate(m, (size - o.h) / 2); var p = Shapes.path(o);
    var a = Core.assets[Object.keys(Core.assets)[0]];
    if (a) { x.save(); x.clip(p); var s = Math.max(o.w / a.w, o.h / a.h); x.drawImage(a.img, (o.w - a.w * s) / 2, (o.h - a.h * s) / 2, a.w * s, a.h * s); x.restore(); }
    else { var g = x.createLinearGradient(0, 0, o.w, o.h); g.addColorStop(0, '#8b5cf6'); g.addColorStop(1, '#ec4899'); x.fillStyle = g; x.fill(p); }
    return (thumbCache[key] = c.toDataURL());
  }
  function cellsThumb(cells, w, h, gap, fillShape) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    x.fillStyle = st.theme === 'dark' ? '#262a36' : '#eef0f5'; x.fillRect(0, 0, w, h);
    Layouts.place(cells, w, h, gap, gap).forEach(function (r, i) { x.save(); x.translate(r.x + r.w / 2, r.y + r.h / 2); x.rotate((r.rot || 0) * Math.PI / 180); x.translate(-r.w / 2, -r.h / 2); var p = Shapes.path({ shape: r.shape === 'custom' ? 'custom' : (fillShape || r.shape || 'rectangle'), custom: r.custom, w: r.w, h: r.h, radius: 0 }); x.fillStyle = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#7c3aed'][i % 4]; x.fill(p); x.restore(); });
    return c.toDataURL();
  }
  function templateThumb(t) {
    var p = Layouts.preset(t.preset), r = p.w / p.h, w = r >= 1 ? 150 : 150 * r, h = r >= 1 ? 150 / r : 150, k = w / p.w;
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), res = t.build(p.w, p.h), b = res.bg;
    if (b.type === 'gradient') { var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); x.fillStyle = g; } else x.fillStyle = b.color || '#fff';
    x.fillRect(0, 0, w, h); x.scale(k, k);
    res.objects.forEach(function (o) {
      x.save(); x.translate(o.x, o.y);
      if (o.type === 'text') { x.fillStyle = o.color || '#111'; x.font = (o.weight || 700) + ' ' + (o.size || 40) + 'px ' + (o.font || 'Arial'); x.textBaseline = 'top'; var tw = Math.min(o.w, x.measureText(o.text).width); x.fillText(o.text, o.align === 'center' ? (o.w - tw) / 2 : 0, 0, o.w); }
      else { var pp = Shapes.path(Object.assign({ radius: 0 }, o)); x.fillStyle = o.type === 'frame' ? 'rgba(148,163,184,.85)' : (o.fill || '#999'); x.fill(pp); if (o.strokeW) { x.save(); x.clip(pp); x.lineWidth = o.strokeW * 2; x.strokeStyle = o.stroke; x.stroke(pp); x.restore(); } }
      x.restore();
    });
    return c.toDataURL();
  }

  // ---------- rail & drawers ----------
  function buildRail() {
    $('#rail').innerHTML = TABS.map(function (t) { return '<button class="rail-b" data-tab="' + t.id + '" title="' + t.label + '">' + Icons.svg(t.icon, 20) + '<span>' + t.label + '</span></button>'; }).join('');
    $('#rail').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; if (st.tab === b.dataset.tab && !document.body.classList.contains('drawer-closed')) { document.body.classList.add('drawer-closed'); return; } document.body.classList.remove('drawer-closed'); showTab(b.dataset.tab); });
    $('#drawer-close').onclick = function () { document.body.classList.add('drawer-closed'); };
  }
  function showTab(id) { st.tab = id; persist(); $$('.rail-b').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === id); }); $('#drawer-title').textContent = TABS.filter(function (t) { return t.id === id; })[0].label; renderDrawer(); }

  var PATTERNS = ['dots', 'grid', 'stripes', 'hstripes', 'vstripes', 'checker', 'zigzag', 'plus', 'triangles', 'waves', 'hearts', 'stars', 'confetti'];
  var EMOJI = ['😀', '😍', '🥳', '😎', '🤩', '❤️', '💖', '✨', '⭐', '🔥', '🎉', '🎂', '🎁', '🌸', '🌹', '🌈', '☀️', '🌙', '⚡', '💯', '👍', '🙌', '👑', '💎', '📸', '🎵', '✈️', '🏖️', '🍕', '☕', '🐶', '🐱'];
  var UNITS = [['px', 'Pixels (px)'], ['mm', 'Millimetres (mm)'], ['cm', 'Centimetres (cm)'], ['in', 'Inches (in)']];
  function toUnit(px, u, dpi) { return u === 'mm' ? px / dpi * 25.4 : u === 'cm' ? px / dpi * 2.54 : u === 'in' ? px / dpi : px; }
  function fromUnit(v, u, dpi) { return u === 'mm' ? v / 25.4 * dpi : u === 'cm' ? v / 2.54 * dpi : u === 'in' ? v * dpi : v; }
  function fmt(v) { return Math.round(v * 100) / 100; }
  function sizeLabel(w, h, d) { var u = d.unit || 'px'; return u === 'px' ? w + ' × ' + h + ' px' : fmt(toUnit(w, u, d.dpi)) + ' × ' + fmt(toUnit(h, u, d.dpi)) + ' ' + u + ' · ' + w + '×' + h + ' px @' + d.dpi + 'dpi'; }
  function presetLabel(p) { return p.unit === 'px' ? p.w + ' × ' + p.h + ' px' : p.uw + ' × ' + p.uh + ' ' + p.unit; }
  function search(ph, key) { return '<div class="search"><input type="search" placeholder="' + ph + '" data-filter="' + key + '" value="' + esc(st.filters[key] || '') + '" spellcheck="false"></div>'; }
  function match(key, txt) { var q = (st.filters[key] || '').toLowerCase().trim(); return !q || String(txt).toLowerCase().indexOf(q) >= 0; }
  function presetGrid(onlyGroup, cls) {
    var grp = {}, d = Core.doc; Layouts.presets.forEach(function (p) { if (match('preset', p.name + ' ' + p.grp + ' ' + presetLabel(p))) (grp[p.grp] = grp[p.grp] || []).push(p); });
    return Object.keys(grp).map(function (g) { return '<details class="pgrp" ' + (st.filters.preset || g === 'Social Media' || g === 'Paper Sizes' ? 'open' : '') + '><summary>' + g + ' <em>' + grp[g].length + '</em></summary>' + grp[g].map(function (p) { var r = p.w / p.h; return '<button class="preset-i ' + (d.presetId === p.id ? 'on' : '') + '" data-preset="' + p.id + '"><i class="ratio" style="width:' + (r >= 1 ? 22 : 22 * r) + 'px;height:' + (r >= 1 ? 22 / r : 22) + 'px"></i><b>' + p.name + '</b><span>' + presetLabel(p) + '</span></button>'; }).join('') + '</details>'; }).join('') || '<p class="muted center">No sizes match.</p>';
  }
  function pageSizeEditor() {
    var d = Core.doc, u = d.unit || 'px', dpi = d.dpi || 300;
    return '<div class="size-card"><div class="size-now"><b>' + d.w + ' × ' + d.h + ' px</b><span>' + (u === 'px' ? fmt(toUnit(d.w, 'in', dpi)) + ' × ' + fmt(toUnit(d.h, 'in', dpi)) + ' in @ ' + dpi + ' dpi' : sizeLabel(d.w, d.h, d)) + '</span></div>' +
      '<div class="seg" style="margin-top:8px"><button data-act="orient" data-v="p" class="' + (d.h >= d.w ? 'on' : '') + '">Portrait</button><button data-act="orient" data-v="l" class="' + (d.w > d.h ? 'on' : '') + '">Landscape</button></div>' +
      row('Unit', '<select id="ps-unit">' + UNITS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === u ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>') +
      row('Width', '<input type="number" id="ps-w" step="any" min="0.1" value="' + fmt(toUnit(d.w, u, dpi)) + '"><em>' + u + '</em>') +
      row('Height', '<input type="number" id="ps-h" step="any" min="0.1" value="' + fmt(toUnit(d.h, u, dpi)) + '"><em>' + u + '</em>') +
      row('Resolution', '<select id="ps-dpi">' + [72, 96, 150, 200, 300, 400, 600].map(function (v) { return '<option value="' + v + '"' + (v === dpi ? ' selected' : '') + '>' + v + ' dpi' + (v === 72 ? ' (screen)' : v === 300 ? ' (print)' : '') + '</option>'; }).join('') + '</select>') +
      chk('Lock aspect ratio', 'sizeLock', 'data-ui') + chk('Scale content with page', 'scaleContent', 'data-ui') +
      '<div class="btn-row">' + btn('applysize', 'check', 'Apply size', 'data-primary') + btn('swap', 'reset', 'Swap W↔H') + '</div>' +
      '<div class="chips">' + [['½×', 0.5], ['2×', 2], ['Square', 's'], ['16:9', 16 / 9], ['4:5', 0.8], ['9:16', 9 / 16], ['3:2', 1.5], ['A-ratio', 1 / Math.SQRT2]].map(function (x) { return '<button class="chip" data-act="ratio" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div></div>';
  }

  function renderDrawer() {
    var d = Core.doc, b = $('#drawer-body'), h = '';
    switch (st.tab) {
      case 'upload':
        var ids = Object.keys(Core.assets).filter(function (k) { return match('lib', Core.assets[k].name); }), totalMB = 0;
        Object.keys(Core.assets).forEach(function (k) { totalMB += Core.assets[k].src.length * 0.75 / 1048576; });
        if (st.libSort === 'name') ids.sort(function (a, c) { return Core.assets[a].name.localeCompare(Core.assets[c].name); });
        else if (st.libSort === 'size') ids.sort(function (a, c) { return Core.assets[c].w * Core.assets[c].h - Core.assets[a].w * Core.assets[a].h; });
        else if (st.libSort === 'old') ids.reverse();
        h = '<div class="dropzone" id="dz">' + Icons.svg('upload', 30) + '<b>Drag &amp; drop images</b><span>JPG, PNG, WebP, GIF, BMP, SVG, AVIF · up to ' + Upload.MAX_MB + ' MB<br>or paste with Ctrl+V</span><div class="btn-row">' + btn('browse', 'image', 'Browse files', 'data-primary') + btn('browsefolder', 'folder', 'Import folder') + '</div></div>' +
          '<div class="btn-row">' + btn('autofill', 'magic', 'Fill empty frames') + btn('autofillall', 'reset', 'Refill all') + '</div>' +
          '<div class="btn-row">' + btn('collage', 'layout', 'Auto collage') + btn('shuffle', 'reset', 'Shuffle photos') + btn('eachpage', 'page', 'One per page') + '</div>' +
          '<div class="lib-head"><span>Library · ' + Object.keys(Core.assets).length + ' · ' + fmt(totalMB) + ' MB</span>' + (Object.keys(Core.assets).length ? '<button class="link" data-act="clearunused">Remove unused</button><button class="link" data-act="clearlib">Remove all</button>' : '') + '</div>' +
          (Object.keys(Core.assets).length > 3 ? '<div class="lib-tools">' + search('Search images…', 'lib') + '<select data-ui="libSort"><option value="new">Newest</option><option value="old">Oldest</option><option value="name">Name</option><option value="size">Largest</option></select></div>' : '') +
          '<div class="lib">' + ids.map(function (k) { var a = Core.assets[k]; return '<div class="lib-i" draggable="true" data-asset="' + k + '" title="Click to place · drag onto a frame"><img src="' + a.src + '" alt="" draggable="false"><span>' + esc(a.name) + '</span><em>' + a.w + '×' + a.h + '</em><div class="lib-acts"><button class="del" data-act="assetbg" data-id="' + k + '" title="Use as background">' + Icons.svg('bg', 12) + '</button><button class="del" data-act="rmasset" data-id="' + k + '" title="Remove">' + Icons.svg('x', 12) + '</button></div></div>'; }).join('') + '</div>' +
          (Object.keys(Core.assets).length ? '' : '<p class="muted center">Your images stay on this computer.</p>');
        break;
      case 'shapes':
        h = '<div class="seg" data-ui="addAs"><button data-v="frame">Image frame</button><button data-v="shape">Solid shape</button></div>' + chk('Change the selected element’s shape instead of adding new', 'reshape', 'data-ui') + search('Search ' + Shapes.list().length + ' shapes…', 'shape') +
          [['basic', 'Basic shapes'], ['creative', 'Creative shapes'], ['more', 'More shapes']].map(function (cat) { var list = Shapes.list(cat[0]).filter(function (s) { return match('shape', s.label); }); return list.length ? '<h4>' + cat[1] + ' <em>' + list.length + '</em></h4><div class="shape-grid">' + list.map(function (s) { return '<button class="shape-i" draggable="true" data-shape="' + s.id + '" title="' + s.label + '"><img src="' + shapeThumb(s.id, 72) + '" alt=""><span>' + s.label + '</span></button>'; }).join('') + '</div>' : ''; }).join('') +
          '<h4>Custom shape</h4><div class="btn-col">' + btn('freehand', 'pen', 'Draw freehand on canvas') + btn('customsvg', 'shapes', 'From SVG path…') + btn('custompoly', 'grid', 'From polygon points…') + '</div>';
        break;
      case 'layouts':
        var total = Layouts.groups.reduce(function (t, g) { return t + g.items.length; }, 0);
        h = layoutStyleControls() + search('Search ' + total + ' layouts (e.g. diagonal, masonry)…', 'layout') + '<div class="chips">' + ['All'].concat(Layouts.groups.map(function (g) { return g.n; })).map(function (n) { return '<button class="chip ' + (String(st.layoutN || 'All') === String(n) ? 'on' : '') + '" data-act="layoutn" data-v="' + n + '">' + (n === 'All' ? 'All' : n + ' img') + '</button>'; }).join('') + '</div>' +
          Layouts.groups.filter(function (g) { return !st.layoutN || st.layoutN === 'All' || String(g.n) === String(st.layoutN); }).map(function (g) { var items = g.items.filter(function (L) { return match('layout', L.name + ' ' + g.n); }); if (!items.length) return ''; return '<h4>' + g.n + ' image' + (g.n > 1 ? 's' : '') + ' <em>' + items.length + '</em></h4><div class="lay-grid">' + items.map(function (L) { var r = d.w / d.h, w = r >= 1 ? 88 : 88 * r, hh = r >= 1 ? 88 / r : 88; return '<button class="lay-i" data-layout="' + L.id + '" draggable="true" title="' + esc(L.name) + '"><img src="' + cellsThumb(L.cells, Math.round(w), Math.round(hh), 3, st.layoutShape) + '" alt=""><span>' + esc(L.name) + '</span></button>'; }).join('') + '</div>'; }).join('');
        break;
      case 'grid':
        h = '<p class="muted">Generate any rows × columns grid. Each cell is an editable image frame.</p>' +
          row('Rows', '<input type="range" data-grid="rows" min="1" max="20"><input type="number" class="sm" data-grid="rows" min="1" max="50">') +
          row('Columns', '<input type="range" data-grid="cols" min="1" max="20"><input type="number" class="sm" data-grid="cols" min="1" max="50">') +
          row('Gap', '<input type="range" data-grid="gap" min="0" max="200"><input type="number" class="sm" data-grid="gap" min="0" max="2000"><em>px</em>') +
          row('Outer margin', '<input type="range" data-grid="margin" min="0" max="300"><input type="number" class="sm" data-grid="margin" min="0" max="3000"><em>px</em>') +
          row('Cell radius', '<input type="range" data-grid="radius" min="0" max="300"><input type="number" class="sm" data-grid="radius" min="0" max="3000"><em>px</em>') +
          row('Border width', '<input type="range" data-grid="strokeW" min="0" max="60"><input type="number" class="sm" data-grid="strokeW" min="0" max="500"><em>px</em>') +
          row('Border color', '<input type="color" data-grid="stroke">') +
          row('Cell shape', '<select data-grid="shape">' + shapeOptions().filter(function (o) { return o[0] !== 'custom'; }).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>') +
          row('Alternate shape', '<select data-grid="shape2"><option value="">None</option>' + shapeOptions().filter(function (o) { return o[0] !== 'custom'; }).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>') +
          row('Scatter rotation', '<input type="range" data-grid="scatter" min="0" max="25"><input type="number" class="sm" data-grid="scatter" min="0" max="45"><em>°</em>') +
          row('Cell shadow', '<input type="range" data-grid="shadow" min="0" max="80"><input type="number" class="sm" data-grid="shadow" min="0" max="200">') +
          '<label class="chk"><input type="checkbox" data-grid="squareCells"><span>Square cells (centered)</span></label><label class="chk"><input type="checkbox" data-grid="checker"><span>Checkerboard (skip every other cell)</span></label>' +
          '<div class="grid-prev"><img id="grid-prev" alt=""></div>' + chk('Fill cells with library images', 'autofill', 'data-ui') + '<button class="btn primary wide" data-act="makegrid">' + Icons.svg('grid', 16) + '<span>Generate grid</span></button>' +
          '<h4>Quick grids</h4><div class="chips">' + [[2, 2], [2, 3], [3, 2], [3, 3], [3, 4], [4, 3], [4, 4], [4, 5], [5, 5], [6, 4], [6, 6], [1, 2], [1, 3], [1, 4], [2, 1], [3, 1], [8, 6], [10, 10]].map(function (q) { return '<button class="chip" data-act="quickgrid" data-r="' + q[0] + '" data-c="' + q[1] + '">' + q[0] + '×' + q[1] + '</button>'; }).join('') + '</div>' +
          '<h4>Grid styles</h4><div class="chips">' + [['Contact sheet', { gap: 8, margin: 30, radius: 0, strokeW: 0, shape: 'rectangle', scatter: 0 }], ['Rounded tiles', { gap: 20, margin: 40, radius: 30, shape: 'rectangle', scatter: 0 }], ['Circles', { gap: 16, margin: 30, shape: 'circle', squareCells: true }], ['Hexagons', { gap: 6, margin: 20, shape: 'hexagon', squareCells: true }], ['Polaroids', { gap: 40, margin: 60, strokeW: 14, stroke: '#ffffff', scatter: 8, shadow: 30, shape: 'rectangle' }], ['Hearts', { gap: 10, margin: 30, shape: 'heart', squareCells: true }], ['Mixed', { gap: 14, margin: 30, shape: 'circle', shape2: 'rounded' }], ['Stickers', { gap: 30, margin: 40, shape: 'circle', strokeW: 10, stroke: '#ffffff', shadow: 24, squareCells: true }]].map(function (x) { return '<button class="chip" data-act="gridstyle" data-v=\'' + JSON.stringify(x[1]) + '\'>' + x[0] + '</button>'; }).join('') + '</div>';
        break;
      case 'templates':
        var cats = ['All']; Layouts.templates.forEach(function (t) { if (cats.indexOf(t.cat) < 0) cats.push(t.cat); });
        h = chk('Fill template frames with library images', 'autofill', 'data-ui') + search('Search ' + Layouts.templates.length + ' templates…', 'tpl') + '<div class="chips">' + cats.map(function (c) { return '<button class="chip ' + ((st.tplCat || 'All') === c ? 'on' : '') + '" data-act="tplcat" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div><div class="tpl-grid">' +
          Layouts.templates.filter(function (t) { return (!st.tplCat || st.tplCat === 'All' || t.cat === st.tplCat) && match('tpl', t.name + ' ' + t.cat); }).map(function (t) { var p = Layouts.preset(t.preset); return '<button class="tpl-i" data-tpl="' + t.id + '"><img src="' + templateThumb(t) + '" alt=""><b>' + esc(t.name) + '</b><span>' + p.name + ' · ' + presetLabel(p) + '</span></button>'; }).join('') + '</div>';
        break;
      case 'text':
        h = '<div class="btn-col">' + '<button class="txt-add h1" data-act="addtext" data-k="heading">Add a heading</button><button class="txt-add h2" data-act="addtext" data-k="sub">Add a subheading</button><button class="txt-add h3" data-act="addtext" data-k="body">Add body text</button><button class="txt-add lbl" data-act="addtext" data-k="label">LABEL / TAG</button></div>' +
          '<h4>Text combos</h4><div class="combo-grid">' + [['title', '<b>Big Title</b><small>with a subtitle</small>'], ['quote', '<i>“A quote”</i><small>— Author</small>'], ['cta', '<span class="cta">SHOP NOW</span>'], ['price', '<span class="price">$29</span>'], ['date', '<b>12</b><small>DECEMBER</small>'], ['caption', '<small>Photo caption · 2026</small>'], ['sale', '<b>SALE</b><small>up to 50% off</small>'], ['handle', '<small>@yourhandle</small>']].map(function (c) { return '<button class="combo" data-act="combo" data-k="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
          '<h4>Text effects (apply to selected text)</h4><div class="chips">' + ['Plain', 'Shadow', 'Lift', 'Outline', 'Hollow', 'Neon', 'Glitch', '3D', 'Retro', 'Sticker', 'Highlight', 'Gradient', 'Gold', 'Emboss'].map(function (n) { return '<button class="chip" data-act="txtfx" data-k="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
          '<h4>Fonts</h4><div class="btn-col">' + [['Georgia', 'Classic serif'], ['Impact', 'BOLD IMPACT'], ['Segoe Script, Brush Script MT, cursive', 'Handwritten script'], ['Courier New', 'Typewriter'], ['Century Gothic', 'Modern geometric'], ['Arial Black', 'HEAVY SANS'], ['Palatino Linotype', 'Elegant Palatino'], ['Comic Sans MS', 'Playful comic'], ['Bahnschrift', 'Condensed tech'], ['Lucida Handwriting, cursive', 'Hand lettering']].map(function (f) { return '<button class="txt-add" style="font-family:' + f[0] + '" data-act="addfont" data-f="' + esc(f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>';
        break;
      case 'background':
        var bg = Core.page().bg;
        h = '<div class="seg" data-pageseg="bg.type"><button data-v="color">Color</button><button data-v="gradient">Linear</button><button data-v="radial">Radial</button><button data-v="pattern">Pattern</button><button data-v="image">Image</button><button data-v="transparent">None</button></div>';
        if (bg.type === 'color' || bg.type === 'image' || bg.type === 'pattern') h += col(bg.type === 'pattern' ? 'Base color' : 'Color', 'bg.color', 'data-page') + '<div class="swatches">' + SWATCH.map(function (c) { return '<button style="background:' + c + '" data-act="bgcolor" data-c="' + c + '" title="' + c + '"></button>'; }).join('') + '</div>';
        if (bg.type === 'pattern') h += '<h4>Pattern</h4><div class="pat-grid">' + PATTERNS.map(function (pn) { return '<button class="pat-i ' + ((bg.pattern || 'dots') === pn ? 'on' : '') + '" data-act="bgpattern" data-v="' + pn + '" title="' + pn + '"><img src="' + patThumb(pn) + '" alt=""><span>' + pn + '</span></button>'; }).join('') + '</div>' + col('Pattern color', 'bg.pc', 'data-page') + rng('Pattern size', 'bg.ps', 8, 300, 1, 'data-page', 'px') + rng('Pattern opacity', 'bg.pOpacity', 0, 1, 0.01, 'data-page');
        if (bg.type === 'gradient' || bg.type === 'radial') h += col('Start', 'bg.c1', 'data-page') + col('End', 'bg.c2', 'data-page') + (bg.type === 'gradient' ? rng('Angle', 'bg.angle', 0, 360, 1, 'data-page', '°') : '') + '<div class="btn-row">' + btn('gradswap', 'reset', 'Swap colors') + btn('gradrandom', 'magic', 'Random') + '</div><div class="swatches grads">' + GRADS.map(function (g) { return '<button style="background:linear-gradient(135deg,' + g[0] + ',' + g[1] + ')" data-act="bggrad" data-a="' + g[0] + '" data-b="' + g[1] + '"></button>'; }).join('') + '</div>';
        if (bg.type === 'image') h += '<h4>Background image</h4><div class="lib small">' + Object.keys(Core.assets).map(function (k) { return '<div class="lib-i ' + (bg.assetId === k ? 'on' : '') + '" data-act="bgimg" data-id="' + k + '"><img src="' + Core.assets[k].src + '" alt=""></div>'; }).join('') + '<div class="lib-i add" data-act="browse">' + Icons.svg('plus', 22) + '</div></div>' +
          sel('Fit', 'bg.fit', [['cover', 'Fill (cover)'], ['contain', 'Fit (contain)'], ['stretch', 'Stretch'], ['tile', 'Tile']], 'data-page') + rng('Blur', 'bg.blur', 0, 60, 1, 'data-page', 'px') + rng('Opacity', 'bg.opacity', 0, 1, 0.01, 'data-page');
        if (bg.type === 'transparent') h += '<p class="muted">Transparent background. Export as PNG or WebP with “Transparent background” ticked to keep it.</p>';
        else h += section('Overlays', rng('Vignette', 'bg.vignette', 0, 1, 0.01, 'data-page') + rng('Film grain', 'bg.noise', 0, 1, 0.01, 'data-page') + col('Tint color', 'bg.tint', 'data-page') + rng('Tint strength', 'bg.tintOpacity', 0, 1, 0.01, 'data-page'), true);
        h += '<div class="btn-row">' + btn('bgall', 'dup', 'Apply to all pages') + btn('bgreset', 'reset', 'Reset') + '</div>';
        break;
      case 'border':
        var bd = Core.page().border;
        h = '<h4>Page border</h4><div class="seg" data-pageseg="border.style"><button data-v="solid">Solid</button><button data-v="dashed">Dashed</button><button data-v="dotted">Dotted</button><button data-v="double">Double</button></div>' +
          rng('Width', 'border.w', 0, 200, 1, 'data-page', 'px') + col('Color', 'border.color', 'data-page') + rng('Inset', 'border.inset', 0, 400, 1, 'data-page', 'px') + rng('Corner radius', 'border.radius', 0, 600, 1, 'data-page', 'px') +
          '<h4>Border presets</h4><div class="chips">' + [['None', { w: 0 }], ['Thin black', { w: 4, color: '#111827', style: 'solid', inset: 0, radius: 0 }], ['Thick white', { w: 40, color: '#ffffff', style: 'solid', inset: 0, radius: 0 }], ['Gold double', { w: 16, color: '#c8a96a', style: 'double', inset: 40, radius: 0 }], ['Dashed cut line', { w: 4, color: '#6b7280', style: 'dashed', inset: 30, radius: 0 }], ['Dotted', { w: 8, color: '#ec4899', style: 'dotted', inset: 30, radius: 0 }], ['Rounded card', { w: 0, radius: 60 }], ['Inset frame', { w: 6, color: '#ffffff', style: 'solid', inset: 50, radius: 20 }], ['Bold color', { w: 30, color: '#7c3aed', style: 'solid', inset: 0, radius: 0 }]].map(function (x) { return '<button class="chip" data-act="borderpreset" data-v=\'' + JSON.stringify(x[1]) + '\'>' + x[0] + '</button>'; }).join('') + '</div>' +
          '<h4>Border on all frames of this page</h4>' + row('Width', '<input type="number" id="ab-w" value="8" min="0" max="500">') + row('Color', '<input type="color" id="ab-c" value="#ffffff">') + row('Radius', '<input type="number" id="ab-r" value="0" min="0" max="2000">') + row('Style', '<select id="ab-s"><option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option><option value="double">Double</option></select>') +
          '<div class="btn-row">' + btn('allborders', 'border', 'Apply to frames') + btn('noborders', 'x', 'Remove') + '</div><div class="btn-row">' + btn('allshadow', 'layers', 'Add shadow to frames') + btn('noshadow', 'x', 'No shadows') + '</div><p class="muted">Select an element to set its own border, style and shadow in the properties panel.</p>';
        break;
      case 'canvas':
        h = '<h4>Page size</h4>' + pageSizeEditor() + '<h4>Preset sizes · ' + Layouts.presets.length + '</h4>' + search('Search sizes (A4, story, passport…)', 'preset') + '<div class="preset-list">' + presetGrid() + '</div>' +
          '<h4>Guides &amp; grid</h4>' + chk('Show grid', 'grid.show', 'data-doc') + chk('Snap to grid', 'grid.snap', 'data-doc') + chk('Smart alignment guides', 'guides', 'data-doc') + row('Grid size', '<input type="number" data-doc="grid.size" min="4" max="1000">') +
          '<h4>Pages · ' + d.pages.length + '</h4><div class="btn-row">' + btn('addpage', 'plus', 'Add page') + btn('duppage', 'dup', 'Duplicate') + btn('delpage', 'trash', 'Delete') + '</div><div class="btn-row">' + btn('pageleft', 'left', 'Move left') + btn('pageright', 'right', 'Move right') + '</div>' +
          '<div class="btn-row">' + btn('newproject', 'file', 'New project…', 'data-primary') + '</div>';
        break;
      case 'elements':
        h = search('Search layers…', 'layer') + '<div class="btn-row">' + ibtn('layer', 'front', 'Bring to front', 'data-k="front"') + ibtn('layer', 'up', 'Bring forward', 'data-k="forward"') + ibtn('layer', 'down', 'Send backward', 'data-k="backward"') + ibtn('layer', 'back', 'Send to back', 'data-k="back"') + ibtn('dup', 'dup', 'Duplicate') + ibtn('del', 'trash', 'Delete') + '</div>' +
          '<div class="chips"><button class="chip" data-act="selby" data-k="all">Select all</button><button class="chip" data-act="selby" data-k="frame">Images</button><button class="chip" data-act="selby" data-k="text">Text</button><button class="chip" data-act="selby" data-k="shape">Shapes</button><button class="chip" data-act="selby" data-k="empty">Empty frames</button><button class="chip" data-act="lockall">Lock all</button><button class="chip" data-act="unlockall">Unlock all</button><button class="chip" data-act="showall">Show all</button></div><div id="layers"></div>' +
          '<h4>Add element</h4><div class="btn-row">' + btn('addframe', 'image', 'Image frame') + btn('addrect', 'shapes', 'Shape') + btn('addtext', 'text', 'Text', 'data-k="heading"') + '</div>' +
          '<h4>Lines &amp; arrows</h4><div class="el-grid">' + [['line', 'Line', '<i class="el-line"></i>'], ['thickline', 'Thick line', '<i class="el-line thick"></i>'], ['dashline', 'Dashed', '<i class="el-line dash"></i>'], ['arrow', 'Arrow', Icons.svg('right', 26)], ['darrow', 'Double arrow', '⇔'], ['divider', 'Divider', '— ✦ —']].map(function (x) { return '<button class="el-i" data-act="element" data-k="' + x[0] + '">' + x[2] + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>' +
          '<h4>Badges &amp; stickers</h4><div class="el-grid">' + [['badge-new', 'NEW'], ['badge-sale', 'SALE'], ['badge-pct', '-30%'], ['badge-star', '★'], ['badge-best', 'BEST'], ['badge-free', 'FREE']].map(function (x) { return '<button class="el-i badge" data-act="element" data-k="' + x[0] + '"><b>' + x[1] + '</b></button>'; }).join('') + '</div>' +
          '<h4>Emoji</h4><div class="emoji-grid">' + EMOJI.map(function (e) { return '<button data-act="emoji" data-v="' + e + '">' + e + '</button>'; }).join('') + '</div>';
        break;
    }
    b.innerHTML = h; syncDrawer(); if (st.tab === 'elements') refreshLayers(); if (st.tab === 'grid') gridPreview();
  }
  var patThumbs = {};
  function patThumb(pn) { var k = pn + st.theme; if (patThumbs[k]) return patThumbs[k]; var c = document.createElement('canvas'); c.width = c.height = 56; var x = c.getContext('2d'); x.fillStyle = st.theme === 'dark' ? '#262a36' : '#f1f5f9'; x.fillRect(0, 0, 56, 56); x.fillStyle = x.createPattern(Core.makePattern(pn, '#8b5cf6', 18), 'repeat'); x.fillRect(0, 0, 56, 56); return (patThumbs[k] = c.toDataURL()); }
  function layoutStyleControls() {
    return section('Layout style', row('Gap', '<input type="range" data-ui="gap" min="0" max="120"><input type="number" class="sm" data-ui="gap" min="0" max="1000">') + row('Margin', '<input type="range" data-ui="margin" min="0" max="200"><input type="number" class="sm" data-ui="margin" min="0" max="2000">') +
      row('Radius', '<input type="range" data-ui="radius" min="0" max="200"><input type="number" class="sm" data-ui="radius" min="0" max="2000">') + row('Border', '<input type="number" class="sm" data-ui="strokeW" min="0" max="200"><input type="color" data-ui="stroke">') +
      row('Cell shape', '<select data-ui="layoutShape"><option value="">As designed</option>' + shapeOptions().filter(function (o) { return o[0] !== 'custom'; }).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>') +
      chk('Fill with library images', 'autofill', 'data-ui') + '<p class="muted">Applying a layout keeps images already in frames. Text and shapes stay.</p>', false);
  }
  function getPath(o, path) { return path.split('.').reduce(function (t, k) { return t == null ? t : t[k]; }, o); }
  function setPath(o, path, v) { var p = path.split('.'), t = o; for (var i = 0; i < p.length - 1; i++) { if (t[p[i]] == null) t[p[i]] = {}; t = t[p[i]]; } t[p[p.length - 1]] = v; }
  function setVal(el, v) {
    if (el === document.activeElement && el.type !== 'range') return;
    if (el.type === 'checkbox') el.checked = !!v; else if (el.type === 'color') el.value = toHex(v); else if (el.type === 'number') el.value = v == null ? '' : Math.round(v * 100) / 100; else el.value = v == null ? '' : v;
  }
  function toHex(c) { if (!c) return '#000000'; if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map(function (x) { return x + x; }).join(''); var m = c.match(/\d+(\.\d+)?/g); if (m && m.length >= 3) return '#' + m.slice(0, 3).map(function (x) { return ('0' + (+x).toString(16)).slice(-2); }).join(''); return '#000000'; }
  function syncDrawer() {
    var b = $('#drawer-body');
    $$('[data-ui]', b).forEach(function (el) { if (el.classList.contains('seg')) { $$('button', el).forEach(function (x) { x.classList.toggle('on', x.dataset.v === st[el.dataset.ui]); }); } else setVal(el, getPath(st, el.dataset.ui)); });
    $$('[data-grid]', b).forEach(function (el) { setVal(el, st.grid[el.dataset.grid]); });
    $$('[data-page]', b).forEach(function (el) { setVal(el, getPath(Core.page(), el.dataset.page)); });
    $$('[data-doc]', b).forEach(function (el) { setVal(el, getPath(Core.doc, el.dataset.doc)); });
    $$('[data-pageseg]', b).forEach(function (el) { var v = getPath(Core.page(), el.dataset.pageseg); $$('button', el).forEach(function (x) { x.classList.toggle('on', x.dataset.v === v); }); });
  }
  function gridPreview() { var im = $('#grid-prev'); if (!im) return; var d = Core.doc, g = st.grid, r = d.w / d.h, w = r >= 1 ? 220 : 220 * r, h = r >= 1 ? 220 / r : 220, k = w / d.w; im.src = cellsThumb(Layouts.grid(g.rows, g.cols).map(function (c, i) { var rr = Math.floor(i / g.cols), cc = i % g.cols; return Object.assign({ shape: g.shape2 && (rr + cc) % 2 ? g.shape2 : g.shape, sq: g.squareCells, rot: g.scatter ? Math.round((((i * 7919) % 100) / 100 * 2 - 1) * g.scatter) : 0, skip: g.checker && (rr + cc) % 2 }, c); }).filter(function (c) { return !c.skip; }), Math.round(w), Math.round(h), Math.max(1, g.gap * k)); }

  // ---------- properties panel ----------
  var propSig = '';
  function refreshProps(light) {
    var s = Editor.selected(), sig = s.map(function (o) { return o.id + o.type + (o.img ? 'i' : '') + o.shape; }).join(',') + '|' + (Editor.cropId || '') + '|' + Core.doc.cur;
    if (light && sig === propSig) { fillProps(); return; }
    propSig = sig; var b = $('#props-body'), h = '';
    if (!s.length) h = pageProps();
    else if (s.length > 1) h = multiProps(s);
    else h = objProps(s[0]);
    b.innerHTML = h; fillProps(); syncToolbar();
  }
  function fillProps() {
    var s = Editor.selected(), o = s[0], b = $('#props-body');
    $$('[data-prop]', b).forEach(function (el) { if (o) setVal(el, getPath(o, el.dataset.prop)); });
    $$('[data-page]', b).forEach(function (el) { setVal(el, getPath(Core.page(), el.dataset.page)); });
    $$('[data-pseg]', b).forEach(function (el) { if (!o) return; var v = String(getPath(o, el.dataset.pseg)); $$('button', el).forEach(function (x) { x.classList.toggle('on', x.dataset.v === v); }); });
    $$('[data-tog]', b).forEach(function (el) { if (o) el.classList.toggle('on', !!getPath(o, el.dataset.tog)); });
    var kr = $('[data-act="keepratio"]', b); if (kr) kr.classList.toggle('on', st.keepRatio);
    var cm = $('[data-act="cropmode"]', b); if (cm) cm.classList.toggle('on', !!Editor.cropId);
  }
  function head(title, sub) { return '<div class="p-head"><div><b>' + title + '</b><span>' + sub + '</span></div></div>'; }
  function geom(o) {
    return section('Position &amp; size', '<div class="xy">' + '<label>X' + num('x', -20000, 20000) + '</label><label>Y' + num('y', -20000, 20000) + '</label><label>W' + num('w', 1, 20000) + '</label><label>H' + num('h', 1, 20000, 1, o.type === 'text' ? 'disabled data-prop' : 'data-prop') + '</label></div>' +
      '<div class="btn-row tight">' + '<button class="tg" data-act="keepratio" title="Keep aspect ratio while resizing">' + Icons.svg('lock', 15) + '<span>Keep ratio</span></button>' + ibtn('fliph', 'flipH', 'Flip horizontal') + ibtn('flipv', 'flipV', 'Flip vertical') + ibtn('rot90l', 'rotL', 'Rotate −90°') + ibtn('rot90r', 'rotR', 'Rotate +90°') + '</div>' +
      rng('Rotation', 'rot', -180, 180, 1, null, '°') + rng('Opacity', 'opacity', 0, 1, 0.01) + sel('Blend mode', 'blend', [['source-over', 'Normal'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['darken', 'Darken'], ['lighten', 'Lighten'], ['color-dodge', 'Color dodge'], ['color-burn', 'Color burn'], ['hard-light', 'Hard light'], ['soft-light', 'Soft light'], ['difference', 'Difference'], ['exclusion', 'Exclusion'], ['hue', 'Hue'], ['saturation', 'Saturation'], ['color', 'Color'], ['luminosity', 'Luminosity']]) +
      (o.type !== 'text' ? rng('Scale', '__scale', 10, 300, 1, 'data-scale', '%') : ''));
  }
  function arrange() {
    return section('Arrange', '<div class="btn-row">' + ibtn('layer', 'front', 'Bring to front', 'data-k="front"') + ibtn('layer', 'up', 'Bring forward', 'data-k="forward"') + ibtn('layer', 'down', 'Send backward', 'data-k="backward"') + ibtn('layer', 'back', 'Send to back', 'data-k="back"') + '</div>' +
      '<div class="btn-row">' + ibtn('alignone', 'alignL', 'Align left', 'data-k="left"') + ibtn('alignone', 'alignC', 'Align center', 'data-k="center"') + ibtn('alignone', 'alignR', 'Align right', 'data-k="right"') + ibtn('alignone', 'alignT', 'Align top', 'data-k="top"') + ibtn('alignone', 'alignM', 'Align middle', 'data-k="middle"') + ibtn('alignone', 'alignB', 'Align bottom', 'data-k="bottom"') + '</div>' +
      '<div class="btn-row">' + btn('dup', 'dup', 'Duplicate') + '<button class="btn" data-act="lock" data-tog="locked">' + Icons.svg('lock', 16) + '<span>Lock</span></button>' + btn('del', 'trash', 'Delete', 'data-danger') + '</div>', false);
  }
  function styleSecs(o) {
    var r = (o.shape === 'rectangle' || o.shape === 'rounded' || o.shape === 'square') ? rng('Corner radius', 'radius', 0, Math.round(Math.min(o.w, o.h) / 2), 1) : '';
    return section('Shape', sel('Shape', 'shape', shapeOptions()) + r + (o.shape === 'custom' ? '<button class="btn wide" data-act="editcustom">' + Icons.svg('pen', 16) + '<span>Edit custom shape</span></button>' : '')) +
      section(o.type === 'frame' ? 'Fill (behind image)' : 'Fill', col('Fill', 'fill', null, true)) +
      section('Border', rng('Width', 'strokeW', 0, 200, 1, null, 'px') + col('Color', 'stroke') + sel('Style', 'dash', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']])) +
      shadowSec();
  }
  function shadowSec() { return section('Shadow', chk('Drop shadow', 'shadow.on') + col('Color', 'shadow.color') + rng('Blur', 'shadow.blur', 0, 150, 1) + rng('Offset X', 'shadow.x', -100, 100, 1) + rng('Offset Y', 'shadow.y', -100, 100, 1), false); }
  function objProps(o) {
    var h = head(o.type === 'text' ? 'Text' : o.type === 'frame' ? 'Image frame' : 'Shape', esc(o.name));
    if (o.type === 'text') {
      h += section('Text', '<textarea data-prop="text" rows="3" spellcheck="false"></textarea>' + sel('Font', 'font', FONTS.map(function (f) { return [f, f.split(',')[0]]; })) + rng('Size', 'size', 6, 400, 1, null, 'px') +
        sel('Weight', 'weight', [[100, 'Thin'], [300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold'], [800, 'Extra bold'], [900, 'Black']]) +
        '<div class="btn-row tight"><div class="seg" data-pseg="align"><button data-v="left" data-act="talign">' + Icons.svg('tL', 15) + '</button><button data-v="center" data-act="talign">' + Icons.svg('tC', 15) + '</button><button data-v="right" data-act="talign">' + Icons.svg('tR', 15) + '</button></div>' +
        '<button class="ib" data-act="ttog" data-k="italic" data-tog="italic" title="Italic">' + Icons.svg('italic', 16) + '</button><button class="ib" data-act="ttog" data-k="underline" data-tog="underline" title="Underline">' + Icons.svg('underline', 16) + '</button><button class="ib" data-act="ttog" data-k="upper" data-tog="upper" title="Uppercase">' + Icons.svg('caps', 16) + '</button></div>' +
        col('Color', 'color') + col('Gradient to', 'grad', null, true) + rng('Gradient angle', 'gradAngle', 0, 360, 1, null, '°') + rng('Letter spacing', 'ls', -10, 60, 0.5, null, 'px') + rng('Line height', 'lh', 0.6, 3, 0.05)) +
        section('Outline &amp; highlight', rng('Outline', 'strokeTextW', 0, 30, 0.5, null, 'px') + col('Outline color', 'strokeColor') + col('Highlight', 'bgFill', null, true) + rng('Highlight padding', 'bgPad', 0, 100, 1), false) + shadowSec();
    } else if (o.type === 'frame') {
      if (o.img) {
        var a = Core.assets[o.img];
        h += section('Image &amp; crop', '<div class="img-info"><img src="' + (a ? a.src : '') + '" alt=""><div><b>' + esc(a ? a.name : 'Missing image') + '</b><span>' + (a ? a.w + ' × ' + a.h + ' px' : '') + '</span></div></div>' +
          '<div class="btn-grid4">' + btn('crop', 'fit', 'Fit', 'data-k="fit"', 'Show whole image inside the shape') + btn('crop', 'crop', 'Fill', 'data-k="fill"', 'Cover the whole shape') + btn('crop', 'center', 'Center', 'data-k="center"') + btn('crop', 'reset', 'Reset', 'data-k="reset"') + '</div>' +
          '<button class="tg wide" data-act="cropmode">' + Icons.svg('hand', 16) + '<span>Drag to reposition (crop mode)</span></button>' +
          rng('Zoom', 'crop.scale', 0.1, 6, 0.01) + rng('Image rotation', 'crop.rot', -180, 180, 1, null, '°') +
          '<div class="crop-pad"><div class="pad">' + ibtn('crop', 'up', 'Move up', 'data-k="up"') + ibtn('crop', 'left', 'Move left', 'data-k="left"') + ibtn('crop', 'center', 'Center', 'data-k="center"') + ibtn('crop', 'right', 'Move right', 'data-k="right"') + ibtn('crop', 'down', 'Move down', 'data-k="down"') + '</div>' +
          '<div class="pad2">' + ibtn('crop', 'zoomIn', 'Zoom +', 'data-k="zoomin"') + ibtn('crop', 'zoomOut', 'Zoom −', 'data-k="zoomout"') + ibtn('crop', 'rotL', 'Rotate left', 'data-k="rotl"') + ibtn('crop', 'rotR', 'Rotate right', 'data-k="rotr"') + ibtn('crop', 'flipH', 'Flip horizontal', 'data-k="fliph"') + ibtn('crop', 'flipV', 'Flip vertical', 'data-k="flipv"') + '</div></div>' +
          '<div class="btn-row">' + btn('replaceimg', 'image', 'Replace') + btn('crop', 'fit', 'Frame → image ratio', 'data-k="frameToImage"') + btn('crop', 'x', 'Remove', 'data-k="clear"') + '</div>') +
          section('Adjustments', '<div class="chips">' + Object.keys(FILTER_PRESETS).map(function (n) { return '<button class="chip" data-act="fpreset" data-k="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
          rng('Brightness', 'filters.brightness', 0, 200, 1, null, '%') + rng('Contrast', 'filters.contrast', 0, 200, 1, null, '%') + rng('Saturation', 'filters.saturate', 0, 300, 1, null, '%') + rng('Hue', 'filters.hue', -180, 180, 1, null, '°') +
          rng('Grayscale', 'filters.grayscale', 0, 100, 1, null, '%') + rng('Sepia', 'filters.sepia', 0, 100, 1, null, '%') + rng('Blur', 'filters.blur', 0, 40, 0.5, null, 'px') + rng('Invert', 'filters.invert', 0, 100, 1, null, '%') +
          '<button class="link" data-act="freset">Reset adjustments</button>', false);
      } else h += section('Image', '<div class="empty-frame">' + Icons.svg('image', 28) + '<span>This frame is empty. Drop a library image on it, double-click it, or choose one.</span>' + btn('replaceimg', 'image', 'Choose image', 'data-primary') + '</div>');
      h += styleSecs(o);
    } else h += styleSecs(o);
    return h + geom(o) + arrange();
  }
  function multiProps(s) {
    return head(s.length + ' elements selected', 'Shift-click to add or remove') +
      section('Align', '<div class="btn-row">' + ['left:alignL', 'center:alignC', 'right:alignR', 'top:alignT', 'middle:alignM', 'bottom:alignB'].map(function (x) { x = x.split(':'); return ibtn('align', x[1], 'Align ' + x[0], 'data-k="' + x[0] + '"'); }).join('') + '</div>' +
        '<div class="btn-row">' + btn('dist', 'distH', 'Distribute H', 'data-k="h"') + btn('dist', 'distV', 'Distribute V', 'data-k="v"') + '</div><div class="btn-row">' + btn('match', 'fit', 'Same width', 'data-k="w"') + btn('match', 'fit', 'Same height', 'data-k="h"') + btn('match', 'fit', 'Same size', 'data-k="both"') + '</div>') +
      section('Common', rng('Opacity', 'opacity', 0, 1, 0.01) + rng('Rotation', 'rot', -180, 180, 1, null, '°') + rng('Border', 'strokeW', 0, 200, 1, null, 'px') + col('Border color', 'stroke') + sel('Shape', 'shape', shapeOptions())) + arrange();
  }
  function pageProps() {
    var d = Core.doc, p = Core.page(), nFrames = p.objects.filter(function (o) { return o.type === 'frame'; }).length;
    return head('Page ' + (d.cur + 1) + ' of ' + d.pages.length, sizeLabel(d.w, d.h, d) + ' · ' + p.objects.length + ' elements') +
      section('Page size', '<div class="btn-row">' + btn('newproject', 'file', 'New project…') + '<button class="btn" data-tab-link="canvas">' + Icons.svg('canvas', 16) + '<span>Edit size</span></button></div>') +
      section('Quick start', '<ol class="steps"><li>Upload images (or paste / drag them in).</li><li>Pick a <a data-tab-link="layouts">layout</a>, <a data-tab-link="grid">grid</a>, <a data-tab-link="templates">template</a> or <a data-tab-link="shapes">shape</a>.</li><li>Double-click a photo to crop, drag to reposition, scroll to zoom.</li><li>Export PNG, JPG or WebP.</li></ol>') +
      section('Background', '<div class="seg" data-pageseg2="bg.type">' + [['color', 'Color'], ['gradient', 'Gradient'], ['pattern', 'Pattern'], ['image', 'Image'], ['transparent', 'None']].map(function (x) { return '<button data-act="bgtype" data-v="' + x[0] + '" class="' + (p.bg.type === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' + (p.bg.type === 'gradient' || p.bg.type === 'radial' ? col('Start', 'bg.c1', 'data-page') + col('End', 'bg.c2', 'data-page') : p.bg.type === 'transparent' ? '' : col('Color', 'bg.color', 'data-page'))) +
      section('Page', '<div class="btn-row">' + btn('addpage', 'plus', 'Add') + btn('duppage', 'dup', 'Duplicate') + btn('delpage', 'trash', 'Delete', 'data-k="' + d.cur + '"') + '</div><div class="btn-row">' + btn('selectall', 'pointer', 'Select all') + btn('autofill', 'magic', 'Auto-fill ' + nFrames + ' frames') + '</div>');
  }

  // ---------- toolbar ----------
  function buildToolbar() {
    $('#toolbar').innerHTML = '<div class="seg modes">' + '<button data-mode="select" title="Select (V)">' + Icons.svg('pointer', 16) + '</button><button data-mode="hand" title="Pan (H or hold Space)">' + Icons.svg('hand', 16) + '</button><button data-mode="draw" title="Draw freehand frame (P)">' + Icons.svg('pen', 16) + '</button></div><span class="sep"></span>' +
      ['left:alignL', 'center:alignC', 'right:alignR', 'top:alignT', 'middle:alignM', 'bottom:alignB'].map(function (x) { x = x.split(':'); return ibtn('align', x[1], 'Align ' + x[0] + ' (to page, or to selection when several)', 'data-k="' + x[0] + '"'); }).join('') +
      ibtn('dist', 'distH', 'Distribute horizontally', 'data-k="h"') + ibtn('dist', 'distV', 'Distribute vertically', 'data-k="v"') + '<span class="sep"></span>' +
      ibtn('layer', 'front', 'Bring to front (Ctrl+])', 'data-k="front"') + ibtn('layer', 'up', 'Bring forward (])', 'data-k="forward"') + ibtn('layer', 'down', 'Send backward ([)', 'data-k="backward"') + ibtn('layer', 'back', 'Send to back (Ctrl+[)', 'data-k="back"') + '<span class="sep"></span>' +
      ibtn('fliph', 'flipH', 'Flip horizontal') + ibtn('flipv', 'flipV', 'Flip vertical') + ibtn('dup', 'dup', 'Duplicate (Ctrl+D)') + ibtn('lock', 'lock', 'Lock / unlock') + ibtn('del', 'trash', 'Delete (Del)') +
      '<span class="grow"></span>' + '<button class="tg" data-act="togglegrid" title="Grid (G)">' + Icons.svg('grid', 15) + '<span>Grid</span></button><button class="tg" data-act="togglesnap" title="Snap to grid">' + Icons.svg('magic', 15) + '<span>Snap</span></button><button class="tg" data-act="toggleguides" title="Smart guides">' + Icons.svg('alignC', 15) + '<span>Guides</span></button>';
  }
  function syncToolbar() {
    var d = Core.doc, has = Editor.sel.length > 0;
    $$('#toolbar [data-mode]').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === Editor.mode); });
    $$('#toolbar .ib').forEach(function (b) { b.disabled = !has; });
    $('[data-act="togglegrid"]').classList.toggle('on', d.grid.show); $('[data-act="togglesnap"]').classList.toggle('on', d.grid.snap); $('[data-act="toggleguides"]').classList.toggle('on', d.guides);
    $('#btn-undo').disabled = !Core.canUndo(); $('#btn-redo').disabled = !Core.canRedo();
    $('#canvas-badge').textContent = (Layouts.preset(d.presetId) ? Layouts.preset(d.presetId).name + ' · ' : '') + d.w + ' × ' + d.h + ' px';
    if (document.activeElement !== $('#doc-name')) $('#doc-name').value = d.name;
    $('#empty-hint').classList.toggle('show', !Core.objs().length && !Core.page().bg.assetId);
  }

  // ---------- layers & pages ----------
  function refreshLayers() {
    var el = $('#layers'); if (!el) return; var arr = Core.objs().slice().reverse().filter(function (o) { return match('layer', o.type === 'text' ? o.text : o.name); });
    el.innerHTML = arr.length ? arr.map(function (o) {
      var ic = o.type === 'text' ? 'text' : o.type === 'frame' ? 'image' : 'shapes', a = o.img && Core.assets[o.img];
      return '<div class="ly ' + (Editor.sel.indexOf(o.id) >= 0 ? 'on' : '') + (o.hidden ? ' hid' : '') + '" draggable="true" data-ly="' + o.id + '"><span class="ly-t">' + (a ? '<img src="' + a.src + '" alt="">' : Icons.svg(ic, 16)) + '</span><span class="ly-n" title="Double-click to rename">' + esc(o.type === 'text' ? String(o.text).slice(0, 28) : o.name) + '</span>' +
        '<button class="mini" data-act="lyhide" data-id="' + o.id + '" title="Show / hide">' + Icons.svg(o.hidden ? 'eyeoff' : 'eye', 14) + '</button><button class="mini" data-act="lylock" data-id="' + o.id + '" title="Lock">' + Icons.svg(o.locked ? 'lock' : 'unlock', 14) + '</button></div>';
    }).join('') : '<p class="muted center">No elements on this page yet.</p>';
  }
  var pagesTimer;
  function refreshPages() {
    clearTimeout(pagesTimer); pagesTimer = setTimeout(function () {
      var d = Core.doc, el = $('#pages'), k = 54 / Math.max(d.w, d.h);
      el.innerHTML = d.pages.map(function (p, i) { var c = Core.renderToCanvas(i, k, { ui: true }); return '<button class="pg ' + (i === d.cur ? 'on' : '') + '" data-page-i="' + i + '" title="Page ' + (i + 1) + '"><img src="' + c.toDataURL() + '" alt=""><span>' + (i + 1) + '</span></button>'; }).join('') +
        '<button class="pg add" data-act="addpage" title="Add page">' + Icons.svg('plus', 18) + '</button>';
    }, 250);
  }

  // ---------- events ----------
  var pending = false, filterT;
  function cssColor(c) { var x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; return x.fillStyle; }
  function parseVal(el) { if (el.type === 'checkbox') return el.checked; if (el.type === 'number' || el.type === 'range') { var v = parseFloat(el.value); return isNaN(v) ? 0 : v; } if (el.tagName === 'SELECT' && /^\d+$/.test(el.value)) return +el.value; return el.value; }
  function bindInputs(root) {
    root.addEventListener('pointerdown', function (e) { if (e.target.matches('[data-prop],[data-page],[data-scale]')) pending = true; });
    root.addEventListener('focusin', function (e) { if (e.target.matches('[data-prop],[data-page],[data-scale]')) pending = true; });
    root.addEventListener('input', function (e) {
      var el = e.target, v = parseVal(el);
      if (el.classList.contains('hex') && !/^#[0-9a-f]{6}$/i.test(v) && !/^rgba?\(/.test(v)) return;
      var sib = el.parentNode.querySelectorAll('[data-prop="' + el.dataset.prop + '"],[data-page="' + el.dataset.page + '"],[data-ui="' + el.dataset.ui + '"],[data-grid="' + el.dataset.grid + '"]');
      sib.forEach(function (x) { if (x !== el) setVal(x, v); });
      if (el.dataset.prop) { if (pending) { Core.commit(); pending = false; } App.setProp(el.dataset.prop, v, { commit: false }); }
      else if (el.dataset.scale != null) { var o = Editor.selected()[0]; if (!o) return; if (pending) { Core.commit(); pending = false; o.__base = { w: o.w, h: o.h, x: o.x, y: o.y }; } if (!o.__base) o.__base = { w: o.w, h: o.h, x: o.x, y: o.y }; var k = v / 100, b = o.__base, cx = b.x + b.w / 2, cy = b.y + b.h / 2; o.w = b.w * k; o.h = b.h * k; o.x = cx - o.w / 2; o.y = cy - o.h / 2; Editor.redraw(); fillProps(); }
      else if (el.dataset.page) { if (pending) { Core.commit(); pending = false; } setPath(Core.page(), el.dataset.page, v); Editor.redraw(); dirty(); }
      else if (el.dataset.ui) { setPath(st, el.dataset.ui, v); persist(); if (el.dataset.ui === 'layoutShape' || el.dataset.ui === 'gap') { if (el.type !== 'range' || el.dataset.ui === 'layoutShape') renderDrawer(); } }
      else if (el.dataset.grid) { st.grid[el.dataset.grid] = el.type === 'checkbox' ? v : el.type === 'color' || el.tagName === 'SELECT' ? el.value : Math.max(0, v); persist(); gridPreview(); }
      else if (el.dataset.filter) { st.filters[el.dataset.filter] = el.value; if (el.dataset.filter === 'layer') { refreshLayers(); return; } clearTimeout(filterT); var key = el.dataset.filter; filterT = setTimeout(function () { renderDrawer(); var ni = $('[data-filter="' + key + '"]'); if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } }, 180); }
      else if (el.id === 'ps-unit' || el.id === 'ps-dpi') { var d0 = Core.doc, u0 = $('#ps-unit').value, dp = +$('#ps-dpi').value; $('#ps-w').value = fmt(toUnit(d0.w, u0, el.id === 'ps-dpi' ? d0.dpi : d0.dpi)); $('#ps-h').value = fmt(toUnit(d0.h, u0, d0.dpi)); if (el.id === 'ps-unit') $$('.size-card em').forEach(function (x) { x.textContent = u0; }); }
      else if ((el.id === 'ps-w' || el.id === 'ps-h') && st.sizeLock) { var d1 = Core.doc, rr = d1.w / d1.h; if (el.id === 'ps-w') $('#ps-h').value = fmt(v / rr); else $('#ps-w').value = fmt(v * rr); }
      else if (el.dataset.doc) { setPath(Core.doc, el.dataset.doc, v); Editor.redraw(); syncToolbar(); }
      if (el.id === 'doc-name') { Core.doc.name = el.value; }
    });
    root.addEventListener('change', function (e) { var el = e.target; pending = false; if (el.dataset.scale != null) { var o = Editor.selected()[0]; if (o) { delete o.__base; el.value = 100; } refreshPages(); } if (el.dataset.prop || el.dataset.page) { refreshPages(); App.autosave(); refreshLayers(); } });
  }

  function onClick(e) {
    var t = e.target.closest('[data-act],[data-shape],[data-layout],[data-tpl],[data-preset],[data-asset],[data-mode],[data-page-i],[data-tab-link],.seg[data-ui] button,.seg[data-pageseg] button,[data-ly],[data-ext]');
    if (!t) return;
    if (t.matches('[data-ext]')) { e.preventDefault(); openExt(t.getAttribute('href')); return; }
    if (t.matches('.seg[data-ui] button')) { st[t.parentNode.dataset.ui] = t.dataset.v; persist(); syncDrawer(); return; }
    if (t.matches('.seg[data-pageseg] button')) { var v = t.dataset.v, path = t.parentNode.dataset.pageseg; App.setPage(function (p) { setPath(p, path, v); if (path === 'bg.type' && v === 'image' && !p.bg.assetId) p.bg.assetId = Object.keys(Core.assets)[0] || null; if (path === 'bg.type' && v === 'pattern' && !p.bg.pattern) { p.bg.pattern = 'dots'; p.bg.pc = p.bg.pc || '#cbd5e1'; p.bg.ps = p.bg.ps || 40; } if (path === 'border.style' && !p.border.w) p.border.w = 8; }); renderDrawer(); return; }
    if (t.dataset.tabLink) { document.body.classList.remove('drawer-closed'); showTab(t.dataset.tabLink); return; }
    if (t.dataset.mode) { Editor.setMode(t.dataset.mode); return; }
    if (t.dataset.pageI != null) { App.goPage(+t.dataset.pageI); return; }
    if (t.dataset.shape && !t.dataset.act) { App.addShape(t.dataset.shape, st.addAs); return; }
    if (t.dataset.layout) { App.applyLayout(t.dataset.layout, layoutOpts()); return; }
    if (t.dataset.tpl) { App.applyTemplate(t.dataset.tpl); return; }
    if (t.dataset.preset) { var p = Layouts.preset(t.dataset.preset); Core.doc.unit = p.unit === 'px' ? 'px' : p.unit; Core.doc.dpi = p.dpi; App.setCanvas(p.w, p.h, p.id, st.scaleContent); renderDrawer(); return; }
    if (t.dataset.ly && !e.target.closest('[data-act]')) { if (e.shiftKey || e.ctrlKey) { var s = Editor.sel.slice(), i = s.indexOf(t.dataset.ly); i >= 0 ? s.splice(i, 1) : s.push(t.dataset.ly); Editor.setSel(s); } else Editor.setSel([t.dataset.ly]); return; }
    if (t.dataset.asset && !e.target.closest('[data-act]')) { var sf = Editor.selected()[0]; App.placeAsset(t.dataset.asset, sf && sf.type === 'frame' ? sf : null); return; }
    var k = t.dataset.k, act = t.dataset.act;
    switch (act) {
      case 'new': case 'newproject': newProjectModal(); break; case 'open': App.open(); break; case 'save': App.save(); break; case 'reset': App.resetDesign(); break;
      case 'undo': App.undo(); break; case 'redo': App.redo(); break;
      case 'theme': st.theme = st.theme === 'dark' ? 'light' : 'dark'; persist(); applyTheme(); thumbCache = {}; renderDrawer(); break;
      case 'help': helpModal(); break; case 'ghshare': shareModal(); break; case 'preview': previewModal(); break; case 'export': exportModal(); break; case 'print': printModal(); break;
      case 'zoomin': Editor.zoomTo(Editor.zoom * 1.2); break; case 'zoomout': Editor.zoomTo(Editor.zoom / 1.2); break; case 'zoomfit': Editor.fit(); break; case 'zoom100': Editor.zoomTo(1); break;
      case 'browse': $('#file-in').click(); break;
      case 'rmasset': e.stopPropagation(); removeAsset(t.dataset.id); break;
      case 'clearlib': confirm('Remove all images from the library? Frames using them will become empty.').then(function (ok) { if (ok) { Object.keys(Core.assets).forEach(function (id) { removeAsset(id, true); }); App.changed(); } }); break;
      case 'autofill': App.autoFill(); break; case 'autofillall': App.autoFill(null, true); break;
      case 'freehand': Editor.setMode('draw'); toast('Draw a closed shape on the canvas — release to create the frame'); break;
      case 'customsvg': customModal('path'); break; case 'custompoly': customModal('poly'); break; case 'editcustom': customModal((Editor.selected()[0].custom || {}).kind === 'path' ? 'path' : 'poly', true); break;
      case 'makegrid': App.applyGrid(Object.assign({}, st.grid)); if (st.autofill) App.autoFill(); break;
      case 'quickgrid': st.grid.rows = +t.dataset.r; st.grid.cols = +t.dataset.c; persist(); syncDrawer(); gridPreview(); App.applyGrid(Object.assign({}, st.grid)); if (st.autofill) App.autoFill(); break;
      case 'browsefolder': var fd = document.getElementById('folder-in'); fd.click(); break;
      case 'collage': var all = Object.keys(Core.assets); if (!all.length) { toast('Upload some images first', 'warn'); break; } var g0 = Layouts.groups.filter(function (g) { return g.n === Math.min(all.length, 12); })[0]; App.applyLayout(g0.items[0].id, Object.assign(layoutOpts(), { fill: all })); break;
      case 'shuffle': App.shuffle(); break;
      case 'eachpage': App.onePerPage(); break;
      case 'clearunused': var used = {}; Core.doc.pages.forEach(function (p) { if (p.bg.assetId) used[p.bg.assetId] = 1; p.objects.forEach(function (o) { if (o.img) used[o.img] = 1; }); }); var n0 = 0; Object.keys(Core.assets).forEach(function (id) { if (!used[id]) { Core.removeAsset(id); n0++; } }); thumbCache = {}; toast(n0 + ' unused image' + (n0 === 1 ? '' : 's') + ' removed'); renderDrawer(); break;
      case 'assetbg': e.stopPropagation(); var aid = t.dataset.id; App.setPage(function (p) { p.bg.type = 'image'; p.bg.assetId = aid; p.bg.fit = p.bg.fit || 'cover'; }); toast('Set as page background'); break;
      case 'layoutn': st.layoutN = t.dataset.v; persist(); renderDrawer(); break;
      case 'tplcat': st.tplCat = t.dataset.v; persist(); renderDrawer(); break;
      case 'gridstyle': var gs = JSON.parse(t.dataset.v); st.grid = Object.assign(st.grid, { strokeW: 0, scatter: 0, shadow: 0, shape2: '', squareCells: false, radius: 0, checker: false }, gs); persist(); syncDrawer(); gridPreview(); App.applyGrid(Object.assign({}, st.grid)); if (st.autofill) App.autoFill(); break;
      case 'combo': App.addCombo(k); break;
      case 'bgpattern': var pv = t.dataset.v; App.setPage(function (p) { p.bg.pattern = pv; p.bg.type = 'pattern'; }); renderDrawer(); break;
      case 'gradswap': App.setPage(function (p) { var c1 = p.bg.c1; p.bg.c1 = p.bg.c2; p.bg.c2 = c1; }); syncDrawer(); break;
      case 'gradrandom': var hsl = function () { return 'hsl(' + Math.round(Math.random() * 360) + ',' + (55 + Math.round(Math.random() * 35)) + '%,' + (45 + Math.round(Math.random() * 25)) + '%)'; }; var r1 = toHex(cssColor(hsl())), r2 = toHex(cssColor(hsl())); App.setPage(function (p) { p.bg.c1 = r1; p.bg.c2 = r2; p.bg.angle = Math.round(Math.random() * 360); }); syncDrawer(); break;
      case 'bgreset': App.setPage(function (p) { p.bg = Core.newPage().bg; }); renderDrawer(); break;
      case 'borderpreset': var bp = JSON.parse(t.dataset.v); App.setPage(function (p) { p.border = Object.assign({ w: 0, color: '#111827', radius: 0, style: 'solid', inset: 0 }, p.border, bp); }); renderDrawer(); break;
      case 'allshadow': App.setPage(function (p) { p.objects.forEach(function (o) { if (o.type === 'frame') o.shadow = { on: true, color: 'rgba(0,0,0,0.3)', blur: 30, x: 0, y: 12 }; }); }); break;
      case 'noshadow': App.setPage(function (p) { p.objects.forEach(function (o) { if (o.shadow) o.shadow.on = false; }); }); break;
      case 'orient': var dd = Core.doc, want = t.dataset.v; if ((want === 'l') !== (dd.w > dd.h) && dd.w !== dd.h) App.setCanvas(dd.h, dd.w, null, st.scaleContent); else if (dd.w === dd.h) toast('Square pages have no orientation'); renderDrawer(); break;
      case 'ratio': var dr = Core.doc, rv = t.dataset.v; if (rv === 's') App.setCanvas(Math.min(dr.w, dr.h), Math.min(dr.w, dr.h), 'custom', st.scaleContent); else if (+rv === 0.5 || +rv === 2) App.setCanvas(dr.w * +rv, dr.h * +rv, dr.presetId, true); else App.setCanvas(dr.w, Math.round(dr.w / +rv), 'custom', st.scaleContent); renderDrawer(); break;
      case 'pageleft': App.movePage(Core.doc.cur, -1); break; case 'pageright': App.movePage(Core.doc.cur, 1); break;
      case 'selby': Editor.setSel(Core.objs().filter(function (o) { return !o.hidden && (k === 'all' || (k === 'empty' ? o.type === 'frame' && !o.img : o.type === k)); }).map(function (o) { return o.id; })); break;
      case 'lockall': App.setPage(function (p) { p.objects.forEach(function (o) { o.locked = true; }); }); break;
      case 'unlockall': App.setPage(function (p) { p.objects.forEach(function (o) { o.locked = false; }); }); break;
      case 'showall': App.setPage(function (p) { p.objects.forEach(function (o) { o.hidden = false; }); }); break;
      case 'element': App.addElement(k); break;
      case 'emoji': var eo = App.addText('heading'); App.setProp('text', t.dataset.v); App.setProp('size', Math.round(Core.doc.w / 6)); App.setProp('font', 'Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif'); break;
      case 'addtext': App.addText(k); break;
      case 'addfont': var o = App.addText('sub'); App.setProp('font', t.dataset.f); break;
      case 'txtfx': textFx(k); break;
      case 'bgcolor': App.setPage(function (p) { p.bg.color = t.dataset.c; if (p.bg.type !== 'image') p.bg.type = 'color'; }); syncDrawer(); break;
      case 'bggrad': App.setPage(function (p) { p.bg.c1 = t.dataset.a; p.bg.c2 = t.dataset.b; if (p.bg.type !== 'radial') p.bg.type = 'gradient'; }); renderDrawer(); break;
      case 'bgimg': App.setPage(function (p) { p.bg.assetId = t.dataset.id; p.bg.type = 'image'; }); renderDrawer(); break;
      case 'bgtype': var bt = t.dataset.v; App.setPage(function (p) { p.bg.type = bt; if (bt === 'image' && !p.bg.assetId) p.bg.assetId = Object.keys(Core.assets)[0] || null; }); if (bt === 'image' || bt === 'gradient') { document.body.classList.remove('drawer-closed'); showTab('background'); } refreshProps(); break;
      case 'bgall': App.setPage(function (p, d) { d.pages.forEach(function (q) { q.bg = JSON.parse(JSON.stringify(p.bg)); q.border = JSON.parse(JSON.stringify(p.border)); }); }); toast('Background applied to all pages'); break;
      case 'allborders': var w = +$('#ab-w').value, c = $('#ab-c').value, r = +$('#ab-r').value; App.setPage(function (p) { p.objects.forEach(function (o) { if (o.type === 'frame') { o.strokeW = w; o.stroke = c; o.dash = $('#ab-s').value; if (r && (o.shape === 'rectangle' || o.shape === 'square' || o.shape === 'rounded')) o.radius = r; } }); }); break;
      case 'noborders': App.setPage(function (p) { p.objects.forEach(function (o) { if (o.type === 'frame') o.strokeW = 0; }); }); break;
      case 'applysize': var pu = $('#ps-unit').value, pdpi = +$('#ps-dpi').value, pw = fromUnit(+$('#ps-w').value, pu, pdpi), ph = fromUnit(+$('#ps-h').value, pu, pdpi); if (!(pw > 0 && ph > 0)) { toast('Enter a valid size', 'warn'); break; } if (pw > 20000 || ph > 20000) { toast('Maximum is 20000 px per side — lower the DPI or size', 'warn'); break; } Core.doc.unit = pu; Core.doc.dpi = pdpi; App.setCanvas(pw, ph, 'custom', st.scaleContent); renderDrawer(); toast('Page size set to ' + sizeLabel(Core.doc.w, Core.doc.h, Core.doc)); break;
      case 'swap': var d = Core.doc; App.setCanvas(d.h, d.w, null, st.scaleContent); renderDrawer(); break;
      case 'addpage': App.addPage(false); break; case 'duppage': App.addPage(true); break; case 'delpage': App.delPage(Core.doc.cur); break;
      case 'selectall': App.selectAll(); break;
      case 'addframe': App.addShape('rectangle', 'frame'); break; case 'addrect': App.addShape('rectangle', 'shape'); break;
      case 'align': App.align(k); break; case 'alignone': App.align(k); break; case 'dist': App.distribute(k); break; case 'match': App.matchSize(k); break;
      case 'layer': App.layer(k); break; case 'dup': App.dup(); break; case 'del': App.del(); break; case 'lock': App.toggle('locked'); break;
      case 'fliph': App.flipObj('h'); break; case 'flipv': App.flipObj('v'); break;
      case 'rot90l': App.setProp('rot', ((Editor.selected()[0].rot - 90 + 540) % 360) - 180); break; case 'rot90r': App.setProp('rot', ((Editor.selected()[0].rot + 90 + 540) % 360) - 180); break;
      case 'keepratio': st.keepRatio = !st.keepRatio; persist(); t.classList.toggle('on', st.keepRatio); break;
      case 'crop': App.crop(k); break;
      case 'cropmode': Editor.cropId ? Editor.endCrop() : Editor.startCrop(Editor.sel[0]); break;
      case 'replaceimg': pickImageFor(Editor.sel[0]); break;
      case 'fpreset': App.setProp('filters', Object.assign({}, Core.FILTERS, FILTER_PRESETS[k])); refreshProps(); break;
      case 'freset': App.filtersReset(); refreshProps(); break;
      case 'clear': App.setProp(t.dataset.key, ''); break;
      case 'talign': App.setProp('align', t.dataset.v); refreshProps(true); break;
      case 'ttog': var so = Editor.selected()[0]; App.setProp(k, !so[k]); refreshProps(true); break;
      case 'togglegrid': Core.doc.grid.show = !Core.doc.grid.show; Editor.redraw(); syncToolbar(); break;
      case 'togglesnap': Core.doc.grid.snap = !Core.doc.grid.snap; syncToolbar(); toast('Snap to grid ' + (Core.doc.grid.snap ? 'on' : 'off')); break;
      case 'toggleguides': Core.doc.guides = !Core.doc.guides; syncToolbar(); break;
      case 'lyhide': var lo = Core.find(t.dataset.id); Core.commit(); lo.hidden = !lo.hidden; App.changed(); break;
      case 'lylock': var lk = Core.find(t.dataset.id); Core.commit(); lk.locked = !lk.locked; App.changed(); break;
    }
    if (st.tab === 'canvas' && /grid|snap|guides/.test(act || '')) syncDrawer();
  }
  function layoutOpts() { var o = { gap: st.gap, margin: st.margin, radius: st.radius, strokeW: st.strokeW, stroke: st.stroke }; if (st.autofill && Object.keys(Core.assets).length && !Core.objs().some(function (x) { return x.type === 'frame' && x.img; })) o.fill = Object.keys(Core.assets); return o; }
  function removeAsset(id, silent) { Core.doc.pages.forEach(function (p) { p.objects.forEach(function (o) { if (o.img === id) o.img = null; }); if (p.bg.assetId === id) p.bg.assetId = null; }); Core.removeAsset(id); thumbCache = {}; if (!silent) App.changed(); }
  function textFx(k) {
    var o = Editor.selected()[0]; if (!o || o.type !== 'text') { toast('Select a text element first', 'warn'); return; }
    var fx = { Plain: { strokeTextW: 0, bgFill: '', shadow: { on: false } }, Shadow: { strokeTextW: 0, shadow: { on: true, color: 'rgba(0,0,0,0.45)', blur: 12, x: 4, y: 6 } }, Outline: { strokeTextW: Math.max(2, o.size / 18), strokeColor: '#000000', shadow: { on: false } },
      Neon: { color: '#ffffff', strokeTextW: 0, shadow: { on: true, color: '#ec4899', blur: 30, x: 0, y: 0 } }, Highlight: { bgFill: '#fde047', color: '#111827', bgPad: Math.round(o.size / 4) }, Hollow: { color: 'rgba(0,0,0,0)', strokeTextW: Math.max(1.5, o.size / 30), strokeColor: o.color === 'rgba(0,0,0,0)' ? '#111827' : o.color, shadow: { on: false } }, Lift: { shadow: { on: true, color: 'rgba(0,0,0,0.25)', blur: 40, x: 0, y: 18 } },
      Glitch: { color: '#ffffff', strokeTextW: 0, grad: '', shadow: { on: true, color: '#06b6d4', blur: 0, x: -Math.round(o.size / 18), y: 0 }, bgFill: '' },
      '3D': { strokeTextW: 0, grad: '', shadow: { on: true, color: 'rgba(0,0,0,0.85)', blur: 0, x: Math.round(o.size / 14), y: Math.round(o.size / 14) } },
      Retro: { color: '#fde047', strokeTextW: Math.max(2, o.size / 22), strokeColor: '#7c2d12', grad: '#f97316', gradAngle: 180, shadow: { on: true, color: '#7c2d12', blur: 0, x: Math.round(o.size / 16), y: Math.round(o.size / 16) } },
      Sticker: { strokeTextW: Math.max(4, o.size / 9), strokeColor: '#ffffff', shadow: { on: true, color: 'rgba(0,0,0,0.35)', blur: 18, x: 0, y: 6 } },
      Gradient: { grad: '#ec4899', color: '#7c3aed', gradAngle: 90, strokeTextW: 0 },
      Gold: { color: '#fde68a', grad: '#b45309', gradAngle: 180, strokeTextW: 0, shadow: { on: true, color: 'rgba(120,53,15,0.5)', blur: 8, x: 0, y: 3 } },
      Emboss: { color: '#e5e7eb', grad: '', strokeTextW: 0, shadow: { on: true, color: 'rgba(0,0,0,0.6)', blur: 2, x: 2, y: 3 } } }[k];
    if (k === 'Plain') fx.grad = '';
    Core.commit(); Object.keys(fx).forEach(function (key) { o[key] = key === 'shadow' ? Object.assign({}, o.shadow, fx.shadow) : fx[key]; }); App.changed();
  }

  // ---------- drag sources ----------
  function bindDrag() {
    document.addEventListener('dragstart', function (e) {
      var a = e.target.closest && e.target.closest('[data-asset]'), s = e.target.closest && e.target.closest('[data-shape]'), l = e.target.closest && e.target.closest('[data-layout]'), ly = e.target.closest && e.target.closest('[data-ly]');
      if (a) e.dataTransfer.setData('text/asset-id', a.dataset.asset);
      else if (s) { e.dataTransfer.setData('text/shape-id', s.dataset.shape); e.dataTransfer.setData('text/as', st.addAs); }
      else if (l) e.dataTransfer.setData('text/layout-id', l.dataset.layout);
      else if (ly) { e.dataTransfer.setData('text/layer', ly.dataset.ly); }
      e.dataTransfer.effectAllowed = 'copyMove';
    });
    document.addEventListener('dragover', function (e) { var ly = e.target.closest && e.target.closest('[data-ly]'); $$('.ly.drop').forEach(function (x) { x.classList.remove('drop'); }); if (ly) ly.classList.add('drop'); });
    document.addEventListener('drop', function (e) {
      var ly = e.target.closest && e.target.closest('[data-ly]'), id = e.dataTransfer.getData('text/layer'); $$('.ly.drop').forEach(function (x) { x.classList.remove('drop'); });
      if (ly && id && id !== ly.dataset.ly) { e.preventDefault(); var arr = Core.objs(), target = Core.find(ly.dataset.ly); App.moveLayer(id, arr.indexOf(target)); }
      var dz = e.target.closest && e.target.closest('#dz'); if (dz) dz.classList.remove('over');
    });
    document.addEventListener('dragenter', function (e) { var dz = e.target.closest && e.target.closest('#dz'); if (dz) dz.classList.add('over'); });
  }

  // ---------- inline text editing ----------
  function editTextInline(o, rect, view) {
    var ta = document.createElement('textarea'); ta.className = 'inline-edit'; ta.value = o.text;
    var z = view.zoom; Object.assign(ta.style, { left: rect.left + o.x * z + view.px + 'px', top: rect.top + o.y * z + view.py + 'px', width: o.w * z + 'px', minHeight: o.h * z + 'px', font: (o.italic ? 'italic ' : '') + o.weight + ' ' + o.size * z + 'px ' + o.font, lineHeight: o.lh, textAlign: o.align, color: o.color, letterSpacing: o.ls * z + 'px', transform: 'rotate(' + o.rot + 'deg)' });
    document.body.appendChild(ta); ta.focus(); ta.select(); var old = o.hidden; o.hidden = true; Editor.redraw();
    var done = function () { if (!ta.parentNode) return; o.hidden = old; var v = ta.value; ta.remove(); if (v !== o.text) { Editor.setSel([o.id]); App.setProp('text', v); } Editor.redraw(); refreshProps(); };
    ta.addEventListener('blur', done); ta.addEventListener('keydown', function (e) { if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); ta.blur(); } e.stopPropagation(); });
  }

  // ---------- modals ----------
  function modal(title, body, foot, cls) {
    var m = document.createElement('div'); m.className = 'modal-bg';
    m.innerHTML = '<div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true"><div class="m-head"><h3>' + title + '</h3><button class="x" data-close>' + Icons.svg('x', 18) + '</button></div><div class="m-body">' + body + '</div>' + (foot ? '<div class="m-foot">' + foot + '</div>' : '') + '</div>';
    $('#modal-root').appendChild(m);
    var close = function () { m.remove(); document.removeEventListener('keydown', key, true); };
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) close(); });
    m.close = close; return m;
  }
  function confirm(msg) { return new Promise(function (res) { var m = modal('Please confirm', '<p>' + esc(msg) + '</p>', '<button class="btn" data-no>Cancel</button><button class="btn primary" data-yes>Continue</button>', 'sm'); m.querySelector('[data-yes]').onclick = function () { m.close(); res(true); }; m.querySelector('[data-no]').onclick = function () { m.close(); res(false); }; }); }

  function exportModal() {
    var e = st.exp, d = Core.doc;
    var m = modal('Export design', '<div class="seg" id="ex-f"><button data-v="png">PNG</button><button data-v="jpg">JPG</button><button data-v="webp">WebP</button></div>' +
      row('Quality', '<input type="range" id="ex-q" min="0.3" max="1" step="0.01"><span id="ex-qv"></span>') +
      row('Size', '<select id="ex-s"><option value="0.25">25%</option><option value="0.5">50%</option><option value="1">100% (original)</option><option value="1.5">150%</option><option value="2">200%</option><option value="3">300%</option><option value="4">400%</option></select><span id="ex-px" class="muted"></span>') +
      row('Pages', '<select id="ex-p"><option value="current">Current page</option><option value="all">All pages (' + d.pages.length + ')</option></select>') +
      chk('Transparent background (PNG / WebP)', 'x', 'id="ex-t"') + '<div class="ex-prev"><img id="ex-img" alt=""></div><p class="muted">Rendered locally on this computer. Nothing is uploaded.</p>',
      '<button class="btn" data-act2="saveproj">' + Icons.svg('save', 16) + '<span>Save project (.islc)</span></button><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn primary" id="ex-go">' + Icons.svg('download', 16) + '<span>Export</span></button>');
    var f = m.querySelector('#ex-f'), q = m.querySelector('#ex-q'), s = m.querySelector('#ex-s'), p = m.querySelector('#ex-p'), t = m.querySelector('input[type=checkbox]');
    function sync() { $$('button', f).forEach(function (b) { b.classList.toggle('on', b.dataset.v === e.format); }); q.value = e.quality; m.querySelector('#ex-qv').textContent = Math.round(e.quality * 100) + '%'; q.disabled = e.format === 'png'; s.value = String(e.scale); p.value = e.pages; t.checked = e.transparent; t.disabled = e.format === 'jpg'; m.querySelector('#ex-px').textContent = Math.round(d.w * e.scale) + ' × ' + Math.round(d.h * e.scale) + ' px'; persist(); }
    f.onclick = function (ev) { var b = ev.target.closest('button'); if (b) { e.format = b.dataset.v; sync(); } };
    q.oninput = function () { e.quality = +q.value; sync(); }; s.onchange = function () { e.scale = +s.value; sync(); }; p.onchange = function () { e.pages = p.value; sync(); }; t.onchange = function () { e.transparent = t.checked; sync(); };
    m.querySelector('#ex-img').src = Core.renderToCanvas(d.cur, Math.min(1, 420 / Math.max(d.w, d.h))).toDataURL();
    m.querySelector('[data-act2="saveproj"]').onclick = function () { m.close(); App.save(); };
    m.querySelector('#ex-go').onclick = async function () { this.disabled = true; this.querySelector('span').textContent = 'Exporting…'; try { await App.exportImages(Object.assign({}, e)); m.close(); } catch (er) { toast('Export failed: ' + er.message, 'error'); this.disabled = false; } };
    sync();
  }
  function newProjectModal() {
    var cats = ['All'], sel0 = { preset: Core.doc.presetId || 'square' }; Layouts.presets.forEach(function (p) { if (cats.indexOf(p.grp) < 0) cats.push(p.grp); });
    var cur = 'All', q = '';
    var m = modal('New project', '<div class="np"><div class="np-side">' + cats.map(function (c) { return '<button data-npcat="' + c + '">' + c + '</button>'; }).join('') + '<button data-npcat="Templates">Start from a template</button><button data-npcat="Custom">Custom size</button></div>' +
      '<div class="np-main"><input type="search" id="np-q" placeholder="Search ' + Layouts.presets.length + ' sizes…" spellcheck="false"><div id="np-list"></div></div></div>',
      '<label class="chk"><input type="checkbox" id="np-keep" checked><span>Keep image library</span></label><label class="chk"><input type="checkbox" id="np-startup"' + (st.startup ? ' checked' : '') + '><span>Show at startup</span></label><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn primary" id="np-go">' + Icons.svg('plus', 16) + '<span>Create</span></button>', 'np-modal');
    var list = m.querySelector('#np-list');
    function card(p) { var r = p.w / p.h, w = r >= 1 ? 64 : 64 * r, h = r >= 1 ? 64 / r : 64; return '<button class="np-card ' + (sel0.preset === p.id ? 'on' : '') + '" data-np="' + p.id + '"><div class="np-thumb"><i style="width:' + w + 'px;height:' + h + 'px"></i></div><b>' + p.name + '</b><span>' + presetLabel(p) + (p.unit !== 'px' ? ' · ' + p.w + '×' + p.h + ' px' : '') + '</span></button>'; }
    function render() {
      $$('[data-npcat]', m).forEach(function (b) { b.classList.toggle('on', b.dataset.npcat === cur); });
      m.querySelector('#np-q').style.display = cur === 'Custom' || cur === 'Templates' ? 'none' : '';
      if (cur === 'Custom') { var u = sel0.unit || 'px'; list.innerHTML = '<div class="np-custom">' + row('Unit', '<select id="np-u">' + UNITS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === u ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>') + row('Width', '<input type="number" id="np-w" step="any" value="' + (sel0.cw || 1080) + '">') + row('Height', '<input type="number" id="np-h" step="any" value="' + (sel0.ch || 1080) + '">') + row('Resolution', '<select id="np-dpi">' + [72, 96, 150, 200, 300, 400, 600].map(function (v) { return '<option value="' + v + '"' + (v === (sel0.dpi || 300) ? ' selected' : '') + '>' + v + ' dpi</option>'; }).join('') + '</select>') + '<p class="muted" id="np-px"></p></div>'; sel0.preset = 'custom';
        var upd = function () { var uu = m.querySelector('#np-u').value, dd = +m.querySelector('#np-dpi').value, ww = fromUnit(+m.querySelector('#np-w').value, uu, dd), hh = fromUnit(+m.querySelector('#np-h').value, uu, dd); sel0.unit = uu; sel0.dpi = dd; sel0.cw = +m.querySelector('#np-w').value; sel0.ch = +m.querySelector('#np-h').value; sel0.px = [Math.round(ww), Math.round(hh)]; m.querySelector('#np-px').textContent = 'Canvas: ' + Math.round(ww) + ' × ' + Math.round(hh) + ' px' + (ww > 20000 || hh > 20000 ? ' — too large (max 20000 px)' : ''); };
        list.querySelectorAll('input,select').forEach(function (x) { x.oninput = upd; }); upd(); return; }
      if (cur === 'Templates') { list.innerHTML = '<div class="np-grid tpl">' + Layouts.templates.map(function (t) { return '<button class="np-card tplc ' + (sel0.tpl === t.id ? 'on' : '') + '" data-nptpl="' + t.id + '"><img src="' + templateThumb(t) + '" alt=""><b>' + esc(t.name) + '</b><span>' + Layouts.preset(t.preset).name + '</span></button>'; }).join('') + '</div>'; return; }
      var groups = {}; Layouts.presets.forEach(function (p) { if ((cur === 'All' || p.grp === cur) && (!q || (p.name + ' ' + p.grp).toLowerCase().indexOf(q) >= 0)) (groups[p.grp] = groups[p.grp] || []).push(p); });
      list.innerHTML = Object.keys(groups).map(function (g) { return '<h4>' + g + '</h4><div class="np-grid">' + groups[g].map(card).join('') + '</div>'; }).join('') || '<p class="muted center">No sizes match.</p>';
    }
    m.addEventListener('click', function (e) {
      var c = e.target.closest('[data-npcat]'); if (c) { cur = c.dataset.npcat; sel0.tpl = null; if (cur !== 'Custom' && sel0.preset === 'custom') sel0.preset = Core.doc.presetId; render(); return; }
      var pc = e.target.closest('[data-np]'); if (pc) { sel0.preset = pc.dataset.np; sel0.tpl = null; render(); if (e.detail === 2) go(); return; }
      var tc = e.target.closest('[data-nptpl]'); if (tc) { sel0.tpl = tc.dataset.nptpl; render(); if (e.detail === 2) go(); }
    });
    m.querySelector('#np-q').oninput = function () { q = this.value.toLowerCase().trim(); render(); };
    function go() {
      st.startup = m.querySelector('#np-startup').checked; persist(); var keep = m.querySelector('#np-keep').checked;
      if (sel0.tpl) { App.newProject(1080, 1080, 'square', 'px', 72, keep); App.applyTemplate(sel0.tpl); m.close(); return; }
      if (sel0.preset === 'custom') { if (!sel0.px || sel0.px[0] < 16 || sel0.px[1] < 16 || sel0.px[0] > 20000 || sel0.px[1] > 20000) { toast('Enter a size between 16 and 20000 px', 'warn'); return; } App.newProject(sel0.px[0], sel0.px[1], 'custom', sel0.unit, sel0.dpi, keep); m.close(); return; }
      var p = Layouts.preset(sel0.preset) || Layouts.preset('square'); App.newProject(p.w, p.h, p.id, p.unit, p.dpi, keep); m.close();
    }
    m.querySelector('#np-go').onclick = go; render();
  }
  function printModal() {
    var d = Core.doc; if (d.pages.length === 1) { App.print('current'); return; }
    var m = modal('Print', row('Pages', '<select id="pr-p"><option value="current">Current page</option><option value="all">All ' + d.pages.length + ' pages</option></select>'), '<button class="btn" data-close>Cancel</button><button class="btn primary" id="pr-go">' + Icons.svg('print', 16) + '<span>Print</span></button>', 'sm');
    m.querySelector('#pr-go').onclick = function () { var v = m.querySelector('#pr-p').value; m.close(); App.print(v); };
  }
  function previewModal() {
    var d = Core.doc, i = d.cur;
    var m = modal('Preview', '<div class="pv"><button class="ib pv-nav" data-pv="-1">' + Icons.svg('left', 22) + '</button><img id="pv-img" alt="Preview"><button class="ib pv-nav" data-pv="1">' + Icons.svg('right', 22) + '</button></div><p class="center muted" id="pv-n"></p>', '<span class="grow"></span><button class="btn" data-close>Close</button><button class="btn primary" id="pv-ex">' + Icons.svg('download', 16) + '<span>Export</span></button>', 'xl');
    function show() { var k = Math.min(1, 1400 / Math.max(d.w, d.h)); m.querySelector('#pv-img').src = Core.renderToCanvas(i, k).toDataURL(); m.querySelector('#pv-n').textContent = 'Page ' + (i + 1) + ' of ' + d.pages.length + ' · ' + d.w + ' × ' + d.h + ' px'; $$('.pv-nav', m).forEach(function (b) { b.style.visibility = d.pages.length > 1 ? 'visible' : 'hidden'; }); }
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-pv]'); if (b) { i = (i + +b.dataset.pv + d.pages.length) % d.pages.length; show(); } });
    m.querySelector('#pv-ex').onclick = function () { m.close(); exportModal(); }; show();
  }
  function helpModal() {
    var K = [['Ctrl + N / O / S', 'New · Open · Save project'], ['Ctrl + E · Ctrl + P', 'Export · Print'], ['Ctrl + Z · Ctrl + Y', 'Undo · Redo'], ['Ctrl + C / X / V', 'Copy · Cut · Paste (paste images from clipboard too)'], ['Ctrl + D', 'Duplicate'], ['Ctrl + A', 'Select all'], ['Delete / Backspace', 'Delete selection'], ['Arrows (+Shift)', 'Nudge 1 px (10 px)'], ['[ · ]', 'Send backward · Bring forward'], ['Ctrl + [ · Ctrl + ]', 'Send to back · Bring to front'], ['Double-click photo', 'Crop mode: drag to pan, wheel to zoom'], ['Double-click text', 'Edit text in place'], ['Enter · Esc', 'Crop selected frame · Exit / deselect'], ['Ctrl + wheel · Space + drag', 'Zoom · Pan the workspace'], ['+ / − / 0', 'Zoom in · out · fit'], ['V · H · P · T · G', 'Select · Pan · Freehand · Text · Grid'], ['Shift while resizing', 'Toggle keep ratio'], ['Shift while rotating', 'Snap to 15°'], ['Alt while moving', 'Disable smart guides'], ['F5', 'Preview']];
    modal('Shortcuts &amp; help', '<table class="keys">' + K.map(function (k) { return '<tr><td><kbd>' + k[0] + '</kbd></td><td>' + k[1] + '</td></tr>'; }).join('') + '</table><p class="muted">Touch: drag to move, pinch to zoom the view, pinch a photo in crop mode to zoom and rotate it.</p><p class="credit-line">Design and developed by <b>Mr.Busy</b> (Sufian Amjad) · <a href="https://github.com/mrbusy1/Image-Shape-Layout-Creator" data-ext>GitHub repo</a> · <a href="https://mrbusy.me/" data-ext>mrbusy.me</a> · <a href="https://ai-1.art/" data-ext>ai-1.art</a></p>', '', 'md');
  }
  function pickImageFor(frameId) {
    var ids = Object.keys(Core.assets);
    var m = modal('Choose an image', '<div class="lib pick">' + ids.map(function (k) { return '<div class="lib-i" data-pick="' + k + '"><img src="' + Core.assets[k].src + '" alt=""><span>' + esc(Core.assets[k].name) + '</span></div>'; }).join('') + '<div class="lib-i add" data-pick-up>' + Icons.svg('upload', 24) + '<span>Upload new</span></div></div>', '', 'md');
    m.addEventListener('click', function (e) {
      var p = e.target.closest('[data-pick]'); if (p) { m.close(); App.placeAsset(p.dataset.pick, Core.find(frameId)); return; }
      if (e.target.closest('[data-pick-up]')) { m.close(); filePick(function (list) { if (list[0]) App.placeAsset(list[0].id, Core.find(frameId)); }); }
    });
  }
  function customModal(kind, editing) {
    var o = editing ? Editor.selected()[0] : null, c = o && o.custom;
    var sample = kind === 'path' ? (c && c.d) || 'M50 0 L61 35 L98 35 L68 57 L79 91 L50 70 L21 91 L32 57 L2 35 L39 35 Z' : (c && c.pts && !c.smooth ? c.pts.map(function (p) { return Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100); }).join(' ') : '50,0 100,38 82,100 18,100 0,38');
    var m = modal(kind === 'path' ? 'Custom shape — SVG path' : 'Custom shape — polygon points',
      '<p class="muted">' + (kind === 'path' ? 'Paste the <code>d</code> attribute of any SVG path. It is scaled to fit the frame automatically.' : 'Enter x,y pairs separated by spaces (any scale). Example: <code>0,0 100,0 50,100</code>') + '</p><textarea id="cs-in" rows="5" spellcheck="false">' + esc(sample) + '</textarea><div class="cs-prev"><canvas id="cs-cv" width="200" height="200"></canvas></div><p id="cs-err" class="err"></p>',
      '<span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn primary" id="cs-go">' + (editing ? 'Update shape' : 'Insert shape') + '</button>', 'md');
    var inp = m.querySelector('#cs-in'), cv = m.querySelector('#cs-cv');
    function parse() {
      var v = inp.value.trim(), err = '';
      if (kind === 'path') { var b = Shapes.measureSvgPath(v); if (!b) return { err: 'Could not read that path.' }; return { custom: { kind: 'path', d: v, bbox: b }, ratio: b.w / b.h }; }
      var nums = v.split(/[\s,;]+/).filter(Boolean).map(Number); if (nums.some(isNaN) || nums.length < 6 || nums.length % 2) return { err: 'Need at least 3 x,y pairs.' };
      var pts = []; for (var i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]); var n = Shapes.normalisePoints(pts); return { custom: { kind: 'poly', pts: n.pts }, ratio: n.ratio };
    }
    function draw() { var r = parse(), x = cv.getContext('2d'); x.clearRect(0, 0, 200, 200); m.querySelector('#cs-err').textContent = r.err || ''; if (r.err) return; var w = r.ratio >= 1 ? 180 : 180 * r.ratio, h = r.ratio >= 1 ? 180 / r.ratio : 180; x.save(); x.translate((200 - w) / 2, (200 - h) / 2); x.fillStyle = '#8b5cf6'; x.fill(Shapes.path({ shape: 'custom', custom: r.custom, w: w, h: h })); x.restore(); }
    inp.oninput = draw; draw();
    m.querySelector('#cs-go').onclick = function () {
      var r = parse(); if (r.err) return;
      if (editing && o) { Core.commit(); o.shape = 'custom'; o.custom = r.custom; App.changed(); }
      else { var d = Core.doc, s = Math.min(d.w, d.h) * 0.5, w = r.ratio >= 1 ? s : s * r.ratio, h = r.ratio >= 1 ? s / r.ratio : s, ce = Editor.center(); App.addObject(Core.make(st.addAs, { shape: 'custom', custom: r.custom, w: w, h: h, x: ce[0] - w / 2, y: ce[1] - h / 2, name: 'Custom ' + (st.addAs === 'frame' ? 'frame' : 'shape') })); }
      m.close();
    };
  }

  // ---------- context menu ----------
  function contextMenu(x, y, onObj) {
    var m = $('#ctx-menu'), o = Editor.selected()[0];
    var items = onObj ? [['dup', 'Duplicate', 'Ctrl+D'], ['copy', 'Copy', 'Ctrl+C'], ['cut', 'Cut', 'Ctrl+X'], ['paste', 'Paste', 'Ctrl+V'], '-', ['layer:front', 'Bring to front'], ['layer:forward', 'Bring forward'], ['layer:backward', 'Send backward'], ['layer:back', 'Send to back'], '-']
      .concat(o && o.type === 'frame' ? [['img', o.img ? 'Replace image…' : 'Choose image…'], o.img ? ['cropm', 'Crop / reposition', 'Enter'] : null, o.img ? ['crop:fit', 'Fit image'] : null, o.img ? ['crop:fill', 'Fill frame'] : null, '-'] : [])
      .concat([['lock', o && o.locked ? 'Unlock' : 'Lock'], ['hide', 'Hide'], ['del', 'Delete', 'Del']]) : [['paste', 'Paste', 'Ctrl+V'], ['selectall', 'Select all', 'Ctrl+A'], '-', ['addtext', 'Add text'], ['addframe', 'Add image frame'], ['browse', 'Upload images…'], '-', ['grid', 'Toggle grid', 'G'], ['fit', 'Fit to screen', '0']];
    m.innerHTML = items.filter(Boolean).map(function (i) { return i === '-' ? '<hr>' : '<button data-cm="' + i[0] + '"><span>' + i[1] + '</span>' + (i[2] ? '<kbd>' + i[2] + '</kbd>' : '') + '</button>'; }).join('');
    m.hidden = false; var r = m.getBoundingClientRect(); m.style.left = Math.min(x, innerWidth - r.width - 8) + 'px'; m.style.top = Math.min(y, innerHeight - r.height - 8) + 'px';
  }
  function onContext(e) {
    var b = e.target.closest('[data-cm]'); $('#ctx-menu').hidden = true; if (!b) return; var a = b.dataset.cm.split(':');
    ({ dup: App.dup, copy: App.copy, cut: App.cut, paste: App.paste, del: App.del, selectall: App.selectAll, addtext: function () { App.addText('heading'); }, addframe: function () { App.addShape('rectangle', 'frame'); }, browse: function () { $('#file-in').click(); },
      grid: function () { Core.doc.grid.show = !Core.doc.grid.show; Editor.redraw(); syncToolbar(); }, fit: Editor.fit, lock: function () { App.toggle('locked'); }, hide: function () { App.toggle('hidden'); }, img: function () { pickImageFor(Editor.sel[0]); }, cropm: function () { Editor.startCrop(Editor.sel[0]); },
      layer: function () { App.layer(a[1]); }, crop: function () { App.crop(a[1]); } })[a[0]]();
  }

  // ---------- keyboard ----------
  function onKey(e) {
    if (Editor.isTyping() || $('.modal-bg')) return;
    var c = e.ctrlKey || e.metaKey, k = e.key, desk = !!window.desktop;
    if (c && !desk && ({ z: 1, y: 1, s: 1, o: 1, n: 1, e: 1, p: 1, i: 1 })[k.toLowerCase()]) { e.preventDefault(); menu({ z: e.shiftKey ? 'redo' : 'undo', y: 'redo', s: e.shiftKey ? 'saveas' : 'save', o: 'open', n: 'new', e: 'export', p: 'print', i: 'import' }[k.toLowerCase()]); return; }
    if (c && k.toLowerCase() === 'z' && e.shiftKey && desk) { e.preventDefault(); App.redo(); return; }
    if (c && k.toLowerCase() === 'd') { e.preventDefault(); App.dup(); return; }
    if (c && k.toLowerCase() === 'a') { e.preventDefault(); App.selectAll(); return; }
    if (c && k === ']') { e.preventDefault(); App.layer('front'); return; } if (c && k === '[') { e.preventDefault(); App.layer('back'); return; }
    if (c) return;
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); App.del(); return; }
    if (k.indexOf('Arrow') === 0) { e.preventDefault(); var s = e.shiftKey ? 10 : 1; if (Editor.cropId) { App.crop({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[k]); return; } App.nudge(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0); return; }
    if (k === 'Escape') { if (Editor.cropId) Editor.endCrop(); else if (Editor.mode !== 'select') Editor.setMode('select'); else Editor.setSel([]); $('#ctx-menu').hidden = true; return; }
    if (k === 'Enter') { if (Editor.cropId) Editor.endCrop(); else { var o = Editor.selected()[0]; if (o && o.type === 'frame') Editor.startCrop(o.id); } return; }
    if (k === '[') App.layer('backward'); else if (k === ']') App.layer('forward');
    else if (k === '+' || k === '=') Editor.zoomTo(Editor.zoom * 1.2); else if (k === '-') Editor.zoomTo(Editor.zoom / 1.2); else if (k === '0') Editor.fit();
    else if (k === 'v' || k === 'V') Editor.setMode('select'); else if (k === 'h' || k === 'H') Editor.setMode('hand'); else if (k === 'p' || k === 'P') Editor.setMode('draw');
    else if (k === 't' || k === 'T') App.addText('heading'); else if (k === 'g' || k === 'G') { Core.doc.grid.show = !Core.doc.grid.show; Editor.redraw(); syncToolbar(); }
    else if (k === 'F5') { e.preventDefault(); previewModal(); } else if (k === 'F1') { e.preventDefault(); helpModal(); }
  }
  function menu(a) {
    if (a === 'new') { newProjectModal(); return; }
    if (Editor.isTyping() && (a === 'undo' || a === 'redo')) { document.execCommand(a); return; }
    var M = { new: function () { App.newDesign(true); }, open: App.open, save: function () { App.save(); }, saveas: function () { App.save(true); }, import: function () { $('#file-in').click(); }, export: exportModal, print: printModal, undo: App.undo, redo: App.redo,
      zoomin: function () { Editor.zoomTo(Editor.zoom * 1.2); }, zoomout: function () { Editor.zoomTo(Editor.zoom / 1.2); }, zoomfit: Editor.fit, preview: previewModal, help: helpModal };
    if (M[a] && !$('.modal-bg')) M[a]();
  }

  // ---------- misc ----------
  function toast(msg, type, action) {
    var t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button>' + esc(action.label) + '</button>' : '');
    if (action) t.querySelector('button').onclick = function () { action.fn(); t.remove(); };
    $('#toasts').appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, action ? 9000 : 2600);
  }
  function filePick(cb) { var fi = $('#file-in'); fi.onchange = function () { Upload.handleFiles(fi.files, function (l) { fi.value = ''; fi.onchange = defaultFileChange; cb && cb(l); }); }; fi.click(); }
  function defaultFileChange() { var fi = $('#file-in'); Upload.handleFiles(fi.files, function (list) { fi.value = ''; var s = Editor.selected()[0]; if (list.length === 1 && s && s.type === 'frame') App.placeAsset(list[0].id, s); else if (list.length && st.tab === 'background') { App.setPage(function (p) { p.bg.type = 'image'; p.bg.assetId = list[0].id; }); } }); }
  function openExt(url) { if (window.desktop) window.desktop.openExternal(url); else window.open(url, '_blank', 'noopener'); }
  function applyTheme() { document.documentElement.dataset.theme = st.theme; var b = $('[data-act="theme"]'); if (b) b.innerHTML = Icons.svg(st.theme === 'dark' ? 'sun' : 'moon', 18); Editor.redraw(); }
  var refreshAllT;
  function refreshAll() { refreshProps(true); syncToolbar(); refreshLayers(); refreshPages(); if (st.tab === 'background' || st.tab === 'border' || st.tab === 'canvas') syncDrawer(); App.autosave(); }
  function dirty() { refreshPages(); App.autosave(); syncToolbar(); }

  // ---------- GitHub star / share ----------
  var GH = { repo: 'mrbusy1/Image-Shape-Layout-Creator', url: 'https://github.com/mrbusy1/Image-Shape-Layout-Creator', profile: 'https://github.com/mrbusy1' };
  var GH_MSG = 'Image Shape & Layout Creator — offline photo grid, collage & layout designer by Mr.Busy';
  function fmtStars(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n); }
  function loadStars() {
    var el = $('#gh-stars');
    if (!el || !window.desktop || !window.desktop.ghStars) return;
    Promise.resolve(window.desktop.ghStars()).then(function (n) {
      if (typeof n === 'number' && isFinite(n) && n >= 0) { el.textContent = fmtStars(n); el.title = n + ' stars on GitHub'; }
    }).catch(function () { /* offline or rate-limited — the Star button still works */ });
  }
  function copyText(txt, ok) {
    var done = function () { toast(ok || 'Link copied to clipboard'); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done, function () { legacyCopy(txt, done); }); }
    else legacyCopy(txt, done);
  }
  function legacyCopy(txt, done) {
    var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy') ? done() : toast('Copy failed — select the link and copy manually', 'warn'); }
    catch (e) { toast('Copy failed — select the link and copy manually', 'warn'); }
    ta.remove();
  }
  function shareModal() {
    var u = GH.url, msg = GH_MSG;
    var targets = {
      star: u,
      x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(msg) + '&url=' + encodeURIComponent(u),
      fb: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u),
      wa: 'https://wa.me/?text=' + encodeURIComponent(msg + ' ' + u),
      tg: 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(msg),
      li: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u)
    };
    var m = modal('Share &amp; star on GitHub',
      '<p class="muted">If this app saves you time, a star helps others find it. No account needed to share.</p>' +
      '<div class="share-row"><button class="btn primary" data-s="star">' + Icons.svg('star', 14) + ' Star the repo</button><button class="btn" data-s="copy">' + Icons.svg('copy', 14) + ' Copy link</button></div>' +
      '<div class="share-row"><button class="btn" data-s="x">Post on X</button><button class="btn" data-s="fb">Facebook</button><button class="btn" data-s="wa">WhatsApp</button><button class="btn" data-s="tg">Telegram</button><button class="btn" data-s="li">LinkedIn</button><button class="btn" data-s="mail">Email</button></div>' +
      '<div class="share-url"><input type="text" id="sh-url" readonly value="' + esc(u) + '"><button class="btn" data-s="copy2">Copy</button></div>' +
      '<p class="share-note credit-line">By <b>Mr.Busy</b> · <a href="' + GH.profile + '" data-ext>github.com/mrbusy1</a> · <a href="https://mrbusy.me/" data-ext>mrbusy.me</a></p>',
      '<span class="grow"></span><span id="sh-stars" class="muted"></span><button class="btn" data-close>Close</button>', 'sm');
    m.querySelector('#sh-url').addEventListener('click', function () { this.select(); });
    $$('.btn[data-s]', m).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = b.dataset.s;
        if (k === 'copy' || k === 'copy2') { copyText(u); return; }
        if (k === 'mail') { openExt('mailto:?subject=' + encodeURIComponent(msg) + '&body=' + encodeURIComponent(msg + '\n' + u)); return; }
        openExt(targets[k]);
        if (k === 'star') m.close();
      });
    });
    var cell = m.querySelector('#sh-stars');
    if (cell && window.desktop && window.desktop.ghStars) Promise.resolve(window.desktop.ghStars()).then(function (n) { if (typeof n === 'number' && n >= 0) cell.textContent = '★ ' + n.toLocaleString() + ' stars'; }).catch(function () {});
  }

  function init() {
    Icons.hydrate(); buildRail(); buildToolbar(); applyTheme(); loadStars();
    Editor.init($('#cv'), $('#stage'));
    Upload.init();
    bindInputs($('#props-body')); bindInputs($('#drawer-body')); bindInputs($('#topbar'));
    document.addEventListener('click', onClick);
    $('#ctx-menu').addEventListener('click', onContext);
    document.addEventListener('pointerdown', function (e) { if (!e.target.closest('#ctx-menu')) $('#ctx-menu').hidden = true; });
    document.addEventListener('keydown', onKey);
    document.addEventListener('copy', function (e) { if (Editor.isTyping() || !Editor.sel.length) return; e.preventDefault(); App.copy(); });
    document.addEventListener('cut', function (e) { if (Editor.isTyping() || !Editor.sel.length) return; e.preventDefault(); App.cut(); });
    $('#file-in').onchange = defaultFileChange;
    $('#folder-in').onchange = function () { var fs = Array.prototype.filter.call(this.files, function (f) { return /\.(jpe?g|png|webp|gif|bmp|svg|avif)$/i.test(f.name); }); var me = this; if (!fs.length) { toast('No images found in that folder', 'warn'); return; } Upload.handleFiles(fs, function () { me.value = ''; }); };
    $('#proj-in').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { App.loadProject(r.result); }; r.readAsText(f); this.value = ''; };
    $('#doc-name').addEventListener('change', function () { Core.doc.name = this.value || 'Untitled design'; App.autosave(); });
    document.addEventListener('dblclick', function (e) { var n = e.target.closest('.ly-n'); if (!n) return; var o = Core.find(n.parentNode.dataset.ly); if (!o || o.type === 'text') return; n.contentEditable = 'true'; n.focus(); document.execCommand('selectAll', false, null); n.onblur = function () { n.contentEditable = 'false'; Core.commit(); o.name = n.textContent.trim() || o.name; App.changed(); }; n.onkeydown = function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); n.blur(); } }; });
    Core.on(function (w) { if (w === 'assets') { thumbCache = {}; if (['upload', 'background', 'shapes'].indexOf(st.tab) >= 0) renderDrawer(); } if (w === 'doc') { renderDrawer(); refreshAll(); } if (w === 'history') syncToolbar(); });
    if (window.desktop) { window.desktop.onMenu(menu); window.desktop.onProjectOpened(function (r) { App.loadProject(r.data, r.path); }); }
    window.addEventListener('beforeunload', function () { try { var data = Core.serialise(); if (!window.desktop) localStorage.setItem('islc-autosave', data); } catch (e) {} });
    if (innerWidth < 900) document.body.classList.add('drawer-closed');
    showTab(st.tab); refreshProps(); syncToolbar(); refreshPages();
    App.restoreAutosave().then(function (had) { if (!had && st.startup && !Core.objs().length) newProjectModal(); });
  }

  return {
    init: init, toast: toast, confirm: confirm, refreshProps: refreshProps, refreshLayers: refreshLayers, refreshAll: refreshAll, dirty: dirty,
    selectionChanged: function () { refreshProps(); refreshLayers(); syncToolbar(); document.body.classList.toggle('props-open', Editor.sel.length > 0); }, zoomChanged: function (z) { var el = $('#zoom-val'); if (el) el.textContent = Math.round(z * 100) + '%'; },
    modeChanged: function () { syncToolbar(); }, contextMenu: contextMenu, editTextInline: editTextInline, pickImageFor: pickImageFor,
    pickProjectFile: function () { $('#proj-in').click(); }, newProjectModal: function () { newProjectModal(); },
    keepRatio: function () { return st.keepRatio; }, reshapeMode: function () { return st.reshape; }, autoFillOn: function () { return st.autofill; },
    layoutStyle: function () { return { gap: st.gap, margin: st.margin, radius: st.radius, strokeW: st.strokeW, stroke: st.stroke, shape: st.layoutShape || '' }; }
  };
})();
document.addEventListener('DOMContentLoaded', UI.init);
