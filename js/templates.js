var Templates = (function($) {
    var list = [
        {id:'20-circles',name:'20 Circles',desc:'4x5 grid of circles',rows:5,cols:4,shape:'circle',spp:20,pages:1,gap:8},
        {id:'30-circles',name:'30 Circles',desc:'5x6 grid of circles',rows:6,cols:5,shape:'circle',spp:30,pages:1,gap:6},
        {id:'passport',name:'Passport Photos',desc:'4x6 passport layout',rows:6,cols:4,shape:'rounded-square',spp:24,pages:1,gap:4},
        {id:'id-photos',name:'ID Photos',desc:'2x3 ID photo layout',rows:3,cols:2,shape:'square',spp:6,pages:1,gap:6},
        {id:'stickers',name:'Stickers',desc:'Round stickers 5x7',rows:7,cols:5,shape:'circle',spp:35,pages:1,gap:6},
        {id:'labels',name:'Labels',desc:'Rectangle labels 4x6',rows:6,cols:4,shape:'rounded-square',spp:24,pages:1,gap:5},
        {id:'badges',name:'Round Badges',desc:'3x3 round badges',rows:3,cols:3,shape:'circle',spp:9,pages:1,gap:12},
        {id:'square-cards',name:'Square Cards',desc:'2x2 square cards',rows:2,cols:2,shape:'square',spp:4,pages:1,gap:10},
        {id:'hex-grid',name:'Hexagon Grid',desc:'Hexagon pattern',rows:4,cols:3,shape:'hexagon',spp:12,pages:1,gap:6},
        {id:'star-grid',name:'Star Grid',desc:'Star pattern 5x4',rows:4,cols:5,shape:'star',spp:20,pages:1,gap:8}
    ];

    function init() {
        var $c = $('#tpl');
        list.forEach(function(t) {
            var $e = $('<div class="tpli" data-tpl="'+t.id+'">' +
                '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2z"/></svg>' +
                '<span>'+t.name+'</span></div>');
            $e.on('click',function(){apply(t)});
            $c.append($e);
        });
    }

    function apply(tpl) {
        App.applyTemplate(tpl);
        App.toast('Template: '+tpl.name,'inf');
    }

    function getList() { return list; }

    return {init:init,getList:getList};
})(jQuery);
