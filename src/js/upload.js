/* Upload — local-only image intake: file picker, drag & drop, clipboard paste. Nothing leaves the computer. */
var Upload = (function () {
  var TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/svg+xml', 'image/avif'];
  var MAX_MB = 60, MAX_DIM = 16000, MIN_DIM = 8;

  function handleFiles(files, cb) {
    var list = Array.prototype.slice.call(files), out = [], left = list.length, errs = [];
    if (!left) return cb && cb([]);
    list.forEach(function (f) {
      var done = function (a) { if (a) out.push(a); if (!--left) { if (errs.length) UI.toast(errs.join(' · '), 'warn'); if (out.length) UI.toast(out.length + ' image' + (out.length > 1 ? 's' : '') + ' added'); Core.emit('assets'); cb && cb(out); } };
      var ext = (f.name.split('.').pop() || '').toLowerCase();
      if (TYPES.indexOf(f.type) < 0 && ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'avif'].indexOf(ext) < 0) { errs.push(f.name + ': unsupported type'); return done(null); }
      if (f.size > MAX_MB * 1048576) { errs.push(f.name + ': larger than ' + MAX_MB + ' MB'); return done(null); }
      var r = new FileReader();
      r.onload = function () {
        var src = r.result, img = new Image();
        img.onload = function () {
          var w = img.naturalWidth || 512, h = img.naturalHeight || 512;
          if (w < MIN_DIM || h < MIN_DIM) { errs.push(f.name + ': too small'); return done(null); }
          if (w > MAX_DIM || h > MAX_DIM) { errs.push(f.name + ': over ' + MAX_DIM + ' px'); return done(null); }
          // GIF -> static first frame; SVG -> raster so it can be exported everywhere
          if (f.type === 'image/gif' || ext === 'gif' || f.type === 'image/svg+xml' || ext === 'svg') {
            var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); src = c.toDataURL('image/png');
          }
          Core.addAsset(f.name || 'pasted-image.png', src, done);
        };
        img.onerror = function () { errs.push(f.name + ': unreadable'); done(null); };
        img.src = src;
      };
      r.onerror = function () { errs.push(f.name + ': read error'); done(null); };
      r.readAsDataURL(f);
    });
  }

  function init() {
    window.addEventListener('paste', function (e) {
      if (Editor.isTyping()) return;
      var items = (e.clipboardData && e.clipboardData.items) || [], files = [];
      for (var i = 0; i < items.length; i++) if (items[i].kind === 'file' && items[i].type.indexOf('image') === 0) { var f = items[i].getAsFile(); if (f) files.push(new File([f], 'pasted-' + Date.now() + '.png', { type: f.type })); }
      if (files.length) { e.preventDefault(); handleFiles(files, function (list) { var s = Editor.selected()[0]; if (list[0]) App.placeAsset(list[0].id, s && s.type === 'frame' ? s : null); }); }
      else if (Core.clipboard) { e.preventDefault(); App.paste(); }
    });
    // Window-level drop (outside the canvas) adds to the library
    document.addEventListener('dragover', function (e) { e.preventDefault(); });
    document.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('#stage')) return; e.preventDefault(); if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files); });
  }
  return { init: init, handleFiles: handleFiles, MAX_MB: MAX_MB };
})();
