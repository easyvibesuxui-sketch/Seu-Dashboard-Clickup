(function(){
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var SPRING='cubic-bezier(.32,.72,0,1)',OUT='cubic-bezier(.22,1,.36,1)';
var ENTER='.page-head,.db-scope,.an-borrow,.an-editbar,.stat-card,.wk-panel,.card,.an-w,.ai-insight,.set-grid>*,.aiw>*,table';
var NUMSEL='.stat-card .val,.wk-panel .val,.an-tile .val,.al-stats b';
var root=document.documentElement;
function cssv(n){return getComputedStyle(root).getPropertyValue(n).trim();}
function bgOf(el){var b=getComputedStyle(el).backgroundColor;return(!b||b==='transparent'||/rgba\([^)]*,\s*0\)$/.test(b))?null:b;}
function radOf(el){return parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;}
function vis(r){return r.width>8&&r.height>8&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}

/* ---------- origin tracking ---------- */
var last={el:null,t:0};
var ACTIVE_Q='[aria-current="page"],[aria-current="true"],[aria-selected="true"],[aria-pressed="true"],.act,.active,.on,.sel';
var pend=null;
document.addEventListener('pointerdown',function(e){
  var el=e.target.closest('[data-mo-from],.task-row,.stat-card,.an-w,.cu-row,tr,.tb-btn,button,[role="button"],a,.card');
  if(!el)return;
  if(el.dataset&&el.dataset.moFrom){el=el.closest(el.dataset.moFrom)||el;}
  last={el:el,t:performance.now()};
  var b=e.target.closest('button,a,[role="tab"],[role="button"]');
  pend=null;
  if(b){
    var g=b.closest('[role="tablist"],[role="group"],[role="radiogroup"],nav,.db-seg')||b.parentElement;
    if(g){
      var prev=[].slice.call(g.querySelectorAll(ACTIVE_Q)).filter(function(x){return x!==b&&x.tagName===b.tagName&&bgOf(x);})[0];
      if(prev)pend={g:g,prev:prev,rect:prev.getBoundingClientRect(),t:performance.now()};
    }
  }
},true);
function fresh(){return last.el&&performance.now()-last.t<800;}

/* ---------- ghost morph ---------- */
function ghost(fr,to,o){
  var g=document.createElement('div');g.className='mo-ghost';if(o.z)g.style.zIndex=o.z;document.body.appendChild(g);
  var a=g.animate([
    {left:fr.left+'px',top:fr.top+'px',width:fr.width+'px',height:fr.height+'px',borderRadius:(o.r0||0)+'px',background:o.bg0,opacity:o.o0==null?1:o.o0},
    {offset:o.hold||.7,opacity:1,background:o.bg1},
    {left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',borderRadius:(o.r1||0)+'px',background:o.bg1,opacity:0}
  ],{duration:o.dur||560,easing:SPRING,fill:'forwards'});
  a.onfinish=function(){g.remove();};
  return a;
}

/* ---------- page enter / exit ---------- */
/* ---------- scroll reveal ---------- */
var io=null,pendM=new WeakMap();
function mkIO(){return new IntersectionObserver(function(es){
  var a=0,b=0;
  es.filter(function(e){return e.isIntersecting;}).sort(function(x,y){return x.boundingClientRect.top-y.boundingClientRect.top||x.boundingClientRect.left-y.boundingClientRect.left;}).forEach(function(e){
    var t=e.target,k=pendM.get(t);io.unobserve(t);if(!k)return;pendM.delete(t);t.style.opacity=k.op;
    if(k.kind==='row'){t.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:560,delay:Math.min(b++,8)*40,easing:OUT,fill:'backwards'});return;}
    var d=Math.min(a++,6)*70;
    t.animate([{opacity:0,transform:'translateY(32px) scale(.975)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:780,delay:d,easing:OUT,fill:'backwards'});
    inner(t,d+140,true);
    var nums=[].slice.call(t.querySelectorAll(NUMSEL));if(t.matches(NUMSEL))nums.push(t);
    nums.forEach(function(v){eachNum(v,function(n,s){setTimeout(function(){tween(n,'0',s,1100);},d+120);});});
  });
},{rootMargin:'0px 0px -6% 0px',threshold:0});}
function watch(el,kind){if(pendM.has(el))return;if(!io)io=mkIO();pendM.set(el,{kind:kind,op:el.style.opacity});el.style.opacity='0';io.observe(el);}
function enter(c){
  if(io)io.disconnect();io=mkIO();
  var all=[].slice.call(c.querySelectorAll(ENTER)),list=[],later=[],vh=innerHeight+80;
  function inAny(L,el){for(var i=0;i<L.length;i++)if(L[i].contains(el))return true;return false;}
  all.forEach(function(el){
    if(inAny(list,el)||inAny(later,el))return;
    var r=el.getBoundingClientRect();if(r.height===0)return;
    (r.top>vh?later:list).push(el);
  });
  later.forEach(function(el){watch(el,'card');});
  [].slice.call(c.querySelectorAll(ROWS)).slice(0,400).forEach(function(r){var b=r.getBoundingClientRect();if(b.height>0&&b.top>vh)watch(r,'row');});
  if(!list.length&&c.firstElementChild)list=[c.firstElementChild];
  list.slice(0,26).forEach(function(el,i){
    var d=90+Math.min(i,14)*45;
    el.animate([{opacity:0,transform:'translateY(18px) scale(.98)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],
      {duration:700,delay:d,easing:OUT,fill:'backwards'});
    inner(el,d+140);
  });
  c.querySelectorAll(NUMSEL).forEach(function(v){if(inAny(later,v)||v.getBoundingClientRect().top>vh)return;eachNum(v,function(n,s){tween(n,'0',s,1100);});});
}
var ROWS='.task-row,tbody>tr,.db-sub,.cu-row,.aiw-row,.al-r,ul>li,ol>li,.set-sp-row:not(.set-sp-head)';
function inner(card,d0,all){
  var vh=all?Infinity:innerHeight;
  [].slice.call(card.querySelectorAll(ROWS)).filter(function(r){if(pendM.has(r))return false;var b=r.getBoundingClientRect();return b.height>0&&b.top<(all?innerHeight+200:vh);}).slice(0,10).forEach(function(r,i){
    r.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:560,delay:d0+i*38,easing:OUT,fill:'backwards'});
  });
  card.querySelectorAll('svg').forEach(function(svg){
    var sr=svg.getBoundingClientRect();if(sr.width<60||sr.height<30||sr.top>vh)return;
    svg.querySelectorAll('path,polyline,line,circle').forEach(function(p){
      var cs=getComputedStyle(p);if(cs.stroke==='none'||parseFloat(cs.strokeWidth)<1)return;
      var isLine=(cs.fill==='none'||cs.fillOpacity==='0');if(!isLine||cs.strokeDasharray!=='none')return;
      var L;try{L=p.getTotalLength();}catch(e){return;}if(!L||L<20)return;
      p.animate([{strokeDasharray:L+' '+L,strokeDashoffset:L},{strokeDasharray:L+' '+L,strokeDashoffset:0}],{duration:1100,delay:d0,easing:OUT,fill:'backwards'});
    });
    svg.querySelectorAll('path[fill]:not([fill="none"]),polygon').forEach(function(a){
      if(getComputedStyle(a).stroke!=='none'&&getComputedStyle(a).fill==='none')return;
      a.animate([{opacity:0},{opacity:getComputedStyle(a).opacity}],{duration:900,delay:d0+250,easing:OUT,fill:'backwards'});
    });
    svg.querySelectorAll('rect').forEach(function(r,i){
      if(r.hasAttribute('transform'))return;var b=r.getBBox?r.getBBox():null;if(!b||b.height<3||b.width>sr.width*.6)return;
      r.style.transformBox='fill-box';r.style.transformOrigin=b.height>b.width?'50% 100%':'0 50%';
      r.animate([{transform:b.height>b.width?'scaleY(0)':'scaleX(0)'},{transform:'none'}],{duration:800,delay:d0+Math.min(i,16)*30,easing:SPRING,fill:'backwards'});
    });
  });
  card.querySelectorAll('[style*="width"]').forEach(function(b,i){
    var st=b.getAttribute('style')||'';if(!/width:\s*[\d.]+%/.test(st))return;
    var r=b.getBoundingClientRect();if(r.height>14||r.height<2||r.top>vh)return;
    b.animate([{transformOrigin:'0 50%',transform:'scaleX(0)'},{transformOrigin:'0 50%',transform:'none'}],{duration:900,delay:d0+Math.min(i,10)*40,easing:SPRING,fill:'backwards'});
  });
  card.querySelectorAll('.av,.avatar,[class*="avatar"]>*').forEach(function(a,i){
    if(i>12)return;a.animate([{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:520,delay:d0+80+i*35,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'});
  });
}
function exitClone(node,c){
  var r=c.getBoundingClientRect(),w=document.createElement('div');
  w.className='mo-exit content';w.setAttribute('aria-hidden','true');
  w.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;padding:'+getComputedStyle(c).padding+';background:transparent;';
  w.appendChild(node);document.body.appendChild(w);
  var a=w.animate([{opacity:1,filter:'blur(0)',transform:'scale(1)'},{opacity:0,filter:'blur(12px)',transform:'scale(.985)'}],{duration:380,easing:OUT,fill:'forwards'});
  a.onfinish=function(){w.remove();};
}

/* ---------- numbers ---------- */
var NRX=/-?\d{1,3}(?:[, ]\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/;
var wroteMap=new WeakMap();
function eachNum(v,fn){
  var w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT,null),n,arr=[];
  while((n=w.nextNode()))if(!n.parentElement.closest('.u')&&NRX.test(n.nodeValue))arr.push(n);
  arr.forEach(function(n){fn(n,n.nodeValue);});
}
function parse(s){var m=s.match(NRX);if(!m)return null;var raw=m[0];return{raw:raw,i:m.index,sep:/\d[, ]\d{3}/.test(raw)?(raw.match(/\d([, ])\d{3}/)||[])[1]:'',num:parseFloat(raw.replace(/[, ]/g,'')),dec:(raw.split('.')[1]||'').length};}
function tween(node,fromS,toS,D){
  var a=parse(fromS),b=parse(toS);if(!b||!isFinite(b.num))return;
  var from=a&&isFinite(a.num)?a.num:0;if(from===b.num)return;
  var pre=toS.slice(0,b.i),post=toS.slice(b.i+b.raw.length),t0=performance.now();
  D=D||800;
  function fmt(x){var t=x.toFixed(b.dec);if(b.sep){var p=t.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,b.sep);t=p.join('.');}return pre+t+post;}
  var el=node.parentElement;
  if(el&&from!==0)el.animate([{transform:'translateY('+(b.num>from?'6px':'-6px')+')',opacity:.4},{transform:'none',opacity:1}],{duration:420,easing:SPRING});
  function step(now){
    var cur=wroteMap.get(node);if(cur!==undefined&&node.nodeValue!==cur)return;
    var k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,4),s=k<1?fmt(from+(b.num-from)*e):toS;
    wroteMap.set(node,s);node.nodeValue=s;
    if(k<1)requestAnimationFrame(step);else wroteMap.delete(node);
  }
  wroteMap.set(node,fmt(from));node.nodeValue=fmt(from);requestAnimationFrame(step);
}
function bigNumber(node){
  var p=node.parentElement;if(!p||!p.closest('.content,.modal'))return false;
  if(p.closest('input,textarea,[contenteditable],.toast,.mo-exit'))return false;
  return parseFloat(getComputedStyle(p).fontSize)>=17;
}

/* ---------- sliding active pill ---------- */
function slide(E){
  if(!pend||performance.now()-pend.t>900||!pend.g.contains(E)||E===pend.prev)return;
  var p=pend;pend=null;
  var g=p.g,gr=g.getBoundingClientRect(),er=E.getBoundingClientRect(),pr=p.rect;
  if(!vis(er)||Math.abs(pr.top-er.top)>200&&Math.abs(pr.left-er.left)>400)return;
  var cs=getComputedStyle(g),restore=[],trans=[];
  function set(el,k,v){restore.push([el,k,el.style[k]]);el.style[k]=v;}
  /* read the tab's settled colour, not a mid-transition one (hover → selected): with the
     transition running, the pill picked up the pale hover fill under the white label */
  [E,p.prev].forEach(function(el){if(el&&el.isConnected){trans.push([el,el.style.transition]);el.style.transition='none';}});
  var bg=bgOf(E);
  function untrans(){void E.offsetWidth;trans.forEach(function(x){x[0].style.transition=x[1];});}
  if(!bg){untrans();return;}
  if(cs.position==='static')set(g,'position','relative');
  [].slice.call(g.children).forEach(function(ch){if(getComputedStyle(ch).position==='static'){set(ch,'position','relative');}set(ch,'zIndex','1');});
  if(E.parentElement!==g){var q=E;while(q&&q.parentElement!==g)q=q.parentElement;}
  set(E,'backgroundColor','transparent');
  var sh=getComputedStyle(E).boxShadow;if(sh&&sh!=='none')set(E,'boxShadow','none');
  var pill=document.createElement('span');pill.className='mo-pill';
  var ox=gr.left+g.clientLeft-g.scrollLeft,oy=gr.top+g.clientTop-g.scrollTop;
  pill.style.cssText='left:0;top:0;width:'+er.width+'px;height:'+er.height+'px;border-radius:'+radOf(E)+'px;background:'+bg+';box-shadow:'+(sh||'none')+';';
  g.insertBefore(pill,g.firstChild);
  var sx=pr.width/er.width,sy=pr.height/er.height;
  var a=pill.animate([
    {transform:'translate('+(pr.left-ox)+'px,'+(pr.top-oy)+'px)',width:pr.width+'px',height:pr.height+'px'},
    {transform:'translate('+(er.left-ox)+'px,'+(er.top-oy)+'px)',width:er.width+'px',height:er.height+'px'}
  ],{duration:520,easing:SPRING,fill:'forwards'});
  /* labels follow the pill: the new tab keeps the idle colour until the pill is under it,
     the old one keeps the selected colour until the pill has left */
  var fgOn=getComputedStyle(E).color,fgOff=p.prev&&p.prev.isConnected?getComputedStyle(p.prev).color:null,la=[];
  if(fgOff&&fgOff!==fgOn){
    la.push(E.animate([{color:fgOff},{color:fgOff,offset:.04},{color:fgOn,offset:.22},{color:fgOn}],{duration:520,easing:'linear'}));
    la.push(p.prev.animate([{color:fgOn},{color:fgOff,offset:.18},{color:fgOff}],{duration:520,easing:'linear'}));
  }
  a.onfinish=a.oncancel=function(){pill.remove();restore.reverse().forEach(function(x){x[0].style[x[1]]=x[2];});la.forEach(function(x){x.cancel();});untrans();};
}
function isActive(el){return el.nodeType===1&&el.matches&&el.matches(ACTIVE_Q);}

/* ---------- modal morph (open + close back to origin) ---------- */
var origin=new WeakMap();
function onOpen(ov){
  var m=ov.querySelector('.modal');if(!m)return;
  if(!fresh()||m.contains(last.el)||!vis(last.el.getBoundingClientRect())){origin.delete(ov);return;}
  var src=last.el,fr=src.getBoundingClientRect();last.el=null;
  origin.set(ov,src);
  m.style.transition='none';
  var mr=m.getBoundingClientRect(),mbg=bgOf(m)||cssv('--panel');
  ghost(fr,mr,{bg0:bgOf(src)||cssv('--panel'),bg1:mbg,r0:radOf(src),r1:radOf(m),dur:560,hold:.62});
  m.animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:600,easing:'ease-out'});
  setTimeout(function(){m.style.transition='';},620);
}
function onClose(ov){
  var src=origin.get(ov);origin.delete(ov);
  var m=ov.querySelector('.modal');if(!m||!src||!src.isConnected)return;
  var sr=src.getBoundingClientRect();if(!vis(sr))return;
  m.style.transition='none';
  var mr=m.getBoundingClientRect();
  m.style.opacity='0';
  ghost(mr,sr,{bg0:bgOf(m)||cssv('--panel'),bg1:bgOf(src)||cssv('--panel'),r0:radOf(m),r1:radOf(src),dur:520,hold:.8});
  src.animate([{transform:'scale(.97)'},{transform:'scale(1.02)',offset:.85},{transform:'none'}],{duration:620,delay:120,easing:OUT});
  setTimeout(function(){m.style.transition='';m.style.opacity='';},560);
}

/* ---------- observer ---------- */
var curPage=null,shown=new WeakSet();
function content(){return document.querySelector('main.content');}
new MutationObserver(function(muts){
  var c=content(),swapped=false;
  muts.forEach(function(mu){
    if(mu.type==='childList'){
      if(c&&mu.target===c&&curPage){
        for(var i=0;i<mu.removedNodes.length;i++){var r=mu.removedNodes[i];if(r===curPage){exitClone(r,c);swapped=true;}}
      }
      mu.addedNodes.forEach&&mu.addedNodes.forEach(function(n){
        if(n.nodeType===3&&wroteMap.get(n)===undefined&&bigNumber(n)){/* fresh text node */}
      });
      if(mu.removedNodes.length===1&&mu.addedNodes.length===1&&mu.addedNodes[0].nodeType===3&&mu.removedNodes[0].nodeType===3){
        var nn=mu.addedNodes[0];if(bigNumber(nn))tween(nn,mu.removedNodes[0].nodeValue,nn.nodeValue,700);
      }
    }else if(mu.type==='characterData'){
      var n=mu.target;if(wroteMap.get(n)===n.nodeValue)return;
      if(wroteMap.has(n))wroteMap.delete(n);
      if(mu.oldValue!==n.nodeValue&&NRX.test(n.nodeValue)&&bigNumber(n))tween(n,mu.oldValue||'0',n.nodeValue,750);
    }else if(mu.type==='attributes'){
      var t=mu.target;
      if(t.classList&&t.classList.contains('modal-overlay')){
        var on=t.classList.contains('show');
        if(on&&!shown.has(t)){shown.add(t);onOpen(t);}
        else if(!on&&shown.has(t)){shown.delete(t);onClose(t);}
      }else if(isActive(t))slide(t);
    }
  });
  if(c){
    var p=c.firstElementChild;
    if(p&&p===curPage&&!swapped){
      var k=0;
      muts.forEach(function(mu){
        if(mu.type!=='childList'||!mu.addedNodes.length)return;
        mu.addedNodes.forEach(function(n){
          if(n.nodeType!==1||!c.contains(n)||k>14)return;
          if(!(n.matches(ENTER)||n.matches(ROWS)||n.matches('.an-wc,.an-x,.pop,.dd,.menu,[role="menu"],[role="listbox"],.chip,.pill')))return;
          var r=n.getBoundingClientRect();if(!r.height)return;
          if(r.top>innerHeight){if(n.matches(ENTER))watch(n,'card');else if(n.matches(ROWS))watch(n,'row');return;}
          var pop=n.matches('.pop,.dd,.menu,[role="menu"],[role="listbox"]');
          n.animate(pop?[{opacity:0,transform:'translateY(-6px) scale(.96)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}]:[{opacity:0,transform:'translateY(12px) scale(.985)'},{opacity:1,transform:'none'}],{duration:pop?380:520,delay:pop?0:k*35,easing:pop?SPRING:OUT,fill:'backwards'});
          k++;
        });
      });
    }
    if(p&&p!==curPage){
      var first=curPage===null;curPage=p;
      if(!first&&fresh()&&!last.el.closest('.sidebar,.side,nav,.topbar,header')){
        var cr=c.getBoundingClientRect(),fr=last.el.getBoundingClientRect();
        if(vis(fr))ghost(fr,cr,{bg0:bgOf(last.el)||cssv('--panel'),bg1:cssv('--bg'),r0:radOf(last.el),r1:0,dur:640,z:6});
      }
      last.el=null;
      requestAnimationFrame(function(){enter(c);});
    }
  }
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-current','aria-selected','aria-pressed'],characterData:true,characterDataOldValue:true});

/* ---------- FLIP reorder (drag + list changes inside grids) ---------- */
var FLIPSEL='.an-w,.an-tile,.kan-card';
function snapshot(){var m=new Map();document.querySelectorAll(FLIPSEL).forEach(function(el){m.set(el,el.getBoundingClientRect());});return m;}
function play(pos){
  requestAnimationFrame(function(){
    pos.forEach(function(a,el){
      if(!el.isConnected)return;
      var b=el.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top,sx=a.width/b.width,sy=a.height/b.height;
      if(Math.abs(dx)<2&&Math.abs(dy)<2&&Math.abs(1-sx)<.02)return;
      el.animate([{transformOrigin:'0 0',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},{transformOrigin:'0 0',transform:'none'}],{duration:520,easing:SPRING});
    });
  });
}
document.addEventListener('dragover',function(){play(snapshot());},true);
document.addEventListener('drop',function(){play(snapshot());},true);
document.addEventListener('dragstart',function(e){var c=e.target.closest&&e.target.closest('.kan-card');if(!c||!e.dataTransfer||!e.dataTransfer.setDragImage)return;var r=c.getBoundingClientRect(),g=c.cloneNode(true);g.style.cssText='position:fixed;top:-1000px;left:-1000px;width:'+r.width+'px;transform:rotate(-3deg);box-shadow:0 24px 48px -16px rgba(9,14,26,.45);';document.body.appendChild(g);e.dataTransfer.setDragImage(g,e.clientX-r.left,e.clientY-r.top);setTimeout(function(){g.remove();},0);},true);
document.addEventListener('click',function(e){if(e.target.closest('.an-wc,.an-x,.toast-undo,.an-lib,.modal .sz,.an-w .sz'))play(snapshot());},true);
})();
