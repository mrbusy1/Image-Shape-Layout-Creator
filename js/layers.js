var Layers = (function($) {
    var dragLayer=null, dragIdx=-1;

    function init() {}

    function render() {
        var $l = $('#ly'); $l.empty();
        var shapes = App.getShapes();
        if (!shapes.length) {
            $l.append('<div style="padding:6px;font-size:11px;color:var(--t3);text-align:center">No shapes</div>');
            return;
        }
        for (var i=shapes.length-1; i>=0; i--) {
            (function(s) {
                var sel = App.getSelectedIds();
                var $e = $('<div class="li'+(sel.includes(s.id)?' sel':'')+'" draggable="true" data-id="'+s.id+'"></div>');
                var br = (s.type==='circle'||s.type==='oval')?'50%':(s.type==='rounded-square'?'25%':'0');
                var thumb = Preview.shapeImg(s);
                var bg = thumb ? 'url('+thumb+') 50% 50% / cover' : (s.bgColor||'#ccc');
                $e.append('<span class="li-ic" style="background:'+bg+';border-radius:'+br+';background-size:cover;background-position:center"></span>');
                $e.append('<span class="li-n">'+s.type.replace('-',' ')+' #'+(i+1)+'</span>');
                var $v = $('<span class="li-v">'+(s.visible?'&#x1F512;':'&#x1F513;')+'</span>');
                $v.on('click',function(e){e.stopPropagation();App.toggleVis(s.id);});
                $e.append($v);
                $e.on('click',function(){App.selectById(s.id);});
                $e.on('dragstart',function(e){
                    e.originalEvent.dataTransfer.effectAllowed='move';
                    e.originalEvent.dataTransfer.setData('text/plain',s.id);
                    $(this).css('opacity','.5');
                });
                $e.on('dragend',function(){$(this).css('opacity','1')});
                $e.on('dragover',function(e){e.preventDefault();$l.find('.li').removeClass('drag-over');$(this).addClass('drag-over')});
                $e.on('dragleave',function(){$(this).removeClass('drag-over')});
                $e.on('drop',function(e){
                    e.preventDefault();
                    $l.find('.li').removeClass('drag-over');
                    var fromId = e.originalEvent.dataTransfer.getData('text/plain');
                    var shapes = App.getShapes();
                    var fromIdx = -1, toIdx = -1;
                    for(var j=0;j<shapes.length;j++){
                        if(shapes[j].id===fromId) fromIdx=j;
                        if(shapes[j].id===s.id) toIdx=j;
                    }
                    if(fromIdx>=0 && toIdx>=0 && fromIdx!==toIdx){
                        var moved = shapes.splice(fromIdx,1)[0];
                        shapes.splice(toIdx,0,moved);
                        App.saveUndo();
                        App.render();
                        App.renderLayers();
                    }
                });
                $l.append($e);
            })(shapes[i]);
        }
    }

    return {init:init,render:render};
})(jQuery);
