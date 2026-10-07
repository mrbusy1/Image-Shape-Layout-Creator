var ShapeGallery = (function($) {
    var shapes = [
        {id:'circle',label:'Circle'},{id:'square',label:'Square'},{id:'rounded-square',label:'Rounded'},
        {id:'oval',label:'Oval'},{id:'rectangle',label:'Rectangle'},{id:'hexagon',label:'Hexagon'},
        {id:'triangle',label:'Triangle'},{id:'diamond',label:'Diamond'},{id:'heart',label:'Heart'},
        {id:'star',label:'Star'},{id:'custom-polygon',label:'Polygon'}
    ];
    var cp = {
        circle:'border-radius:50%',square:'',oval:'border-radius:50%',
        'rounded-square':'border-radius:25%',rectangle:'',
        hexagon:'clip-path:polygon(25% 0%,75% 0%,100% 50%,75% 100%,25% 100%,0% 50%)',
        triangle:'clip-path:polygon(50% 0%,0% 100%,100% 100%)',
        diamond:'clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%)',
        heart:'clip-path:polygon(50% 0%,61% 8%,75% 18%,85% 32%,90% 48%,88% 62%,78% 76%,50% 100%,22% 76%,12% 62%,10% 48%,15% 32%,25% 18%,39% 8%)',
        star:'clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',
        'custom-polygon':'clip-path:polygon(50% 0%,80% 20%,100% 50%,80% 80%,50% 100%,20% 80%,0% 50%,20% 20%)'
    };
    var pl = 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect fill="#e0e0e0" width="80" height="80"/></svg>');

    function init() { render(); }

    function render() {
        var $g = $('#sg'); $g.empty();
        var img = ImageUpload.url() || pl;
        shapes.forEach(function(s) {
            var $e = $('<div class="sgi" data-shape="'+s.id+'" title="'+s.label+'"></div>');
            var $sh = $('<div class="gs"></div>');
            var st = cp[s.id]||'';
            if (st) $sh.attr('style',st);
            $sh.append('<img src="'+img+'" alt="'+s.label+'" draggable="false">');
            $e.append($sh).append('<span class="gl">'+s.label+'</span>');
            $e.on('click',function(){add(s.id)});
            $g.append($e);
        });
    }

    function add(type) {
        if (!ImageUpload.has()) { App.toast('Upload an image first.','err'); return; }
        App.addShape(type);
    }

    function refresh() { render(); }

    function getClip(type) { return cp[type]||''; }

    return {init:init,refresh:refresh,getClip:getClip};
})(jQuery);
