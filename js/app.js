var App = (function($) {
    var state = {
        shapes: [],
        selected: [],
        curPage: 0,
        pages: [{name:'Page 1',bg:'#ffffff',mt:20,ml:20,mr:20,mb:20}],
        pageSize: 'a4',
        customW: 210, customH: 297,
        unit: 'mm',
        pageW: 794, pageH: 1123,
        zoom: 1,
        gridOn: false,
        snapOn: true,
        guidesOn: true,
        theme: 'light',
        shapeW: 120, shapeH: 120
    };
    var undoStack = [], redoStack = [];
    var idCounter = 0;
    var autoTimer = null;

    var pageSizes = {
        'a4':{w:210,h:297,unit:'mm'},'a4-landscape':{w:297,h:210,unit:'mm'},
        'a3':{w:297,h:420,unit:'mm'},'a3-landscape':{w:420,h:297,unit:'mm'},
        'a5':{w:148,h:210,unit:'mm'},'letter':{w:215.9,h:279.4,unit:'mm'},
        'legal':{w:215.9,h:355.6,unit:'mm'},'tabloid':{w:279.4,h:431.8,unit:'mm'},
        '4x6':{w:101.6,h:152.4,unit:'mm'}
    };
    var toPx = {mm:3.7795,cm:37.7953,inch:96,px:1};
    var debounce = {};

    function init() {
        ImageUpload.init();
        Templates.init();
        ShapeGallery.init();
        Layers.init();
        Alignment.init();
        ShapeEditor.init();
        CropEditor.init();
        Preview.init();
        PrintMgr.init();

        bindUI();
        bindKeys();
        loadTheme();

        $('.pc').on('click',function(){$(this).closest('.ps').toggleClass('cd')});

        normalizePages();
        calcPageSize();
        $('#cv-page').css({width:state.pageW,height:state.pageH});
        render();
        updatePageUI();

        $(document).on('click',function(e){
            if(!$(e.target).closest('#ctx-m').length) hideContextMenu();
        });

        autoTimer = setInterval(autoSave, 30000);
        recoverAutoSave();

        ImageUpload.onChange(function(){cleanStaleImageRefs();ShapeGallery.refresh();upPropsPanel();render()});

        toast('PrintCanvas ready \u2014 upload an image to start','inf');
    }

    function normalizePages() {
        if (!Array.isArray(state.pages) || !state.pages.length) {
            var oldCount = typeof state.pages === 'number' ? state.pages : 1;
            state.pages = [];
            for (var i=0;i<oldCount;i++){
                state.pages.push({name:'Page '+(i+1),bg:'#ffffff',mt:20,ml:20,mr:20,mb:20});
            }
        }
        state.pages.forEach(function(p,i){
            if (!p.name) p.name = 'Page '+(i+1);
            if (!p.bg) p.bg = '#ffffff';
            if (p.mt==null) p.mt=20; if (p.ml==null) p.ml=20;
            if (p.mr==null) p.mr=20; if (p.mb==null) p.mb=20;
        });
        state.shapes.forEach(function(s){
            if (s.page == null) s.page = 0;
        });
    }

    function bindUI() {
        $('[data-cmd]').on('click',function(){
            var c = $(this).data('cmd');
            switch(c) {
                case'new':newProject();break;
                case'save':showModal('save-m');$('#sv-name').val('').focus();break;
                case'open':showModal('load-m');loadLayoutList();break;
                case'clear':clearCanvas();break;
                case'undo':undo();break;
                case'redo':redo();break;
                case'duplicate':dupSel();break;
                case'delete':delSel();break;
                case'print':showModal('print-m');break;
                case'export':showModal('export-m');break;
                case'theme':toggleTheme();break;
                case'grid':state.gridOn=!state.gridOn;$('#cv-grid').toggleClass('show',state.gridOn);break;
                case'guides':state.guidesOn=!state.guidesOn;ShapeEditor.setGuides(state.guidesOn);toast('Guides '+(state.guidesOn?'on':'off'),'inf');break;
                case'zoom-in':setZoom(state.zoom+0.1);break;
                case'zoom-out':setZoom(state.zoom-0.1);break;
                case'fit':fitPage();break;
                case'to-front':toFront();break;
                case'to-back':toBack();break;
                case'forward':forward();break;
                case'backward':backward();break;
                case'help':showModal('help-m');break;
            }
        });

        $('#zs').on('input',function(){setZoom(parseInt($(this).val())/100)});
        $('[data-cmd="prev-page"]').on('click',prevPage);
        $('[data-cmd="next-page"]').on('click',nextPage);
        $('[data-cmd="add-page"]').on('click',addPage);
        $('[data-cmd="dup-page"]').on('click',dupPage);
        $('[data-cmd="del-page"]').on('click',delPage);

        $('#pr-type').on('change',function(){upSelProp('type',$(this).val())});
        $('#pr-img').on('change',function(){upSelProp('imageId',$(this).val())});
        $('#pr-x').on('input',function(){upSelProp('x',parseFloat($(this).val()),true)});
        $('#pr-x').on('change',function(){saveUndo()});
        $('#pr-y').on('input',function(){upSelProp('y',parseFloat($(this).val()),true)});
        $('#pr-y').on('change',function(){saveUndo()});
        $('#pr-w').on('input',function(){var v=parseFloat($(this).val());upSelProp('w',v,true);upSelProp('width',v,true)});
        $('#pr-w').on('change',function(){saveUndo()});
        $('#pr-h').on('input',function(){var v=parseFloat($(this).val());upSelProp('h',v,true);upSelProp('height',v,true)});
        $('#pr-h').on('change',function(){saveUndo()});
        $('#pr-rot').on('input',function(){var v=parseFloat($(this).val());$('#rot-v').text(v);upSelProp('rotation',v,true)});
        $('#pr-rot').on('change',function(){saveUndo()});
        $('#pr-op').on('input',function(){var v=parseFloat($(this).val());$('#op-v').text(v);upSelProp('opacity',v,true)});
        $('#pr-op').on('change',function(){saveUndo()});
        $('#pr-bw').on('input',function(){upSelProp('borderWidth',parseFloat($(this).val()),true)});
        $('#pr-bw').on('change',function(){saveUndo()});
        $('#pr-bc').on('input',function(){upSelProp('borderColor',$(this).val(),true)});
        $('#pr-bc').on('change',function(){saveUndo()});
        $('#pr-br').on('input',function(){upSelProp('borderRadius',parseFloat($(this).val()),true)});
        $('#pr-br').on('change',function(){saveUndo()});
        $('#pr-sh').on('change',function(){upSelProp('shadow',$(this).val())});
        $('#pr-bg').on('input',function(){upSelProp('bgColor',$(this).val(),true)});
        $('#pr-bg').on('change',function(){saveUndo()});
        $('#pr-pad').on('input',function(){upSelProp('padding',parseFloat($(this).val()),true)});
        $('#pr-pad').on('change',function(){saveUndo()});
        $('#pr-fliph').on('change',function(){upSelProp('flipH',parseInt($(this).val()))});
        $('#pr-flipv').on('change',function(){upSelProp('flipV',parseInt($(this).val()))});
        $('#pr-lock').on('change',function(){upSelProp('locked',parseInt($(this).val()))});

        $('#pr-ps').on('change',function(){state.pageSize=$(this).val();$('.cs').toggleClass('h',$(this).val()!=='custom');calcPageSize();render();saveUndo()});
        $('#pr-cw,#pr-ch').on('change',function(){calcPageSize();render()});
        $('#pr-unit').on('change',function(){state.unit=$(this).val();calcPageSize();render()});
        $('#pr-rows').on('change',function(){debounceGen()});
        $('#pr-cols').on('change',function(){debounceGen()});
        $('#pr-gap').on('input',function(){var v=parseInt($(this).val());$('#gap-v').text(v);debounceGen()});
        $('#pr-spp').on('change',function(){debounceGen()});
        $('#pr-auto,#pr-center').on('change',function(){debounceGen()});

        $('#pr-pbg').on('input',function(){setCurPageProp('bg',$(this).val());$('#cv-page').css('background',$(this).val())});
        $('#pr-pbg').on('change',function(){saveUndo()});
        $('#pr-pmt').on('change',function(){setCurPageProp('mt',parseInt($(this).val())||0);render();saveUndo()});
        $('#pr-pml').on('change',function(){setCurPageProp('ml',parseInt($(this).val())||0);render();saveUndo()});
        $('#pr-pmr').on('change',function(){setCurPageProp('mr',parseInt($(this).val())||0);render();saveUndo()});
        $('#pr-pmb').on('change',function(){setCurPageProp('mb',parseInt($(this).val())||0);render();saveUndo()});

        $('#align-bar .btn-s').on('click',function(){
            var c = $(this).data('cmd');
            if(c) Alignment.align(c);
        });

        $('#sv-btn').on('click',saveLayout);
        $('#sv-name').on('keydown',function(e){if(e.key==='Enter')saveLayout()});

        $('#prn-r').on('change',function(){$('#prn-cus').toggleClass('h',$(this).val()!=='custom')});
        $('#prn-btn').on('click',function(){
            PrintMgr.printPages($('#prn-r').val());
            hideModal('print-m');
        });

        $('.eob').on('click',function(){
            var f = $(this).data('fmt');
            hideModal('export-m');
            if(f==='html')PrintMgr.exportHTML();
            else if(f==='pdf')PrintMgr.printPages('all');
            else if(f==='png')PrintMgr.exportPNG();
        });

        $('.mx,#mo').on('click',function(){
            var id = $(this).data('close');
            if(id) hideModal(id);
            else { $('.mod').addClass('h');$('#mo').addClass('h'); }
        });
        $('.mw').on('click',function(e){e.stopPropagation()});

        // Sidebar tabs toggling
        $('.tab-btn').on('click', function() {
            var tab = $(this).data('tab');
            $('.tab-btn').removeClass('active');
            $(this).addClass('active');
            $('.tab-pane').removeClass('active');
            $('.tab-pane[data-pane="' + tab + '"]').addClass('active');
        });

        // Toolbar active styling
        $('.tb').on('click', function() {
            if ($(this).data('drawer')) return;
            if (!$(this).attr('data-tool')) return;
            $('.tb').removeClass('active');
            $(this).addClass('active');
            $('#left-drawer').addClass('collapsed').removeData('active-drawer');
        });

        // Left sliding drawer controller
        $('[data-drawer]').on('click', function() {
            var name = $(this).data('drawer');
            var $d = $('#left-drawer');
            var collapsed = $d.hasClass('collapsed');
            var active = $d.data('active-drawer');

            if (collapsed) {
                $d.removeClass('collapsed').data('active-drawer', name);
                $('#drawer-title').text(name);
                $('.drawer-pane').addClass('h');
                $('#drawer-content-' + name).removeClass('h');
                $('.tb').removeClass('active');
                $(this).addClass('active');
            } else if (active === name) {
                $d.addClass('collapsed').removeData('active-drawer');
                $(this).removeClass('active');
                $('[data-tool="select"]').addClass('active');
            } else {
                $d.data('active-drawer', name);
                $('#drawer-title').text(name);
                $('.drawer-pane').addClass('h');
                $('#drawer-content-' + name).removeClass('h');
                $('.tb').removeClass('active');
                $(this).addClass('active');
            }
        });

        $('.btn-close-drawer').on('click', function() {
            $('#left-drawer').addClass('collapsed').removeData('active-drawer');
            $('.tb').removeClass('active');
            $('[data-tool="select"]').addClass('active');
        });

        // Tool Settings Size Slider
        $('#size-slider').on('input', function() {
            var val = parseFloat($(this).val());
            upSelProp('w', val, true);
            upSelProp('h', val, true);
            $('#pr-w').val(Math.round(val));
            $('#pr-h').val(Math.round(val));
        });
        $('#size-slider').on('change', function() {
            saveUndo();
        });

        // Inspector apply crop & use mask buttons
        $('#btn-crop-mask').on('click', function() {
            if (state.selected.length === 1) openCrop(state.selected[0]);
        });
        $('#btn-use-mask').on('click', function() {
            toast('Mask applied as shape mask', 'ok');
        });
    }

    function setCurPageProp(prop,val) {
        if (state.pages[state.curPage]) state.pages[state.curPage][prop] = val;
    }

    function bindKeys() {
        $(document).on('keydown',function(e){
            if($(e.target).is('input,textarea,select')) return;
            var c = e.ctrlKey||e.metaKey;
            if(c&&e.key==='z'){e.preventDefault();if(e.shiftKey)redo();else undo()}
            else if(c&&e.key==='y'){e.preventDefault();redo()}
            else if(c&&e.key==='s'){e.preventDefault();showModal('save-m');$('#sv-name').val('').focus()}
            else if(c&&e.key==='k'){e.preventDefault();clearCanvas()}
            else if(e.key==='?'){e.preventDefault();showModal('help-m')}
            else if(c&&e.key==='d'){e.preventDefault();dupSel()}
            else if(c&&e.key==='p'){e.preventDefault();showModal('print-m')}
            else if(c&&e.key==='c'){e.preventDefault();copy()}
            else if(c&&e.key==='v'){e.preventDefault();paste()}
            else if(c&&e.key==='n'){e.preventDefault();newProject()}
            else if(c&&e.key==='o'){e.preventDefault();showModal('load-m');loadLayoutList()}
            else if(e.key==='Delete'||e.key==='Backspace'){delSel()}
            else if(e.key==='+'){setZoom(state.zoom+0.1)}
            else if(e.key==='-'){setZoom(state.zoom-0.1)}
            else if(e.key==='g'&&!c){state.gridOn=!state.gridOn;$('#cv-grid').toggleClass('show',state.gridOn)}
            else if(e.key==='v'){$('[data-tool="select"]').click()}
            else if(c&&e.key===']'){e.preventDefault();toFront()}
            else if(c&&e.key==='['){e.preventDefault();toBack()}
            else if(c&&e.shiftKey&&e.key===']'){e.preventDefault();forward()}
            else if(c&&e.shiftKey&&e.key==='['){e.preventDefault();backward()}
            else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
                e.preventDefault();
                var step = e.shiftKey ? 10 : 1;
                var dx=0,dy=0;
                if(e.key==='ArrowLeft')dx=-step;
                else if(e.key==='ArrowRight')dx=step;
                else if(e.key==='ArrowUp')dy=-step;
                else if(e.key==='ArrowDown')dy=step;
                nudge(dx,dy);
            }
        });
    }

    function showContextMenu(e, id) {
        e.preventDefault();
        if(!id) return;
        var hasSel = state.selected.includes(id);
        if(!hasSel) { selectById(id); }
        var menuItems = [
            {label:'Duplicate', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>', action:'duplicate'},
            {label:'Delete', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>', action:'delete'},
            {type:'sep'},
            {label:'Bring to Front', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M2 2h10v10H2V2zm5 7l4-4-4-4v3H4v2h3v3zm9-5v2h3v10h-3v2l5-7-5-7z"/></svg>', action:'to-front'},
            {label:'Bring Forward', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 6h8v8H6V6zm5 7l4-4-4-4v3H8v2h3v3zm9-5v10H10v-2h7V8h2z"/></svg>', action:'forward'},
            {label:'Send Backward', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M8 14V6h8v8H8zm-1 7l5-7-5-7v5H2v4h5v5zm12-5h2V6h-9v2h7v8z"/></svg>', action:'backward'},
            {label:'Send to Back', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M12 16l5-7H7l5 7zm-5 4h10v2H7v-2zM2 2h20v10H2V2zm2 2v6h16V4H4z"/></svg>', action:'to-back'},
            {type:'sep'},
            {label:'Open in Crop Editor', svg:'<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg>', action:'crop'}
        ];
        var $m = $('#ctx-m').empty().removeClass('h');
        menuItems.forEach(function(item){
            if(item.type==='sep'){$m.append('<div class="cm-s"></div>');return}
            var $i = $('<div class="cm-i" data-cmd="'+item.action+'">'+item.svg+'<span>'+item.label+'</span></div>');
            $i.on('click',function(){
                hideContextMenu();
                var act = $(this).data('cmd');
                switch(act){
                    case'duplicate':dupSel();break;
                    case'delete':delSel();break;
                    case'to-front':toFront();break;
                    case'to-back':toBack();break;
                    case'forward':forward();break;
                    case'backward':backward();break;
                    case'crop':if(state.selected.length===1)openCrop(state.selected[0]);break;
                }
            });
            $m.append($i);
        });
        var mx = Math.min(e.clientX, window.innerWidth - 180);
        var my = Math.min(e.clientY, window.innerHeight - 280);
        $m.css({left:mx, top:my});
    }

    function hideContextMenu() {
        $('#ctx-m').addClass('h');
    }

    function addPage() {
        var pg = {name:'Page '+(state.pages.length+1),bg:'#ffffff',mt:20,ml:20,mr:20,mb:20};
        state.pages.push(pg);
        state.curPage = state.pages.length - 1;
        saveUndo();updatePageUI();render();renderLayers();
        toast('Page added','ok');
    }

    function dupPage() {
        var src = state.pages[state.curPage];
        if (!src) return;
        var pg = $.extend(true,{},src);
        pg.name = 'Page '+(state.pages.length+1);
        state.pages.push(pg);
        var pageShapes = getPageShapes();
        pageShapes.forEach(function(s){
            var n = $.extend(true,{},s);
            n.id = 'sh_'+(++idCounter);
            n.page = state.pages.length - 1;
            n.y += 40; n.x += 40;
            state.shapes.push(n);
        });
        state.curPage = state.pages.length - 1;
        saveUndo();updatePageUI();render();renderLayers();
        toast('Page duplicated','ok');
    }

    function delPage() {
        if (state.pages.length <= 1) { toast('Cannot delete the only page.','err'); return; }
        if (!confirm('Delete this page and all its shapes?')) return;
        state.shapes = state.shapes.filter(function(s){return s.page !== state.curPage});
        state.pages.splice(state.curPage, 1);
        if (state.curPage >= state.pages.length) state.curPage = state.pages.length - 1;
        saveUndo();updatePageUI();render();renderLayers();
        toast('Page deleted','inf');
    }

    function addShape(type,opts) {
        if(!ImageUpload.has()){toast('Upload an image first.','err');return null}
        var activeImg = ImageUpload.getActive();
        var pageYOffset = state.curPage * (state.pageH||1123);
        var s = $.extend({
            id:'sh_'+(++idCounter),type:type||'circle',
            x:50+Math.random()*80,y:50+Math.random()*80 + pageYOffset,
            w:state.shapeW||120,h:state.shapeH||120,
            rotation:0,opacity:100,borderWidth:0,borderColor:'#ffffff',
            borderRadius:0,shadow:'none',bgColor:'#f0f0f0',
            padding:0,flipH:0,flipV:0,locked:0,visible:true,
            zIndex:state.shapes.length+1,cropZoom:1,cropX:0,cropY:0,
            imageId:activeImg?activeImg.id:null,
            page:state.curPage
        },opts||{});
        state.shapes.push(s);
        saveUndo();
        render();
        selectById(s.id);
        toast('Added '+type,'inf');
        return s;
    }

    function getShape(id) {
        for(var i=0;i<state.shapes.length;i++) if(state.shapes[i].id===id) return state.shapes[i];
        return null;
    }

    function getShapes() { return state.shapes; }

    function getPageShapes() {
        return state.shapes.filter(function(s){return s.page === state.curPage});
    }

    function getSelectedIds() { return state.selected; }
    function setSel(ids) { state.selected = ids; }

    function selectById(id) {
        state.selected = [id];
        ShapeEditor.sel(id);
        upPropsPanel();
        renderLayers();
    }

    function deselectAll() {
        state.selected = [];
        ShapeEditor.getEl().removeClass('sel');
        upPropsPanel();
        renderLayers();
        $('#sp').addClass('h');$('#pp').removeClass('h');
    }

    function nudge(dx,dy) {
        if(!state.selected.length) return;
        var ph=state.pageH;
        state.selected.forEach(function(id){
            var s = getShape(id);
            if(!s||s.locked) return;
            var pageTop = (s.page != null ? s.page : state.curPage) * ph;
            s.x = clamp(s.x+dx,0,state.pageW-10);
            s.y = clamp(s.y+dy,pageTop,pageTop+ph-10);
        });
        render();saveUndo();
    }

    function clamp(v,min,max){return Math.max(min,Math.min(max,v))}

    function upProp(id,prop,val) {
        var s = getShape(id);
        if(!s||s.locked) return;
        if (typeof val === 'number' && isNaN(val)) return;
        s[prop] = val;
        if(prop==='w'||prop==='width') s.w = val;
        if(prop==='h'||prop==='height') s.h = val;
        Preview.updateShapeDOM(s, prop, val);

        if (state.selected.length === 1 && state.selected[0] === id) {
            if (prop === 'x') $('#pr-x').val(Math.round(val));
            if (prop === 'y') $('#pr-y').val(Math.round(val));
            if (prop === 'w' || prop === 'width') $('#pr-w').val(Math.round(val));
            if (prop === 'h' || prop === 'height') $('#pr-h').val(Math.round(val));
            if (prop === 'rotation') {
                $('#pr-rot').val(Math.round(val));
                $('#rot-v').text(Math.round(val));
            }
        }
    }

    function upSelProp(prop,val,skipUndo) {
        if (typeof val === 'number' && isNaN(val)) return;
        state.selected.forEach(function(id){
            var s = getShape(id);
            if(!s||s.locked) return;
            s[prop] = val;
            if(prop==='w'||prop==='width') s.w = val;
            if(prop==='h'||prop==='height') s.h = val;
            Preview.updateShapeDOM(s, prop, val);
        });
        if(!skipUndo) {
            saveUndo();
        }
    }

    function delSh(id) {
        state.shapes = state.shapes.filter(function(s){return s.id!==id});
        state.selected = state.selected.filter(function(s){return s!==id});
        saveUndo();render();renderLayers();toast('Shape deleted','inf');
    }

    function delSel() {
        if(!state.selected.length) return;
        var ids = state.selected.slice();
        state.shapes = state.shapes.filter(function(s){return !ids.includes(s.id)});
        state.selected = [];
        saveUndo();render();renderLayers();toast('Deleted','inf');
    }

    function dupSel() {
        if(!state.selected.length){toast('Select a shape to duplicate','inf');return}
        var ids = state.selected.slice();
        var news = [];
        ids.forEach(function(id){
            var s = getShape(id);
            if(!s) return;
            var n = $.extend(true,{},s);
            n.id = 'sh_'+(++idCounter);
            n.x += 20; n.y += 20;
            n.zIndex = state.shapes.length + news.length + 1;
            state.shapes.push(n);
            news.push(n.id);
        });
        state.selected = news;
        saveUndo();render();renderLayers();toast('Duplicated','ok');
    }

    function copy() {
        if(!state.selected.length) return;
        var data = [];
        state.selected.forEach(function(id){
            var s = getShape(id);
            if(s) data.push($.extend(true,{},s));
        });
        try { localStorage.setItem('isf-clipboard',JSON.stringify(data)); } catch(e) {}
        toast('Copied','inf');
    }

    function paste() {
        var raw;
        try { raw = localStorage.getItem('isf-clipboard'); } catch(e) {}
        if(!raw){toast('Nothing to paste','inf');return}
        var data = JSON.parse(raw);
        if(!data||!data.length) return;
        var news = [];
        data.forEach(function(s){
            delete s.id;
            s.id = 'sh_'+(++idCounter);
            s.page = state.curPage;
            s.x += 20; s.y += 20;
            s.zIndex = state.shapes.length + news.length + 1;
            state.shapes.push(s);
            news.push(s.id);
        });
        state.selected = news;
        saveUndo();render();renderLayers();toast('Pasted','ok');
    }

    function toggleVis(id) {
        var s = getShape(id);
        if(s){s.visible=!s.visible;render();renderLayers()}
    }

    function toFront() {
        if(!state.selected.length) return;
        var ids = state.selected.slice();
        var maxZ = 0;
        state.shapes.forEach(function(s){if(s.zIndex>maxZ)maxZ=s.zIndex});
        ids.forEach(function(id,i){
            var s=getShape(id);
            if(s&&!s.locked){s.zIndex=maxZ+i+1}
        });
        render();renderLayers();saveUndo();
    }

    function toBack() {
        if(!state.selected.length) return;
        var ids = state.selected.slice();
        var minZ = state.shapes.length > 0 ? Math.min.apply(null, state.shapes.map(function(s){return s.zIndex})) : 0;
        minZ = Math.max(0, minZ - 1);
        ids.forEach(function(id,i){
            var s=getShape(id);
            if(s&&!s.locked){s.zIndex=minZ-i-1}
        });
        render();renderLayers();saveUndo();
    }

    function forward() {
        if(!state.selected.length) return;
        state.selected.forEach(function(id){
            var s=getShape(id);
            if(!s||s.locked) return;
            var above = null;
            state.shapes.forEach(function(o){
                if(o.id!==id&&!state.selected.includes(o.id)&&o.zIndex>s.zIndex&&(!above||o.zIndex<above.zIndex)){above=o}
            });
            if(above){var t=s.zIndex;s.zIndex=above.zIndex;above.zIndex=t}
        });
        render();renderLayers();saveUndo();
    }

    function backward() {
        if(!state.selected.length) return;
        state.selected.forEach(function(id){
            var s=getShape(id);
            if(!s||s.locked) return;
            var below = null;
            state.shapes.forEach(function(o){
                if(o.id!==id&&!state.selected.includes(o.id)&&o.zIndex<s.zIndex&&(!below||o.zIndex>below.zIndex)){below=o}
            });
            if(below){var t=s.zIndex;s.zIndex=below.zIndex;below.zIndex=t}
        });
        render();renderLayers();saveUndo();
    }

    function applyTemplate(tpl) {
        state.shapes = [];
        idCounter = 0;
        var total = tpl.spp || (tpl.rows*tpl.cols);
        state.pages = [];
        var numPages = tpl.pages || 1;
        for (var p=0;p<numPages;p++){
            state.pages.push({name:'Page '+(p+1),bg:'#ffffff',mt:20,ml:20,mr:20,mb:20});
        }
        state.shapeW = 120; state.shapeH = 120;

        for(var i=0;i<total*numPages;i++){
            var pageIdx = Math.floor(i/total);
            var idxInPage = i % total;
            var pos = calcAutoPos(idxInPage,tpl.rows,tpl.cols,tpl.gap||8);
            addShape(tpl.shape||'circle',{
                x:pos.x,y:pos.y + pageIdx*state.pageH,w:pos.w,h:pos.h,
                borderRadius:tpl.shape==='rounded-square'?12:0,
                padding:2,
                page:pageIdx
            });
        }
        state.selected = [];
        saveUndo();
        state.curPage = 0;
        render();
        updatePageUI();
        renderLayers();
        toast('Template: '+tpl.name+' applied','ok');
    }

    function autoFill() {
        var rows = parseInt($('#pr-rows').val())||2;
        var cols = parseInt($('#pr-cols').val())||2;
        var gap = parseInt($('#pr-gap').val())||10;
        var spp = parseInt($('#pr-spp').val())||4;
        var pg = state.pages.length;
        state.spp = spp;

        var total = spp * pg;
        var mt = 20, ml = 20, pw = state.pageW - 40, ph = state.pageH - 40;
        var sw = (pw-(cols-1)*gap)/cols;
        var sh = (ph-(rows-1)*gap)/rows;
        var minD = Math.min(sw,sh);
        sw = minD; sh = minD;
        var tw = cols*sw+(cols-1)*gap;
        var th = rows*sh+(rows-1)*gap;
        var ox = ml+(pw-tw)/2, oy = 20+(ph-th)/2;

        var news = [];
        for(var i=0;i<total;i++){
            var pageIdx = Math.floor(i/spp);
            var idxInPage = i % spp;
            var r = Math.floor(idxInPage/cols);
            var c = idxInPage % cols;
            if(r>=rows) continue;
            var x = ox + c*(sw+gap);
            var y = oy + r*(sh+gap);
            var s = {
                id:'sh_'+(++idCounter),
                type:$('#pr-type').val()||'circle',
                x:x, y:y + pageIdx*state.pageH, w:sw, h:sh,
                rotation:0, opacity:100,
                borderWidth:0,borderColor:'#ffffff',
                borderRadius:$('#pr-br').val()||0,
                shadow:'none',bgColor:'#f0f0f0',
                padding:0,flipH:0,flipV:0,locked:0,
                visible:true, zIndex:i+1,
                cropZoom:1,cropX:0,cropY:0,
                page:pageIdx
            };
            news.push(s);
        }
        state.shapes = news;
    }

    function calcAutoPos(idx, rows, cols, gap) {
        var pw = state.pageW-40, ph = state.pageH-40;
        var sw = (pw-(cols-1)*gap)/cols;
        var sh = (ph-(rows-1)*gap)/rows;
        var minD = Math.min(sw,sh);
        sw = minD; sh = minD;
        var tw = cols*sw+(cols-1)*gap;
        var th = rows*sh+(rows-1)*gap;
        var ox = 20+(pw-tw)/2, oy = 20+(ph-th)/2;
        var r = Math.floor(idx/cols);
        var c = idx % cols;
        return {x:ox+c*(sw+gap), y:oy+r*(sh+gap), w:sw, h:sh};
    }

    function debounceGen() {
        clearTimeout(debounce.gen);
        debounce.gen = setTimeout(function(){autoFill();render();updatePageUI();renderLayers();saveUndo()},200);
    }

    function calcPageSize() {
        if(state.pageSize==='custom'){
            var k = toPx[state.unit]||toPx.mm;
            state.pageW = (state.customW||210)*k;
            state.pageH = (state.customH||297)*k;
        } else {
            var ps = pageSizes[state.pageSize]||pageSizes['a4'];
            var k = toPx[ps.unit]||toPx.mm;
            state.pageW = ps.w*k;
            state.pageH = ps.h*k;
        }
        $('#cv-page').css({width:state.pageW,height:state.pageH});
    }

    function getPageW() { return state.pageW; }
    function getPageH() { return state.pageH; }
    function getSPP() { return state.spp; }
    function getPageCount() { return state.pages.length; }
    function getCurPage() { return state.curPage; }
    function getPageConfig(i) { return state.pages[i] || state.pages[0]; }

    function prevPage() {
        if(state.curPage>0){state.curPage--;render();updatePageUI()}
    }

    function nextPage() {
        if(state.curPage<state.pages.length-1){state.curPage++;render();updatePageUI()}
    }

    function goToPage(idx) {
        if (idx>=0 && idx<state.pages.length) { state.curPage=idx; render(); updatePageUI(); }
    }

    function updatePageUI() {
        $('#pi').text('Page '+(state.curPage+1)+' of '+state.pages.length);
        var $t = $('#pts'); $t.empty();
        for(var i=0;i<state.pages.length;i++){
            (function(idx){
                $t.append('<div class="pt'+(idx===state.curPage?' sel':'')+'" data-p="'+idx+'">'+(idx+1)+'</div>');
                $t.find('[data-p="'+idx+'"]').on('click',function(){goToPage(idx)});
            })(i);
        }
        var pg = state.pages[state.curPage];
        if (pg) {
            $('#pr-pbg').val(pg.bg||'#ffffff');
            $('#pr-pmt').val(pg.mt||20);
            $('#pr-pml').val(pg.ml||20);
            $('#pr-pmr').val(pg.mr||20);
            $('#pr-pmb').val(pg.mb||20);
        }
    }

    function setZoom(z) {
        state.zoom = Math.max(0.1, Math.min(3, z));
        $('#cv-stage').css('transform','scale('+state.zoom+')');
        $('#zi-header, #zi-bottom').text(Math.round(state.zoom*100)+'%');
        $('#zs').val(Math.round(state.zoom*100));
    }

    function fitPage() {
        var $vp = $('#cv-wrap');
        var vw = $vp.width()-40, vh = $vp.height()-40;
        var z = Math.min(vw/state.pageW, vh/state.pageH, 1.5);
        setZoom(Math.max(z,0.1));
    }

    function render() {
        Preview.render();
        upPropsPanel();
    }

    function renderLayers() { Layers.render(); }

    function upPropsPanel() {
        var $imgSel = $('#pr-img');
        var curId = (state.selected.length===1 ? (getShape(state.selected[0])||{}).imageId : null) || ImageUpload.getActiveId();
        $imgSel.empty();
        var allImgs = ImageUpload.getAll();
        allImgs.forEach(function(img){
            $imgSel.append('<option value="'+img.id+'"'+(img.id===curId?' selected':'')+'>'+esc(img.name)+'</option>');
        });
        if(state.selected.length===1){
            var s = getShape(state.selected[0]);
            if(s){
                $('#sp').removeClass('h');$('#pp').addClass('h');
                $('#align-bar').addClass('h');
                $('#pr-type').val(s.type);
                $('#pr-x').val(Math.round(s.x));
                $('#pr-y').val(Math.round(s.y));
                $('#pr-w').val(Math.round(s.w||s.width));
                $('#pr-h').val(Math.round(s.h||s.height));
                $('#pr-rot').val(Math.round(s.rotation||0));$('#rot-v').text(Math.round(s.rotation||0));
                $('#pr-op').val(s.opacity!=null?s.opacity:100);$('#op-v').text(s.opacity!=null?s.opacity:100);
                $('#pr-bw').val(s.borderWidth||0);
                $('#pr-bc').val(s.borderColor||'#fff');
                $('#pr-br').val(s.borderRadius||0);
                $('#pr-sh').val(s.shadow||'none');
                $('#pr-bg').val(s.bgColor||'#f0f0f0');
                $('#pr-pad').val(s.padding||0);
                $('#pr-fliph').val(s.flipH?1:0);
                $('#pr-flipv').val(s.flipV?1:0);
                $('#pr-lock').val(s.locked?1:0);
                $('#size-slider').val(Math.round(s.w||s.width));
                return;
            }
        }
        if(state.selected.length>1){
            $('#sp').removeClass('h');$('#pp').addClass('h');
            $('#align-bar').removeClass('h');
        } else {
            $('#align-bar').addClass('h');
        }
        if(state.selected.length===0){
            $('#sp').addClass('h');$('#pp').removeClass('h');
        }
    }

    function openCrop(id) {
        if(CropEditor) CropEditor.open(id);
    }

    function saveUndo() {
        undoStack.push(JSON.stringify({shapes:state.shapes,selected:state.selected}));
        if(undoStack.length>100) undoStack.shift();
        redoStack = [];
    }

    function undo() {
        if(!undoStack.length) return;
        redoStack.push(JSON.stringify({shapes:state.shapes,selected:state.selected}));
        var prev = JSON.parse(undoStack.pop());
        state.shapes = prev.shapes;
        state.selected = prev.selected;
        render();renderLayers();upPropsPanel();
    }

    function redo() {
        if(!redoStack.length) return;
        undoStack.push(JSON.stringify({shapes:state.shapes,selected:state.selected}));
        var next = JSON.parse(redoStack.pop());
        state.shapes = next.shapes;
        state.selected = next.selected;
        render();renderLayers();upPropsPanel();
    }

    function toggleTheme() {
        state.theme = state.theme==='light'?'dark':'light';
        document.documentElement.setAttribute('data-theme',state.theme);
        localStorage.setItem('pcs-theme',state.theme);
    }

    function loadTheme() {
        var t = localStorage.getItem('pcs-theme')||'light';
        state.theme = t;
        document.documentElement.setAttribute('data-theme',t);
    }

    function saveLayout() {
        var name = $('#sv-name').val().trim();
        if(!name){toast('Enter a name.','err');return}
        var data = {project:state};
        $.ajax({
            url:'save-layout.php',type:'POST',contentType:'application/json',
            data:JSON.stringify({name:name,data:data}),
            dataType:'json',
            success:function(r){
                if(r.success){toast('Layout saved!','ok');hideModal('save-m')}
                else toast(r.message||'Save failed.','err');
            },
            error:function(){toast('Save failed.','err')}
        });
    }

    function loadLayoutList() {
        $('#layouts-list').empty().append('<div style="padding:12px;text-align:center;font-size:11px;color:var(--t3)">Loading...</div>');
        showModal('load-m');
        $.ajax({
            url:'load-layout.php?list=1',dataType:'json',
            success:function(r){
                var $l=$('#layouts-list').empty();
                if(r.success&&r.layouts.length){
                    r.layouts.forEach(function(n){
                        $l.append('<div class="li-i" data-n="'+esc(n)+'">'+esc(n)+'</div>');
                    });
                    $l.find('.li-i').on('click',function(){loadLayout($(this).data('n'))});
                } else $l.append('<div style="padding:12px;text-align:center;font-size:11px;color:var(--t3)">No saved layouts</div>');
            },
            error:function(){$('#layouts-list').empty().append('<div style="padding:12px;color:var(--d)">Error</div>')}
        });
    }

    function loadLayout(name) {
        $.ajax({
            url:'load-layout.php?name='+encodeURIComponent(name),dataType:'json',
            success:function(r){
                if(r.success&&r.data){
                    var d = r.data;
                    if(d.project){
                        state = d.project;
                        idCounter = state.shapes.length;
                        cleanStaleImageRefs();
                        normalizePages();
                        calcPageSize();
                        undoStack=[];redoStack=[];
                        render();updatePageUI();renderLayers();
                        loadTheme();
                        hideModal('load-m');
                        toast('Layout loaded!','ok');
                    }
                } else toast('Load failed.','err');
            },
            error:function(){toast('Load failed.','err')}
        });
    }

    function newProject() {
        if(state.shapes.length&&!confirm('Start new? All changes will be lost.'))return;
        state.shapes=[];state.selected=[];state.curPage=0;
        state.pages=[{name:'Page 1',bg:'#ffffff',mt:20,ml:20,mr:20,mb:20}];
        undoStack=[];redoStack=[];idCounter=0;
        $('#cv-shapes').empty();updatePageUI();renderLayers();
        $('#sp').addClass('h');$('#pp').removeClass('h');
        toast('New project','inf');
    }

    function clearCanvas() {
        if(!state.shapes.length)return;
        if(!confirm('Clear all shapes from the canvas? This cannot be undone.'))return;
        state.shapes=[];state.selected=[];
        saveUndo();render();renderLayers();
        toast('Canvas cleared','inf');
    }

    function autoSave() {
        if(state.shapes.length){
            try{localStorage.setItem('pcs-autosave',JSON.stringify(state))}catch(e){}
        }
    }

    function recoverAutoSave() {
        try{
            var raw = localStorage.getItem('pcs-autosave');
            if(raw){
                var d = JSON.parse(raw);
                if(d&&d.shapes&&d.shapes.length){
                    if(confirm('Recover previous session?')){
                        state = d;
                        idCounter = state.shapes.length;
                        cleanStaleImageRefs();
                        normalizePages();
                        calcPageSize();
                        render();updatePageUI();renderLayers();
                        loadTheme();
                        toast('Session recovered','ok');
                    }
                }
            }
        }catch(e){}
    }

    function cleanStaleImageRefs() {
        if (!state.shapes) return;
        state.shapes.forEach(function(s){
            if (s.imageId && !ImageUpload.getImage(s.imageId)) {
                s.imageId = null;
            }
        });
    }

    function esc(s){return $('<span>').text(s).html()}
    function showModal(id){$('#'+id).removeClass('h');$('#mo').removeClass('h')}
    function hideModal(id){$('#'+id).addClass('h');$('#mo').addClass('h')}

    function toast(m,t){t=t||'inf';
        var $t=$('<div class="tt '+t+'">'+m+'</div>');
        $('#tc').append($t);
        setTimeout(function(){$t.fadeOut(200,function(){$(this).remove()})},2800)
    }

    return {
        init:init, toast:toast,
        addShape:addShape, getShape:getShape, getShapes:getShapes,
        getPageShapes:getPageShapes, getSelectedIds:getSelectedIds,
        setSel:setSel, selectById:selectById, deselectAll:deselectAll,
        upProp:upProp, upSelProp:upSelProp, delSh:delSh,
        getPageW:getPageW, getPageH:getPageH, getSPP:getSPP,
        getPageCount:getPageCount, getCurPage:getCurPage, getPageConfig:getPageConfig,
        saveUndo:saveUndo, render:render, renderLayers:renderLayers,
        upPropsPanel:upPropsPanel, openCrop:openCrop,
        toggleVis:toggleVis, applyTemplate:applyTemplate,
        autoFill:autoFill, nudge:nudge,
        goToPage:goToPage, addPage:addPage, dupPage:dupPage, delPage:delPage,
        showContextMenu:showContextMenu, hideContextMenu:hideContextMenu,
        toFront:toFront, toBack:toBack, forward:forward, backward:backward
    };
})(jQuery);

$(document).ready(function(){App.init()});
