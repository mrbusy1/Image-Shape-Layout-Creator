/* App — every user action on the document goes through here (undoable). */
var App = (function () {
  var projectPath = null, unsaved = false;
  function changed() { unsaved = true; Editor.redraw(); UI.refreshAll(); }

  function addObject(o, keepSel) { Core.commit(); Core.objs().push(o); if (!keepSel) Editor.setSel([o.id]); changed(); return o; }

  function defaultSize(ratio) { var d = Core.doc, s = Math.min(d.w, d.h) * 0.45; return ratio >= 1 ? [s, s / ratio] : [s * ratio, s]; }

  function addShape(shape, as, extra) {
    var d = Core.doc, sq = Shapes.isSquare(shape) || ['star', 'star-4', 'star-6', 'heart', 'hexagon', 'pentagon', 'octagon', 'heptagon', 'flower', 'badge', 'burst', 'seal', 'frame-ring'].indexOf(shape) >= 0;
    var sz = defaultSize(sq ? 1 : shape === 'oval' || shape === 'rectangle' || shape === 'ticket' ? 1.4 : 1), c = Editor.center();
    var o = Core.make(as || 'frame', Object.assign({ shape: shape, w: sz[0], h: sz[1], x: c[0] - sz[0] / 2, y: c[1] - sz[1] / 2 }, extra || {}));
    if (o.x < 0 || o.x + o.w > d.w) o.x = (d.w - o.w) / 2; if (o.y < 0 || o.y + o.h > d.h) o.y = (d.h - o.h) / 2;
    var s = Editor.selected()[0];
    // Selecting a shape while a frame is selected re-shapes that frame instead (keeps its image)
    if (s && s.type === (as || 'frame') && UI.reshapeMode()) { Core.commit(); s.shape = shape; if (extra && extra.custom) s.custom = extra.custom; if (sq && s.w !== s.h) { var m = Math.min(s.w, s.h); s.x += (s.w - m) / 2; s.y += (s.h - m) / 2; s.w = s.h = m; } s.name = Shapes.defs[shape].label + (s.type === 'frame' ? ' frame' : ''); changed(); return s; }
    return addObject(o);
  }
  function addShapeAt(shape, p, as) { var o = addShape(shape, as); o.x = p[0] - o.w / 2; o.y = p[1] - o.h / 2; changed(); }

  function addText(preset) {
    var d = Core.doc, c = Editor.center(), base = { heading: { text: 'Add a heading', size: Math.round(d.w / 12), weight: 800 }, sub: { text: 'Add a subheading', size: Math.round(d.w / 22), weight: 600 }, body: { text: 'Add a little bit of body text', size: Math.round(d.w / 36), weight: 400 }, label: { text: 'LABEL', size: Math.round(d.w / 30), weight: 700, ls: 6, color: '#ffffff', bgFill: '#111827' } }[preset || 'heading'];
    var w = d.w * 0.7, o = Core.make('text', Object.assign({ w: w, x: c[0] - w / 2, y: c[1] - 40, align: 'center' }, base)); o.y = c[1] - o.h / 2;
    return addObject(o);
  }

  function placeAsset(aid, frame, p) {
    var a = Core.assets[aid]; if (!a) return;
    if (frame && frame.type === 'frame') { Core.commit(); frame.img = aid; frame.crop = Object.assign({}, Core.CROP); Core.cropFit(frame, 'fill'); Editor.setSel([frame.id]); changed(); return; }
    var d = Core.doc, r = a.w / a.h, s = Math.min(d.w, d.h) * 0.6, w = r >= 1 ? s : s * r, h = r >= 1 ? s / r : s, c = p || Editor.center();
    var o = Core.make('frame', { shape: 'rectangle', img: aid, w: w, h: h, x: c[0] - w / 2, y: c[1] - h / 2, name: a.name });
    Core.cropFit(o, 'fill'); addObject(o);
  }

  function autoFill(ids, overwrite) {
    ids = ids || Object.keys(Core.assets);
    if (!ids.length) { UI.toast('Upload some images first', 'warn'); return; }
    var frames = Core.objs().filter(function (o) { return o.type === 'frame' && (overwrite || !o.img); });
    if (!frames.length) { var g = Layouts.groups.filter(function (g) { return g.n === Math.min(ids.length, 12); })[0]; if (g) { applyLayout(g.items[0].id, { fill: ids }); return; } }
    Core.commit(); frames.forEach(function (f, i) { if (i < ids.length || overwrite) { f.img = ids[i % ids.length]; f.crop = Object.assign({}, Core.CROP); Core.cropFit(f, 'fill'); } }); changed();
  }

  function frameStyle() { return UI.layoutStyle(); } // {gap, margin, radius, strokeW, stroke, shape}

  function buildCells(cells, opts) {
    var d = Core.doc, st = Object.assign(frameStyle(), opts || {});
    var rects = Layouts.place(cells, d.w, d.h, st.gap, st.margin);
    var old = Core.objs().filter(function (o) { return o.type === 'frame'; }).map(function (o) { return o.img; }).filter(Boolean);
    var fill = st.fill || old;
    Core.commit();
    Core.page().objects = Core.objs().filter(function (o) { return o.type !== 'frame'; });
    var made = rects.map(function (r, i) {
      var o = Core.make('frame', { shape: (r.shape === 'custom' ? 'custom' : st.shape || r.shape || 'rectangle'), custom: r.custom, rot: r.rot || 0, radius: st.radius, strokeW: st.strokeW, stroke: st.stroke, x: r.x, y: r.y, w: r.w, h: r.h, name: 'Cell ' + (i + 1) });
      if (r.shape === 'rounded' && !st.radius) o.radius = 0;
      if (fill[i]) { o.img = fill[i]; Core.cropFit(o, 'fill'); }
      return o;
    });
    Core.page().objects = made.concat(Core.objs()); // frames under text/shapes
    Editor.setSel([]); changed();
  }
  function applyLayout(id, opts) { var L = Layouts.findLayout(id); if (L) { buildCells(L.cells, opts); UI.toast(L.name + ' layout applied'); } }
  function applyGrid(g) {
    var cells = Layouts.grid(g.rows, g.cols).map(function (c, i) { var r = Math.floor(i / g.cols), k = i % g.cols; return Object.assign(c, { skip: g.checker && (r + k) % 2 === 1, sq: !!g.squareCells, shape: g.shape2 && (r + k) % 2 === 1 ? g.shape2 : g.shape }); }).filter(function (c) { return !c.skip; });
    buildCells(cells, { gap: g.gap, margin: g.margin, radius: g.radius, strokeW: g.strokeW, stroke: g.stroke, shape: '' });
    if (g.scatter || g.shadow) { Core.objs().forEach(function (o, i) { if (o.type !== 'frame') return; if (g.scatter) o.rot = Math.round((((i * 7919) % 100) / 100 * 2 - 1) * g.scatter); if (g.shadow) o.shadow = { on: true, color: 'rgba(0,0,0,0.3)', blur: g.shadow, x: 0, y: Math.round(g.shadow / 3) }; }); Editor.redraw(); }
    UI.toast(g.rows + ' × ' + g.cols + ' grid created');
  }
  function shuffle() { var fr = Core.objs().filter(function (o) { return o.type === 'frame' && o.img; }); if (fr.length < 2) { UI.toast('Need at least 2 photos in frames', 'warn'); return; } Core.commit(); var imgs = fr.map(function (o) { return o.img; }); for (var i = imgs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = imgs[i]; imgs[i] = imgs[j]; imgs[j] = t; } fr.forEach(function (o, i) { o.img = imgs[i]; o.crop = Object.assign({}, Core.CROP); Core.cropFit(o, 'fill'); }); changed(); }
  function onePerPage() {
    var ids = Object.keys(Core.assets); if (!ids.length) { UI.toast('Upload some images first', 'warn'); return; }
    Core.commit(); var d = Core.doc, base = JSON.parse(JSON.stringify(Core.page())), st = UI.layoutStyle();
    var frames = base.objects.filter(function (o) { return o.type === 'frame'; });
    d.pages = ids.map(function (id) { var p = JSON.parse(JSON.stringify(base)); p.id = Core.uid('p'); p.objects.forEach(function (o) { o.id = Core.uid(); }); var f = p.objects.filter(function (o) { return o.type === 'frame'; })[0];
      if (!f) { f = Core.make('frame', { shape: 'rectangle', x: st.margin, y: st.margin, w: d.w - 2 * st.margin, h: d.h - 2 * st.margin }); p.objects.unshift(f); } f.img = id; f.crop = Object.assign({}, Core.CROP); Core.cropFit(f, 'fill'); return p; });
    d.cur = 0; Editor.setSel([]); changed(); UI.toast(ids.length + ' pages created, one photo each');
  }
  function addCombo(k) {
    var d = Core.doc, c = Editor.center(), W = d.w, s = W / 1080, objs = [];
    var T = function (p) { return Core.make('text', Object.assign({ w: W * 0.7, x: c[0] - W * 0.35, align: 'center' }, p)); };
    if (k === 'title') { objs = [T({ text: 'BIG TITLE', size: 110 * s, weight: 900, y: c[1] - 90 * s, ls: 4 }), T({ text: 'with a short subtitle line', size: 40 * s, weight: 400, y: c[1] + 50 * s, color: '#6b7280' })]; }
    if (k === 'quote') { objs = [T({ text: '“Your favourite quote goes right here.”', size: 64 * s, font: 'Georgia', italic: true, y: c[1] - 80 * s, lh: 1.3 }), T({ text: '— AUTHOR NAME', size: 30 * s, weight: 700, ls: 4, y: c[1] + 110 * s, color: '#6b7280' })]; }
    if (k === 'cta') { objs = [Core.make('shape', { shape: 'half-round', w: 380 * s, h: 100 * s, x: c[0] - 190 * s, y: c[1] - 50 * s, fill: '#7c3aed' }), T({ text: 'SHOP NOW', size: 40 * s, weight: 800, color: '#ffffff', ls: 3, w: 380 * s, x: c[0] - 190 * s, y: c[1] - 24 * s })]; }
    if (k === 'price') { objs = [Core.make('shape', { shape: 'burst', w: 300 * s, h: 300 * s, x: c[0] - 150 * s, y: c[1] - 150 * s, fill: '#facc15' }), T({ text: '$29', size: 100 * s, weight: 900, color: '#111827', w: 300 * s, x: c[0] - 150 * s, y: c[1] - 60 * s })]; }
    if (k === 'date') { objs = [T({ text: '12', size: 160 * s, weight: 900, y: c[1] - 130 * s }), T({ text: 'DECEMBER 2026', size: 36 * s, weight: 600, ls: 8, y: c[1] + 70 * s, color: '#6b7280' })]; }
    if (k === 'caption') { objs = [T({ text: 'Photo caption · Lahore, 2026', size: 30 * s, weight: 500, y: c[1], color: '#4b5563', italic: true })]; }
    if (k === 'sale') { objs = [T({ text: 'SALE', size: 200 * s, weight: 900, y: c[1] - 140 * s, color: '#dc2626', ls: 6 }), T({ text: 'UP TO 50% OFF', size: 46 * s, weight: 700, ls: 6, y: c[1] + 90 * s })]; }
    if (k === 'handle') { objs = [T({ text: '@yourhandle', size: 40 * s, weight: 600, y: c[1], color: '#111827', bgFill: '#ffffff', bgPad: 18 * s })]; }
    if (!objs.length) return; Core.commit(); objs.forEach(function (o) { if (o.type === 'text') Core.measureText(o); Core.objs().push(o); }); Editor.setSel(objs.map(function (o) { return o.id; })); changed();
  }
  function addElement(k) {
    var d = Core.doc, c = Editor.center(), s = Math.min(d.w, d.h) / 1080, o, extra = [];
    var line = function (h, dash) { return Core.make('shape', { shape: 'line', w: 600 * s, h: h * s, x: c[0] - 300 * s, y: c[1] - h * s / 2, fill: '#111827', name: dash ? 'Dashed line' : 'Line' }); };
    if (k === 'line') o = line(4); else if (k === 'thickline') o = line(16);
    else if (k === 'dashline') { o = Core.make('shape', { shape: 'line', w: 600 * s, h: 10 * s, x: c[0] - 300 * s, y: c[1] - 5 * s, fill: '', strokeW: 5 * s, stroke: '#111827', dash: 'dashed', name: 'Dashed line' }); }
    else if (k === 'arrow') o = Core.make('shape', { shape: 'arrow', w: 300 * s, h: 140 * s, x: c[0] - 150 * s, y: c[1] - 70 * s, fill: '#111827' });
    else if (k === 'darrow') o = Core.make('shape', { shape: 'double-arrow', w: 360 * s, h: 130 * s, x: c[0] - 180 * s, y: c[1] - 65 * s, fill: '#111827' });
    else if (k === 'divider') { o = Core.make('text', { text: '— ✦ —', size: 60 * s, w: 400 * s, x: c[0] - 200 * s, y: c[1] - 36 * s, align: 'center', color: '#6b7280' }); }
    else if (k.indexOf('badge-') === 0) {
      var map = { 'badge-new': ['seal', '#ef4444', 'NEW'], 'badge-sale': ['burst', '#facc15', 'SALE'], 'badge-pct': ['circle', '#111827', '-30%'], 'badge-star': ['star', '#f59e0b', ''], 'badge-best': ['badge', '#7c3aed', 'BEST'], 'badge-free': ['ribbon', '#22c55e', 'FREE'] }[k];
      var w = (map[0] === 'ribbon' ? 360 : 240) * s, h = (map[0] === 'ribbon' ? 120 : 240) * s;
      o = Core.make('shape', { shape: map[0], w: w, h: h, x: c[0] - w / 2, y: c[1] - h / 2, fill: map[1] });
      if (map[2]) { var t = Core.make('text', { text: map[2], size: 56 * s, weight: 900, color: map[1] === '#facc15' ? '#111827' : '#ffffff', align: 'center', w: w, x: c[0] - w / 2 }); t.y = c[1] - t.h / 2; extra.push(t); }
    }
    if (!o) return; Core.commit(); Core.objs().push(o); extra.forEach(function (x) { Core.objs().push(x); }); Editor.setSel([o.id].concat(extra.map(function (x) { return x.id; }))); changed();
  }
  function newProject(w, h, presetId, unit, dpi, keepLib) {
    if (!keepLib) Object.keys(Core.assets).forEach(function (id) { Core.removeAsset(id); });
    Core.doc = Core.newDoc(w, h, presetId); Core.doc.unit = unit || 'px'; Core.doc.dpi = dpi || 300; Core.clearHistory(); projectPath = null; unsaved = false;
    Editor.setSel([]); Editor.fit(); Core.emit('doc'); Core.emit('assets'); changed(); UI.toast('New project · ' + w + ' × ' + h + ' px');
  }

  function applyTemplate(id) {
    var t = Layouts.templates.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var p = Layouts.preset(t.preset); Core.commit();
    var d = Core.doc; d.w = p.w; d.h = p.h; d.presetId = p.id;
    var res = t.build(p.w, p.h), pg = Core.page();
    pg.bg = Object.assign(pg.bg, { type: 'color', assetId: null }, res.bg);
    pg.border = Object.assign({ w: 0, color: '#111827', radius: 0, style: 'solid', inset: 0 }, res.border || {});
    var imgs = Object.keys(Core.assets), k = 0;
    pg.objects = res.objects.map(function (o) { var t2 = o.type; delete o.type; var m = Core.make(t2, o); if (t2 === 'frame' && imgs.length && UI.autoFillOn()) { m.img = imgs[k++ % imgs.length]; Core.cropFit(m, 'fill'); } return m; });
    Editor.setSel([]); Editor.fit(); changed(); UI.toast(t.name + ' template applied');
  }

  // ---------- properties ----------
  function setProp(key, val, opts) {
    var s = Editor.selected(); if (!s.length) return;
    if (!opts || opts.commit !== false) Core.commit();
    s.forEach(function (o) {
      var path = key.split('.'), t = o; for (var i = 0; i < path.length - 1; i++) { if (t[path[i]] == null) t[path[i]] = {}; t = t[path[i]]; }
      if (o.type !== 'text' && ['size', 'font', 'weight', 'text', 'lh', 'ls', 'align', 'color'].indexOf(path[0]) >= 0) return;
      t[path[path.length - 1]] = val;
      if (o.type === 'text' && ['text', 'size', 'font', 'weight', 'lh', 'ls', 'w', 'upper', 'italic'].indexOf(path[0]) >= 0) Core.measureText(o);
      if (key === 'shape' && Shapes.isSquare(val) && o.w !== o.h) { var m = Math.min(o.w, o.h); o.x += (o.w - m) / 2; o.y += (o.h - m) / 2; o.w = o.h = m; }
    });
    unsaved = true; Editor.redraw(); UI.refreshProps(!opts || !opts.full); UI.refreshLayers();
  }
  function setPage(fn) { Core.commit(); fn(Core.page(), Core.doc); changed(); }

  // ---------- crop ----------
  function crop(op, v) {
    var o = Editor.selected()[0]; if (!o || o.type !== 'frame' || !o.img) { UI.toast('Select a frame with an image', 'warn'); return; }
    Core.commit(); var c = o.crop, step = Math.min(o.w, o.h) * 0.05;
    switch (op) {
      case 'zoomin': c.scale *= 1.1; break; case 'zoomout': c.scale /= 1.1; break;
      case 'up': c.oy -= step; break; case 'down': c.oy += step; break; case 'left': c.ox -= step; break; case 'right': c.ox += step; break;
      case 'rotl': c.rot = (c.rot - 90) % 360; break; case 'rotr': c.rot = (c.rot + 90) % 360; break;
      case 'fliph': c.flipH = !c.flipH; break; case 'flipv': c.flipV = !c.flipV; break;
      case 'fit': Core.cropFit(o, 'fit'); break; case 'fill': Core.cropFit(o, 'fill'); break;
      case 'center': c.ox = 0; c.oy = 0; break; case 'reset': o.crop = Object.assign({}, Core.CROP); break;
      case 'scale': c.scale = v; break; case 'rot': c.rot = v; break;
      case 'clear': o.img = null; o.crop = Object.assign({}, Core.CROP); break;
      case 'frameToImage': var a = Core.assets[o.img]; var cx = o.x + o.w / 2, cy = o.y + o.h / 2, r = a.w / a.h; if (r > o.w / o.h) o.h = o.w / r; else o.w = o.h * r; o.x = cx - o.w / 2; o.y = cy - o.h / 2; o.crop = Object.assign({}, Core.CROP); break;
    }
    changed();
  }
  function filtersReset() { setProp('filters', Object.assign({}, Core.FILTERS)); }

  // ---------- object ops ----------
  function del() { var s = Editor.sel; if (!s.length) return; Core.commit(); Core.page().objects = Core.objs().filter(function (o) { return s.indexOf(o.id) < 0 || o.locked; }); Editor.setSel([]); changed(); }
  function dup(offset) {
    var s = Editor.selected(); if (!s.length) return; Core.commit(); var ids = [];
    s.forEach(function (o) { var c = JSON.parse(JSON.stringify(o)); c.id = Core.uid(); c.x += offset == null ? 30 : offset; c.y += offset == null ? 30 : offset; c.locked = false; c.name = o.name + ' copy'; Core.objs().splice(Core.objs().indexOf(o) + 1, 0, c); ids.push(c.id); });
    Editor.setSel(ids); changed();
  }
  function copy() { var s = Editor.selected(); if (s.length) { Core.clipboard = JSON.stringify(s); UI.toast('Copied ' + s.length + ' element' + (s.length > 1 ? 's' : '')); } }
  function cut() { copy(); del(); }
  function paste() { if (!Core.clipboard) return; Core.commit(); var ids = []; JSON.parse(Core.clipboard).forEach(function (o) { o.id = Core.uid(); o.x += 24; o.y += 24; Core.objs().push(o); ids.push(o.id); }); Core.clipboard = JSON.stringify(ids.map(Core.find)); Editor.setSel(ids); changed(); }
  function selectAll() { Editor.setSel(Core.objs().filter(function (o) { return !o.hidden; }).map(function (o) { return o.id; })); }
  function nudge(dx, dy) { var s = Editor.selected().filter(function (o) { return !o.locked; }); if (!s.length) return; Core.commit(); s.forEach(function (o) { o.x += dx; o.y += dy; }); changed(); }
  function toggle(key) { var s = Editor.selected(); if (!s.length) return; Core.commit(); var v = !s[0][key]; s.forEach(function (o) { o[key] = v; }); changed(); }
  function flipObj(axis) {
    var s = Editor.selected(); if (!s.length) return; Core.commit();
    s.forEach(function (o) {
      if (o.type === 'frame' && o.img) { if (axis === 'h') o.crop.flipH = !o.crop.flipH; else o.crop.flipV = !o.crop.flipV; }
      if (o.shape === 'custom' && o.custom && o.custom.pts) o.custom.pts = o.custom.pts.map(function (p) { return axis === 'h' ? [1 - p[0], p[1]] : [p[0], 1 - p[1]]; });
      else if (o.type !== 'text' && !o.img) o.rot = axis === 'h' ? -o.rot : 180 - o.rot;
    });
    changed();
  }

  function layer(op) {
    var arr = Core.objs(), s = Editor.sel; if (!s.length) return; Core.commit();
    var picked = arr.filter(function (o) { return s.indexOf(o.id) >= 0; }), rest = arr.filter(function (o) { return s.indexOf(o.id) < 0; });
    if (op === 'front') Core.page().objects = rest.concat(picked);
    else if (op === 'back') Core.page().objects = picked.concat(rest);
    else {
      var a = arr.slice(), idx = picked.map(function (o) { return a.indexOf(o); });
      if (op === 'forward') { idx.sort(function (x, y) { return y - x; }).forEach(function (i) { if (i < a.length - 1 && s.indexOf(a[i + 1].id) < 0) { var t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }); }
      else { idx.sort(function (x, y) { return x - y; }).forEach(function (i) { if (i > 0 && s.indexOf(a[i - 1].id) < 0) { var t = a[i]; a[i] = a[i - 1]; a[i - 1] = t; } }); }
      Core.page().objects = a;
    }
    changed();
  }
  function moveLayer(id, toIndex) { var a = Core.objs(), o = Core.find(id), i = a.indexOf(o); if (i < 0) return; Core.commit(); a.splice(i, 1); a.splice(Math.max(0, Math.min(a.length, toIndex)), 0, o); changed(); }

  // ---------- align ----------
  function align(how) {
    var s = Editor.selected().filter(function (o) { return !o.locked; }); if (!s.length) return;
    var d = Core.doc, ref = s.length === 1 ? { x: 0, y: 0, w: d.w, h: d.h } : Editor.unionBox(s); Core.commit();
    s.forEach(function (o) {
      var b = Core.aabb(o), dx = 0, dy = 0;
      if (how === 'left') dx = ref.x - b.x; if (how === 'center') dx = ref.x + ref.w / 2 - (b.x + b.w / 2); if (how === 'right') dx = ref.x + ref.w - (b.x + b.w);
      if (how === 'top') dy = ref.y - b.y; if (how === 'middle') dy = ref.y + ref.h / 2 - (b.y + b.h / 2); if (how === 'bottom') dy = ref.y + ref.h - (b.y + b.h);
      o.x += dx; o.y += dy;
    });
    changed();
  }
  function distribute(axis) {
    var s = Editor.selected().filter(function (o) { return !o.locked; }); if (s.length < 3) { UI.toast('Select 3 or more elements to distribute', 'warn'); return; }
    Core.commit(); var k = axis === 'h' ? 'x' : 'y', L = axis === 'h' ? 'w' : 'h';
    var items = s.map(function (o) { return { o: o, b: Core.aabb(o) }; }).sort(function (a, b) { return a.b[k] - b.b[k]; });
    var first = items[0].b, last = items[items.length - 1].b, total = items.reduce(function (t, i) { return t + i.b[L]; }, 0);
    var gap = (last[k] + last[L] - first[k] - total) / (items.length - 1), pos = first[k];
    items.forEach(function (i) { i.o[k] += pos - i.b[k]; pos += i.b[L] + gap; });
    changed();
  }
  function matchSize(dim) { var s = Editor.selected(); if (s.length < 2) return; Core.commit(); s.slice(1).forEach(function (o) { if (dim !== 'h') o.w = s[0].w; if (dim !== 'w') o.h = s[0].h; if (o.type === 'text') Core.measureText(o); }); changed(); }

  // ---------- canvas & pages ----------
  function setCanvas(w, h, presetId, scaleContent) {
    w = Math.max(16, Math.min(20000, Math.round(w))); h = Math.max(16, Math.min(20000, Math.round(h)));
    var d = Core.doc; Core.commit();
    if (scaleContent) { var kx = w / d.w, ky = h / d.h, k = Math.min(kx, ky), ox = (w - d.w * k) / 2, oy = (h - d.h * k) / 2;
      d.pages.forEach(function (p) { p.objects.forEach(function (o) { o.x = o.x * k + ox; o.y = o.y * k + oy; o.w *= k; o.h *= k; if (o.type === 'text') { o.size = Math.max(4, o.size * k); Core.measureText(o); } if (o.crop) { o.crop.ox *= k; o.crop.oy *= k; } o.strokeW = (o.strokeW || 0) * k; }); }); }
    d.w = w; d.h = h; d.presetId = presetId || 'custom'; Editor.fit(); changed();
  }
  function addPage(dupe) { Core.commit(); var d = Core.doc, p = dupe ? JSON.parse(JSON.stringify(Core.page())) : Core.newPage(JSON.parse(JSON.stringify(Core.page().bg))); p.id = Core.uid('p'); if (dupe) p.objects.forEach(function (o) { o.id = Core.uid(); }); d.pages.splice(d.cur + 1, 0, p); d.cur++; Editor.setSel([]); changed(); }
  function delPage(i) { var d = Core.doc; if (d.pages.length < 2) { UI.toast('A design needs at least one page', 'warn'); return; } Core.commit(); d.pages.splice(i, 1); d.cur = Math.min(d.cur, d.pages.length - 1); Editor.setSel([]); changed(); }
  function goPage(i) { Core.doc.cur = i; Editor.setSel([]); Editor.endCrop(); changed(); }
  function movePage(i, dir) { var d = Core.doc, j = i + dir; if (j < 0 || j >= d.pages.length) return; Core.commit(); var t = d.pages[i]; d.pages[i] = d.pages[j]; d.pages[j] = t; d.cur = j; changed(); }

  async function newDesign(confirmFirst) {
    if (confirmFirst && unsaved && !(await UI.confirm('Start a new design? Unsaved changes will be lost.'))) return;
    var p = Core.doc.presetId && Layouts.preset(Core.doc.presetId);
    Core.doc = Core.newDoc(Core.doc.w, Core.doc.h, Core.doc.presetId); Core.clearHistory(); projectPath = null; unsaved = false;
    Editor.setSel([]); Editor.fit(); changed(); UI.toast('New design');
  }
  async function resetDesign() {
    if (!(await UI.confirm('Reset this page? All elements and background on the current page will be cleared (you can undo).'))) return;
    Core.commit(); var p = Core.page(); p.objects = []; p.bg = Core.newPage().bg; p.border = { w: 0, color: '#111827', radius: 0 }; Editor.setSel([]); changed();
  }

  // ---------- files ----------
  async function save(saveAs) {
    var data = Core.serialise();
    if (window.desktop) { var p = await window.desktop.saveProject({ data: data, path: projectPath, saveAs: saveAs }); if (p) { projectPath = p; unsaved = false; Core.doc.name = p.split(/[\\/]/).pop().replace(/\.islc$/, ''); UI.toast('Saved ' + Core.doc.name); UI.refreshAll(); } }
    else { download(new Blob([data], { type: 'application/json' }), (Core.doc.name || 'design') + '.islc'); unsaved = false; }
  }
  async function open() {
    if (window.desktop) { var r = await window.desktop.openProject(); if (r) loadProject(r.data, r.path); }
    else UI.pickProjectFile();
  }
  function loadProject(data, path) {
    try { Core.load(data, function () { projectPath = path || null; unsaved = false; Editor.setSel([]); Editor.fit(); changed(); UI.toast('Project opened'); }); }
    catch (e) { UI.toast('Could not open: ' + e.message, 'error'); }
  }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

  function canvasBlob(c, mime, q) { return new Promise(function (res) { c.toBlob(res, mime, q); }); }
  async function exportImages(o) { // {format, quality, scale, pages:'current'|'all', transparent}
    var mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[o.format], idx = o.pages === 'all' ? Core.doc.pages.map(function (_, i) { return i; }) : [Core.doc.cur];
    var base = (Core.doc.name || 'design').replace(/[^\w\- ]+/g, '').trim() || 'design', files = [];
    var maxSide = Math.max(Core.doc.w, Core.doc.h) * o.scale, area = Core.doc.w * Core.doc.h * o.scale * o.scale;
    if (maxSide > 16384 || area > 180e6) { var k2 = Math.min(16384 / Math.max(Core.doc.w, Core.doc.h), Math.sqrt(180e6 / (Core.doc.w * Core.doc.h))); UI.toast('Too large to export at that size — reduced to ' + Math.round(Core.doc.w * k2) + '×' + Math.round(Core.doc.h * k2) + ' px', 'warn'); o.scale = k2; }
    for (var i = 0; i < idx.length; i++) {
      var pg = Core.doc.pages[idx[i]], saved = pg.bg.type;
      var c = Core.renderToCanvas(idx[i], o.scale, { flatten: o.format === 'jpg' || !o.transparent });
      if (o.format === 'jpg' || (!o.transparent && saved === 'transparent')) { var c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; var x = c2.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(c, 0, 0); c = c2; }
      var blob = await canvasBlob(c, mime, o.quality); files.push({ name: base + (idx.length > 1 ? '-page-' + (idx[i] + 1) : '') + '.' + o.format, blob: blob });
    }
    if (window.desktop) {
      if (files.length === 1) { var r = await window.desktop.saveImage({ name: files[0].name, ext: o.format, buffer: await files[0].blob.arrayBuffer() }); if (r) UI.toast('Exported ' + r.split(/[\\/]/).pop()); }
      else { var list = []; for (var j = 0; j < files.length; j++) list.push({ name: files[j].name, buffer: await files[j].blob.arrayBuffer() }); var f = await window.desktop.saveImagesToFolder(list); if (f) UI.toast('Exported ' + files.length + ' pages'); }
    } else files.forEach(function (f) { download(f.blob, f.name); });
  }
  async function print(pages) {
    var area = document.getElementById('print-area'); area.innerHTML = '';
    var idx = pages === 'all' ? Core.doc.pages.map(function (_, i) { return i; }) : [Core.doc.cur];
    idx.forEach(function (i) { var img = new Image(); img.src = Core.renderToCanvas(i, 1, { flatten: true }).toDataURL('image/png'); var w = document.createElement('div'); w.className = 'print-page'; w.appendChild(img); area.appendChild(w); });
    await new Promise(function (r) { setTimeout(r, 150); });
    if (window.desktop) await window.desktop.print(); else window.print();
    area.innerHTML = '';
  }

  // ---------- autosave ----------
  var asTimer;
  function autosave() { clearTimeout(asTimer); asTimer = setTimeout(function () { try { var data = Core.serialise(); if (window.desktop) window.desktop.autosaveWrite(data); else localStorage.setItem('islc-autosave', data); } catch (e) {} }, 1500); }
  async function restoreAutosave() {
    var data = null; try { data = window.desktop ? await window.desktop.autosaveRead() : localStorage.getItem('islc-autosave'); } catch (e) {}
    if (!data) return false; var d; try { d = JSON.parse(data); } catch (e) { return false; }
    var n = d.doc.pages.reduce(function (t, p) { return t + p.objects.length; }, 0); if (!n) return false;
    UI.toast('Your last session was saved automatically.', 'info', { label: 'Restore', fn: function () { loadProject(data); } });
    return true;
  }

  return {
    addObject: addObject, addShape: addShape, addShapeAt: addShapeAt, addText: addText, placeAsset: placeAsset, autoFill: autoFill,
    applyLayout: applyLayout, applyGrid: applyGrid, shuffle: shuffle, onePerPage: onePerPage, addCombo: addCombo, addElement: addElement, newProject: newProject, applyTemplate: applyTemplate,
    setProp: setProp, setPage: setPage, crop: crop, filtersReset: filtersReset,
    del: del, dup: dup, copy: copy, cut: cut, paste: paste, selectAll: selectAll, nudge: nudge, toggle: toggle, flipObj: flipObj,
    layer: layer, moveLayer: moveLayer, align: align, distribute: distribute, matchSize: matchSize,
    setCanvas: setCanvas, addPage: addPage, delPage: delPage, goPage: goPage, movePage: movePage,
    newDesign: newDesign, resetDesign: resetDesign, save: save, open: open, loadProject: loadProject, exportImages: exportImages, print: print,
    autosave: autosave, restoreAutosave: restoreAutosave, changed: changed,
    undo: function () { Editor.endCrop(); if (Core.undo()) { Editor.setSel(Editor.sel.filter(Core.find)); changed(); } },
    redo: function () { Editor.endCrop(); if (Core.redo()) { Editor.setSel(Editor.sel.filter(Core.find)); changed(); } },
    get unsaved() { return unsaved; }
  };
})();
