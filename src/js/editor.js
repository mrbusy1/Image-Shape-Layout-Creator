/* Editor — interactive workspace: view zoom/pan, selection, move/resize/rotate, smart guides, crop mode, freehand drawing, touch gestures. */
var Editor = (function () {
  var cv, ctx, wrap, dpr = 1, dirty = true;
  var view = { zoom: 0.5, px: 0, py: 0 };
  var sel = [], hover = null, dropTarget = null, guides = [], marquee = null, cropId = null, mode = 'select', drawPts = null;
  var drag = null, pointers = {}, pinch = null, spaceDown = false;
  var HS = 9; // handle size (screen px)

  function init(canvas, wrapper) {
    cv = canvas; wrap = wrapper; ctx = cv.getContext('2d');
    new ResizeObserver(function () { resize(); }).observe(wrap);
    cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', dbl); cv.addEventListener('wheel', wheel, { passive: false });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); var p = docPt(e), o = topAt(p[0], p[1]); if (o && sel.indexOf(o.id) < 0) setSel([o.id]); UI.contextMenu(e.clientX, e.clientY, !!o); });
    cv.addEventListener('dragover', function (e) { e.preventDefault(); var p = docPt(e), o = topAt(p[0], p[1], 'frame'); if (dropTarget !== (o && o.id)) { dropTarget = o && o.id; redraw(); } });
    cv.addEventListener('dragleave', function () { dropTarget = null; redraw(); });
    cv.addEventListener('drop', onDrop);
    window.addEventListener('keydown', function (e) { if (e.code === 'Space' && !isTyping()) { spaceDown = true; cv.style.cursor = 'grab'; } });
    window.addEventListener('keyup', function (e) { if (e.code === 'Space') { spaceDown = false; cv.style.cursor = ''; } });
    loop();
  }
  function isTyping() { var a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable); }

  function resize() { dpr = window.devicePixelRatio || 1; cv.width = wrap.clientWidth * dpr; cv.height = wrap.clientHeight * dpr; cv.style.width = wrap.clientWidth + 'px'; cv.style.height = wrap.clientHeight + 'px'; if (!view.inited) { fit(); view.inited = true; } redraw(); }
  function fit() { var d = Core.doc, W = wrap.clientWidth, H = wrap.clientHeight, z = Math.min((W - 80) / d.w, (H - 80) / d.h); view.zoom = Math.max(0.02, z); view.px = (W - d.w * view.zoom) / 2; view.py = (H - d.h * view.zoom) / 2; redraw(); UI.zoomChanged(view.zoom); }
  function zoomTo(z, sx, sy) {
    z = Math.max(0.02, Math.min(8, z)); if (sx == null) { sx = wrap.clientWidth / 2; sy = wrap.clientHeight / 2; }
    var dx = (sx - view.px) / view.zoom, dy = (sy - view.py) / view.zoom; view.zoom = z; view.px = sx - dx * z; view.py = sy - dy * z; redraw(); UI.zoomChanged(z);
  }
  function docPt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.px) / view.zoom, (e.clientY - r.top - view.py) / view.zoom]; }
  function scr(x, y) { return [x * view.zoom + view.px, y * view.zoom + view.py]; }
  function redraw() { dirty = true; }
  function loop() { if (dirty) { dirty = false; paint(); } requestAnimationFrame(loop); }

  function topAt(x, y, type) { var o = Core.objs(); for (var i = o.length - 1; i >= 0; i--) if ((!type || o[i].type === type) && Core.hit(o[i], x, y)) return o[i]; return null; }
  function selected() { return sel.map(Core.find).filter(Boolean); }
  function setSel(ids) { sel = ids.slice(); if (cropId && sel.indexOf(cropId) < 0) cropId = null; redraw(); UI.selectionChanged(); }

  // ---------- painting ----------
  function paint() {
    var d = Core.doc, W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(dpr * view.zoom, 0, 0, dpr * view.zoom, dpr * view.px, dpr * view.py);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30 * view.zoom; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, d.w, d.h); ctx.restore();
    Core.renderPage(ctx, Core.page(), { ui: true, cropId: cropId, scale: 1 });
    if (d.grid.show) {
      ctx.save(); ctx.beginPath(); var g = d.grid.size; for (var x = g; x < d.w; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x, d.h); } for (var y = g; y < d.h; y += g) { ctx.moveTo(0, y); ctx.lineTo(d.w, y); }
      ctx.strokeStyle = 'rgba(99,102,241,0.28)'; ctx.lineWidth = 1 / view.zoom; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d.w / 2, 0); ctx.lineTo(d.w / 2, d.h); ctx.moveTo(0, d.h / 2); ctx.lineTo(d.w, d.h / 2); ctx.strokeStyle = 'rgba(236,72,153,0.45)'; ctx.stroke(); ctx.restore();
    }
    // overlays in screen space
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7c5cff';
    if (hover && sel.indexOf(hover) < 0) { var ho = Core.find(hover); if (ho) outline(ho, accent, 1); }
    if (dropTarget) { var dt = Core.find(dropTarget); if (dt) outline(dt, '#22c55e', 3); }
    var s = selected();
    s.forEach(function (o) { outline(o, o.locked ? '#f59e0b' : accent, 1.5); });
    if (s.length === 1 && !s[0].locked) handles(s[0], accent);
    if (s.length > 1) { var b = unionBox(s), p0 = scr(b.x, b.y); ctx.setLineDash([5, 4]); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.strokeRect(p0[0], p0[1], b.w * view.zoom, b.h * view.zoom); ctx.setLineDash([]); }
    if (cropId) { var co = Core.find(cropId); if (co) { outline(co, '#22c55e', 2); var cp = scr(co.x, co.y); label('Crop mode — drag to pan · wheel to zoom · Enter to finish', cp[0], cp[1] - 14, '#22c55e'); } }
    guides.forEach(function (g) { ctx.beginPath(); ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 1; if (g.x != null) { var a = scr(g.x, -10000); ctx.moveTo(a[0], 0); ctx.lineTo(a[0], cv.height); } else { var bb = scr(0, g.y); ctx.moveTo(0, bb[1]); ctx.lineTo(cv.width, bb[1]); } ctx.stroke(); });
    if (marquee) { var m0 = scr(Math.min(marquee.x0, marquee.x1), Math.min(marquee.y0, marquee.y1)); ctx.fillStyle = 'rgba(124,92,255,0.12)'; ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.fillRect(m0[0], m0[1], Math.abs(marquee.x1 - marquee.x0) * view.zoom, Math.abs(marquee.y1 - marquee.y0) * view.zoom); ctx.strokeRect(m0[0], m0[1], Math.abs(marquee.x1 - marquee.x0) * view.zoom, Math.abs(marquee.y1 - marquee.y0) * view.zoom); }
    if (drawPts && drawPts.length > 1) { ctx.beginPath(); drawPts.forEach(function (p, i) { var q = scr(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke(); }
    if (drag && drag.kind === 'rotate') { var ro = Core.find(drag.id); if (ro) { var rp = scr(ro.x + ro.w / 2, ro.y); label(Math.round(ro.rot) + '°', rp[0], rp[1] - 40, accent); } }
    if (drag && drag.kind === 'resize') { var rz = Core.find(drag.id); if (rz) { var rq = scr(rz.x + rz.w / 2, rz.y + rz.h); label(Math.round(rz.w) + ' × ' + Math.round(rz.h), rq[0] - 30, rq[1] + 26, accent); } }
  }
  function label(t, x, y, c) { ctx.font = '600 11px Inter, Segoe UI, sans-serif'; var w = ctx.measureText(t).width + 12; ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - 10, w, 20, 5) : ctx.rect(x, y - 10, w, 20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t, x + 6, y + 4); }
  function outline(o, c, w) { var p = Core.corners(o).map(function (q) { return scr(q[0], q[1]); }); ctx.beginPath(); p.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  function handlePts(o) {
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = o.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), out = [];
    var H = o.type === 'text' ? [[-1, -1], [1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0]] : [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
    H.forEach(function (h) { var lx = h[0] * o.w / 2, ly = h[1] * o.h / 2; out.push({ hx: h[0], hy: h[1], p: scr(cx + lx * c - ly * s, cy + lx * s + ly * c) }); });
    var rl = -o.h / 2 - 34 / view.zoom; out.push({ rot: true, p: scr(cx - rl * s, cy + rl * c), base: scr(cx + (o.h / 2) * s, cy - (o.h / 2) * c) });
    return out;
  }
  function handles(o, accent) {
    handlePts(o).forEach(function (h) {
      if (h.rot) { ctx.beginPath(); ctx.moveTo(h.base[0], h.base[1]); ctx.lineTo(h.p[0], h.p[1]); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.arc(h.p[0], h.p[1], 7, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(h.p[0], h.p[1], 3, 0, 7); ctx.fillStyle = accent; ctx.fill(); return; }
      ctx.fillStyle = '#fff'; ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.beginPath();
      if (h.hx && h.hy) ctx.rect(h.p[0] - HS / 2, h.p[1] - HS / 2, HS, HS); else ctx.arc(h.p[0], h.p[1], HS / 2, 0, 7);
      ctx.fill(); ctx.stroke();
    });
  }
  function handleAt(sx, sy) { var s = selected(); if (s.length !== 1 || s[0].locked) return null; var hs = handlePts(s[0]); for (var i = 0; i < hs.length; i++) if (Math.abs(hs[i].p[0] - sx) < 9 && Math.abs(hs[i].p[1] - sy) < 9) return hs[i]; return null; }
  function unionBox(list) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; list.forEach(function (o) { var b = Core.aabb(o); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }

  // ---------- pointer ----------
  function down(e) {
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 2) { startPinch(); return; }
    var r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, p = docPt(e);
    if (e.button === 1 || spaceDown || mode === 'hand') { drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, px: view.px, py: view.py }; cv.style.cursor = 'grabbing'; return; }
    if (e.button === 2) return;
    if (mode === 'draw') { drawPts = [p]; drag = { kind: 'draw' }; return; }
    if (cropId) {
      var co = Core.find(cropId);
      if (co && Core.hit(co, p[0], p[1]) || (co && insideBox(co, p))) { drag = { kind: 'crop', id: cropId, p0: p, c0: Object.assign({}, co.crop) }; return; }
      endCrop();
    }
    var h = handleAt(sx, sy);
    if (h) { var o = selected()[0]; drag = { kind: h.rot ? 'rotate' : 'resize', id: o.id, h: h, o0: JSON.parse(JSON.stringify(o)), p0: p }; return; }
    var t = topAt(p[0], p[1]);
    if (t) {
      if (e.shiftKey || e.ctrlKey || e.metaKey) { var i = sel.indexOf(t.id); if (i >= 0) sel.splice(i, 1); else sel.push(t.id); setSel(sel); }
      else if (sel.indexOf(t.id) < 0) setSel([t.id]);
      var movers = selected().filter(function (o) { return !o.locked; });
      drag = { kind: 'move', p0: p, starts: movers.map(function (o) { return { id: o.id, x: o.x, y: o.y }; }), moved: false };
    } else {
      if (!e.shiftKey) setSel([]);
      drag = { kind: 'marquee' }; marquee = { x0: p[0], y0: p[1], x1: p[0], y1: p[1], add: e.shiftKey ? sel.slice() : [] };
    }
  }
  function insideBox(o, p) { var l = Core.toLocal(o, p[0], p[1]); return l[0] >= 0 && l[1] >= 0 && l[0] <= o.w && l[1] <= o.h; }

  function move(e) {
    if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pinch) { doPinch(); return; }
    if (!cv) return;
    var r = cv.getBoundingClientRect();
    if (!drag) {
      if (e.target !== cv) return;
      var p = docPt(e), t = topAt(p[0], p[1]), id = t && t.id;
      var h = handleAt(e.clientX - r.left, e.clientY - r.top);
      cv.style.cursor = spaceDown || mode === 'hand' ? 'grab' : mode === 'draw' ? 'crosshair' : h ? (h.rot ? 'alias' : cursorFor(h)) : cropId && t && t.id === cropId ? 'move' : t ? 'move' : 'default';
      if (id !== hover) { hover = id; redraw(); }
      return;
    }
    var q = docPt(e);
    if (drag.kind === 'pan') { view.px = drag.px + e.clientX - drag.sx; view.py = drag.py + e.clientY - drag.sy; redraw(); return; }
    if (drag.kind === 'draw') { var last = drawPts[drawPts.length - 1]; if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 3 / view.zoom) drawPts.push(q); redraw(); return; }
    if (drag.kind === 'marquee') { marquee.x1 = q[0]; marquee.y1 = q[1]; var mx = Math.min(marquee.x0, q[0]), my = Math.min(marquee.y0, q[1]), mw = Math.abs(q[0] - marquee.x0), mh = Math.abs(q[1] - marquee.y0);
      var ids = Core.objs().filter(function (o) { if (o.hidden) return false; var b = Core.aabb(o); return b.x < mx + mw && b.x + b.w > mx && b.y < my + mh && b.y + b.h > my; }).map(function (o) { return o.id; });
      sel = marquee.add.concat(ids.filter(function (i) { return marquee.add.indexOf(i) < 0; })); redraw(); return; }
    if (drag.kind === 'crop') { var o = Core.find(drag.id), a = -o.rot * Math.PI / 180, dx = q[0] - drag.p0[0], dy = q[1] - drag.p0[1];
      o.crop.ox = drag.c0.ox + dx * Math.cos(a) - dy * Math.sin(a); o.crop.oy = drag.c0.oy + dx * Math.sin(a) + dy * Math.cos(a); redraw(); UI.refreshProps(true); return; }
    if (drag.kind === 'move') {
      var dx2 = q[0] - drag.p0[0], dy2 = q[1] - drag.p0[1];
      if (!drag.moved && Math.hypot(dx2, dy2) * view.zoom < 3) return;
      if (!drag.moved) { Core.commit(); drag.moved = true; }
      var snap = snapMove(drag.starts, dx2, dy2, e.altKey); dx2 = snap[0]; dy2 = snap[1];
      drag.starts.forEach(function (s) { var o = Core.find(s.id); o.x = s.x + dx2; o.y = s.y + dy2; });
      redraw(); UI.refreshProps(true); return;
    }
    if (drag.kind === 'rotate') {
      if (!drag.committed) { Core.commit(); drag.committed = true; }
      var o2 = Core.find(drag.id), cx = o2.x + o2.w / 2, cy = o2.y + o2.h / 2, ang = Math.atan2(q[1] - cy, q[0] - cx) * 180 / Math.PI + 90;
      if (e.shiftKey) ang = Math.round(ang / 15) * 15; else [0, 90, 180, 270, 360, -90].forEach(function (s) { if (Math.abs(ang - s) < 3) ang = s; });
      o2.rot = ((Math.round(ang * 10) / 10) % 360 + 360) % 360; if (o2.rot > 180) o2.rot -= 360; redraw(); UI.refreshProps(true); return;
    }
    if (drag.kind === 'resize') { if (!drag.committed) { Core.commit(); drag.committed = true; } doResize(q, e.shiftKey); redraw(); UI.refreshProps(true); }
  }
  function cursorFor(h) { var a = Math.atan2(h.hy, h.hx) * 180 / Math.PI, o = selected()[0]; a = ((a + (o ? o.rot : 0)) % 180 + 180) % 180; return a < 22.5 || a > 157.5 ? 'ew-resize' : a < 67.5 ? 'nwse-resize' : a < 112.5 ? 'ns-resize' : 'nesw-resize'; }

  function doResize(q, shift) {
    var o0 = drag.o0, o = Core.find(drag.id), h = drag.h, a = o0.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var cx0 = o0.x + o0.w / 2, cy0 = o0.y + o0.h / 2, dx = q[0] - cx0, dy = q[1] - cy0, lx = dx * c + dy * s, ly = -dx * s + dy * c;
    var ax = -h.hx * o0.w / 2, ay = -h.hy * o0.h / 2, nw = o0.w, nh = o0.h;
    if (h.hx) nw = Math.max(8, (lx - ax) * h.hx); if (h.hy) nh = Math.max(8, (ly - ay) * h.hy);
    var auto = o0.type === 'text' || Shapes.isSquare(o0.shape) || (o0.type === 'frame' && UI.keepRatio());
    var keep = !!(h.hx && h.hy) && (auto ? !shift : shift);
    if (keep) { var k = Math.max(nw / o0.w, nh / o0.h); nw = o0.w * k; nh = o0.h * k; }
    var clx = h.hx ? ax + h.hx * nw / 2 : 0, cly = h.hy ? ay + h.hy * nh / 2 : 0;
    var ncx = cx0 + clx * c - cly * s, ncy = cy0 + clx * s + cly * c;
    if (o.type === 'text') { if (h.hx && h.hy) { o.size = Math.max(6, Math.round(o0.size * nw / o0.w)); } o.w = nw; Core.measureText(o); nh = o.h; if (h.hy) { cly = ay + h.hy * nh / 2; ncx = cx0 + clx * c - cly * s; ncy = cy0 + clx * s + cly * c; } else { ncy = cy0 + clx * s; ncx = cx0 + clx * c; } }
    o.w = nw; o.h = nh; o.x = ncx - nw / 2; o.y = ncy - nh / 2;
  }

  function snapMove(starts, dx, dy, off) {
    guides = []; var d = Core.doc;
    if (off) return [dx, dy];
    if (d.grid.snap && d.grid.size) { var f = Core.find(starts[0].id); var nx = Math.round((starts[0].x + dx) / d.grid.size) * d.grid.size, ny = Math.round((starts[0].y + dy) / d.grid.size) * d.grid.size; return [nx - starts[0].x, ny - starts[0].y]; }
    if (!d.guides) return [dx, dy];
    var ids = starts.map(function (s) { return s.id; }), objs = starts.map(function (s) { var o = Core.find(s.id); return Object.assign({}, o, { x: s.x + dx, y: s.y + dy }); });
    var b = unionBox(objs), T = 6 / view.zoom, xs = [0, d.w / 2, d.w], ys = [0, d.h / 2, d.h];
    Core.objs().forEach(function (o) { if (ids.indexOf(o.id) >= 0 || o.hidden) return; var a = Core.aabb(o); xs.push(a.x, a.x + a.w / 2, a.x + a.w); ys.push(a.y, a.y + a.h / 2, a.y + a.h); });
    var bx = [b.x, b.x + b.w / 2, b.x + b.w], by = [b.y, b.y + b.h / 2, b.y + b.h], best = [T, null, null], bestY = [T, null, null];
    bx.forEach(function (v) { xs.forEach(function (t) { var dd = Math.abs(t - v); if (dd < best[0]) best = [dd, t - v, t]; }); });
    by.forEach(function (v) { ys.forEach(function (t) { var dd = Math.abs(t - v); if (dd < bestY[0]) bestY = [dd, t - v, t]; }); });
    if (best[1] != null) { dx += best[1]; guides.push({ x: best[2] }); }
    if (bestY[1] != null) { dy += bestY[1]; guides.push({ y: bestY[2] }); }
    return [dx, dy];
  }

  function up(e) {
    delete pointers[e.pointerId];
    if (pinch) { if (Object.keys(pointers).length < 2) { pinch = null; drag = null; UI.refreshProps(); } return; }
    if (!drag) return;
    var k = drag.kind;
    if (k === 'pan') cv.style.cursor = '';
    if (k === 'marquee') { marquee = null; setSel(sel); }
    if (k === 'draw') { finishDraw(); }
    if (k === 'crop') { var o = Core.find(drag.id); if (o && (o.crop.ox !== drag.c0.ox || o.crop.oy !== drag.c0.oy)) { var tmp = JSON.parse(JSON.stringify(o.crop)); Object.assign(o.crop, drag.c0); Core.commit(); Object.assign(o.crop, tmp); } }
    guides = []; drag = null; redraw(); UI.refreshProps(); UI.dirty();
  }

  function finishDraw() {
    var pts = drawPts; drawPts = null; mode = 'select'; UI.modeChanged('select');
    if (!pts || pts.length < 6) { UI.toast('Draw a larger closed shape'); return; }
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x0, h = Math.max.apply(0, ys) - y0;
    if (w < 20 || h < 20) { UI.toast('Draw a larger closed shape'); return; }
    var n = Shapes.normalisePoints(pts);
    // thin the points for a lighter path
    var step = Math.max(1, Math.floor(n.pts.length / 160)), thin = n.pts.filter(function (p, i) { return i % step === 0; });
    App.addObject(Core.make('frame', { shape: 'custom', custom: { kind: 'poly', pts: thin, smooth: true }, x: x0, y: y0, w: w, h: h, name: 'Freehand frame' }));
  }

  function startPinch() {
    var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
    var o = cropId ? Core.find(cropId) : selected()[0];
    drag = null; marquee = null; Core.commit();
    pinch = { d: Math.hypot(b.x - a.x, b.y - a.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mid: [(a.x + b.x) / 2, (a.y + b.y) / 2], zoom: view.zoom, px: view.px, py: view.py, obj: o ? o.id : null, crop: !!cropId,
      s0: o ? (cropId ? o.crop.scale : 1) : 1, w0: o && o.w, h0: o && o.h, x0: o && o.x, y0: o && o.y, r0: o ? (cropId ? o.crop.rot : o.rot) : 0 };
  }
  function doPinch() {
    var ids = Object.keys(pointers); if (ids.length < 2) return;
    var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(b.x - a.x, b.y - a.y), k = d / pinch.d, ang = (Math.atan2(b.y - a.y, b.x - a.x) - pinch.ang) * 180 / Math.PI;
    var o = pinch.obj && Core.find(pinch.obj);
    if (o && pinch.crop) { o.crop.scale = Math.max(0.05, pinch.s0 * k); o.crop.rot = Math.round(pinch.r0 + ang); }
    else if (o && !o.locked) { var cx = pinch.x0 + pinch.w0 / 2, cy = pinch.y0 + pinch.h0 / 2; o.w = pinch.w0 * k; o.h = pinch.h0 * k; if (o.type === 'text') { o.size = Math.max(6, o.size); Core.measureText(o); } o.x = cx - o.w / 2; o.y = cy - o.h / 2; o.rot = Math.round(pinch.r0 + ang); }
    else { var r = cv.getBoundingClientRect(); var mx = pinch.mid[0] - r.left, my = pinch.mid[1] - r.top, z = Math.max(0.02, Math.min(8, pinch.zoom * k)); var dx = (mx - pinch.px) / pinch.zoom, dy = (my - pinch.py) / pinch.zoom; view.zoom = z; view.px = mx - dx * z; view.py = my - dy * z; UI.zoomChanged(z); }
    redraw();
  }

  function wheel(e) {
    e.preventDefault();
    var r = cv.getBoundingClientRect();
    if (cropId && !e.ctrlKey) { var o = Core.find(cropId); o.crop.scale = Math.max(0.05, o.crop.scale * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); redraw(); UI.refreshProps(true); UI.dirty(); return; }
    if (e.ctrlKey || e.metaKey) zoomTo(view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
    else { view.px -= e.shiftKey ? e.deltaY : e.deltaX; view.py -= e.shiftKey ? 0 : e.deltaY; redraw(); }
  }

  function dbl(e) {
    var p = docPt(e), o = topAt(p[0], p[1]); if (!o || o.locked) return;
    if (o.type === 'text') { UI.editTextInline(o, cv.getBoundingClientRect(), view); return; }
    if (o.type === 'frame') { if (o.img) startCrop(o.id); else UI.pickImageFor(o.id); }
  }
  function startCrop(id) { var o = Core.find(id); if (!o || !o.img) { UI.toast('Add an image to this frame first'); return; } setSel([id]); cropId = id; redraw(); UI.refreshProps(); }
  function endCrop() { cropId = null; redraw(); UI.refreshProps(); }

  function onDrop(e) {
    e.preventDefault(); var p = docPt(e), t = topAt(p[0], p[1], 'frame'); dropTarget = null;
    var aid = e.dataTransfer.getData('text/asset-id');
    if (aid) { App.placeAsset(aid, t, p); return; }
    var shape = e.dataTransfer.getData('text/shape-id');
    if (shape) { App.addShapeAt(shape, p, e.dataTransfer.getData('text/as') || 'frame'); return; }
    var lay = e.dataTransfer.getData('text/layout-id'); if (lay) { App.applyLayout(lay); return; }
    if (e.dataTransfer.files && e.dataTransfer.files.length) Upload.handleFiles(e.dataTransfer.files, function (list) { if (list.length === 1) App.placeAsset(list[0].id, t, p); else if (list.length) App.autoFill(list.map(function (a) { return a.id; })); });
  }

  return {
    init: init, redraw: redraw, fit: fit, zoomTo: zoomTo, get zoom() { return view.zoom; }, view: view,
    get sel() { return sel; }, setSel: setSel, selected: selected,
    get cropId() { return cropId; }, startCrop: startCrop, endCrop: endCrop,
    setMode: function (m) { mode = m; if (cropId) endCrop(); UI.modeChanged(m); redraw(); }, get mode() { return mode; },
    unionBox: unionBox, isTyping: isTyping, center: function () { var r = wrap.getBoundingClientRect(); return [(wrap.clientWidth / 2 - view.px) / view.zoom, (wrap.clientHeight / 2 - view.py) / view.zoom]; }
  };
})();
