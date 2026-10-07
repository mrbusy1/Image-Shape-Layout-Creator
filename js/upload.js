var ImageUpload = (function($) {
    var images = [];
    var activeId = null;
    var idCounter = 0;
    var $z, $f, $dc, $err, $lib;
    var cbs = [];

    function init() {
        $z = $('#dz'); $f = $('#fi'); $dc = $z.find('.dc');
        $err = $('#up-err'); $lib = $('#up-lib');
        bind();
    }

    function bind() {
        $z.on('click', function(e) {
            if (!$(e.target).closest('#up-rm, .up-ai-rm').length) $f.trigger('click');
        });
        $f.on('click', function(e) { e.stopPropagation(); });
        $f.on('change', function() {
            if (this.files && this.files.length) {
                for (var i = 0; i < this.files.length; i++) proc(this.files[i]);
                this.value = '';
            }
        });
        $z.on('dragover dragenter', function(e) {
            e.preventDefault(); e.stopPropagation(); $z.addClass('drag');
        });
        $z.on('dragleave dragend', function(e) {
            e.preventDefault(); e.stopPropagation(); $z.removeClass('drag');
        });
        $z.on('drop', function(e) {
            e.preventDefault(); e.stopPropagation(); $z.removeClass('drag');
            var files = e.originalEvent.dataTransfer.files;
            if (files && files.length) {
                for (var i = 0; i < files.length; i++) proc(files[i]);
            }
        });
    }

    function proc(file) {
        var ext = '.' + file.name.split('.').pop().toLowerCase();
        var okExts = ['.jpg', '.jpeg', '.png', '.webp'];
        var okTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!okExts.includes(ext) && !okTypes.includes(file.type)) {
            shErr(esc(file.name) + ': Only JPG, PNG, and WebP are supported.');
            return;
        }
        if (file.size > 15 * 1024 * 1024) {
            shErr(esc(file.name) + ': Too large. Max 15 MB.');
            return;
        }
        hdErr();
        var r = new FileReader();
        r.onload = function(e) {
            var i = new Image();
            i.onload = function() {
                var img = {
                    id: 'img_' + (++idCounter),
                    file: file, name: file.name, size: file.size,
                    w: i.width, h: i.height,
                    url: e.target.result, su: null
                };
                images.push(img);
                if (!activeId) activeId = img.id;
                renderLib();
                fire();
                up(img);
            };
            i.src = e.target.result;
        };
        r.onerror = function() { shErr('Failed to read ' + esc(file.name)); };
        r.readAsDataURL(file);
    }

    function up(img) {
        var fd = new FormData();
        fd.append('image', img.file);
        $.ajax({
            url: 'upload.php', type: 'POST', data: fd,
            processData: false, contentType: false,
            success: function(r) {
                if (r && r.success) { img.su = r.url; fire(); }
            },
            error: function(j) {
                var m = esc(img.name) + ': Server upload failed.';
                if (j.status === 0) m = esc(img.name) + ': Offline, using local.';
                else if (j.responseText) try { m = JSON.parse(j.responseText).message || m; } catch(e) {}
                shErr(m);
                fire();
            }
        });
    }

    function rm(id) {
        for (var i = 0; i < images.length; i++) {
            if (images[i].id === id) {
                if (images[i].su && images[i].su.indexOf('blob:') === 0) try { URL.revokeObjectURL(images[i].su); } catch(e) {}
                images.splice(i, 1);
                break;
            }
        }
        if (activeId === id) {
            activeId = images.length ? images[images.length - 1].id : null;
        }
        if (images.length) renderLib();
        else { $lib.addClass('h'); $dc.removeClass('h'); }
        fire();
    }

    function setActive(id) {
        if (activeId === id) return;
        activeId = id;
        $lib.find('.up-ai').removeClass('act');
        $lib.find('[data-id="' + id + '"]').addClass('act');
        fire();
    }

    function renderLib() {
        if (!images.length) { $lib.addClass('h'); $dc.removeClass('h'); return; }
        $dc.addClass('h'); $lib.removeClass('h');
        $lib.empty();
        images.forEach(function(img) {
            var $e = $('<div class="up-ai' + (img.id === activeId ? ' act' : '') + '" data-id="' + img.id + '"></div>');
            $e.append('<div class="up-ai-pic"><img src="' + img.url + '" alt=""></div>');
            $e.append('<div class="up-ai-det"><span class="up-ai-n">' + esc(img.name) + '</span><span class="up-ai-s">' + fSize(img.size) + ' &middot; ' + img.w + 'x' + img.h + '</span></div>');
            var $rm = $('<button class="up-ai-rm" title="Remove">&times;</button>');
            $rm.on('click', function(e) { e.stopPropagation(); rm(img.id); });
            $e.append($rm);
            $e.on('click', function() { setActive(img.id); });
            $lib.append($e);
        });
    }

    function esc(s) { return $('<span>').text(s).html(); }
    function fSize(b) {
        if (b < 1024) return b + ' B';
        if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
        return (b / 1048576).toFixed(1) + ' MB';
    }
    function shErr(m) { $err.removeClass('h').text(m); setTimeout(function() { $err.addClass('h'); }, 5000); }
    function hdErr() { $err.addClass('h'); }
    function fire() { cbs.forEach(function(c) { try { c(); } catch(e) {} }); }
    function onChange(cb) { cbs.push(cb); }

    function url(id) {
        if (id) {
            for (var i = 0; i < images.length; i++) {
                if (images[i].id === id) return images[i].su || images[i].url;
            }
            return null;
        }
        var a = getActive();
        return a ? (a.su || a.url) : null;
    }

    function has() { return images.length > 0; }
    function getActive() {
        for (var i = 0; i < images.length; i++) {
            if (images[i].id === activeId) return images[i];
        }
        return images.length ? images[images.length - 1] : null;
    }
    function getActiveId() { return activeId; }
    function getAll() { return images.slice(); }
    function getImage(id) {
        for (var i = 0; i < images.length; i++) {
            if (images[i].id === id) return images[i];
        }
        return null;
    }
    function getImageByIndex(idx) { return idx >= 0 && idx < images.length ? images[idx] : null; }

    return {
        init: init, url: url, has: has, rm: rm, setActive: setActive,
        getActive: getActive, getActiveId: getActiveId,
        getAll: getAll, getImage: getImage, getImageByIndex: getImageByIndex,
        onChange: onChange
    };
})(jQuery);
