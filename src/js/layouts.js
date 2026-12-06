/* Layouts, canvas presets and templates. Cells are normalised rects {x,y,w,h} in 0..1 with an optional shape. */
var Layouts = (function () {
  // P(id, name, w, h, group, unit, dpi): unit 'px' | 'mm' | 'in'. Physical sizes are converted at the given DPI (default 300).
  function P(id, name, w, h, grp, unit, dpi) {
    unit = unit || 'px'; dpi = dpi || (unit === 'px' ? 72 : 300);
    var k = unit === 'mm' ? dpi / 25.4 : unit === 'in' ? dpi : 1;
    return { id: id, name: name, w: Math.round(w * k), h: Math.round(h * k), grp: grp, unit: unit, uw: w, uh: h, dpi: dpi };
  }
  var presets = [
    P('square', 'Square', 1080, 1080, 'Social Media'), P('ig-post', 'Instagram Post', 1080, 1080, 'Social Media'), P('ig-portrait', 'Instagram Portrait 4:5', 1080, 1350, 'Social Media'),
    P('ig-landscape', 'Instagram Landscape', 1080, 566, 'Social Media'), P('ig-story', 'Instagram Story / Reel', 1080, 1920, 'Social Media'), P('ig-profile', 'Instagram Profile Photo', 320, 320, 'Social Media'),
    P('fb-post', 'Facebook Post', 1200, 630, 'Social Media'), P('fb-square', 'Facebook Square Post', 1080, 1080, 'Social Media'), P('fb-cover', 'Facebook Cover', 1640, 624, 'Social Media'), P('fb-event', 'Facebook Event Cover', 1920, 1005, 'Social Media'), P('fb-story', 'Facebook Story', 1080, 1920, 'Social Media'),
    P('x-post', 'X / Twitter Post', 1600, 900, 'Social Media'), P('x-header', 'X / Twitter Header', 1500, 500, 'Social Media'), P('linkedin', 'LinkedIn Post', 1200, 627, 'Social Media'), P('linkedin-sq', 'LinkedIn Square Post', 1200, 1200, 'Social Media'), P('linkedin-banner', 'LinkedIn Banner', 1584, 396, 'Social Media'),
    P('pinterest', 'Pinterest Pin 2:3', 1000, 1500, 'Social Media'), P('pinterest-long', 'Pinterest Long Pin', 1000, 2100, 'Social Media'), P('tiktok', 'TikTok Video', 1080, 1920, 'Social Media'), P('whatsapp', 'WhatsApp Status', 1080, 1920, 'Social Media'),
    P('snapchat', 'Snapchat Story', 1080, 1920, 'Social Media'), P('threads', 'Threads Post', 1080, 1350, 'Social Media'), P('tumblr', 'Tumblr Post', 1280, 1920, 'Social Media'), P('discord-banner', 'Discord Banner', 960, 540, 'Social Media'),
    P('yt-thumb', 'YouTube Thumbnail', 1280, 720, 'Video & Streaming'), P('yt-banner', 'YouTube Channel Art', 2560, 1440, 'Video & Streaming'), P('yt-short', 'YouTube Shorts', 1080, 1920, 'Video & Streaming'), P('yt-profile', 'YouTube Profile', 800, 800, 'Video & Streaming'),
    P('twitch-banner', 'Twitch Banner', 1200, 480, 'Video & Streaming'), P('twitch-offline', 'Twitch Offline Screen', 1920, 1080, 'Video & Streaming'), P('podcast', 'Podcast Cover', 3000, 3000, 'Video & Streaming'), P('spotify', 'Spotify Playlist Cover', 640, 640, 'Video & Streaming'), P('album', 'Album / CD Cover', 1400, 1400, 'Video & Streaming'),
    P('hd', 'Full HD 16:9', 1920, 1080, 'Screens & Devices'), P('hd720', 'HD 720p', 1280, 720, 'Screens & Devices'), P('qhd', 'QHD 1440p', 2560, 1440, 'Screens & Devices'), P('4k', '4K UHD', 3840, 2160, 'Screens & Devices'), P('ultrawide', 'Ultrawide 21:9', 3440, 1440, 'Screens & Devices'),
    P('wallpaper-phone', 'iPhone Wallpaper', 1179, 2556, 'Screens & Devices'), P('android', 'Android Wallpaper', 1440, 3200, 'Screens & Devices'), P('ipad', 'iPad Wallpaper', 2048, 2732, 'Screens & Devices'), P('macbook', 'MacBook Wallpaper', 2560, 1664, 'Screens & Devices'),
    P('presentation', 'Presentation 16:9', 1920, 1080, 'Screens & Devices'), P('presentation-43', 'Presentation 4:3', 1024, 768, 'Screens & Devices'), P('email-header', 'Email Header', 600, 200, 'Web'), P('blog', 'Blog Featured Image', 1200, 628, 'Web'), P('web-banner', 'Website Hero Banner', 1920, 600, 'Web'),
    P('leaderboard', 'Ad Leaderboard 728×90', 728, 90, 'Web'), P('rectangle-ad', 'Ad Medium Rectangle', 300, 250, 'Web'), P('skyscraper', 'Ad Skyscraper', 160, 600, 'Web'), P('favicon', 'App Icon', 1024, 1024, 'Web'),
    P('a0', 'A0', 841, 1189, 'Paper Sizes', 'mm', 150), P('a1', 'A1', 594, 841, 'Paper Sizes', 'mm', 150), P('a2', 'A2', 420, 594, 'Paper Sizes', 'mm', 200), P('a3', 'A3', 297, 420, 'Paper Sizes', 'mm'), P('a4', 'A4', 210, 297, 'Paper Sizes', 'mm'),
    P('a5', 'A5', 148, 210, 'Paper Sizes', 'mm'), P('a6', 'A6', 105, 148, 'Paper Sizes', 'mm'), P('a7', 'A7', 74, 105, 'Paper Sizes', 'mm'), P('b4', 'B4', 250, 353, 'Paper Sizes', 'mm'), P('b5', 'B5', 176, 250, 'Paper Sizes', 'mm'),
    P('letter', 'US Letter', 8.5, 11, 'Paper Sizes', 'in'), P('legal', 'US Legal', 8.5, 14, 'Paper Sizes', 'in'), P('tabloid', 'Tabloid / Ledger', 11, 17, 'Paper Sizes', 'in'), P('executive', 'Executive', 7.25, 10.5, 'Paper Sizes', 'in'), P('half-letter', 'Half Letter', 5.5, 8.5, 'Paper Sizes', 'in'),
    P('2x2', 'Passport 2×2 in (US)', 2, 2, 'Photo Prints', 'in'), P('35x45', 'Passport 35×45 mm', 35, 45, 'Photo Prints', 'mm'), P('passport-sheet', 'Passport Sheet 4×6', 4, 6, 'Photo Prints', 'in'), P('wallet', 'Wallet 2.5×3.5 in', 2.5, 3.5, 'Photo Prints', 'in'),
    P('3.5x5', 'Photo 3.5×5 in', 5, 3.5, 'Photo Prints', 'in'), P('4x6', 'Photo 4×6 in', 6, 4, 'Photo Prints', 'in'), P('5x7', 'Photo 5×7 in', 7, 5, 'Photo Prints', 'in'), P('8x10', 'Photo 8×10 in', 10, 8, 'Photo Prints', 'in'), P('4x4', 'Square 4×4 in', 4, 4, 'Photo Prints', 'in'),
    P('8x8', 'Square 8×8 in', 8, 8, 'Photo Prints', 'in'), P('12x12', 'Square 12×12 in', 12, 12, 'Photo Prints', 'in'), P('11x14', 'Print 11×14 in', 11, 14, 'Photo Prints', 'in', 200), P('16x20', 'Print 16×20 in', 16, 20, 'Photo Prints', 'in', 150), P('20x30', 'Print 20×30 in', 20, 30, 'Photo Prints', 'in', 150), P('10x15cm', 'Photo 10×15 cm', 150, 100, 'Photo Prints', 'mm'),
    P('business-card', 'Business Card (US)', 3.5, 2, 'Cards & Stationery', 'in'), P('business-card-eu', 'Business Card (EU) 85×55', 85, 55, 'Cards & Stationery', 'mm'), P('id-card', 'ID Card CR80', 85.6, 54, 'Cards & Stationery', 'mm'), P('postcard', 'Postcard 6×4 in', 6, 4, 'Cards & Stationery', 'in'),
    P('postcard-a6', 'Postcard A6', 148, 105, 'Cards & Stationery', 'mm'), P('greeting', 'Greeting Card 5×7 in', 5, 7, 'Cards & Stationery', 'in'), P('invitation', 'Invitation 5×7 in', 5, 7, 'Cards & Stationery', 'in'), P('dl', 'DL Flyer / Envelope', 99, 210, 'Cards & Stationery', 'mm'),
    P('bookmark', 'Bookmark 2×6 in', 2, 6, 'Cards & Stationery', 'in'), P('sticker-round', 'Round Sticker 3 in', 3, 3, 'Cards & Stationery', 'in'), P('label', 'Label 4×6 in', 4, 6, 'Cards & Stationery', 'in'), P('gift-tag', 'Gift Tag 2×3.5 in', 2, 3.5, 'Cards & Stationery', 'in'),
    P('flyer-letter', 'Flyer US Letter', 8.5, 11, 'Marketing & Print', 'in'), P('flyer-a5', 'Flyer A5', 148, 210, 'Marketing & Print', 'mm'), P('poster', 'Poster 18×24 in', 18, 24, 'Marketing & Print', 'in', 150), P('poster-24x36', 'Poster 24×36 in', 24, 36, 'Marketing & Print', 'in', 100),
    P('brochure', 'Tri-fold Brochure', 11, 8.5, 'Marketing & Print', 'in'), P('rollup', 'Roll-up Banner 85×200 cm', 850, 2000, 'Marketing & Print', 'mm', 72), P('menu', 'Menu A4', 210, 297, 'Marketing & Print', 'mm'), P('magazine', 'Magazine Cover 8.5×11', 8.5, 11, 'Marketing & Print', 'in'),
    P('book-cover', 'Book Cover 6×9 in', 6, 9, 'Marketing & Print', 'in'), P('ebook', 'eBook Cover', 1600, 2560, 'Marketing & Print'), P('certificate', 'Certificate (Letter, landscape)', 11, 8.5, 'Marketing & Print', 'in'), P('calendar', 'Wall Calendar 11×8.5', 11, 8.5, 'Marketing & Print', 'in')
  ];

  function rows(counts) { // e.g. [2,3] -> two rows
    var cells = [], n = counts.length;
    counts.forEach(function (c, r) { for (var i = 0; i < c; i++) cells.push({ x: i / c, y: r / n, w: 1 / c, h: 1 / n }); });
    return cells;
  }
  function cols(counts) { return rows(counts).map(function (c) { return { x: c.y, y: c.x, w: c.h, h: c.w }; }); }
  function bigLeft(n, f) { f = f || 0.6; var r = n - 1, c = [{ x: 0, y: 0, w: f, h: 1 }]; var g = sub(r); g.forEach(function (q) { c.push({ x: f + q.x * (1 - f), y: q.y, w: q.w * (1 - f), h: q.h }); }); return c; }
  function bigTop(n, f) { f = f || 0.6; var c = [{ x: 0, y: 0, w: 1, h: f }]; sub(n - 1, true).forEach(function (q) { c.push({ x: q.x, y: f + q.y * (1 - f), w: q.w, h: q.h * (1 - f) }); }); return c; }
  function sub(r, wide) { // arrangement of r cells in a box
    if (r <= 3) return wide ? rows([r]) : cols([r]);
    var a = Math.ceil(r / 2), b = r - a; return wide ? rows([a, b]) : cols([a, b]);
  }
  function center(n) { // big centre with surrounding cells
    var c = [{ x: 0.25, y: 0.25, w: 0.5, h: 0.5 }], ring = [[0, 0, 0.25, 0.5], [0.25, 0, 0.5, 0.25], [0.75, 0, 0.25, 0.5], [0.75, 0.5, 0.25, 0.5], [0.25, 0.75, 0.5, 0.25], [0, 0.5, 0.25, 0.5]];
    for (var i = 0; i < n - 1 && i < ring.length; i++) c.push({ x: ring[i][0], y: ring[i][1], w: ring[i][2], h: ring[i][3] });
    return c;
  }
  function balanced(n) { var c = Math.ceil(Math.sqrt(n)), r = Math.ceil(n / c), out = [], left = n; for (var i = 0; i < r; i++) { var k = Math.ceil(left / (r - i)); out.push(k); left -= k; } return out; }

  var groups = [];
  function L(n, name, cells, shape) { if (shape) cells = cells.map(function (c) { return Object.assign({ shape: shape }, c); }); return { id: n + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), n: n, name: name, cells: cells }; }

  groups.push({ n: 1, items: [
    L(1, 'Full Canvas', [{ x: 0, y: 0, w: 1, h: 1 }]),
    L(1, 'Center', [{ x: 0.12, y: 0.12, w: 0.76, h: 0.76 }]),
    L(1, 'Circle', [{ x: 0.12, y: 0.12, w: 0.76, h: 0.76, shape: 'circle', sq: true }]),
    L(1, 'Rounded', [{ x: 0.08, y: 0.08, w: 0.84, h: 0.84, shape: 'rounded' }]),
    L(1, 'Heart', [{ x: 0.1, y: 0.1, w: 0.8, h: 0.8, shape: 'heart', sq: true }]),
    L(1, 'Arch', [{ x: 0.15, y: 0.06, w: 0.7, h: 0.88, shape: 'arch' }])
  ] });
  groups.push({ n: 2, items: [
    L(2, 'Vertical Split', cols([2]).length ? rows([2]) : []),
    L(2, 'Horizontal Split', cols([2])),
    L(2, '50 / 50', rows([2])),
    L(2, '30 / 70', [{ x: 0, y: 0, w: 0.3, h: 1 }, { x: 0.3, y: 0, w: 0.7, h: 1 }]),
    L(2, '70 / 30', [{ x: 0, y: 0, w: 0.7, h: 1 }, { x: 0.7, y: 0, w: 0.3, h: 1 }]),
    L(2, 'Two Circles', [{ x: 0.04, y: 0.27, w: 0.44, h: 0.46, shape: 'circle', sq: true }, { x: 0.52, y: 0.27, w: 0.44, h: 0.46, shape: 'circle', sq: true }]),
    L(2, 'Diagonal Overlap', [{ x: 0.05, y: 0.05, w: 0.55, h: 0.55 }, { x: 0.4, y: 0.4, w: 0.55, h: 0.55 }])
  ] });
  groups.push({ n: 3, items: [
    L(3, 'One Large + Two Small', bigLeft(3)),
    L(3, 'Large Top + Two', bigTop(3)),
    L(3, 'Three Horizontal', rows([3])),
    L(3, 'Three Vertical', cols([3])),
    L(3, 'Center + Sides', [{ x: 0, y: 0, w: 0.25, h: 1 }, { x: 0.25, y: 0, w: 0.5, h: 1 }, { x: 0.75, y: 0, w: 0.25, h: 1 }]),
    L(3, 'Three Circles', [0, 1, 2].map(function (i) { return { x: 0.02 + i * 0.33, y: 0.35, w: 0.3, h: 0.3, shape: 'circle', sq: true }; }))
  ] });
  groups.push({ n: 4, items: [
    L(4, '2 × 2', rows([2, 2])),
    L(4, 'Four Vertical', cols([4])),
    L(4, 'Four Horizontal', rows([4])),
    L(4, 'One Large + Three', bigLeft(4)),
    L(4, 'Large Top + Three', bigTop(4)),
    L(4, 'Four Circles', rows([2, 2]).map(function (c) { return { x: c.x + 0.04, y: c.y + 0.04, w: c.w - 0.08, h: c.h - 0.08, shape: 'circle', sq: true }; })),
    L(4, 'Hearts', rows([2, 2]).map(function (c) { return { x: c.x + 0.03, y: c.y + 0.03, w: c.w - 0.06, h: c.h - 0.06, shape: 'heart', sq: true }; }))
  ] });
  for (var n = 5; n <= 12; n++) {
    var items = [L(n, 'Grid', rows(balanced(n))), L(n, 'Columns Grid', cols(balanced(n))), L(n, 'Large Left', bigLeft(n)), L(n, 'Large Top', bigTop(n))];
    if (n <= 7) items.push(L(n, 'Center Focus', center(n)));
    if (n <= 8) items.push(L(n, 'Strips', rows([n])));
    items.push(L(n, 'Circle Grid', rows(balanced(n)).map(function (c) { return { x: c.x + c.w * 0.06, y: c.y + c.h * 0.06, w: c.w * 0.88, h: c.h * 0.88, shape: 'circle', sq: true }; })));
    items.push(L(n, 'Hexagons', rows(balanced(n)).map(function (c) { return { x: c.x + c.w * 0.04, y: c.y + c.h * 0.04, w: c.w * 0.92, h: c.h * 0.92, shape: 'hexagon', sq: true }; })));
    groups.push({ n: n, items: items });
  }

  // ---- extra creative layouts (diagonals, masonry, scatter, pinwheel...) ----
  function C(pts) { return { x: 0, y: 0, w: 1, h: 1, shape: 'custom', custom: { kind: 'poly', pts: pts } }; }
  function masonry(n, c) { var per = [], i, out = []; for (i = 0; i < c; i++) per.push(0); for (i = 0; i < n; i++) per[i % c]++; per.forEach(function (k, ci) { var hs = [], tot = 0; for (var j = 0; j < k; j++) { var v = (j + ci) % 2 ? 0.8 : 1.25; hs.push(v); tot += v; } var y = 0; hs.forEach(function (v) { out.push({ x: ci / c, y: y / tot, w: 1 / c, h: v / tot }); y += v; }); }); return out; }
  function scatter(n) { var rots = [-8, 6, -4, 9, -10, 5, -6, 8], out = [], c = Math.ceil(Math.sqrt(n)), r = Math.ceil(n / c); for (var i = 0; i < n; i++) { var cx = (i % c + 0.5) / c, cy = (Math.floor(i / c) + 0.5) / r, w = 0.92 / c, h = 0.92 / r; out.push({ x: cx - w / 2 + ((i * 37) % 7 - 3) / 200, y: cy - h / 2 + ((i * 53) % 7 - 3) / 200, w: w, h: h, rot: rots[i % rots.length], free: true }); } return out; }
  function add(n, item) { var g = groups.filter(function (x) { return x.n === n; })[0]; if (g) g.items.push(item); }
  add(2, L(2, 'Diagonal Split', [C([[0, 0], [0.59, 0], [0.39, 1], [0, 1]]), C([[0.61, 0], [1, 0], [1, 1], [0.41, 1]])]));
  add(2, L(2, 'Big + Inset', [{ x: 0, y: 0, w: 1, h: 1 }, { x: 0.58, y: 0.58, w: 0.36, h: 0.36, shape: 'circle', sq: true, free: true }]));
  add(2, L(2, 'Polaroid Pair', scatter(2)));
  add(3, L(3, 'Diagonal Trio', [C([[0, 0], [0.42, 0], [0.22, 1], [0, 1]]), C([[0.44, 0], [0.78, 0], [0.58, 1], [0.24, 1]]), C([[0.8, 0], [1, 0], [1, 1], [0.6, 1]])]));
  add(3, L(3, 'L-Shape', [{ x: 0, y: 0, w: 0.66, h: 0.66 }, { x: 0.66, y: 0, w: 0.34, h: 1 }, { x: 0, y: 0.66, w: 0.66, h: 0.34 }]));
  add(3, L(3, 'Stacked Hearts', [0, 1, 2].map(function (i) { return { x: 0.03 + i * 0.32, y: 0.3 + (i % 2) * 0.1, w: 0.3, h: 0.3, shape: 'heart', sq: true, free: true }; })));
  add(3, L(3, 'Polaroid Scatter', scatter(3)));
  add(4, L(4, 'Triangle Cross', [C([[0.03, 0], [0.97, 0], [0.5, 0.47]]), C([[1, 0.03], [1, 0.97], [0.53, 0.5]]), C([[0.03, 1], [0.97, 1], [0.5, 0.53]]), C([[0, 0.03], [0, 0.97], [0.47, 0.5]])]));
  add(4, L(4, 'Diagonal Strips', [C([[0, 0], [0.3, 0], [0.15, 1], [0, 1]]), C([[0.32, 0], [0.58, 0], [0.43, 1], [0.17, 1]]), C([[0.6, 0], [0.86, 0], [0.71, 1], [0.45, 1]]), C([[0.88, 0], [1, 0], [1, 1], [0.73, 1]])]));
  add(4, L(4, 'Masonry', masonry(4, 2)));
  add(4, L(4, 'Polaroid Scatter', scatter(4)));
  add(4, L(4, 'Center Circle', [{ x: 0, y: 0, w: 0.5, h: 0.5 }, { x: 0.5, y: 0, w: 0.5, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }, { x: 0.3, y: 0.3, w: 0.4, h: 0.4, shape: 'circle', sq: true, free: true }]));
  add(5, L(5, 'Pinwheel', [{ x: 0, y: 0, w: 0.66, h: 0.33 }, { x: 0.66, y: 0, w: 0.34, h: 0.66 }, { x: 0.34, y: 0.66, w: 0.66, h: 0.34 }, { x: 0, y: 0.33, w: 0.34, h: 0.67 }, { x: 0.34, y: 0.33, w: 0.32, h: 0.33 }]));
  add(5, L(5, 'Magazine', [{ x: 0, y: 0, w: 0.66, h: 0.6 }, { x: 0.66, y: 0, w: 0.34, h: 0.3 }, { x: 0.66, y: 0.3, w: 0.34, h: 0.3 }, { x: 0, y: 0.6, w: 0.5, h: 0.4 }, { x: 0.5, y: 0.6, w: 0.5, h: 0.4 }]));
  for (var mn = 5; mn <= 12; mn++) { add(mn, L(mn, 'Masonry', masonry(mn, mn <= 6 ? 3 : 4))); add(mn, L(mn, 'Polaroid Scatter', scatter(mn))); }
  add(6, L(6, 'Film Strip', rows([6]).map(function (c) { return { x: c.x, y: 0.25, w: c.w, h: 0.5 }; })));
  add(7, L(7, 'Honeycomb', [[0.25, 0], [0.5, 0], [0.125, 0.34], [0.375, 0.34], [0.625, 0.34], [0.25, 0.68], [0.5, 0.68]].map(function (q) { return { x: q[0] + 0.0, y: q[1], w: 0.25, h: 0.32, shape: 'hexagon', sq: true, free: true }; })));
  add(9, L(9, 'Big Center 3×3', [{ x: 1 / 3, y: 1 / 3, w: 1 / 3, h: 1 / 3 }].concat(rows([3, 3, 3]).filter(function (c, i) { return i !== 4; }))));
  groups[1].items[0] = L(2, 'Vertical Split', rows([2]));
  groups[1].items[1] = L(2, 'Horizontal Split', cols([2]));

  // Grid creator cells
  function grid(r, c) { var out = []; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ x: j / c, y: i / r, w: 1 / c, h: 1 / r }); return out; }

  // Convert normalised cells into pixel rects on a W×H canvas
  function place(cells, W, H, gap, margin) {
    var aw = W - 2 * margin, ah = H - 2 * margin;
    return cells.map(function (c) {
      var x = margin + c.x * aw, y = margin + c.y * ah, w = c.w * aw, h = c.h * ah;
      var l = c.x > 0.0001 ? gap / 2 : 0, t = c.y > 0.0001 ? gap / 2 : 0, r = c.x + c.w < 0.9999 ? gap / 2 : 0, b = c.y + c.h < 0.9999 ? gap / 2 : 0;
      if (c.free || c.shape === 'custom') { l = t = r = b = 0; }
      var o = { x: x + l, y: y + t, w: Math.max(4, w - l - r), h: Math.max(4, h - t - b), shape: c.shape, custom: c.custom, rot: c.rot || 0 };
      if (c.sq) { var s = Math.min(o.w, o.h); o.x += (o.w - s) / 2; o.y += (o.h - s) / 2; o.w = o.h = s; }
      return o;
    });
  }

  // ---------- Templates (full designs) ----------
  // Each returns {preset, bg, objects:[partial objects]} using canvas size W,H
  var templates = [
    { id: 'quote-post', name: 'Quote Post', cat: 'Social', preset: 'ig-post', build: function (W, H) { return { bg: { type: 'gradient', c1: '#1e1b4b', c2: '#7c3aed', angle: 135 }, objects: [
      { type: 'frame', shape: 'circle', x: W * 0.35, y: H * 0.1, w: W * 0.3, h: W * 0.3, stroke: '#ffffff', strokeW: 10 },
      { type: 'text', text: '“Create the things you wish existed.”', x: W * 0.1, y: H * 0.5, w: W * 0.8, size: 64, weight: 700, color: '#ffffff', align: 'center', font: 'Georgia' },
      { type: 'text', text: '— YOUR NAME', x: W * 0.1, y: H * 0.8, w: W * 0.8, size: 30, weight: 600, color: '#c4b5fd', align: 'center', ls: 6 }] }; } },
    { id: 'polaroid', cat: 'Collage', name: 'Polaroid', preset: 'ig-portrait', build: function (W, H) { return { bg: { type: 'color', color: '#e7e5e4' }, objects: [
      { type: 'shape', shape: 'rectangle', x: W * 0.1, y: H * 0.07, w: W * 0.8, h: H * 0.86, fill: '#ffffff', shadow: { on: true, color: 'rgba(0,0,0,.25)', blur: 40, x: 0, y: 18 } },
      { type: 'frame', shape: 'rectangle', x: W * 0.15, y: H * 0.11, w: W * 0.7, h: W * 0.7 },
      { type: 'text', text: 'Summer memories', x: W * 0.15, y: H * 0.11 + W * 0.74, w: W * 0.7, size: 56, color: '#292524', align: 'center', font: 'Segoe Script, Brush Script MT, cursive' }] }; } },
    { id: 'before-after', cat: 'Collage', name: 'Before / After', preset: 'x-post', build: function (W, H) { return { bg: { type: 'color', color: '#111827' }, objects: [
      { type: 'frame', shape: 'rounded', radius: 24, x: 40, y: 40, w: W / 2 - 60, h: H - 80 },
      { type: 'frame', shape: 'rounded', radius: 24, x: W / 2 + 20, y: 40, w: W / 2 - 60, h: H - 80 },
      { type: 'text', text: 'BEFORE', x: 80, y: H - 150, w: 400, size: 54, weight: 800, color: '#ffffff', shadow: { on: true, color: 'rgba(0,0,0,.6)', blur: 12, x: 0, y: 3 } },
      { type: 'text', text: 'AFTER', x: W / 2 + 60, y: H - 150, w: 400, size: 54, weight: 800, color: '#ffffff', shadow: { on: true, color: 'rgba(0,0,0,.6)', blur: 12, x: 0, y: 3 } }] }; } },
    { id: 'story-collage', cat: 'Social', name: 'Story Collage', preset: 'ig-story', build: function (W, H) { return { bg: { type: 'gradient', c1: '#fde68a', c2: '#f472b6', angle: 160 }, objects: [
      { type: 'frame', shape: 'arch', x: W * 0.1, y: H * 0.08, w: W * 0.8, h: H * 0.45, stroke: '#ffffff', strokeW: 12 },
      { type: 'frame', shape: 'circle', x: W * 0.08, y: H * 0.56, w: W * 0.4, h: W * 0.4, stroke: '#ffffff', strokeW: 10 },
      { type: 'frame', shape: 'rounded', x: W * 0.52, y: H * 0.56, w: W * 0.4, h: W * 0.4, stroke: '#ffffff', strokeW: 10 },
      { type: 'text', text: 'WEEKEND DUMP', x: W * 0.08, y: H * 0.86, w: W * 0.84, size: 92, weight: 900, color: '#ffffff', align: 'center', ls: 4 }] }; } },
    { id: 'mood-board', cat: 'Collage', name: 'Mood Board', preset: 'hd', build: function (W, H) { var c = place(bigLeft(5, 0.45), W, H, 18, 36); return { bg: { type: 'color', color: '#f5f5f4' }, objects: c.map(function (r) { return Object.assign({ type: 'frame', shape: 'rounded', radius: 18 }, r); }) }; } },
    { id: 'sticker-sheet', cat: 'Print', name: 'Sticker Sheet', preset: 'a4', build: function (W, H) { var c = place(grid(6, 4), W, H, 60, 120).map(function (r) { var s = Math.min(r.w, r.h); return { type: 'frame', shape: 'circle', x: r.x + (r.w - s) / 2, y: r.y + (r.h - s) / 2, w: s, h: s, stroke: '#d4d4d8', strokeW: 4 }; }); return { bg: { type: 'color', color: '#ffffff' }, objects: c }; } },
    { id: 'passport', cat: 'Print', name: 'Passport Photos', preset: 'passport-sheet', build: function (W, H) { var pw = 413 * 0.85, ph = 531 * 0.85, objs = []; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) objs.push({ type: 'frame', shape: 'rectangle', x: 40 + c * (pw + 28), y: 50 + r * (ph + 40), w: pw, h: ph, stroke: '#9ca3af', strokeW: 2 }); return { bg: { type: 'color', color: '#ffffff' }, objects: objs }; } },
    { id: 'film-strip', cat: 'Collage', name: 'Film Strip', preset: 'x-header', build: function (W, H) { var objs = [{ type: 'shape', shape: 'rectangle', x: 0, y: 0, w: W, h: H, fill: '#0a0a0a' }]; for (var i = 0; i < 4; i++) objs.push({ type: 'frame', shape: 'rectangle', x: 40 + i * (W - 80) / 4 + 10, y: 80, w: (W - 80) / 4 - 20, h: H - 160 }); for (i = 0; i < 24; i++) { objs.push({ type: 'shape', shape: 'rounded', x: 20 + i * (W / 24), y: 24, w: 30, h: 30, fill: '#f5f5f5' }); objs.push({ type: 'shape', shape: 'rounded', x: 20 + i * (W / 24), y: H - 54, w: 30, h: 30, fill: '#f5f5f5' }); } return { bg: { type: 'color', color: '#000000' }, objects: objs }; } },
    { id: 'yt-thumb', cat: 'Social', name: 'YouTube Thumbnail', preset: 'yt-thumb', build: function (W, H) { return { bg: { type: 'gradient', c1: '#dc2626', c2: '#111827', angle: 120 }, objects: [
      { type: 'frame', shape: 'blob', x: W * 0.52, y: H * 0.08, w: W * 0.44, h: H * 0.84, stroke: '#facc15', strokeW: 14 },
      { type: 'text', text: 'YOUR BIG TITLE HERE', x: W * 0.05, y: H * 0.25, w: W * 0.5, size: 104, weight: 900, color: '#ffffff', lh: 1.05, strokeColor: '#000000', strokeTextW: 6 }] }; } },
    { id: 'heart-collage', cat: 'Collage', name: 'Heart Collage', preset: 'square', build: function (W, H) { var objs = [{ type: 'frame', shape: 'heart', x: W * 0.2, y: H * 0.2, w: W * 0.6, h: H * 0.6, stroke: '#ffffff', strokeW: 10 }]; [[0.03, 0.05], [0.75, 0.05], [0.03, 0.72], [0.75, 0.72]].forEach(function (p) { objs.push({ type: 'frame', shape: 'heart', x: W * p[0], y: H * p[1], w: W * 0.22, h: H * 0.22 }); }); return { bg: { type: 'color', color: '#fecdd3' }, objects: objs }; } },
    { id: 'profile-badge', cat: 'Social', name: 'Profile Badge', preset: 'square', build: function (W, H) { return { bg: { type: 'gradient', c1: '#0ea5e9', c2: '#22c55e', angle: 45 }, objects: [
      { type: 'shape', shape: 'seal', x: W * 0.12, y: H * 0.12, w: W * 0.76, h: H * 0.76, fill: '#ffffff' },
      { type: 'frame', shape: 'circle', x: W * 0.2, y: H * 0.2, w: W * 0.6, h: H * 0.6 }] }; } },
    { id: 'product-card', cat: 'Marketing', name: 'Product Card', preset: 'fb-post', build: function (W, H) { return { bg: { type: 'color', color: '#fafaf9' }, objects: [
      { type: 'frame', shape: 'rounded', radius: 32, x: 40, y: 40, w: H - 80, h: H - 80 },
      { type: 'text', text: 'NEW ARRIVAL', x: H + 20, y: 110, w: W - H - 60, size: 30, weight: 700, color: '#ea580c', ls: 6 },
      { type: 'text', text: 'Product Name', x: H + 20, y: 170, w: W - H - 60, size: 72, weight: 800, color: '#1c1917' },
      { type: 'shape', shape: 'rounded', x: H + 20, y: H - 170, w: 260, h: 84, fill: '#1c1917' },
      { type: 'text', text: 'SHOP NOW', x: H + 20, y: H - 148, w: 260, size: 32, weight: 700, color: '#ffffff', align: 'center' }] }; } }
