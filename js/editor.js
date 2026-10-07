var ShapeEditor = (function($) {
    var drag=false, res=false, rot=false, multi=false;
    var ds={}, ss={}, hdl='', selId=null;
    var grid=10, snap=true, guides=true;
    var mq=false, mqS={}, $mq=null;
    var multiDrag={}; // stores initial positions for multi-drag

    function init() {
        $(document).on('mousemove',mm).on('mouseup',mu).on('contextmenu',function(e){
            if(!$(e.target).closest('.sh').length){App.hideContextMenu();return}
            e.preventDefault();
            var $t=$(e.target).closest('.sh');
            if($t.length) App.showContextMenu(e,$t.data('id'));
        });
        $('#cv-shapes').on('mousedown',function(e){
            if($(e.target).closest('.sh').length) return;
            App.hideContextMenu();
            startMarquee(e);
        }).on('dblclick',function(e){
            var $t=$(e.target).closest('.sh');
            if($t.length) App.openCrop($t.data('id'));
        });
        $mq = $('<div id="mq"></div>').appendTo('#cv-page');
    }

    function startMarquee(e) {
        if (e.ctrlKey||e.metaKey) return;
        App.deselectAll();
        var o = $('#cv-page').offset();
        mq = true;
        mqS = { x: e.clientX - o.left, y: e.clientY - o.top };
        $mq.css({ left: mqS.x, top: mqS.y, width: 0, height: 0 }).addClass('show');
    }

    function updateMarquee(e) {
        var o = $('#cv-page').offset();
        var cx = e.clientX - o.left, cy = e.clientY - o.top;
        var l = Math.min(mqS.x, cx), t = Math.min(mqS.y, cy);
        var w = Math.abs(cx - mqS.x), h = Math.abs(cy - mqS.y);
        if (w < 5 && h < 5) { $mq.removeClass('show'); return; }
        $mq.css({ left: l, top: t, width: w, height: h }).addClass('show');
    }

    function endMarquee() {
        mq = false;
        $mq.removeClass('show').css({ width: 0, height: 0 });
        var r = $mq[0].getBoundingClientRect();
        if (r.width < 5 && r.height < 5) return;
        var pgR = $('#cv-page')[0].getBoundingClientRect();
        var sel = [];
        $('#cv-shapes .sh').each(function() {
            var sr = this.getBoundingClientRect();
            if (sr.left >= r.left && sr.right <= r.right && sr.top >= r.top && sr.bottom <= r.bottom) {
                sel.push($(this).data('id'));
            }
        });
        if (sel.length) { App.setSel(sel); App.renderLayers(); App.upPropsPanel(); }
    }

    function bind($el) {
        $el.on('mousedown',function(e){
            if($(e.target).closest('.rh,.rth,.dh').length) return;
            if(e.ctrlKey||e.metaKey){multi=true;toggleSel($el.data('id'));return;}
            if(!multi)sel($el.data('id'));
            sd(e);
        });
        $el.find('.rh').on('mousedown',function(e){
            e.stopPropagation();e.preventDefault();
            hdl=$(this).data('h');sr(e);
        });
        $el.find('.rth').on('mousedown',function(e){
            e.stopPropagation();e.preventDefault();
            srt(e);
        });
        $el.find('.dh').on('click',function(e){
            e.stopPropagation();App.delSh($el.data('id'));
        });
    }

    function toggleSel(id) {
        var ids=App.getSelectedIds();
        if(ids.includes(id)){App.setSel(ids.filter(function(i){return i!==id}))}
        else{ids.push(id);App.setSel(ids)}
        App.renderLayers();App.upPropsPanel();
    }

    function sel(id){selId=id;App.setSel([id]);App.renderLayers();App.upPropsPanel()}

    function sd(e){
        drag=true;var $el=getEl();
        if(!$el.length)return;
        var p=$el.position();
        ds={x:e.clientX,y:e.clientY};ss={x:p.left,y:p.top,w:p.width,h:p.height};
        $el.css('zIndex',999);
        var selected = App.getSelectedIds();
        multiDrag = {};
        selected.forEach(function(id){
            var s=App.getShape(id);
            if(s&&!s.locked){multiDrag[id]={x:s.x,y:s.y}}
        });
    }

    function sr(e){
        res=true;var $el=getEl();
        if(!$el.length)return;
        ds={x:e.clientX,y:e.clientY};
        ss={w:parseFloat($el.data('w')||$el.width()),h:parseFloat($el.data('h')||$el.height()),x:parseFloat($el.data('x')||$el.position().left),y:parseFloat($el.data('y')||$el.position().top)};
        $el.css('zIndex',999);
    }

    function srt(e){
        rot=true;var $el=getEl();
        if(!$el.length)return;
        var p=$el.position();
        var cx=p.left+parseFloat($el.data('w')||$el.width())/2;
        var cy=p.top+parseFloat($el.data('h')||$el.height())/2;
        ds={x:e.clientX,y:e.clientY,cx:cx,cy:cy};
        ss={r:parseFloat($el.data('rot'))||0};
        $el.css('zIndex',999);
    }

    function mm(e){
        if(mq){updateMarquee(e);return}
        if(drag)hd(e);else if(res)hr(e);else if(rot)hrt(e);
        var $pg=$('#cv-page');var o=$pg.offset();
        if(o)$('#cc').text(Math.round(e.clientX-o.left)+', '+Math.round(e.clientY-o.top));
    }

    function mu(){
        if(mq){endMarquee();return}
        if(drag||res||rot){var $el=getEl();if($el.length)$el.css('zIndex','')}
        if(drag){hideDim();drag=false;App.saveUndo();hg()}
        if(res){hideDim();res=false;App.saveUndo();hg()}
        if(rot){rot=false;App.saveUndo()}
        multi=false;
    }

    function clamp(v,min,max){return Math.max(min,Math.min(max,v))}

    function showDim(x,y,w,h) {
        var $d = $('#dim-tip');
        if (!$d.length) $d = $('<div id="dim-tip"></div>').appendTo('#cv-page');
        var txt = w != null ? Math.round(w)+' x '+Math.round(h) : 'X:'+Math.round(x)+' Y:'+Math.round(y);
        $d.text(txt).css({ left: Math.max(0,x-20), top: Math.max(0,y-22) }).addClass('show');
    }

    function hideDim() { $('#dim-tip').removeClass('show'); }

    function hd(e){
        if(!selId)return;
        var dx=e.clientX-ds.x,dy=e.clientY-ds.y;
        var nx=ss.x+dx,ny=ss.y+dy;
        if(snap){nx=Math.round(nx/grid)*grid;ny=Math.round(ny/grid)*grid}
        var s=App.getShape(selId);
        var ph=App.getPageH();
        var pageTop = (s && s.page != null) ? s.page * ph : App.getCurPage() * ph;
        var pw=App.getPageW();
        nx=clamp(nx,0,pw-10);ny=clamp(ny,pageTop,pageTop+ph-10);
        var dx2=nx-(ss.x),dy2=ny-(ss.y);
        if(guides) showAlignGuides(nx,ny,ss.w,ss.h)
        var $el=getEl();$el.css({left:nx,top:ny});
        $el.data('x',nx).data('y',ny);
        App.upProp(selId,'x',nx);App.upProp(selId,'y',ny);
        showDim(nx,ny);
        var selected = App.getSelectedIds();
        if(selected.length>1){
            selected.forEach(function(id){
                if(id===selId) return;
                var md=multiDrag[id];
                if(!md) return;
                var newX=md.x+dx2,newY=md.y+dy2;
                newX=clamp(newX,0,pw-10);newY=clamp(newY,pageTop,pageTop+ph-10);
                var $o=$('.sh[data-id="'+id+'"]');
                if($o.length){$o.css({left:newX,top:newY});$o.data('x',newX).data('y',newY)}
                App.upProp(id,'x',newX);App.upProp(id,'y',newY);
            });
        }
    }

    function hr(e){
        if(!selId)return;
        var dx=e.clientX-ds.x,dy=e.clientY-ds.y;
        var nw=ss.w,nh=ss.h,nx=ss.x,ny=ss.y;
        if(hdl.indexOf('e')>=0)nw=Math.max(20,ss.w+dx);
        if(hdl.indexOf('w')>=0){nw=Math.max(20,ss.w-dx);nx=ss.x+(ss.w-nw)}
        if(hdl.indexOf('s')>=0)nh=Math.max(20,ss.h+dy);
        if(hdl.indexOf('n')>=0){nh=Math.max(20,ss.h-dy);ny=ss.y+(ss.h-nh)}
        if(snap){nw=Math.round(nw/grid)*grid;nh=Math.round(nh/grid)*grid}
        var s=App.getShape(selId);
        var ph=App.getPageH();
        var pageTop = (s && s.page != null) ? s.page * ph : App.getCurPage() * ph;
        var pw=App.getPageW();
        nx=clamp(nx,0,pw-nw);ny=clamp(ny,pageTop,pageTop+ph-nh);
        nw=clamp(nw,20,pw);nh=clamp(nh,20,ph);
        var $el=getEl();$el.css({left:nx,top:ny,width:nw,height:nh});
        $el.data('x',nx).data('y',ny).data('w',nw).data('h',nh);
        App.upProp(selId,'x',nx);App.upProp(selId,'y',ny);
        App.upProp(selId,'w',nw);App.upProp(selId,'h',nh);
        showDim(nx,ny,nw,nh);
        var selected = App.getSelectedIds();
        if(selected.length>1){
            var ratioW = nw/ss.w, ratioH = nh/ss.h;
            selected.forEach(function(id){
                if(id===selId) return;
                var $o=$('.sh[data-id="'+id+'"]');
                if(!$o.length) return;
                var ow=parseFloat($o.data('w')||120), oh=parseFloat($o.data('h')||120);
                var ox=parseFloat($o.data('x')||0), oy=parseFloat($o.data('y')||0);
                var nw2=Math.round(ow*ratioW), nh2=Math.round(oh*ratioH);
                var ox2=Math.round(ox*ratioW), oy2=Math.round(oy*ratioH);
                nw2=clamp(nw2,20,pw);nh2=clamp(nh2,20,ph);
                $o.css({width:nw2,height:nh2,left:ox2,top:oy2});
                $o.data('w',nw2).data('h',nh2).data('x',ox2).data('y',oy2);
                App.upProp(id,'w',nw2);App.upProp(id,'h',nh2);
                App.upProp(id,'x',ox2);App.upProp(id,'y',oy2);
            });
        }
    }

    function hrt(e){
        if(!selId)return;
        var a=Math.atan2(e.clientY-ds.cy,e.clientX-ds.cx)*180/Math.PI+90;
        var r=(ss.r+a)%360;if(r<0)r+=360;
        var $el=getEl();$el.css('transform','rotate('+r+'deg)');
        $el.data('rot',r);App.upProp(selId,'rotation',r);
    }

    var alignSnapDist=5;

    function showAlignGuides(x,y,w,h){
        if(!guides) return;
        $('#cv-guides').empty();
        var others=[];
        $('#cv-shapes .sh').each(function(){
            var $t=$(this);
            if($t.hasClass('sel')) return;
            var ox=parseFloat($t.data('x')), oy=parseFloat($t.data('y'));
            var ow=parseFloat($t.data('w')||$t.width()), oh=parseFloat($t.data('h')||$t.height());
            others.push({x:ox,y:oy,w:ow,h:oh});
        });
        var $g=$('#cv-guides');
        others.forEach(function(o){
            if(Math.abs(x-o.x)<alignSnapDist)
                $g.append('<div class="ag v show" style="left:'+o.x+'px"></div>');
            if(Math.abs(x+w-(o.x+o.w))<alignSnapDist)
                $g.append('<div class="ag v show" style="left:'+(o.x+o.w)+'px"></div>');
            if(Math.abs(y-o.y)<alignSnapDist)
                $g.append('<div class="ag h show" style="top:'+o.y+'px"></div>');
            if(Math.abs(y+h-(o.y+o.h))<alignSnapDist)
                $g.append('<div class="ag h show" style="top:'+(o.y+o.h)+'px"></div>');
            var selfCx=x+w/2, selfCy=y+h/2;
            var otherCx=o.x+o.w/2, otherCy=o.y+o.h/2;
            if(Math.abs(selfCx-otherCx)<alignSnapDist)
                $g.append('<div class="ag v show" style="left:'+otherCx+'px"></div>');
            if(Math.abs(selfCy-otherCy)<alignSnapDist)
                $g.append('<div class="ag h show" style="top:'+otherCy+'px"></div>');
        });
        if(guides) showG(x,y);
    }

    function showG(x,y){
        var $pg=$('#cv-page');var pw=$pg.width(),ph=$pg.height();
        var $g=$('#cv-guides');
        var selEls=$('#cv-shapes .sh.sel');
        if(selEls.length){
            var sw=parseFloat(selEls.data('w')||120);
            var sh=parseFloat(selEls.data('h')||120);
            if(Math.abs(x-pw/2+sw/2)<5){
                $g.append('<div class="ag v show" style="left:'+(pw/2)+'px"></div>');
            }
            if(Math.abs(y-ph/2+sh/2)<5){
                $g.append('<div class="ag h show" style="top:'+(ph/2)+'px"></div>');
            }
        }
    }

    function hg(){$('#cv-guides').empty();$('#dim-tip').removeClass('show');}

    function getEl(){return selId?$('.sh[data-id="'+selId+'"]'):$([])}

    function setSnap(v){snap=v}
    function setGuides(v){guides=v}

    return {init:init,bind:bind,sel:sel,getEl:getEl,setSnap:setSnap,setGuides:setGuides};
})(jQuery);
