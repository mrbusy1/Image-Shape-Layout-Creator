/* Shapes — vector mask library. Every shape builds a Path2D inside a (0,0,w,h) box.
   To add a shape: register it with Shapes.register(id, {label, cat, build(p, w, h, o)}). */
var Shapes = (function () {
  var defs = {};
  var order = [];

  function register(id, def) { if (!defs[id]) order.push(id); defs[id] = def; }

  // polygon from normalised points [[x,y],...] (0..1)
  function poly(pts) { return function (p, w, h) { pts.forEach(function (q, i) { i ? p.lineTo(q[0] * w, q[1] * h) : p.moveTo(q[0] * w, q[1] * h); }); p.closePath(); }; }
  function regular(n, rot) {
    var pts = []; rot = rot || -Math.PI / 2;
    for (var i = 0; i < n; i++) { var a = rot + i * 2 * Math.PI / n; pts.push([0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]); }
    return poly(pts);
  }
  function star(n, inner) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) { var r = i % 2 ? inner : 0.5, a = -Math.PI / 2 + i * Math.PI / n; pts.push([0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]); }
    return poly(pts);
  }
  function rrect(p, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.arcTo(x + w, y, x + w, y + r, r);
    p.lineTo(x + w, y + h - r); p.arcTo(x + w, y + h, x + w - r, y + h, r);
    p.lineTo(x + r, y + h); p.arcTo(x, y + h, x, y + h - r, r);
    p.lineTo(x, y + r); p.arcTo(x, y, x + r, y, r); p.closePath();
  }

  // ---------- Basic ----------
  register('rectangle', { label: 'Rectangle', cat: 'basic', build: function (p, w, h, o) { rrect(p, 0, 0, w, h, o.radius || 0); } });
  register('rounded', { label: 'Rounded', cat: 'basic', build: function (p, w, h, o) { rrect(p, 0, 0, w, h, o.radius != null && o.radius > 0 ? o.radius : Math.min(w, h) * 0.12); } });
  register('square', { label: 'Square', cat: 'basic', square: true, build: function (p, w, h, o) { rrect(p, 0, 0, w, h, o.radius || 0); } });
  register('circle', { label: 'Circle', cat: 'basic', square: true, build: function (p, w, h) { p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); } });
  register('oval', { label: 'Oval', cat: 'basic', build: function (p, w, h) { p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); } });
  register('triangle', { label: 'Triangle', cat: 'basic', build: poly([[0.5, 0], [1, 1], [0, 1]]) });
  register('right-triangle', { label: 'Right Triangle', cat: 'basic', build: poly([[0, 0], [1, 1], [0, 1]]) });
  register('diamond', { label: 'Diamond', cat: 'basic', build: poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]) });
  register('pentagon', { label: 'Pentagon', cat: 'basic', build: regular(5) });
  register('hexagon', { label: 'Hexagon', cat: 'basic', build: regular(6, 0) });
  register('heptagon', { label: 'Heptagon', cat: 'basic', build: regular(7) });
  register('octagon', { label: 'Octagon', cat: 'basic', build: regular(8, Math.PI / 8) });
  register('parallelogram', { label: 'Parallelogram', cat: 'basic', build: poly([[0.22, 0], [1, 0], [0.78, 1], [0, 1]]) });
  register('trapezoid', { label: 'Trapezoid', cat: 'basic', build: poly([[0.2, 0], [0.8, 0], [1, 1], [0, 1]]) });
  register('arch', { label: 'Arch', cat: 'basic', build: function (p, w, h) { var r = w / 2; p.moveTo(0, h); p.lineTo(0, Math.min(r, h)); p.arc(w / 2, Math.min(r, h), r, Math.PI, 0); p.lineTo(w, h); p.closePath(); } });
  register('semicircle', { label: 'Semicircle', cat: 'basic', build: function (p, w, h) { p.ellipse(w / 2, h, w / 2, h, 0, Math.PI, 0); p.closePath(); } });

  // ---------- Creative ----------
  register('heart', { label: 'Heart', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w * 0.5, h * 0.95);
    p.bezierCurveTo(w * 0.1, h * 0.7, 0, h * 0.45, 0, h * 0.3);
    p.bezierCurveTo(0, h * 0.1, w * 0.18, 0, w * 0.3, 0);
    p.bezierCurveTo(w * 0.42, 0, w * 0.5, h * 0.12, w * 0.5, h * 0.18);
    p.bezierCurveTo(w * 0.5, h * 0.12, w * 0.58, 0, w * 0.7, 0);
    p.bezierCurveTo(w * 0.82, 0, w, h * 0.1, w, h * 0.3);
    p.bezierCurveTo(w, h * 0.45, w * 0.9, h * 0.7, w * 0.5, h * 0.95); p.closePath(); } });
  register('star', { label: 'Star', cat: 'creative', build: star(5, 0.2) });
  register('star-4', { label: '4-Point Star', cat: 'creative', build: star(4, 0.16) });
  register('star-6', { label: '6-Point Star', cat: 'creative', build: star(6, 0.28) });
  register('cloud', { label: 'Cloud', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w * 0.22, h * 0.86);
    p.bezierCurveTo(w * 0.02, h * 0.86, 0, h * 0.56, w * 0.18, h * 0.5);
    p.bezierCurveTo(w * 0.12, h * 0.24, w * 0.4, h * 0.12, w * 0.5, h * 0.3);
    p.bezierCurveTo(w * 0.58, h * 0.08, w * 0.9, h * 0.14, w * 0.84, h * 0.42);
    p.bezierCurveTo(w * 1.02, h * 0.46, w * 1.02, h * 0.86, w * 0.8, h * 0.86);
    p.closePath(); } });
  register('burst', { label: 'Burst', cat: 'creative', build: star(16, 0.38) });
  register('seal', { label: 'Seal', cat: 'creative', build: star(24, 0.44) });
  register('arrow', { label: 'Arrow', cat: 'creative', build: poly([[0, 0.3], [0.6, 0.3], [0.6, 0], [1, 0.5], [0.6, 1], [0.6, 0.7], [0, 0.7]]) });
  register('chevron', { label: 'Chevron', cat: 'creative', build: poly([[0, 0], [0.7, 0], [1, 0.5], [0.7, 1], [0, 1], [0.3, 0.5]]) });
  register('shield', { label: 'Shield', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w * 0.5, 0); p.lineTo(w, h * 0.12); p.lineTo(w, h * 0.45);
    p.bezierCurveTo(w, h * 0.75, w * 0.75, h * 0.9, w * 0.5, h);
    p.bezierCurveTo(w * 0.25, h * 0.9, 0, h * 0.75, 0, h * 0.45); p.lineTo(0, h * 0.12); p.closePath(); } });
  register('leaf', { label: 'Leaf', cat: 'creative', build: function (p, w, h) {
    p.moveTo(0, h); p.bezierCurveTo(0, h * 0.3, w * 0.3, 0, w, 0); p.bezierCurveTo(w, h * 0.7, w * 0.7, h, 0, h); p.closePath(); } });
  register('flower', { label: 'Flower', cat: 'creative', build: function (p, w, h) {
    var n = 8, cx = w / 2, cy = h / 2, R = 0.5, r = 0.32;
    for (var i = 0; i < n; i++) {
      var a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2;
      var x0 = cx + r * w * Math.cos(a0), y0 = cy + r * h * Math.sin(a0);
      if (!i) p.moveTo(x0, y0);
      p.quadraticCurveTo(cx + R * 1.28 * w * Math.cos(am), cy + R * 1.28 * h * Math.sin(am), cx + r * w * Math.cos(a1), cy + r * h * Math.sin(a1));
    } p.closePath(); } });
  register('badge', { label: 'Badge', cat: 'creative', build: function (p, w, h) {
    var n = 12;
    for (var i = 0; i < n; i++) {
      var a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2, r = 0.44;
      if (!i) p.moveTo(w / 2 + r * w * Math.cos(a0), h / 2 + r * h * Math.sin(a0));
      p.quadraticCurveTo(w / 2 + 0.56 * w * Math.cos(am), h / 2 + 0.56 * h * Math.sin(am), w / 2 + r * w * Math.cos(a1), h / 2 + r * h * Math.sin(a1));
    } p.closePath(); } });
  register('speech', { label: 'Speech Bubble', cat: 'creative', build: function (p, w, h) {
    var bh = h * 0.78, r = Math.min(w, bh) * 0.18;
    p.moveTo(r, 0); p.lineTo(w - r, 0); p.arcTo(w, 0, w, r, r); p.lineTo(w, bh - r); p.arcTo(w, bh, w - r, bh, r);
    p.lineTo(w * 0.42, bh); p.lineTo(w * 0.2, h); p.lineTo(w * 0.24, bh); p.lineTo(r, bh); p.arcTo(0, bh, 0, bh - r, r);
    p.lineTo(0, r); p.arcTo(0, 0, r, 0, r); p.closePath(); } });
  register('cross', { label: 'Cross', cat: 'creative', build: poly([[0.33, 0], [0.67, 0], [0.67, 0.33], [1, 0.33], [1, 0.67], [0.67, 0.67], [0.67, 1], [0.33, 1], [0.33, 0.67], [0, 0.67], [0, 0.33], [0.33, 0.33]]) });
  register('moon', { label: 'Moon', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w * 0.62, 0);
    p.bezierCurveTo(w * 0.05, h * 0.05, -w * 0.05, h * 0.9, w * 0.62, h);
    p.bezierCurveTo(w * 0.3, h * 0.82, w * 0.25, h * 0.2, w * 0.62, 0); p.closePath(); } });
  register('drop', { label: 'Drop', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w / 2, 0); p.bezierCurveTo(w * 0.62, h * 0.25, w, h * 0.45, w, h * 0.66);
    p.bezierCurveTo(w, h * 0.86, w * 0.78, h, w / 2, h); p.bezierCurveTo(w * 0.22, h, 0, h * 0.86, 0, h * 0.66);
    p.bezierCurveTo(0, h * 0.45, w * 0.38, h * 0.25, w / 2, 0); p.closePath(); } });
  register('lightning', { label: 'Lightning', cat: 'creative', build: poly([[0.55, 0], [0.1, 0.58], [0.45, 0.58], [0.35, 1], [0.9, 0.38], [0.55, 0.38], [0.7, 0]]) });
  register('blob', { label: 'Blob', cat: 'creative', build: function (p, w, h) {
    p.moveTo(w * 0.5, 0); p.bezierCurveTo(w * 0.85, 0, w, h * 0.25, w * 0.95, h * 0.52);
    p.bezierCurveTo(w * 0.9, h * 0.85, w * 0.66, h, w * 0.42, h * 0.96); p.bezierCurveTo(w * 0.12, h * 0.92, 0, h * 0.7, w * 0.04, h * 0.42);
    p.bezierCurveTo(w * 0.08, h * 0.15, w * 0.25, 0, w * 0.5, 0); p.closePath(); } });
  register('ticket', { label: 'Ticket', cat: 'creative', build: function (p, w, h) {
    var r = Math.min(w, h) * 0.12; p.moveTo(0, 0); p.lineTo(w, 0); p.lineTo(w, h / 2 - r); p.arc(w, h / 2, r, -Math.PI / 2, Math.PI / 2, true);
    p.lineTo(w, h); p.lineTo(0, h); p.lineTo(0, h / 2 + r); p.arc(0, h / 2, r, Math.PI / 2, -Math.PI / 2, true); p.closePath(); } });
  register('frame-ring', { label: 'Ring', cat: 'creative', build: function (p, w, h) {
    p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); p.ellipse(w / 2, h / 2, w * 0.32, h * 0.32, 0, Math.PI * 2, 0, true); } });
  register('stamp', { label: 'Stamp', cat: 'creative', build: function (p, w, h) {
    var n = Math.max(6, Math.round(w / 40)), m = Math.max(6, Math.round(h / 40)), rx = w / n / 2.6, ry = h / m / 2.6, r = Math.min(rx, ry);
    p.moveTo(0, 0);
    for (var i = 0; i < n; i++) { var cx = (i + 0.5) * w / n; p.lineTo(cx - r, 0); p.arc(cx, 0, r, Math.PI, 0, true); } p.lineTo(w, 0);
    for (i = 0; i < m; i++) { var cy = (i + 0.5) * h / m; p.lineTo(w, cy - r); p.arc(w, cy, r, -Math.PI / 2, Math.PI / 2, true); } p.lineTo(w, h);
    for (i = n - 1; i >= 0; i--) { cx = (i + 0.5) * w / n; p.lineTo(cx + r, h); p.arc(cx, h, r, 0, Math.PI, true); } p.lineTo(0, h);
    for (i = m - 1; i >= 0; i--) { cy = (i + 0.5) * h / m; p.lineTo(0, cy + r); p.arc(0, cy, r, Math.PI / 2, -Math.PI / 2, true); } p.closePath(); } });


  // ---------- More shapes ----------
  register('squircle', { label: 'Squircle', cat: 'more', build: function (p, w, h) { var k = 0.08; p.moveTo(w / 2, 0); p.bezierCurveTo(w * (1 - k), 0, w, h * k, w, h / 2); p.bezierCurveTo(w, h * (1 - k), w * (1 - k), h, w / 2, h); p.bezierCurveTo(w * k, h, 0, h * (1 - k), 0, h / 2); p.bezierCurveTo(0, h * k, w * k, 0, w / 2, 0); p.closePath(); } });
  register('decagon', { label: 'Decagon', cat: 'more', build: regular(10) });
  register('dodecagon', { label: 'Dodecagon', cat: 'more', build: regular(12) });
  register('star-8', { label: '8-Point Star', cat: 'more', build: star(8, 0.3) });
  register('star-12', { label: '12-Point Star', cat: 'more', build: star(12, 0.36) });
  register('sun', { label: 'Sun', cat: 'more', build: star(20, 0.4) });
  register('plus', { label: 'Plus', cat: 'more', build: poly([[0.4, 0], [0.6, 0], [0.6, 0.4], [1, 0.4], [1, 0.6], [0.6, 0.6], [0.6, 1], [0.4, 1], [0.4, 0.6], [0, 0.6], [0, 0.4], [0.4, 0.4]]) });
  register('x-shape', { label: 'X Cross', cat: 'more', build: poly([[0.2, 0], [0.5, 0.3], [0.8, 0], [1, 0.2], [0.7, 0.5], [1, 0.8], [0.8, 1], [0.5, 0.7], [0.2, 1], [0, 0.8], [0.3, 0.5], [0, 0.2]]) });
  register('tag', { label: 'Tag', cat: 'more', build: poly([[0, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0, 1]]) });
  register('ribbon', { label: 'Ribbon Banner', cat: 'more', build: poly([[0, 0], [1, 0], [0.88, 0.5], [1, 1], [0, 1], [0.12, 0.5]]) });
  register('bookmark', { label: 'Bookmark', cat: 'more', build: poly([[0, 0], [1, 0], [1, 1], [0.5, 0.78], [0, 1]]) });
  register('house', { label: 'House', cat: 'more', build: poly([[0.5, 0], [1, 0.42], [1, 1], [0, 1], [0, 0.42]]) });
  register('kite', { label: 'Kite', cat: 'more', build: poly([[0.5, 0], [1, 0.35], [0.5, 1], [0, 0.35]]) });
  register('pentagon-badge', { label: 'Home Plate', cat: 'more', build: poly([[0, 0], [1, 0], [1, 0.7], [0.5, 1], [0, 0.7]]) });
  register('step', { label: 'Step Arrow', cat: 'more', build: poly([[0, 0], [0.8, 0], [1, 0.5], [0.8, 1], [0, 1]]) });
  register('double-arrow', { label: 'Double Arrow', cat: 'more', build: poly([[0, 0.5], [0.25, 0], [0.25, 0.3], [0.75, 0.3], [0.75, 0], [1, 0.5], [0.75, 1], [0.75, 0.7], [0.25, 0.7], [0.25, 1]]) });
  register('egg', { label: 'Egg', cat: 'more', build: function (p, w, h) { p.moveTo(w / 2, 0); p.bezierCurveTo(w * 0.85, 0, w, h * 0.55, w, h * 0.68); p.bezierCurveTo(w, h * 0.9, w * 0.78, h, w / 2, h); p.bezierCurveTo(w * 0.22, h, 0, h * 0.9, 0, h * 0.68); p.bezierCurveTo(0, h * 0.55, w * 0.15, 0, w / 2, 0); p.closePath(); } });
  register('scallop', { label: 'Scallop Circle', cat: 'more', build: function (p, w, h) { var n = 16; for (var i = 0; i < n; i++) { var a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2; if (!i) p.moveTo(w / 2 + 0.45 * w * Math.cos(a0), h / 2 + 0.45 * h * Math.sin(a0)); p.quadraticCurveTo(w / 2 + 0.53 * w * Math.cos(am), h / 2 + 0.53 * h * Math.sin(am), w / 2 + 0.45 * w * Math.cos(a1), h / 2 + 0.45 * h * Math.sin(a1)); } p.closePath(); } });
  register('wave', { label: 'Wave Card', cat: 'more', build: function (p, w, h) { var a = h * 0.05, n = 8, i; p.moveTo(0, a); for (i = 0; i < n; i++) p.quadraticCurveTo(w * (i + 0.5) / n, i % 2 ? 2 * a : 0, w * (i + 1) / n, a); p.lineTo(w, h - a); for (i = n; i > 0; i--) p.quadraticCurveTo(w * (i - 0.5) / n, i % 2 ? h : h - 2 * a, w * (i - 1) / n, h - a); p.closePath(); } });
  register('window', { label: 'Arched Window', cat: 'more', build: function (p, w, h) { var r = w / 2; p.moveTo(0, h); p.lineTo(0, r); p.quadraticCurveTo(0, 0, r, 0); p.quadraticCurveTo(w, 0, w, r); p.lineTo(w, h); p.closePath(); } });
  register('round-triangle', { label: 'Soft Triangle', cat: 'more', build: function (p, w, h) { p.moveTo(w * 0.42, h * 0.06); p.quadraticCurveTo(w / 2, -h * 0.02, w * 0.58, h * 0.06); p.lineTo(w * 0.98, h * 0.86); p.quadraticCurveTo(w, h, w * 0.88, h); p.lineTo(w * 0.12, h); p.quadraticCurveTo(0, h, w * 0.02, h * 0.86); p.closePath(); } });
  register('circle-cut', { label: 'Pac Circle', cat: 'more', build: function (p, w, h) { p.moveTo(w / 2, h / 2); p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, Math.PI * 0.2, Math.PI * 1.8); p.closePath(); } });
  register('half-round', { label: 'Pill', cat: 'more', build: function (p, w, h, o) { rrect(p, 0, 0, w, h, Math.min(w, h) / 2); } });
  register('diamond-round', { label: 'Soft Diamond', cat: 'more', build: function (p, w, h) { p.moveTo(w * 0.42, h * 0.04); p.quadraticCurveTo(w / 2, 0, w * 0.58, h * 0.04); p.lineTo(w * 0.96, h * 0.42); p.quadraticCurveTo(w, h / 2, w * 0.96, h * 0.58); p.lineTo(w * 0.58, h * 0.96); p.quadraticCurveTo(w / 2, h, w * 0.42, h * 0.96); p.lineTo(w * 0.04, h * 0.58); p.quadraticCurveTo(0, h / 2, w * 0.04, h * 0.42); p.closePath(); } });
  register('puzzle', { label: 'Puzzle Piece', cat: 'more', build: function (p, w, h) { var r = Math.min(w, h) * 0.12; p.moveTo(0, 0); p.lineTo(w * 0.5 - r, 0); p.arc(w * 0.5, -r * 0.2, r, Math.PI * 0.8, Math.PI * 0.2, false); p.lineTo(w, 0); p.lineTo(w, h * 0.5 - r); p.arc(w + r * 0.2, h * 0.5, r, Math.PI * 1.3, Math.PI * 0.7, false); p.lineTo(w, h); p.lineTo(0, h); p.closePath(); } });
  register('film', { label: 'Film Frame', cat: 'more', build: function (p, w, h) { rrect(p, 0, 0, w, h, 0); var s = Math.min(w, h) * 0.05, n = Math.max(4, Math.round(w / (s * 2.4))); for (var i = 0; i < n; i++) { var x = (i + 0.5) * w / n - s / 2; p.rect(x + s, s * 0.6, -s, s); p.rect(x + s, h - s * 1.6, -s, s); } } });
  register('line', { label: 'Line', cat: 'more', hidden: true, build: function (p, w, h) { p.rect(0, 0, w, h); } });

  // ---------- Custom (user-defined) ----------
  // o.custom = {kind:'poly'|'path', pts:[[x,y]...] normalised, d:'svg path', bbox:{x,y,w,h}}
  register('custom', { label: 'Custom', cat: 'custom', hidden: true, build: function (p, w, h, o) {
    var c = o.custom; if (!c) { rrect(p, 0, 0, w, h, 0); return; }
    if (c.kind === 'path' && c.d) {
      try {
        var src = new Path2D(c.d), b = c.bbox || { x: 0, y: 0, w: 100, h: 100 };
        var m = new DOMMatrix().scale(w / b.w, h / b.h).translate(-b.x, -b.y);
        p.addPath(src, m); return;
      } catch (e) { rrect(p, 0, 0, w, h, 0); return; }
    }
    var pts = c.pts || [];
    if (pts.length < 3) { rrect(p, 0, 0, w, h, 0); return; }
    if (c.smooth) { // freehand: smooth through midpoints
      p.moveTo(pts[0][0] * w, pts[0][1] * h);
      for (var i = 1; i < pts.length - 1; i++) { var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; p.quadraticCurveTo(pts[i][0] * w, pts[i][1] * h, mx * w, my * h); }
      p.closePath(); return;
    }
    poly(pts)(p, w, h);
  } });

  function path(obj, w, h) {
    var p = new Path2D(), d = defs[obj.shape] || defs.rectangle;
    d.build(p, w == null ? obj.w : w, h == null ? obj.h : h, obj);
    return p;
  }

  // Normalise an SVG path: measure its bounding box with a hidden SVG element.
  function measureSvgPath(d) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), pe = document.createElementNS(ns, 'path');
    svg.setAttribute('style', 'position:absolute;left:-9999px;width:10px;height:10px'); pe.setAttribute('d', d); svg.appendChild(pe); document.body.appendChild(svg);
    var b; try { b = pe.getBBox(); } catch (e) { b = null; } document.body.removeChild(svg);
    if (!b || !b.width || !b.height) return null; return { x: b.x, y: b.y, w: b.width, h: b.height };
  }
  function normalisePoints(pts) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x0 || 1, h = Math.max.apply(0, ys) - y0 || 1;
    return { pts: pts.map(function (p) { return [(p[0] - x0) / w, (p[1] - y0) / h]; }), ratio: w / h };
  }

  return {
    register: register, path: path, defs: defs,
    list: function (cat) { return order.filter(function (id) { return !defs[id].hidden && (!cat || defs[id].cat === cat); }).map(function (id) { return { id: id, label: defs[id].label, cat: defs[id].cat }; }); },
    isSquare: function (id) { return !!(defs[id] && defs[id].square); },
    measureSvgPath: measureSvgPath, normalisePoints: normalisePoints, rrect: rrect
  };
})();
