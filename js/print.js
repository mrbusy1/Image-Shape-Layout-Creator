var PrintMgr = (function($) {
    function init() {}

    function printPages(range) {
        var shapes = App.getShapes();
        if (!shapes.length) { App.toast('Add shapes first.','err'); return; }
        var indices = [];
        if (range==='all') for(var i=0;i<App.getPageCount();i++)indices.push(i);
        else if(range==='current')indices.push(App.getCurPage());
        else indices=parseR(range,App.getPageCount());
        if(!indices.length){App.toast('Invalid page range.','err');return;}
        renderPrint(indices,function(){window.print();setTimeout(function(){App.render()},200)});
    }

    function renderPrint(indices,cb) {
        var $s=$('#cv-stage');var shapes=App.getShapes();
        var b=$s.html();$s.empty();
        var pw=App.getPageW(),ph=App.getPageH();
        indices.forEach(function(idx){
            var pg=$('<div style="width:'+pw+'px;min-height:'+ph+'px;background:#fff;margin:0 auto 20px;position:relative;overflow:hidden;page-break-after:always;box-shadow:none"></div>');
            var pc=$('<div style="width:100%;height:100%;position:relative"></div>');
            var pageShapes = shapes.filter(function(s){return s.page===idx});
            pageShapes.forEach(function(s){
                if(s.visible===false)return;
                var cp=Preview.cp[s.type]||'';var br=(s.type==='circle'||s.type==='oval')?'50%':(s.type==='rounded-square'?(s.borderRadius||12)+'px':'0px');
                var sh=Preview.shadow(s.shadow||'none');
                var $e=$('<div style="position:absolute;left:'+s.x+'px;top:'+s.y+'px;width:'+(s.w||s.width)+'px;height:'+(s.h||s.height)+'px;padding:'+(s.padding||0)+'px;background:'+(s.bgColor||'#f0f0f0')+';border:'+(s.borderWidth>0?s.borderWidth+'px solid '+(s.borderColor||'#fff'):'none')+';border-radius:'+br+';box-shadow:'+sh+';transform:rotate('+(s.rotation||0)+'deg);overflow:hidden;opacity:'+(s.opacity!=null?s.opacity/100:1)+'"></div>');
                var $i=$('<div style="width:100%;height:100%;overflow:hidden;border-radius:'+br+'"></div>');
                if(cp)$i.attr('style',$i.attr('style')+';'+cp);
                var flip='';if(s.flipH)flip+=' scaleX(-1)';if(s.flipV)flip+=' scaleY(-1)';
                var zo=s.cropZoom||1,cx=s.cropX||0,cy=s.cropY||0;
                $i.append('<img src="'+Preview.shapeImg(s)+'" style="width:100%;height:100%;object-fit:cover;transform:scale('+zo+')'+flip+';margin-left:'+cx+'px;margin-top:'+cy+'px">');
                $e.append($i);pc.append($e);
            });
            pg.append(pc);$s.append(pg);
        });
        setTimeout(cb,100);
    }

    function parseR(str,total) {
        var p=[];str.split(',').forEach(function(s){
            s=s.trim();if(s.indexOf('-')>0){var b=s.split('-');for(var i=parseInt(b[0]);i<=parseInt(b[1])&&i<=total;i++)if(i>=1)p.push(i-1)}
            else{var n=parseInt(s);if(n>=1&&n<=total)p.push(n-1)}
        });return p;
    }

    function exportHTML() {
        var shapes=App.getShapes();if(!shapes.length){App.toast('Add shapes first.','err');return;}
        var cp=Preview.cp;var pw=App.getPageW(),ph=App.getPageH();
        var h='<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Layout Export</title>';
        h+='<style>body{margin:0;padding:20px;font-family:sans-serif}.pg{background:#fff;margin:0 auto 20px;position:relative;overflow:hidden;page-break-after:always}.sh{position:absolute;overflow:hidden}.in{width:100%;height:100%;overflow:hidden}.in img{width:100%;height:100%;object-fit:cover}</style></head><body>';
        for(var p=0;p<App.getPageCount();p++){
            h+='<div class="pg" style="width:'+pw+'px;min-height:'+ph+'px">';
            var pageShapes = shapes.filter(function(s){return s.page===p});
            pageShapes.forEach(function(s){if(s.visible===false)return;
                var cps=cp[s.type]||'';var br=(s.type==='circle'||s.type==='oval')?'50%':(s.type==='rounded-square'?(s.borderRadius||12)+'px':'0px');
                var sh=Preview.shadow(s.shadow||'none');
                h+='<div class="sh" style="left:'+s.x+'px;top:'+s.y+'px;width:'+(s.w||s.width)+'px;height:'+(s.h||s.height)+'px;padding:'+(s.padding||0)+'px;background:'+(s.bgColor||'#f0f0f0')+';border:'+(s.borderWidth>0?s.borderWidth+'px solid '+(s.borderColor||'#fff'):'none')+';border-radius:'+br+';box-shadow:'+sh+';transform:rotate('+(s.rotation||0)+'deg)">';
                h+='<div class="in" style="border-radius:'+br+';'+(cps||'')+'">';
                var si=Preview.shapeImg(s);
                if(si&&si.indexOf('svg')<0)h+='<img src="'+si+'">';
                h+='</div></div>';
            });
            h+='</div>';
        }
        h+='</body></html>';
        download(h,'layout-export.html','text/html');App.toast('HTML exported','ok');
    }

    function exportPNG() {
        var shapes=App.getShapes();if(!shapes.length){App.toast('Add shapes first.','err');return;}
        var pw=App.getPageW(),ph=App.getPageH();
        var cv=document.createElement('canvas');cv.width=pw;cv.height=ph;
        var ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
        var imgCache={};var total=0;
        var cur=App.getCurPage();
        var pageShapes = shapes.filter(function(s){return s.page===cur});

        pageShapes.forEach(function(s){
            if(!s||s.visible===false)return;
            var src=Preview.shapeImg(s);
            if(src&&src.indexOf('svg')<0&&src.indexOf('data:image')===0&&!imgCache[src]){
                imgCache[src]=null;total++;
            }
        });

        if(total===0){drawAll();return;}

        var imgLoads=0;
        for(var key in imgCache){
            (function(url){
                var img=new Image();
                img.crossOrigin='Anonymous';
                img.onload=function(){imgCache[url]=img;imgLoads++;if(imgLoads>=total)drawAll()};
                img.onerror=function(){imgLoads++;if(imgLoads>=total)drawAll()};
                img.src=url;
            })(key);
        }

        function drawAll(){
            ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
            pageShapes.forEach(function(s){
                if(!s||s.visible===false)return;
                ctx.save();ctx.translate(s.x+(s.w||s.width)/2,s.y+(s.h||s.height)/2);
                ctx.rotate((s.rotation||0)*Math.PI/180);
                ctx.beginPath();clipP(ctx,s.type,s.w||s.width,s.h||s.height,s.borderRadius);
                ctx.fillStyle=s.bgColor||'#f0f0f0';ctx.fillRect(-(s.w||s.width)/2,-(s.h||s.height)/2,s.w||s.width,s.h||s.height);
                var src=Preview.shapeImg(s);
                if(src&&src.indexOf('data:image')===0&&imgCache[src]){
                    ctx.save();ctx.beginPath();clipP(ctx,s.type,s.w||s.width,s.h||s.height,s.borderRadius);ctx.clip();
                    ctx.drawImage(imgCache[src],-(s.w||s.width)/2,-(s.h||s.height)/2,s.w||s.width,s.h||s.height);
                    ctx.restore();
                }
                if(s.borderWidth>0){ctx.strokeStyle=s.borderColor;ctx.lineWidth=s.borderWidth;ctx.beginPath();clipP(ctx,s.type,s.w||s.width,s.h||s.height,s.borderRadius);ctx.stroke()}
                ctx.restore();
            });
            var a=document.createElement('a');a.download='page-'+(cur+1)+'.png';a.href=cv.toDataURL('image/png');a.click();App.toast('PNG exported','ok');
        }
    }

    function clipP(ctx,type,w,h,r){
        var hw=w/2,hh=h/2;
        switch(type){
            case'circle':case'oval':ctx.ellipse(0,0,hw,hh,0,0,Math.PI*2);break;
            case'square':case'rectangle':ctx.rect(-hw,-hh,w,h);break;
            case'rounded-square':var rd=Math.min(r||12,hw,hh);rct(ctx,-hw,-hh,w,h,rd);break;
            case'hexagon':poly(ctx,[[-.25*w,-hh],[.25*w,-hh],[hw,0],[.25*w,hh],[-.25*w,hh],[-hw,0]]);break;
            case'triangle':poly(ctx,[[0,-hh],[-hw,hh],[hw,hh]]);break;
            case'diamond':poly(ctx,[[0,-hh],[hw,0],[0,hh],[-hw,0]]);break;
            case'heart':hrt(ctx,w,h);break;
            case'star':star(ctx,hw);break;
            default:ctx.rect(-hw,-hh,w,h);
        }
    }

    function poly(ctx,p){ctx.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath()}
    function rct(ctx,x,y,w,h,r){if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return}
        ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
        ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
        ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()
    }
    function hrt(ctx,w,h){ctx.moveTo(0,h*.35);ctx.bezierCurveTo(-w*.5,-h*.1,-w*.15,-h*.5,0,-h*.15);ctx.bezierCurveTo(w*.15,-h*.5,w*.5,-h*.1,0,h*.35);ctx.closePath()}
    function star(ctx,r){for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2;var rad=i%2===0?r:r*.4;var x=rad*Math.cos(a),y=rad*Math.sin(a);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.closePath()}

    function download(c,n,m){var b=new Blob([c],{type:m+';charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(a.href)},100)}

    return {init:init,printPages:printPages,exportHTML:exportHTML,exportPNG:exportPNG};
})(jQuery);
