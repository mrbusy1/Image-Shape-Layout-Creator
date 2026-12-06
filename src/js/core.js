/* Core — document model, asset store, history and the canvas renderer (shared by the editor and all exporters). */
var Core = (function () {
  var uid = function (p) { return (p || 'o') + Math.random().toString(36).slice(2, 9); };
  var listeners = [];
  var assets = {};          // id -> {id,name,src,w,h,img}
  var doc = null;
  var undo = [], redo = [], LIMIT = 150;
  var clipboard = null;

  var DEF = {
    common: { rot: 0, opacity: 1, stroke: '#ffffff', strokeW: 0, dash: 'solid', blend: 'source-over', locked: false, hidden: false, shadow: { on: false, color: 'rgba(0,0,0,0.35)', blur: 20, x: 0, y: 8 } },
    frame: { shape: 'rectangle', radius: 0, fill: '', img: null, crop: null, filters: null },
    shape: { shape: 'rectangle', radius: 0, fill: '#7c3aed' },
    text: { text: 'Double-click to edit', font: 'Inter, Segoe UI, Arial, sans-serif', size: 64, weight: 700, italic: false, underline: false, upper: false, align: 'left', color: '#111827', ls: 0, lh: 1.2, strokeColor: '#000000', strokeTextW: 0, bgFill: '', bgPad: 16, grad: '', gradAngle: 90 }
  };
  var FILTERS = { brightness: 100, contrast: 100, saturate: 100, blur: 0, grayscale: 0, sepia: 0, hue: 0, invert: 0 };
  var CROP = { ox: 0, oy: 0, scale: 1, rot: 0, flipH: false, flipV: false };

  function newPage(bg) { return { id: uid('p'), bg: bg || { type: 'color', color: '#ffffff', c1: '#6366f1', c2: '#ec4899', angle: 135, assetId: null, fit: 'cover', blur: 0, opacity: 1 }, border: { w: 0, color: '#111827', radius: 0, style: 'solid', inset: 0 }, objects: [] }; }
  function newDoc(w, h, presetId) { return { version: 2, name: 'Untitled design', unit: 'px', dpi: 300, w: w || 1080, h: h || 1080, presetId: presetId || 'square', pages: [newPage()], cur: 0, grid: { show: false, size: 40, snap: false }, guides: true }; }

  function make(type, props) {
    var o = JSON.parse(JSON.stringify(Object.assign({}, DEF.common, DEF[type])));
    o.id = uid(); o.type = type; o.x = 0; o.y = 0; o.w = 300; o.h = 300;
    Object.assign(o, props || {});
    if (o.shadow && props && props.shadow) o.shadow = Object.assign({}, DEF.common.shadow, props.shadow);
    if (type === 'frame') { o.crop = Object.assign({}, CROP, o.crop || {}); o.filters = Object.assign({}, FILTERS, o.filters || {}); }
    if (type === 'text') measureText(o);
    if (!o.name) o.name = type === 'text' ? 'Text' : (Shapes.defs[o.shape] ? Shapes.defs[o.shape].label : 'Shape') + (type === 'frame' ? ' frame' : '');
    return o;
  }

  function page() { return doc.pages[doc.cur]; }
  function objs() { return page().objects; }
  function find(id) { return objs().filter(function (o) { return o.id === id; })[0]; }

  // ---------- history ----------
  function snapshot() { return JSON.stringify(doc); }
  function commit() { undo.push(snapshot()); if (undo.length > LIMIT) undo.shift(); redo = []; emit('history'); }
  function doUndo() { if (!undo.length) return false; redo.push(snapshot()); doc = JSON.parse(undo.pop()); emit('doc'); return true; }
  function doRedo() { if (!redo.length) return false; undo.push(snapshot()); doc = JSON.parse(redo.pop()); emit('doc'); return true; }

  function on(fn) { listeners.push(fn); }
  function emit(what) { listeners.forEach(function (f) { f(what); }); }

  // ---------- assets ----------
  function addAsset(name, src, cb) {
    var img = new Image();
    img.onload = function () {
      var id = uid('a');
      assets[id] = { id: id, name: name, src: src, w: img.naturalWidth, h: img.naturalHeight, img: img };
      cb && cb(assets[id]);
    };
    img.onerror = function () { cb && cb(null); };
    img.src = src;
  }
  function restoreAssets(list, done) {
    var keys = Object.keys(list || {}), left = keys.length; if (!left) return done();
    keys.forEach(function (k) {
      var a = list[k], img = new Image();
      img.onload = function () { assets[k] = { id: k, name: a.name, src: a.src, w: img.naturalWidth, h: img.naturalHeight, img: img }; if (!--left) done(); };
      img.onerror = function () { if (!--left) done(); };
      img.src = a.src;
    });
  }
  function usedAssets() {
    var used = {};
    doc.pages.forEach(function (p) { if (p.bg.assetId) used[p.bg.assetId] = 1; p.objects.forEach(function (o) { if (o.img) used[o.img] = 1; }); });
    return used;
  }

  // ---------- text ----------
  var mctx = document.createElement('canvas').getContext('2d');
  function fontStr(o) { return (o.italic ? 'italic ' : '') + o.weight + ' ' + o.size + 'px ' + o.font; }
  function textLines(o) {
    mctx.font = fontStr(o); try { mctx.letterSpacing = (o.ls || 0) + 'px'; } catch (e) {}
    var txt = o.upper ? String(o.text).toUpperCase() : String(o.text), out = [];
    txt.split('\n').forEach(function (para) {
      var words = para.split(' '), line = '';
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (mctx.measureText(t).width > o.w && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function measureText(o) { var n = textLines(o).length; o.h = Math.max(o.size * o.lh * n, o.size); return o.h; }

  // ---------- geometry ----------
  function cropFit(o, mode) {
    var a = assets[o.img]; if (!a) return;
    var r = ((o.crop.rot % 360) + 360) % 360, sw = (r === 90 || r === 270) ? a.h : a.w, sh = (r === 90 || r === 270) ? a.w : a.h;
    var cover = Math.max(o.w / a.w, o.h / a.h), fit = Math.min(o.w / sw, o.h / sh), fill = Math.max(o.w / sw, o.h / sh);
    o.crop.scale = (mode === 'fit' ? fit : fill) / cover; o.crop.ox = 0; o.crop.oy = 0;
  }
  function corners(o) {
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = (o.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [[-o.w / 2, -o.h / 2], [o.w / 2, -o.h / 2], [o.w / 2, o.h / 2], [-o.w / 2, o.h / 2]].map(function (p) { return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]; });
  }
  function aabb(o) { var p = corners(o), xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); var x = Math.min.apply(0, xs), y = Math.min.apply(0, ys); return { x: x, y: y, w: Math.max.apply(0, xs) - x, h: Math.max.apply(0, ys) - y }; }
  function toLocal(o, px, py) { var cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = -(o.rot || 0) * Math.PI / 180, dx = px - cx, dy = py - cy; return [dx * Math.cos(a) - dy * Math.sin(a) + o.w / 2, dx * Math.sin(a) + dy * Math.cos(a) + o.h / 2]; }
  function hit(o, px, py) {
    if (o.hidden) return false;
    var l = toLocal(o, px, py);
    if (l[0] < 0 || l[1] < 0 || l[0] > o.w || l[1] > o.h) return false;
    if (o.type === 'text') return true;
    if (o.w < 30 || o.h < 30) return true;
    return mctx.isPointInPath(Shapes.path(o), l[0], l[1]) || mctx.isPointInStroke(Shapes.path(o), l[0], l[1]);
  }

  // ---------- rendering ----------
  function filterStr(f) {
    if (!f) return 'none';
    var s = [];
    if (f.brightness !== 100) s.push('brightness(' + f.brightness + '%)'); if (f.contrast !== 100) s.push('contrast(' + f.contrast + '%)');
    if (f.saturate !== 100) s.push('saturate(' + f.saturate + '%)'); if (f.blur) s.push('blur(' + f.blur + 'px)');
    if (f.grayscale) s.push('grayscale(' + f.grayscale + '%)'); if (f.sepia) s.push('sepia(' + f.sepia + '%)');
    if (f.hue) s.push('hue-rotate(' + f.hue + 'deg)'); if (f.invert) s.push('invert(' + f.invert + '%)');
    return s.length ? s.join(' ') : 'none';
  }

  var patCache = {}, noiseTile = null;
  function makePattern(kind, fg, size) {
    var key = kind + fg + size; if (patCache[key]) return patCache[key];
    var t = Math.max(6, Math.round(size)), c = document.createElement('canvas'); c.width = c.height = t; var x = c.getContext('2d'); x.fillStyle = fg; x.strokeStyle = fg; x.lineWidth = Math.max(1, t / 14);
    switch (kind) {
      case 'dots': x.beginPath(); x.arc(t / 2, t / 2, t * 0.14, 0, 7); x.fill(); break;
      case 'grid': x.strokeRect(0, 0, t, t); break;
      case 'stripes': x.lineWidth = t / 4; x.beginPath(); x.moveTo(-t, t); x.lineTo(t, -t); x.moveTo(0, 2 * t); x.lineTo(2 * t, 0); x.moveTo(-t / 2, t * 1.5); x.lineTo(t * 1.5, -t / 2); x.stroke(); break;
      case 'hstripes': x.fillRect(0, 0, t, t / 2); break;
      case 'vstripes': x.fillRect(0, 0, t / 2, t); break;
      case 'checker': x.fillRect(0, 0, t / 2, t / 2); x.fillRect(t / 2, t / 2, t / 2, t / 2); break;
      case 'zigzag': x.beginPath(); x.moveTo(0, t * 0.65); x.lineTo(t / 2, t * 0.35); x.lineTo(t, t * 0.65); x.lineWidth = t / 8; x.stroke(); break;
      case 'plus': x.fillRect(t * 0.45, t * 0.3, t * 0.1, t * 0.4); x.fillRect(t * 0.3, t * 0.45, t * 0.4, t * 0.1); break;
      case 'triangles': x.beginPath(); x.moveTo(t / 2, t * 0.2); x.lineTo(t * 0.8, t * 0.75); x.lineTo(t * 0.2, t * 0.75); x.closePath(); x.fill(); break;
      case 'waves': x.beginPath(); x.moveTo(0, t / 2); x.quadraticCurveTo(t / 4, t * 0.2, t / 2, t / 2); x.quadraticCurveTo(t * 0.75, t * 0.8, t, t / 2); x.lineWidth = t / 10; x.stroke(); break;
      case 'hearts': var hp = new Path2D(); Shapes.defs.heart.build(hp, t * 0.4, t * 0.4, {}); x.translate(t * 0.3, t * 0.3); x.fill(hp); break;
      case 'stars': var sp = new Path2D(); Shapes.defs.star.build(sp, t * 0.45, t * 0.45, {}); x.translate(t * 0.275, t * 0.275); x.fill(sp); break;
      case 'confetti': var cols = [fg, '#f472b6', '#60a5fa', '#facc15', '#34d399']; for (var i = 0; i < 6; i++) { x.fillStyle = cols[i % cols.length]; x.save(); x.translate(((i * 37) % 97) / 97 * t, ((i * 61) % 89) / 89 * t); x.rotate(i); x.fillRect(-t * 0.05, -t * 0.02, t * 0.1, t * 0.04); x.restore(); } break;
    }
    return (patCache[key] = c);
  }
  function overlays(ctx, b, W, H) {
    if (b.vignette > 0) { var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + b.vignette + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (b.noise > 0) { if (!noiseTile) { noiseTile = document.createElement('canvas'); noiseTile.width = noiseTile.height = 160; var nx = noiseTile.getContext('2d'), d = nx.createImageData(160, 160); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 60; } nx.putImageData(d, 0, 0); } ctx.save(); ctx.globalAlpha = b.noise; ctx.fillStyle = ctx.createPattern(noiseTile, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (b.tint && b.tintOpacity > 0) { ctx.save(); ctx.globalAlpha = b.tintOpacity; ctx.fillStyle = b.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  function drawBg(ctx, p, W, H, opts) {
    var b = p.bg;
    ctx.save();
    if (p.border && p.border.radius) { var rp = new Path2D(); Shapes.rrect(rp, 0, 0, W, H, p.border.radius); ctx.clip(rp); }
    if (b.type === 'transparent') {
      if (opts.ui) { var s = 24; for (var y = 0; y < H; y += s) for (var x = 0; x < W; x += s) { ctx.fillStyle = ((x + y) / s) % 2 ? '#e5e7eb' : '#ffffff'; ctx.fillRect(x, y, s, s); } }
      else if (opts.flatten) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
    } else if (b.type === 'gradient' || b.type === 'radial') {
      var g;
      if (b.type === 'radial') g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
      else { var a = (b.angle || 0) * Math.PI / 180, L = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a)); var dx = Math.sin(a) * L / 2, dy = -Math.cos(a) * L / 2; g = ctx.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy); }
      g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else { ctx.fillStyle = b.color || '#ffffff'; ctx.fillRect(0, 0, W, H); }
    if (b.type === 'pattern') { ctx.save(); ctx.globalAlpha = b.pOpacity == null ? 1 : b.pOpacity; ctx.fillStyle = ctx.createPattern(makePattern(b.pattern || 'dots', b.pc || '#cbd5e1', b.ps || 40), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (b.type === 'image' || (b.assetId && b.type !== 'transparent' && b.overlayImage)) {
      var as = assets[b.assetId];
      if (b.type === 'image') { ctx.fillStyle = b.color || '#ffffff'; ctx.fillRect(0, 0, W, H); }
      if (as) {
        ctx.globalAlpha = b.opacity == null ? 1 : b.opacity; if (b.blur) ctx.filter = 'blur(' + b.blur + 'px)';
        if (b.fit === 'tile') { var pat = ctx.createPattern(as.img, 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
        else if (b.fit === 'stretch') ctx.drawImage(as.img, 0, 0, W, H);
        else { var sc = b.fit === 'contain' ? Math.min(W / as.w, H / as.h) : Math.max(W / as.w, H / as.h), iw = as.w * sc, ih = as.h * sc; var bl = b.blur ? b.blur * 2 : 0; ctx.drawImage(as.img, (W - iw) / 2 - bl, (H - ih) / 2 - bl, iw + bl * 2, ih + bl * 2); }
        ctx.filter = 'none'; ctx.globalAlpha = 1;
      }
    }
    if (b.type !== 'transparent') overlays(ctx, b, W, H);
    ctx.restore();
  }

  function drawPlaceholder(ctx, o) {
    ctx.fillStyle = 'rgba(148,163,184,0.28)'; ctx.fillRect(0, 0, o.w, o.h);
    var s = Math.min(o.w, o.h) * 0.22; ctx.save(); ctx.translate(o.w / 2, o.h / 2); ctx.strokeStyle = 'rgba(71,85,105,0.65)'; ctx.lineWidth = Math.max(2, s / 12); ctx.lineJoin = 'round';
    ctx.strokeRect(-s, -s * 0.75, s * 2, s * 1.5); ctx.beginPath(); ctx.moveTo(-s, s * 0.5); ctx.lineTo(-s * 0.3, -s * 0.15); ctx.lineTo(s * 0.2, s * 0.3); ctx.lineTo(s * 0.5, 0); ctx.lineTo(s, s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.38, s * 0.14, 0, 7); ctx.stroke(); ctx.restore();
  }

  function drawFrameImage(ctx, o, a, ghost) {
    var c = o.crop, cover = Math.max(o.w / a.w, o.h / a.h), s = cover * c.scale;
    ctx.save(); ctx.translate(o.w / 2 + c.ox, o.h / 2 + c.oy); ctx.rotate(c.rot * Math.PI / 180); ctx.scale((c.flipH ? -1 : 1) * s, (c.flipV ? -1 : 1) * s);
    if (!ghost) ctx.filter = filterStr(o.filters);
    ctx.drawImage(a.img, -a.w / 2, -a.h / 2); ctx.restore();
  }

  function drawObject(ctx, o, opts) {
    if (o.hidden) return;
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.rotate((o.rot || 0) * Math.PI / 180); ctx.translate(-o.w / 2, -o.h / 2);
    ctx.globalAlpha = o.opacity == null ? 1 : o.opacity; if (o.blend && o.blend !== 'source-over') ctx.globalCompositeOperation = o.blend;
    if (o.type === 'text') { drawText(ctx, o); ctx.restore(); return; }
    var p = Shapes.path(o), a = o.img && assets[o.img];
    // crop-mode ghost: whole image faintly visible outside the mask
    if (opts.cropId === o.id && a) { ctx.save(); ctx.globalAlpha = 0.35; drawFrameImage(ctx, o, a, true); ctx.restore(); }
    if (o.shadow && o.shadow.on) {
      ctx.save(); ctx.shadowColor = o.shadow.color; ctx.shadowBlur = o.shadow.blur * (opts.scale || 1); ctx.shadowOffsetX = o.shadow.x * (opts.scale || 1); ctx.shadowOffsetY = o.shadow.y * (opts.scale || 1);
      ctx.fillStyle = o.fill || (a ? '#808080' : 'rgba(0,0,0,0.001)'); ctx.fill(p); ctx.restore();
    }
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(p); }
    if (o.type === 'frame') {
      ctx.save(); ctx.clip(p);
      if (a) drawFrameImage(ctx, o, a); else if (opts.ui) drawPlaceholder(ctx, o);
      ctx.restore();
    }
    if (o.strokeW > 0) { ctx.save(); ctx.clip(p); ctx.lineWidth = o.strokeW * 2; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; if (o.dash === 'dashed') ctx.setLineDash([o.strokeW * 4, o.strokeW * 2.5]); else if (o.dash === 'dotted') { ctx.setLineDash([0.1, o.strokeW * 2.6]); ctx.lineCap = 'round'; } ctx.stroke(p); if (o.dash === 'double') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = o.strokeW * 0.7; ctx.setLineDash([]); var ip = new Path2D(); ip.addPath(p, new DOMMatrix().translate(o.w / 2, o.h / 2).scale(1 - o.strokeW * 1.3 / o.w, 1 - o.strokeW * 1.3 / o.h).translate(-o.w / 2, -o.h / 2)); ctx.stroke(ip); } ctx.restore(); }
    ctx.restore();
  }

  function drawText(ctx, o) {
    var lines = textLines(o), lh = o.size * o.lh;
    ctx.font = fontStr(o); try { ctx.letterSpacing = (o.ls || 0) + 'px'; } catch (e) {}
    ctx.textBaseline = 'middle';
    if (o.bgFill) { var bp = new Path2D(); Shapes.rrect(bp, -o.bgPad, -o.bgPad, o.w + o.bgPad * 2, o.h + o.bgPad * 2, o.bgPad); ctx.fillStyle = o.bgFill; ctx.fill(bp); }
    if (o.shadow && o.shadow.on) { ctx.shadowColor = o.shadow.color; ctx.shadowBlur = o.shadow.blur; ctx.shadowOffsetX = o.shadow.x; ctx.shadowOffsetY = o.shadow.y; }
    lines.forEach(function (ln, i) {
      var w = ctx.measureText(ln).width, x = o.align === 'center' ? (o.w - w) / 2 : o.align === 'right' ? o.w - w : 0, y = i * lh + lh / 2;
      if (o.strokeTextW > 0) { ctx.lineWidth = o.strokeTextW * 2; ctx.strokeStyle = o.strokeColor; ctx.lineJoin = 'round'; ctx.strokeText(ln, x, y); }
      if (o.grad) { if (!i) { var ga = (o.gradAngle || 90) * Math.PI / 180, gx = Math.sin(ga) * o.w / 2, gy = -Math.cos(ga) * o.h / 2, tg = ctx.createLinearGradient(o.w / 2 - gx, o.h / 2 - gy, o.w / 2 + gx, o.h / 2 + gy); tg.addColorStop(0, o.color); tg.addColorStop(1, o.grad); ctx.__tg = tg; } ctx.fillStyle = ctx.__tg; } else ctx.fillStyle = o.color; ctx.fillText(ln, x, y);
      if (o.underline) { ctx.fillRect(x, y + o.size * 0.42, w, Math.max(2, o.size / 16)); }
    });
  }

  // Render a page into ctx (already scaled so 1 unit = 1 document px)
  function renderPage(ctx, p, opts) {
    opts = opts || {};
    var W = doc.w, H = doc.h;
    ctx.save();
    if (p.border && p.border.radius) { var rp = new Path2D(); Shapes.rrect(rp, 0, 0, W, H, p.border.radius); ctx.clip(rp); }
    drawBg(ctx, p, W, H, opts);
    p.objects.forEach(function (o) { drawObject(ctx, o, opts); });
    if (p.border && p.border.w > 0) {
      var B = p.border, ins = B.inset || 0, bw = B.w, st = B.style || 'solid';
      ctx.strokeStyle = B.color; ctx.lineJoin = 'round';
      var strokeAt = function (off, lw) { var bp = new Path2D(); Shapes.rrect(bp, off, off, W - 2 * off, H - 2 * off, Math.max(0, (B.radius || 0) - off)); ctx.lineWidth = lw; ctx.stroke(bp); };
      ctx.setLineDash(st === 'dashed' ? [bw * 3, bw * 2] : st === 'dotted' ? [0.1, bw * 2] : []); ctx.lineCap = st === 'dotted' ? 'round' : 'butt';
      if (st === 'double') { strokeAt(ins + bw * 0.25, bw * 0.5 * (ins ? 1 : 2)); strokeAt(ins + bw * 1.1, bw * 0.35); }
      else if (ins) strokeAt(ins + bw / 2, bw); else strokeAt(0, bw * 2);
      ctx.setLineDash([]); ctx.lineCap = 'butt';
    }
    ctx.restore();
  }

  function renderToCanvas(pageIndex, scale, opts) {
    scale = scale || 1; opts = Object.assign({ scale: scale }, opts || {});
    var c = document.createElement('canvas'); c.width = Math.round(doc.w * scale); c.height = Math.round(doc.h * scale);
    var ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.scale(scale, scale);
    renderPage(ctx, doc.pages[pageIndex == null ? doc.cur : pageIndex], opts);
    return c;
  }

  // ---------- serialisation ----------
  function serialise() {
    var used = usedAssets(), list = {};
    Object.keys(assets).forEach(function (k) { list[k] = { name: assets[k].name, src: assets[k].src, used: !!used[k] }; });
    return JSON.stringify({ app: 'Image Shape & Layout Creator', by: 'Mr.Busy — https://ai-1.art/', doc: doc, assets: list });
  }
  function load(json, cb) {
    var d = typeof json === 'string' ? JSON.parse(json) : json;
    if (!d || !d.doc || !d.doc.pages) throw new Error('Not a valid project file');
    assets = {}; restoreAssets(d.assets, function () { doc = d.doc; undo = []; redo = []; emit('doc'); emit('assets'); cb && cb(); });
  }

  doc = newDoc();

  return {
    uid: uid, make: make, newDoc: newDoc, newPage: newPage,
    get doc() { return doc; }, set doc(d) { doc = d; },
    get assets() { return assets; },
    page: page, objs: objs, find: find,
    commit: commit, undo: doUndo, redo: doRedo, canUndo: function () { return undo.length > 0; }, canRedo: function () { return redo.length > 0; }, clearHistory: function () { undo = []; redo = []; },
    on: on, emit: emit,
    addAsset: addAsset, removeAsset: function (id) { delete assets[id]; },
    measureText: measureText, cropFit: cropFit, corners: corners, aabb: aabb, toLocal: toLocal, hit: hit,
    renderPage: renderPage, renderToCanvas: renderToCanvas, makePattern: makePattern, drawObject: drawObject,
    serialise: serialise, load: load,
    get clipboard() { return clipboard; }, set clipboard(v) { clipboard = v; },
    FILTERS: FILTERS, CROP: CROP
  };
})();