,
    { id: 'birthday-card', name: 'Birthday Card', cat: 'Cards', preset: 'greeting', build: function (W, H) { return { bg: { type: 'pattern', pattern: 'dots', color: '#fff7ed', pc: '#fdba74', ps: 60 }, objects: [
      { type: 'frame', shape: 'scallop', x: W * 0.12, y: H * 0.08, w: W * 0.76, h: W * 0.76, stroke: '#ffffff', strokeW: 18, shadow: { on: true, color: 'rgba(0,0,0,.2)', blur: 40, x: 0, y: 16 } },
      { type: 'text', text: 'Happy Birthday!', x: W * 0.06, y: H * 0.66, w: W * 0.88, size: 150, weight: 800, color: '#ea580c', align: 'center', font: 'Segoe Script, Brush Script MT, cursive' },
      { type: 'text', text: 'Wishing you a wonderful year ahead', x: W * 0.1, y: H * 0.84, w: W * 0.8, size: 56, color: '#7c2d12', align: 'center' }] }; } },
    { id: 'wedding-invite', name: 'Wedding Invitation', cat: 'Cards', preset: 'invitation', build: function (W, H) { return { bg: { type: 'color', color: '#fbf8f3' }, border: { w: 14, color: '#c8a96a', radius: 0, style: 'double', inset: 50 }, objects: [
      { type: 'frame', shape: 'window', x: W * 0.25, y: H * 0.08, w: W * 0.5, h: H * 0.42, stroke: '#c8a96a', strokeW: 6 },
      { type: 'text', text: 'Together with their families', x: W * 0.1, y: H * 0.54, w: W * 0.8, size: 46, color: '#78716c', align: 'center', ls: 3, upper: true },
      { type: 'text', text: 'Sara & Ali', x: W * 0.05, y: H * 0.6, w: W * 0.9, size: 150, color: '#44403c', align: 'center', font: 'Segoe Script, Brush Script MT, cursive' },
      { type: 'text', text: 'SATURDAY · 12 DECEMBER · 7 PM\nThe Grand Hall, Lahore', x: W * 0.1, y: H * 0.78, w: W * 0.8, size: 46, color: '#57534e', align: 'center', lh: 1.6, ls: 2 }] }; } },
    { id: 'sale-banner', name: 'Sale Post', cat: 'Marketing', preset: 'ig-post', build: function (W, H) { return { bg: { type: 'color', color: '#111827' }, objects: [
      { type: 'frame', shape: 'circle', x: W * 0.42, y: H * 0.1, w: W * 0.54, h: W * 0.54 },
      { type: 'shape', shape: 'burst', x: W * 0.06, y: H * 0.08, w: W * 0.34, h: W * 0.34, fill: '#facc15' },
      { type: 'text', text: '50%\nOFF', x: W * 0.06, y: H * 0.14, w: W * 0.34, size: 84, weight: 900, color: '#111827', align: 'center', lh: 0.95 },
      { type: 'text', text: 'MEGA SALE', x: W * 0.06, y: H * 0.68, w: W * 0.88, size: 130, weight: 900, color: '#ffffff', ls: 4 },
      { type: 'text', text: 'Limited time · Shop now', x: W * 0.06, y: H * 0.84, w: W * 0.88, size: 44, color: '#facc15', weight: 600 }] }; } },
    { id: 'event-poster', name: 'Event Poster', cat: 'Marketing', preset: 'poster', build: function (W, H) { return { bg: { type: 'gradient', c1: '#0f172a', c2: '#4c1d95', angle: 180 }, objects: [
      { type: 'frame', shape: 'arch', x: W * 0.15, y: H * 0.06, w: W * 0.7, h: H * 0.5, stroke: '#a78bfa', strokeW: 16 },
      { type: 'text', text: 'LIVE MUSIC NIGHT', x: W * 0.06, y: H * 0.6, w: W * 0.88, size: 240, weight: 900, color: '#ffffff', align: 'center', lh: 1 },
      { type: 'text', text: 'FRIDAY 8 PM · CITY ARENA', x: W * 0.06, y: H * 0.86, w: W * 0.88, size: 90, weight: 600, color: '#c4b5fd', align: 'center', ls: 8 }] }; } },
    { id: 'podcast-cover', name: 'Podcast Cover', cat: 'Social', preset: 'podcast', build: function (W, H) { return { bg: { type: 'radial', c1: '#f97316', c2: '#7c2d12' }, objects: [
      { type: 'frame', shape: 'circle', x: W * 0.2, y: H * 0.1, w: W * 0.6, h: W * 0.6, stroke: '#ffffff', strokeW: 30 },
      { type: 'text', text: 'THE BUSY SHOW', x: W * 0.05, y: H * 0.74, w: W * 0.9, size: 300, weight: 900, color: '#ffffff', align: 'center' },
      { type: 'text', text: 'PODCAST', x: W * 0.05, y: H * 0.88, w: W * 0.9, size: 120, weight: 600, color: '#fed7aa', align: 'center', ls: 40 }] }; } },
    { id: 'real-estate', name: 'Real Estate Listing', cat: 'Marketing', preset: 'fb-post', build: function (W, H) { return { bg: { type: 'color', color: '#ffffff' }, objects: [
      { type: 'frame', shape: 'rectangle', x: 0, y: 0, w: W * 0.62, h: H },
      { type: 'frame', shape: 'rectangle', x: W * 0.64, y: 0, w: W * 0.36, h: H * 0.49 },
      { type: 'shape', shape: 'rectangle', x: W * 0.64, y: H * 0.51, w: W * 0.36, h: H * 0.49, fill: '#0f766e' },
      { type: 'text', text: 'JUST LISTED', x: W * 0.66, y: H * 0.56, w: W * 0.32, size: 34, weight: 700, color: '#99f6e4', ls: 4 },
      { type: 'text', text: '4 Bed Family Home', x: W * 0.66, y: H * 0.64, w: W * 0.32, size: 44, weight: 800, color: '#ffffff' },
      { type: 'text', text: 'Call 0300 0000000', x: W * 0.66, y: H * 0.86, w: W * 0.32, size: 28, color: '#ccfbf1' }] }; } },
    { id: 'travel-collage', name: 'Travel Collage', cat: 'Collage', preset: 'ig-portrait', build: function (W, H) { return { bg: { type: 'color', color: '#f5f0e6' }, objects: [
      { type: 'frame', shape: 'rectangle', x: W * 0.08, y: H * 0.06, w: W * 0.52, h: H * 0.42, rot: -4, stroke: '#ffffff', strokeW: 22, shadow: { on: true, color: 'rgba(0,0,0,.25)', blur: 30, x: 0, y: 12 } },
      { type: 'frame', shape: 'rectangle', x: W * 0.46, y: H * 0.22, w: W * 0.46, h: H * 0.36, rot: 5, stroke: '#ffffff', strokeW: 22, shadow: { on: true, color: 'rgba(0,0,0,.25)', blur: 30, x: 0, y: 12 } },
      { type: 'frame', shape: 'rectangle', x: W * 0.14, y: H * 0.52, w: W * 0.46, h: H * 0.3, rot: 3, stroke: '#ffffff', strokeW: 22, shadow: { on: true, color: 'rgba(0,0,0,.25)', blur: 30, x: 0, y: 12 } },
      { type: 'text', text: 'Adventures', x: W * 0.5, y: H * 0.8, w: W * 0.46, size: 96, color: '#1c1917', font: 'Segoe Script, Brush Script MT, cursive' }] }; } },
    { id: 'carousel', name: 'Carousel Slide', cat: 'Social', preset: 'ig-portrait', build: function (W, H) { return { bg: { type: 'color', color: '#eef2ff' }, objects: [
      { type: 'text', text: '01', x: W * 0.08, y: H * 0.06, w: 300, size: 120, weight: 900, color: '#c7d2fe' },
      { type: 'text', text: 'Swipe-worthy headline goes here', x: W * 0.08, y: H * 0.18, w: W * 0.84, size: 84, weight: 800, color: '#1e1b4b', lh: 1.1 },
      { type: 'frame', shape: 'rounded', x: W * 0.08, y: H * 0.46, w: W * 0.84, h: H * 0.44 },
      { type: 'text', text: 'SWIPE →', x: W * 0.6, y: H * 0.93, w: W * 0.32, size: 32, weight: 700, color: '#4f46e5', align: 'right', ls: 4 }] }; } },
    { id: 'thank-you', name: 'Thank You Card', cat: 'Cards', preset: 'postcard', build: function (W, H) { return { bg: { type: 'color', color: '#fdf2f8' }, objects: [
      { type: 'frame', shape: 'heart', x: W * 0.06, y: H * 0.12, w: H * 0.76, h: H * 0.76 },
      { type: 'text', text: 'Thank you', x: W * 0.5, y: H * 0.3, w: W * 0.46, size: 170, color: '#be185d', font: 'Segoe Script, Brush Script MT, cursive' },
      { type: 'text', text: 'for being part of our day', x: W * 0.5, y: H * 0.6, w: W * 0.46, size: 60, color: '#9d174d' }] }; } },
    { id: 'business-card-t', name: 'Business Card', cat: 'Cards', preset: 'business-card', build: function (W, H) { return { bg: { type: 'color', color: '#0f172a' }, objects: [
      { type: 'frame', shape: 'circle', x: W * 0.07, y: H * 0.2, w: H * 0.6, h: H * 0.6, stroke: '#38bdf8', strokeW: 8 },
      { type: 'text', text: 'Your Name', x: W * 0.42, y: H * 0.28, w: W * 0.54, size: 80, weight: 800, color: '#ffffff' },
      { type: 'text', text: 'Designer · ai-1.art\n+92 300 0000000', x: W * 0.42, y: H * 0.5, w: W * 0.54, size: 40, color: '#94a3b8', lh: 1.5 }] }; } },
    { id: 'recipe', name: 'Recipe Card', cat: 'Marketing', preset: 'pinterest', build: function (W, H) { return { bg: { type: 'color', color: '#fffbeb' }, objects: [
      { type: 'frame', shape: 'rectangle', x: 0, y: 0, w: W, h: H * 0.55 },
      { type: 'shape', shape: 'rounded', x: W * 0.08, y: H * 0.5, w: W * 0.84, h: H * 0.42, fill: '#ffffff', shadow: { on: true, color: 'rgba(0,0,0,.15)', blur: 40, x: 0, y: 10 } },
      { type: 'text', text: 'EASY 20-MIN', x: W * 0.14, y: H * 0.55, w: W * 0.72, size: 36, weight: 700, color: '#d97706', ls: 6 },
      { type: 'text', text: 'Creamy Garlic Pasta', x: W * 0.14, y: H * 0.61, w: W * 0.72, size: 92, weight: 800, color: '#1c1917', lh: 1.05 },
      { type: 'text', text: 'Full recipe on the blog', x: W * 0.14, y: H * 0.84, w: W * 0.72, size: 36, color: '#78716c' }] }; } },
    { id: 'family-grid', name: 'Family Photo Page', cat: 'Collage', preset: '8x8', build: function (W, H) { var c = place(masonry(6, 3), W, H - 120, 30, 80); return { bg: { type: 'color', color: '#ffffff' }, objects: c.map(function (r) { return Object.assign({ type: 'frame', shape: 'rounded', radius: 24 }, r); }).concat([{ type: 'text', text: 'Our Family · 2026', x: 80, y: H - 150, w: W - 160, size: 70, color: '#57534e', align: 'center', font: 'Georgia' }]) }; } },
    { id: 'testimonial', name: 'Testimonial', cat: 'Social', preset: 'ig-post', build: function (W, H) { return { bg: { type: 'pattern', pattern: 'grid', color: '#f8fafc', pc: '#e2e8f0', ps: 54 }, objects: [
      { type: 'frame', shape: 'circle', x: W * 0.4, y: H * 0.1, w: W * 0.2, h: W * 0.2, stroke: '#6366f1', strokeW: 8 },
      { type: 'text', text: '★★★★★', x: W * 0.1, y: H * 0.34, w: W * 0.8, size: 60, color: '#f59e0b', align: 'center' },
      { type: 'text', text: '“Absolutely loved working with this team. Fast, friendly and the results speak for themselves.”', x: W * 0.1, y: H * 0.44, w: W * 0.8, size: 50, color: '#1e293b', align: 'center', lh: 1.35, font: 'Georgia' },
      { type: 'text', text: '— Happy Customer', x: W * 0.1, y: H * 0.82, w: W * 0.8, size: 36, weight: 700, color: '#6366f1', align: 'center' }] }; } },
    { id: 'linkedin-banner-t', name: 'LinkedIn Banner', cat: 'Social', preset: 'linkedin-banner', build: function (W, H) { return { bg: { type: 'gradient', c1: '#0a66c2', c2: '#0f172a', angle: 90 }, objects: [
      { type: 'text', text: 'Helping brands grow with design & AI', x: W * 0.36, y: H * 0.3, w: W * 0.6, size: 56, weight: 800, color: '#ffffff' },
      { type: 'text', text: 'ai-1.art', x: W * 0.36, y: H * 0.62, w: W * 0.6, size: 32, color: '#93c5fd', ls: 2 },
      { type: 'frame', shape: 'rounded', x: W * 0.78, y: H * 0.1, w: W * 0.2, h: H * 0.8 }] }; } },
    { id: 'quote-story', name: 'Quote Story', cat: 'Social', preset: 'ig-story', build: function (W, H) { return { bg: { type: 'color', color: '#111827' }, objects: [
      { type: 'frame', shape: 'rectangle', x: 0, y: 0, w: W, h: H, filters: { brightness: 60 } },
      { type: 'text', text: 'Small steps every day.', x: W * 0.1, y: H * 0.4, w: W * 0.8, size: 120, weight: 800, color: '#ffffff', align: 'center', lh: 1.1, shadow: { on: true, color: 'rgba(0,0,0,.5)', blur: 20, x: 0, y: 4 } }] }; } }
  ];

  return {
    presets: presets, groups: groups, place: place, grid: grid, templates: templates,
    preset: function (id) { return presets.filter(function (p) { return p.id === id; })[0]; },
    findLayout: function (id) { for (var i = 0; i < groups.length; i++) for (var j = 0; j < groups[i].items.length; j++) if (groups[i].items[j].id === id) return groups[i].items[j]; return null; }
  };
})();
