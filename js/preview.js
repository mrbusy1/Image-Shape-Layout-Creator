var Preview = (function($) {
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
    var pl = 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="#e8e8e8" width="200" height="200"/></svg>');

    function init() {}

    function shapeImg(s) {
        if (s.imageId) {
            var u = ImageUpload.url(s.imageId);
            if (u) return u;
        }
        return ImageUpload.url() || pl;
    }

    function render() {
        var pgConfig = App.getPageConfig(App.getCurPage());
        $('#cv-page').css('background', (pgConfig&&pgConfig.bg)||'#ffffff');
        var $c = $('#cv-shapes');
        $c.empty();
        var shapes = App.getPageShapes();
        var sel = App.getSelectedIds();

        shapes.forEach(function(s, i) {
            if (s.visible === false) return;
            var sh = shadow(s.shadow||'none');
            var br = (s.type==='circle'||s.type==='oval')?'50%':(s.type==='rounded-square'?(s.borderRadius||12)+'px':'0px');
            var cps = cp[s.type]||'';

            var $el = $('<div class="sh'+(sel.includes(s.id)?' sel':'')+'" data-id="'+s.id+'"></div>');
            $el.css({
                left:s.x, top:s.y, width:s.w||s.width, height:s.h||s.height,
                padding:(s.padding||0),
                background:s.bgColor||'#f0f0f0',
                border:(s.borderWidth>0?s.borderWidth+'px solid '+(s.borderColor||'#fff'):'none'),
                boxShadow:sh, borderRadius:br,
                transform:'rotate('+(s.rotation||0)+'deg)',
                opacity:(s.opacity!=null?s.opacity/100:1),
                zIndex:s.zIndex||(i+1)
            }).data('id',s.id).data('x',s.x).data('y',s.y)
              .data('w',s.w||s.width).data('h',s.h||s.height)
              .data('rot',s.rotation||0);

            var $inner = $('<div class="sh-i"></div>').css({
                borderRadius:br, overflow:'hidden'
            });
            if (cps) $inner.attr('style',$inner.attr('style')+';'+cps);

            var flip = '';
            if (s.flipH) flip += ' scaleX(-1)';
            if (s.flipV) flip += ' scaleY(-1)';
            var zo = s.cropZoom||1;
            var cx = s.cropX||0, cy = s.cropY||0;

            $inner.append('<img src="'+shapeImg(s)+'" alt="" draggable="false" style="transform:scale('+zo+')'+flip+';margin-left:'+cx+'px;margin-top:'+cy+'px">');
            $el.append($inner);

            'nw n ne e se s sw w'.split(' ').forEach(function(h){$el.append('<div class="rh '+h+'" data-h="'+h+'"></div>')});
            $el.append('<div class="rth"></div><button class="dh">&times;</button>');

            $c.append($el);
            ShapeEditor.bind($el);
        });
    }

    function updateShapeDOM(s, prop, val) {
        var $el = $('.sh[data-id="'+s.id+'"]');
        if (!$el.length) return;
        switch(prop) {
            case 'x':
                $el.css('left', val + 'px');
                break;
            case 'y':
                $el.css('top', val + 'px');
                break;
            case 'w':
            case 'width':
                $el.css('width', val + 'px').data('w', val);
                break;
            case 'h':
            case 'height':
                $el.css('height', val + 'px').data('h', val);
                break;
            case 'rotation':
                $el.css('transform', 'rotate(' + val + 'deg)').data('rot', val);
                break;
            case 'opacity':
                $el.css('opacity', val / 100);
                break;
            case 'bgColor':
                $el.css('background', val);
                break;
            case 'borderColor':
            case 'borderWidth':
                var bVal = s.borderWidth > 0 ? s.borderWidth + 'px solid ' + (s.borderColor || '#fff') : 'none';
                $el.css('border', bVal);
                break;
            case 'borderRadius':
                var br = (s.type==='circle'||s.type==='oval')?'50%':(s.type==='rounded-square'?(s.borderRadius||12)+'px':'0px');
                $el.css('borderRadius', br);
                $el.find('.sh-i').css('borderRadius', br);
                break;
            case 'shadow':
                $el.css('boxShadow', shadow(val));
                break;
            case 'padding':
                $el.css('padding', val + 'px');
                break;
            case 'flipH':
            case 'flipV':
            case 'cropZoom':
            case 'cropX':
            case 'cropY':
                var flip = '';
                if (s.flipH) flip += ' scaleX(-1)';
                if (s.flipV) flip += ' scaleY(-1)';
                var zo = s.cropZoom || 1;
                var cx = s.cropX || 0, cy = s.cropY || 0;
                $el.find('img').css({
                    transform: 'scale(' + zo + ')' + flip,
                    marginLeft: cx + 'px',
                    marginTop: cy + 'px'
                });
                break;
            case 'type':
                var br2 = (val === 'circle' || val === 'oval') ? '50%' : (val === 'rounded-square' ? (s.borderRadius || 12) + 'px' : '0px');
                $el.css('borderRadius', br2);
                var cps = cp[val] || '';
                var $inner = $el.find('.sh-i');
                $inner.css('borderRadius', br2);
                if (cps) {
                    var currentStyle = $inner.attr('style') || '';
                    currentStyle = currentStyle.replace(/clip-path:[^;]+;?/g, '');
                    $inner.attr('style', currentStyle + ';' + cps);
                } else {
                    $inner.css('clipPath', 'none');
                }
                break;
            case 'imageId':
                $el.find('img').attr('src', shapeImg(s));
                break;
        }
    }

    function shadow(s) {
        switch(s){
            case'small':return'0 2px 6px rgba(0,0,0,.1)';
            case'medium':return'0 4px 14px rgba(0,0,0,.12)';
            case'large':return'0 8px 30px rgba(0,0,0,.16)';
            default:return'none';
        }
    }

    return {init:init,render:render,shadow:shadow,cp:cp,shapeImg:shapeImg,updateShapeDOM:updateShapeDOM};
})(jQuery);
