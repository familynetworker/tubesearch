/* The app window: real screens, a pointer that shows people around until they click something themselves. */
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},G=window.gsap;
var dlg=document.createElement('dialog');dlg.className='zoom';dlg.innerHTML='<button type="button">Close</button><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">';document.body.appendChild(dlg);
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.tagName==='BUTTON')dlg.close()});dlg.addEventListener('close',function(){document.body.classList.remove('lock');if(window.lenis)lenis.start()});
$$('[data-aw]').forEach(function(w){var b=$$('.aw-nav button',w),nav=$('.aw-nav',w),scr=$('.aw-scr',w),cur=$('.aw-cur',w),cap=w.parentNode.querySelector('.aw-cap'),k=0,hand=false,next=0,seq=0;
 b.forEach(function(x,i){if(x.getAttribute('aria-pressed')==='true')k=i});
 function pan(im){if(!G)return;var o=im.offsetHeight-scr.clientHeight;G.killTweensOf(im);if(o>30&&!document.body.classList.contains('still'))G.fromTo(im,{y:0},{y:-o,duration:Math.min(7,2+o/110),delay:1.3,ease:'sine.inOut'})}
 function show(i,x,y){if(i===k)return;k=i;var me=++seq,t=b[i];b.forEach(function(q,j){q.setAttribute('aria-pressed',j===i)});
  if(innerWidth>900)nav.scrollTo({top:t.offsetTop-nav.clientHeight/2,behavior:'smooth'});else nav.scrollTo({left:t.offsetLeft-nav.clientWidth/2+t.offsetWidth/2,behavior:'smooth'});
  var im=new Image();im.alt='The '+t.textContent+' screen in Tube Search';im.src=t.getAttribute('data-src');
  var go=function(){if(me!==seq)return;var d=document.createElement('div'),old=$$('.aw-s',scr);d.className='aw-s';d.appendChild(im);scr.appendChild(d);var clean=function(){old.forEach(function(o){o.remove()})};
   if(G){G.fromTo(d,{clipPath:'circle(0% at '+x+'px '+y+'px)'},{clipPath:'circle('+Math.hypot(scr.clientWidth,scr.clientHeight)*1.05+'px at '+x+'px '+y+'px)',duration:.85,ease:'power2.inOut',onComplete:clean});old.forEach(function(o){G.to(o,{scale:.95,duration:.8})});G.fromTo(cap.children,{y:26,opacity:0},{y:0,opacity:1,duration:.5,stagger:.07,ease:'power3.out'})}else clean();
   cap.children[0].textContent=t.textContent;cap.children[1].textContent=t.getAttribute('data-l');pan(im)};
  (im.decode?im.decode():Promise.resolve()).then(go,go)}
 function at(t){var s=scr.getBoundingClientRect(),r=t.getBoundingClientRect();return innerWidth>900?[0,Math.max(0,Math.min(s.height,r.top+r.height/2-s.top))]:[r.left+r.width/2-s.left,0]}
 b.forEach(function(t,i){t.addEventListener('click',function(){hand=true;if(G)G.to(cur,{opacity:0,duration:.2});var p=at(t);show(i,p[0],p[1])});t.addEventListener('pointerenter',function(){new Image().src=t.getAttribute('data-src')},{once:true})});
 function open(){var im=$('.aw-s:last-of-type img',scr)||$('img',scr);dlg.querySelector('img').src=im.src;dlg.querySelector('img').alt=im.alt;dlg.showModal();dlg.scrollTop=0;hand=true;if(window.lenis)lenis.stop()}
 scr.addEventListener('click',open);scr.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 var first=$('.aw-s img',scr);if(first.complete)pan(first);else first.addEventListener('load',function(){pan(first)});
 w._show=function(src){for(var i=0;i<b.length;i++)if(b[i].getAttribute('data-src')===src){hand=true;show(i,scr.clientWidth/2,scr.clientHeight/2)}};
 setInterval(function(){if(hand||!G||document.hidden||document.body.classList.contains('still')||document.body.classList.contains('lock'))return;var r=scr.getBoundingClientRect();if(r.top>innerHeight*.62||r.bottom<innerHeight*.35){next=0;return}
  var t=Date.now();if(!next){next=t+2600;return}if(t<next)return;next=t+6200;var j=(k+1)%b.length,q=b[j];
  if(innerWidth>900){nav.scrollTo({top:q.offsetTop-nav.clientHeight/2,behavior:'smooth'});setTimeout(function(){if(hand)return;var W=w.getBoundingClientRect(),R=q.getBoundingClientRect(),sc=W.width/w.offsetWidth||1;G.to(cur,{opacity:1,duration:.2});G.to(cur,{x:(R.left-W.left)/sc+R.width*.62,y:(R.top-W.top)/sc+R.height*.45,duration:.75,ease:'power3.inOut',onComplete:function(){if(hand)return;G.fromTo(cur,{scale:1},{scale:.72,duration:.11,yoyo:true,repeat:1});var p=at(q);show(j,p[0],p[1])}})},420)}else{var p=at(q);show(j,scr.clientWidth/2,0)}},300);
 if(G&&window.ScrollTrigger)G.fromTo(w,{rotateX:38,scale:.74,y:120},{rotateX:0,scale:1,y:0,ease:'none',scrollTrigger:{trigger:w.parentNode,start:'top 96%',end:'top 22%',scrub:.5}})});
/* big lists: the screen follows the pointer, a tap opens it in the window */
$$('.bl').forEach(function(l){var pk=null,mx=0,my=0;
 if(matchMedia('(hover:hover)').matches&&G){pk=document.createElement('div');pk.className='peek';document.body.appendChild(pk);var X=G.quickTo(pk,'x',{duration:.45,ease:'power3'}),Y=G.quickTo(pk,'y',{duration:.45,ease:'power3'});
  l.addEventListener('mousemove',function(e){var w=pk.offsetWidth,h=pk.offsetHeight;X(Math.min(innerWidth-w-24,Math.max(innerWidth*.56,e.clientX+60)));Y(Math.max(14,Math.min(innerHeight-h-14,e.clientY-h/2)));G.to(pk,{rotate:Math.max(-9,Math.min(9,e.movementX*.6)),duration:.5})});
  $$('li',l).forEach(function(li){li.addEventListener('mouseenter',function(e){var r=li.getBoundingClientRect();li.style.setProperty('--o',e.clientY<r.top+r.height/2?'0%':'100%');var s=li.getAttribute('data-src');if(!s){G.to(pk,{opacity:0,duration:.2});return}var im=new Image();im.alt='';im.src=s;pk.appendChild(im);G.fromTo(im,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:.45,ease:'power3.out',onComplete:function(){while(pk.children.length>1&&pk.firstChild!==im)pk.firstChild.remove()}});G.to(pk,{opacity:1,scale:1,duration:.25})})});
  l.addEventListener('mouseleave',function(){G.to(pk,{opacity:0,scale:.86,duration:.25})});addEventListener('scroll',function(){if(!l.matches(':hover'))G.to(pk,{opacity:0,duration:.2})},{passive:true})}
 l.addEventListener('click',function(e){var li=e.target.closest('li[data-src]');if(!li)return;var w=$('[data-aw]');w._show(li.getAttribute('data-src'));var y=w.getBoundingClientRect().top+scrollY-90;if(window.lenis)lenis.scrollTo(y,{duration:1.2});else scrollTo(0,y)})});
})();
