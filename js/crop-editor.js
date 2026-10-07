var CropEditor = (function($) {
    var shapeId = null;
    var dragging = false;
    var startX, startY, startOx, startOy;

    function init() {
        $('#crop-zoom').on('input',function(){
            $('#crop-zv').text($(this).val()+'%');
            upCrop();
        });
        $('#crop-ox,#crop-oy').on('input',function(){upCrop()});
        $('#crop-reset').on('click',reset);
        $('#crop-apply').on('click',apply);
        $('#crop-m .mx').on('click',function(){$('#crop-m').addClass('h');$('#mo').addClass('h')});

        $('#crop-img').css('cursor', 'grab').on('mousedown', function(e) {
            e.preventDefault();
            dragging = true;
            $(this).css('cursor', 'grabbing');
            startX = e.clientX;
            startY = e.clientY;
            startOx = parseInt($('#crop-ox').val()) || 0;
            startOy = parseInt($('#crop-oy').val()) || 0;
        });

        $(document).on('mousemove', function(e) {
            if (!dragging) return;
            var dx = e.clientX - startX;
            var dy = e.clientY - startY;
            var nx = startOx + dx;
            var ny = startOy + dy;
            $('#crop-ox').val(nx);
            $('#crop-oy').val(ny);
            upCrop();
        });

        $(document).on('mouseup', function() {
            if (dragging) {
                dragging = false;
                $('#crop-img').css('cursor', 'grab');
            }
        });
    }

    function open(id) {
        shapeId = id;
        var s = App.getShape(id);
        if (!s) return;
        var img = Preview.shapeImg(s);
        if (!img || img.indexOf('svg') >= 0) { App.toast('No image for this shape.','err'); return; }
        $('#crop-img').attr('src',img);
        var zVal = Math.round((s.cropZoom || 1) * 100);
        $('#crop-zoom').val(zVal);$('#crop-zv').text(zVal+'%');
        $('#crop-ox').val(s.cropX||0);$('#crop-oy').val(s.cropY||0);
        upCrop();
        $('#crop-m').removeClass('h');$('#mo').removeClass('h');
    }

    function upCrop() {
        var z = parseInt($('#crop-zoom').val())/100;
        var ox = parseInt($('#crop-ox').val())||0;
        var oy = parseInt($('#crop-oy').val())||0;
        $('#crop-img').css({transform:'scale('+z+')',marginLeft:ox+'px', marginTop:oy+'px'});
    }

    function reset() {
        $('#crop-zoom').val(100);$('#crop-zv').text('100%');
        $('#crop-ox').val(0);$('#crop-oy').val(0);
        $('#crop-img').css({transform:'scale(1)',marginLeft:'0',marginTop:'0'});
    }

    function apply() {
        if (shapeId) {
            var z = parseInt($('#crop-zoom').val())/100;
            var ox = parseInt($('#crop-ox').val())||0;
            var oy = parseInt($('#crop-oy').val())||0;
            App.upProp(shapeId,'cropZoom',z);
            App.upProp(shapeId,'cropX',ox);
            App.upProp(shapeId,'cropY',oy);
            App.saveUndo();
            App.render();
        }
        $('#crop-m').addClass('h');$('#mo').addClass('h');
        App.toast('Crop applied','ok');
    }

    return {init:init,open:open};
})(jQuery);
