/* Tube Search website: shared behaviour. Every link works without it. */
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},doc=document.documentElement;
/* partner credit: same rules and same storage as the current site, kept 60 days and put on the plan buttons */
var PAY={basic:'https://buy.stripe.com/cNibJ196O8Gyc8A3NP4ZG01',pro:'https://buy.stripe.com/14A4gz96O8Gy8Wo7014ZG02',premiere:'https://buy.stripe.com/cNi28r2Iq7Cu7Sk5VX4ZG03'},REF=null;
try{var q=new URLSearchParams(location.search),c=(q.get('ref')||'').toLowerCase(),s=(q.get('s')||'').toLowerCase();
 if(/^[a-z0-9]{3,20}$/.test(c)){REF={c:c,s:/^[a-z0-9]{1,12}$/.test(s)?s:'',at:Date.now()};try{localStorage.setItem('tsRef',JSON.stringify(REF))}catch(e){}history.replaceState(null,'',location.pathname+location.hash)}
 else{var o=JSON.parse(localStorage.getItem('tsRef')||'null');if(o&&/^[a-z0-9]{3,20}$/.test(o.c)&&Date.now()-o.at<5184e6)REF=o}}catch(e){}
$$('[data-pay]').forEach(function(a){a.href=PAY[a.getAttribute('data-pay')]+(REF?'?client_reference_id=r_'+REF.c+(REF.s?'-'+REF.s:''):'');a.target='_blank';a.rel='noopener'});
if(REF)$$('a[href^="https://tubesearch.app/fly"]').forEach(function(a){a.href='https://tubesearch.app/fly/'+REF.c+'?s=site'});
/* the free game plays in a popup on top of the page: nobody leaves (Craig, Dec 31). Same site, so its own sign-up and partner credit still work. */
(function(){var D=null,on=false,from;function make(){D=document.createElement('div');D.id='gp';D.hidden=true;D.innerHTML='<div class="gp-b" role="dialog" aria-modal="true" aria-label="YouTube Flight Simulator"><div class="gp-t"><b>YouTube Flight Simulator</b><button type="button" aria-label="Close the game"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="gp-f"><p>Fueling up the plane…</p></div></div>';document.body.appendChild(D);$('button',D).onclick=shut;D.addEventListener('mousedown',function(e){if(e.target===D)shut()})}
function tidy(f){try{var d=f.contentDocument;if(!d)return;d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.hasAttribute('download')&&/^https?:/.test(a.href)&&!/^\/(fly|rd)(\/|$)/.test(new URL(a.href).pathname)){a.target='_blank';a.rel='noopener'}},true);d.addEventListener('keydown',function(e){if(e.key==='Escape')shut()})}catch(e){}}
function open(u,a){if(on)return;if(!D)make();on=true;from=a;var f=document.createElement('iframe');f.title='YouTube Flight Simulator';f.allow='autoplay; clipboard-write; web-share; fullscreen';f.onload=function(){D.classList.add('ok');tidy(f);try{f.contentWindow.focus()}catch(z){}};f.src=u;$('.gp-f',D).appendChild(f);D.hidden=false;doc.classList.add('gp-on');if(window.lenis)lenis.stop();$('button',D).focus({preventScroll:true});history.pushState({gp:1},'')}
function shut(){if(!on)return;on=false;var f=$('iframe',D);if(f)f.remove();D.hidden=true;D.classList.remove('ok');doc.classList.remove('gp-on');if(window.lenis)lenis.start();if(history.state&&history.state.gp)history.back();if(from&&from.focus)from.focus({preventScroll:true})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="tubesearch.app/fly"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open(a.href,a)});
addEventListener('popstate',function(){if(on)shut()});addEventListener('keydown',function(e){if(e.key==='Escape')shut()})})();
/* header */
var top=$('.top'),mb=$('#mbtn'),mega=$('.mega'),bg=$('.burger');
function megaSet(v){if(!mb)return;mb.setAttribute('aria-expanded',v);mega.classList.toggle('on',v);top.classList.toggle('open',v||document.body.classList.contains('lock'))}
if(mb){mb.addEventListener('click',function(){megaSet(mb.getAttribute('aria-expanded')!=='true')});document.addEventListener('click',function(e){if(!top.contains(e.target))megaSet(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'){megaSet(false);menu(false)}})}
function menu(v){bg.setAttribute('aria-expanded',v);document.body.classList.toggle('lock',v);top.classList.toggle('open',v)}
bg.addEventListener('click',function(){menu(bg.getAttribute('aria-expanded')!=='true')});addEventListener('resize',function(){if(innerWidth>1180)menu(false)});
/* one scroll loop: reveals, header, hero dive, room stacking */
var rv=$$('.rv,.art,.sky,.hl'),hero=$('.hero'),rooms=$$('.room'),city=null,busy=false;
function clamp(v){return Math.max(0,Math.min(1,v))}
function fit(){rooms.forEach(function(r){r.style.top=innerWidth>900?Math.min(96,innerHeight-r.offsetHeight-18)+'px':''})}
function tick(){busy=false;var y=scrollY,vh=innerHeight;top.classList.toggle('on',y>(hero?vh*1.35:24));
 rv=rv.filter(function(e){var b=e.getBoundingClientRect();if(b.top<vh*.88&&b.bottom>-60||b.bottom<0){e.classList.add('in');return false}return true});
 if(hero){var p=clamp(y/(hero.offsetHeight-vh)),a=1-clamp((p-.08)/.2),b=clamp((p-.55)/.2),f=$('.say.first'),d=$('.dive');f.style.opacity=a;f.style.transform='translateY('+(-60*(1-a))+'px)';f.style.visibility=a?'visible':'hidden';d.style.opacity=b;d.style.transform='translateY('+(50*(1-b))+'px)';d.style.visibility=b?'visible':'hidden';$('.key').style.opacity=a;$('.stage').style.setProperty('--va',a);if(city)city.set(clamp((p-.06)/.62));hero._p=p}}
addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(tick)}},{passive:true});addEventListener('resize',function(){fit();tick()});addEventListener('load',function(){fit();tick()});fit();tick();
/* the city */
var cv=$('#city');if(cv&&window.City){var tag=$('.tag'),cur=null,hov=null,next=2.6,fi=0,F=window.TS.feat,by={};
 function views(v){return v>=1?(v>=10?Math.round(v):v.toFixed(1))+'M':Math.round(v*1000)+'K'}
 var box=$('div',tag),bw=250;function put(q){box.style.left=(Math.max(14,Math.min(innerWidth-bw-14,q[0]-26))-q[0])+'px';tag.style.transform='translate('+q[0].toFixed(1)+'px,'+q[1].toFixed(1)+'px)'}
 function show(t,api){cur=t;$('b',tag).textContent=t.n;$('span',tag).textContent=views(t.v)+' views a month'+(t.age<900?' · '+t.age+' days old':'');bw=box.offsetWidth}
 city=City(cv,{frame:function(api,t,ps){if(!by.k){api.towers.forEach(function(w){by[w.n]=w});by.k=1}
  if(t>next&&!hov){next=t+4;show(by[F[fi++%F.length]],api)}
  if(ps>.8){if(cur!==api.star)show(api.star,api);var z=api.at(api.star);tag.classList.add('on');put(z);return}
  if(!cur||t<2.6||ps>.12){tag.classList.remove('on');return}
  var q=api.at(cur),W=innerWidth,ok=q[0]>30&&q[0]<W-30&&q[1]>120&&q[1]<innerHeight-40;if(W>760&&!hov&&q[0]<W*.56)ok=false;if(W<=760&&q[1]<innerHeight*.77)ok=false;if(!ok&&!hov){next=Math.min(next,t+.05)}
  tag.classList.toggle('on',ok);put(q)}});
 if(city){doc.classList.add('gl');window.tsCity=city;$('.stage').addEventListener('mousemove',function(e){if(hero._p>.1||e.target.closest('a,button,h1,p'))return;var t=city.pick(e.clientX,e.clientY);if(t){hov=t;show(t,city)}else hov=null});$('.stage').addEventListener('click',function(e){if(hero._p>.1||e.target.closest('a,button'))return;var t=city.pick(e.clientX,e.clientY);if(t){hov=t;show(t,city);setTimeout(function(){hov=null},4000)}});tick()}}
/* niche board */
var bd=$('.board');if(bd){var NI=window.TS.ni.slice().sort(function(a,b){return b[1]-a[1]});bd.innerHTML=NI.slice(0,9).map(function(n,i){return'<button type="button" aria-pressed="false" data-i="'+i+'"><span>'+n[0].replace('&','&amp;')+'</span><i style="--s:'+n[1]+';--k:'+i+'"></i><b>'+n[1]+'</b></button>'}).join('');
 var pickN=function(i){var n=NI[i];$$('button',bd).forEach(function(b,k){b.setAttribute('aria-pressed',k===i)});var r=$$('.read b');r[0].textContent='$'+n[2].toFixed(2);r[1].textContent=n[3]>=1e6?(n[3]/1e6).toFixed(1)+'M':Math.round(n[3]/1e3)+'K';r[2].textContent=n[5];r[3].textContent=n[6]};
 var auto=setInterval(function(){if(!bd.closest('.in')||document.body.classList.contains('still'))return;pickN(ai=(ai+1)%9)},2600),ai=0;pickN(0);bd.addEventListener('click',function(e){var b=e.target.closest('button');if(b){clearInterval(auto);pickN(+b.getAttribute('data-i'))}})}
/* videos that only run on screen */
function seen(el){var b=el.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight}
var sty=$('.sty');if(sty){var sc=$('.scr'),vs=$$('video',sc),si=0,byHand=false,pl=function(i){si=i;vs.forEach(function(v,k){v.classList.toggle('on',k===i);if(k===i){v.preload='auto';v.currentTime=0;v.play().catch(function(){})}else v.pause()});$$('button',sty).forEach(function(b,k){b.setAttribute('aria-pressed',k===i)})};
 sty.addEventListener('click',function(e){var b=e.target.closest('button');if(b){byHand=true;pl($$('button',sty).indexOf(b))}});vs.forEach(function(v,k){v.addEventListener('ended',function(){pl(byHand?k:(k+1)%vs.length)})});
 setInterval(function(){var v=vs[si];if(seen(sc)&&!document.hidden){if(v.paused&&!v.ended)pl(si)}else v.pause()},500)}
/* your voice, any character: one recording, switch who says it while it plays */
$$('.vbox').forEach(function(bx){var st=$('.vs',bx),v=$$('video',st),w=$('.wave',bx),n=0,on=false,A=[];for(var i=0;i<64;i++)A.push(.16+.84*Math.abs(Math.sin(i*1.7)*Math.cos(i*.37))*(i%13<2?.2:1));w.innerHTML=A.map(function(a){return'<i style="--a:'+a.toFixed(2)+'"></i>'}).join('');
 function sel(k){var t=v[n].currentTime,was=on;v[n].pause();n=k;v.forEach(function(x,j){x.classList.toggle('on',j===k)});$$('.who button',bx).forEach(function(b,j){b.setAttribute('aria-pressed',j===k)});if(was){v[k].currentTime=t;v[k].play().catch(function(){})}}
 function set(s){on=s;st.classList.toggle('playing',s);$('.vplay',bx).setAttribute('aria-label',s?'Pause':'Play it with sound')}
 $('.vplay',bx).addEventListener('click',function(){if(on){v[n].pause();set(false)}else{v.forEach(function(x){x.preload='auto'});set(true);v[n].play().catch(function(){set(false)})}});
 $$('.who button',bx).forEach(function(b,k){b.addEventListener('click',function(){sel(k)})});
 v.forEach(function(x){x.addEventListener('ended',function(){if(x===v[n]){set(false);x.currentTime=0}});x.addEventListener('timeupdate',function(){if(x!==v[n])return;var p=x.currentTime/(x.duration||8)*64;$$('i',w).forEach(function(e,j){e.classList.toggle('p',j<p)})})});
 addEventListener('scroll',function(){if(on&&!seen(st)){v[n].pause();set(false)}},{passive:true})});
/* skyline at the end: real channels again, with one empty lot */
$$('.sky').forEach(function(s){var T=window.TS.city,C=['#6A26FF','#FF2EA6','#FFB21E'],h='',N=+s.getAttribute('data-n')||44,lot=$('.lot',s);for(var i=0;i<N;i++){var c=T[(i*19+5)%T.length],w=c[3]<=90&&c[2]>=1;h+='<i class="'+(w?'n':'')+'" style="--a:'+Math.min(96,9+Math.pow(c[2],.6)*17).toFixed(1)+';--k:'+i+(w?';--cc:'+C[i%3]:'')+'"></i>';if(lot&&i===Math.floor(N*.6))h+='@'}
 if(lot){var q=h.split('@');s.innerHTML=q[0]+lot.outerHTML+q[1]}else s.innerHTML=h});
/* floating icons follow the pointer a little */
var orb=$('.orb');if(orb){var im=$$('img',orb),X=0,Y=0,x=0,y=0;addEventListener('mousemove',function(e){X=e.clientX/innerWidth-.5;Y=e.clientY/innerHeight-.5},{passive:true});(function f(t){if(scrollY<innerHeight&&!document.hidden&&!document.body.classList.contains('still')){x+=(X-x)*.05;y+=(Y-y)*.05;im.forEach(function(e,i){var d=(i%4+1)*13,s=t/1000;e.style.transform='translate('+(-x*d*3+Math.sin(s*.5+i)*9).toFixed(1)+'px,'+(-y*d*3+Math.cos(s*.7+i*2)*14-scrollY*(.08+.05*(i%4))).toFixed(1)+'px) rotate('+(Math.sin(s*.4+i*3)*9).toFixed(1)+'deg)'})}requestAnimationFrame(f)})(0)}
$$('img[data-yt]').forEach(function(i){i.addEventListener('error',function(){i.style.visibility='hidden'})});
var pz=$('.pz');if(pz)pz.addEventListener('click',function(){var s=document.body.classList.toggle('still');pz.textContent=s?'Play the motion':'Pause the motion';if(city)city.pause(s)});
$$('[data-year]').forEach(function(e){e.textContent=new Date().getFullYear()});
})();
