var Alignment = (function($) {
    function init() {}

    function align(cmd) {
        var ids = App.getSelectedIds();
        if (ids.length < 1) { App.toast('Select shapes to align.','inf'); return; }
        var shapes = App.getShapes().filter(function(s){return ids.includes(s.id)});
        if (shapes.length < 2 && cmd.indexOf('distribute') >= 0) {
            App.toast('Select 3+ shapes to distribute.','inf'); return;
        }
        if (!shapes.length) return;
        var $pg = $('#cv-page');
        var pw = $pg.width(), ph = $pg.height();

        if (cmd==='align-left') {
            var mx = Math.min.apply(null,shapes.map(function(s){return s.x}));
            shapes.forEach(function(s){App.upProp(s.id,'x',mx);});
        } else if (cmd==='align-right') {
            var mx2 = Math.max.apply(null,shapes.map(function(s){return s.x+s.w}));
            shapes.forEach(function(s){App.upProp(s.id,'x',mx2-s.w);});
        } else if (cmd==='align-center') {
            var cx = pw/2;
            shapes.forEach(function(s){App.upProp(s.id,'x',cx-s.w/2);});
        } else if (cmd==='align-top') {
            var my = Math.min.apply(null,shapes.map(function(s){return s.y}));
            shapes.forEach(function(s){App.upProp(s.id,'y',my);});
        } else if (cmd==='align-bottom') {
            var my2 = Math.max.apply(null,shapes.map(function(s){return s.y+s.h}));
            shapes.forEach(function(s){App.upProp(s.id,'y',my2-s.h);});
        } else if (cmd==='align-middle') {
            var cy = ph/2;
            shapes.forEach(function(s){App.upProp(s.id,'y',cy-s.h/2);});
        } else if (cmd==='distribute-h') {
            if (shapes.length > 2) {
                var sorted = shapes.slice().sort(function(a,b){return a.x-b.x});
                var totalW = sorted.reduce(function(a,s){return a+s.w},0);
                var gap = shapes.length > 1 ? (pw-totalW)/(sorted.length-1) : 0;
                if (gap < 0) gap = 0;
                var cx2 = 0;
                sorted.forEach(function(s,i){App.upProp(s.id,'x',cx2);cx2+=s.w+gap;});
            }
        } else if (cmd==='distribute-v') {
            if (shapes.length > 2) {
                var sorted2 = shapes.slice().sort(function(a,b){return a.y-b.y});
                var totalH = sorted2.reduce(function(a,s){return a+s.h},0);
                var gap2 = shapes.length > 1 ? (ph-totalH)/(sorted2.length-1) : 0;
                if (gap2 < 0) gap2 = 0;
                var cy2 = 0;
                sorted2.forEach(function(s,i){App.upProp(s.id,'y',cy2);cy2+=s.h+gap2;});
            }
        }
        App.saveUndo();
        App.render();
    }

    return {init:init,align:align};
})(jQuery);
