/* The film on the home page. GSAP + ScrollTrigger drive it; scenes are sticky stages that wipe over each other. */
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},ph=innerWidth<=760;
if(!window.gsap||!window.ScrollTrigger)return;gsap.registerPlugin(ScrollTrigger);
var still=function(){return document.body.classList.contains('still')},lenis=null;
if(window.Lenis){lenis=new Lenis({lerp:.085,smoothWheel:true});window.lenis=lenis;lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}
/* scene heights: each scene starts 2 screens before the last one ends, hidden, then wipes in over 1 screen */
var S=$$('.sc');S.forEach(function(s,i){s.style.setProperty('--z',i+1);s.style.height=(+s.dataset.h+(i<S.length-1?100:0))+'vh';if(i)s.style.marginTop=i===1?'-400vh':'-200vh'});$('.after').style.marginTop='-0px';
var calmer=matchMedia('(prefers-reduced-motion: reduce)').matches,stf=document.createElement('div');stf.id='stf';document.body.appendChild(stf);function glow(q){gsap.killTweensOf(stf);gsap.fromTo(stf,{opacity:.42},{opacity:0,duration:.9,ease:'power2.out'});if(!q)window.tsBoom&&window.tsBoom()}
/* the next picture of the chase a flight can start from: how many seconds away, and which one. The chase repeats every 7.625 s */
var rex={aim:function(){return-1},hold:function(){},quiet:function(){},clear:function(){return true}};function next(t,l){var b={gap:99,i:0};l.forEach(function(x,i){var g=x-t;if(g<-.05)g+=7.625;if(g<b.gap)b={gap:g,i:i}});return b}
var W={
 cut:function(){/* the story takes over by itself, in the middle of the flight */},
 inset:function(k,e){var a=(1-k);e.clipPath='inset('+(32*a)+'% '+(36*a)+'% '+(26*a)+'% '+(36*a)+'% round '+(40*a)+'px)'},
 iris:function(k,e){e.clipPath='circle('+(k*k*125)+'vmax at 50% 50%)'},
 slant:function(k,e){var x=135-k*175;e.clipPath='polygon('+x+'% 0,140% 0,140% 100%,'+(x+35)+'% 100%)'},
 blinds:function(k,e){var p=[],n=8;for(var i=0;i<n;i++){var a=i*100/n,b=a+cl(k*1.9-i*.11)*(100/n+.3);p.push(a+'% -2%',a+'% 102%',b+'% 102%',b+'% -2%')}e.clipPath='polygon(0 -3%,'+p.join(',')+',100% -3%)'},
 curtain:function(k,e){e.clipPath='inset(0 '+(50*(1-k))+'% 0 '+(50*(1-k))+'%)'},
 zoom:function(k,e){e.clipPath='inset('+(100*(1-k))+'% 0 0 0 round '+(60*(1-k))+'px)'}};
var cl=function(v){return Math.max(0,Math.min(1,v))};
var on={},cov={},raw={};S.forEach(function(s,i){var pin=$('.pin',s),w=s.dataset.w,z=pin.style;
 function wipe(t){var k=t.progress;if(k>=1)z.clipPath='none';else W[w](gsap.parseEase('sine.inOut')(k),z);hit(z,k);if(w!=='cut'&&i&&cov[i-1]!==(k>=1)){cov[i-1]=k>=1;act(i-1,raw[i-1])}}
 if(w)ScrollTrigger.create({trigger:s,start:'top top',end:'+=100%',onUpdate:wipe,onRefresh:wipe});
 ScrollTrigger.create({trigger:s,start:w?'top top':'top bottom',end:'bottom top',onToggle:function(t){act(i,t.isActive)},onRefresh:function(t){act(i,t.isActive||(!i&&scrollY<9))}})});
function hit(e,k){e.pointerEvents=k<.6?'none':''}
function act(i,v){raw[i]=v;v=v&&!cov[i];on[i]=v;$('.pin',S[i]).classList.toggle('off',!v);if(innerWidth<=1100||innerWidth<innerHeight)document.body.classList.toggle('slim',!!on[1])}
/* first paint of a big scene is slow: do it early and unseen, so arriving at it is smooth */
(function(){var q=S.map(function(s,i){return i}).slice(1),ls=0;addEventListener('scroll',function(){ls=performance.now()},{passive:true});
 function one(i,cb){var p=$('.pin',S[i]);if(on[i])return cb();var im=$$('img',S[i]);im.forEach(function(x){if(x.loading==='lazy')x.loading='eager';x.decoding='async'});if(!ph&&!S[i].classList.contains('s-story'))$$('video',S[i]).slice(0,3).forEach(function(v){if(v.closest('.s-show')||v.closest('.hv'))return;v.preload='auto';v.muted=true;var q=v.play();q&&q.then&&q.then(function(){setTimeout(function(){if(!on[i])v.pause()},60)},function(){})});Promise.race([Promise.all(im.map(function(x){return x.decode?x.decode().catch(function(){}):0})),new Promise(function(r){setTimeout(r,1500)})]).then(function(){if(on[i])return cb();p.classList.add('warm');var A=null,n=0,sh=S[i].dataset.w,N=S[i].classList.contains('s-story')?150:70;if(sh==='cut')sh=0;ScrollTrigger.getAll().forEach(function(t){if(t.trigger===S[i]&&t.animation)A=t.animation});(function f(){if(++n<=N&&!on[i]&&performance.now()-ls>220){if(A)A.progress(Math.min(1,(n-1)/(N-4)));if(N>99){var bo=$('.st-bolt');bo.style.opacity=n<60?.02+n/99:0;stf.style.opacity=n>20&&n<40?.006:0}if(sh)W[sh](Math.min(.98,n/40),p.style);return requestAnimationFrame(f)}if(A)A.progress(A.scrollTrigger.progress);if(sh)W[sh](0,p.style);p.classList.remove('warm');ScrollTrigger.update();cb(n<=N)})()})}
 function next(){if(!q.length)return;if(performance.now()-ls<220&&ls)return setTimeout(next,160);var i=q.shift();one(i,function(again){if(again&&!on[i])q.push(i);setTimeout(next,120)})}
 /* not while the opening film is starting: wait for its loop, a first scroll, or 9 seconds */
 var went=false;function begin(){if(went)return;went=true;setTimeout(next,300)}document.addEventListener('herofilm',function(){setTimeout(begin,900)});addEventListener('wheel',begin,{once:true,passive:true});addEventListener('touchmove',begin,{once:true,passive:true});setTimeout(begin,9000)})();
/* a small video that slides over the page makes the browser skip every second picture. So the cards in the sideways room show a painted copy; the video stays tiny and unseen */
if(HTMLVideoElement.prototype.requestVideoFrameCallback)$$('.s-toys .toy,.reel>div').forEach(function(d){var V=$$('video',d);if(!V.length)return;var c=document.createElement('canvas'),x=c.getContext('2d',{alpha:false}),w=V.length>1?960:640,got=false;c.className='pv';c.width=w;c.height=w*9/16;c.setAttribute('aria-hidden','true');
 var bg=new Image();bg.onload=function(){if(!got)x.drawImage(bg,0,0,c.width,c.height)};bg.src=V[0].poster;V[0].before(c);V.forEach(function(v){v.classList.add('tiny');(function f(){if(v.videoWidth&&(V.length<2||v.classList.contains('on'))){got=true;x.drawImage(v,0,0,c.width,c.height)}v.requestVideoFrameCallback(f)})()})});
/* videos play only while their scene is up */
function vids(){S.forEach(function(s,i){if(s.classList.contains('s-hero')||s.classList.contains('s-story')||s.classList.contains('s-show'))return;$$('video',s).forEach(function(v){var r=(v.closest('.toy')||v).getBoundingClientRect(),y=on[i]&&!still()&&r.right>0&&r.left<innerWidth&&r.width>40;if(y&&v.paused){v.preload='auto';v.play().catch(function(){})}else if(!y&&!v.paused)v.pause()})});
 $$('.reel video').forEach(function(v){var r=v.parentNode.getBoundingClientRect(),y=!still()&&r.bottom>0&&r.top<innerHeight;if(y&&v.paused){v.preload='auto';v.play().catch(function(){})}else if(!y&&!v.paused)v.pause()})}setInterval(vids,300);
function tl(sel,extra){var s=$(sel),i=S.indexOf(s);return gsap.timeline({defaults:{ease:'none'},scrollTrigger:Object.assign({trigger:s,start:'top top',end:function(){return'+='+(s.offsetHeight-innerHeight*(i<S.length-1?2:1))},scrub:.6},extra||{})})}
/* 1. the chase. Two plain videos that take turns: the attack (in the page itself, starts as soon as its first part is here), then the endless
   chase, which only starts loading once the attack is safely in. The chase film ends with its own first 0.8 s once more, so the resting player
   can take over there unseen: nothing ever rewinds, and the jump back sits inside a lightning strike. Nothing is drawn by script */
(function(){var A=$('.rexa'),L=$('.rexb'),base=(window.BASE||'')+'media/',HIT=+A.dataset.hit.split(',')[ph?1:0],OFF=7.625,IN=.4,
  cur=A,nxt=L,hit=false,going=false,want=false,first=true,blocked=false,wait=0,size='';
 A._f=A._k='a';L.loop=false;
 gsap.from('.s-hero h1 i',{yPercent:115,duration:1.1,stagger:.11,ease:'expo.out',delay:.1});gsap.from('.hbar>*',{y:60,opacity:0,duration:1,stagger:.12,delay:.45,ease:'expo.out'});gsap.from('.hsnd',{opacity:0,duration:.8,delay:1.2});
 /* animations paused, or a phone that refuses to play by itself: the chase as a picture, a tap starts the film */
 function calm(){$$('.hfilm source[srcset],.hfilm img').forEach(function(e){['src','srcset'].forEach(function(a){var q=e.getAttribute(a);if(q&&q.indexOf('2.webp')<0)e.setAttribute(a,q.replace('.webp','2.webp'))})});A.style.opacity=0}
 function url(k){if(!size){var m=/trex_a_(\w)\.mp4/.exec(A.currentSrc||'');size=m?m[1]:ph?'t':'w'}return base+'trex_'+k+'_'+size+'.mp4'+(k==='b'?'?v=2':'')}
 /* gets the resting player ready: right film, standing still at the right moment */
 function prep(v,k,at){var id=v._id=(v._id||0)+1,ok=function(){if(v._id===id)v._ok=true};v._ok=false;v._k=k;v.muted=true;v.playbackRate=1;
  if(v._f!==k){v._f=k;var u=url(k);$$('source',v).forEach(function(s){s.remove()});v.src=u;v.preload='auto';v.load()}
  var p=v.play();(p||Promise.resolve()).then(function(){if(v._id!==id)return;v.pause();if(!at&&v.currentTime<.1)return ok();v.addEventListener('seeked',ok,{once:true});v.currentTime=at})
   .catch(function(){if(v._id===id){v._k='';wait=Date.now()+1500}})}
 /* the resting player takes over */
 function take(){if(going)return;going=true;var v=nxt,o=cur,t=v.currentTime,n=0;v.play().then(function(){(function w(){
   if(v.currentTime<=t+.01&&++n<90)return setTimeout(w,12);
   L.classList.toggle('up',v===L);cur=v;nxt=o;going=false;var was=o._k;o._k='';o._ok=false;wait=Date.now()+500;if(v._k==='a'){hit=false;want=false}snd.sync(v,was);
   if(first){first=false;document.dispatchEvent(new Event('herofilm'))}
   setTimeout(function(){if(nxt===o&&!o._k)o.pause()},400)})()}).catch(function(){going=false;v._ok=false;v._k='';wait=Date.now()+1500})}
 function loaded(){try{return A.buffered.length&&A.buffered.end(A.buffered.length-1)>=A.duration-.25}catch(e){return false}}
 /* the headline takes the roar */
 function roar(){if(hit)return;hit=true;var l=$$('.s-hero h1 .ln'),t=gsap.timeline();for(var i=0;i<11;i++)t.to(l,{x:(i%2?1:-1)*(11-i)*(ph?.6:1.3),y:(i%3-1)*(11-i)*(ph?.4:.9),duration:.045,ease:'none'});t.to(l,{x:0,y:0,duration:.1})}
 function start(){if(still())return;var p=cur.play();if(p)p.then(function(){blocked=false;A.style.opacity=1;snd.sync(cur)}).catch(function(e){if(e.name==='NotAllowedError'&&!blocked){blocked=true;calm();addEventListener('touchend',start,{once:true,passive:true})}})}
 /* the sound: only fetched when somebody asks for it, then the film starts once more from the jungle road */
 var Q=false;window.tsQuiet=function(){return Q};var snd=(function(){var b=$('.hsnd'),C=null,G,buf={},now=null,on_=false,round=0;
  function get(k){return fetch(base+'trex_'+k+'.mp3?v=4').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(d){return new Promise(function(y,n){C.decodeAudioData(d,y,n)})}).then(function(x){buf[k]=x})}
  function hush(d){if(!now)return;var t=C.currentTime,g=now.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+d);try{now.s.stop(t+d+.05)}catch(e){}now=null}
  function play(k,at,fade){hush(fade);var t=C.currentTime,s=C.createBufferSource(),g=C.createGain();s.buffer=buf[k];s.connect(g);g.connect(G);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+Math.min(fade,.25));
   if(k==='b'){s.loop=true;s.loopStart=.2;s.loopEnd=.2+2*OFF}s.start(t,at);now={s:s,g:g,k:k,t:t-at}}
  function at(v){return v._k==='a'?v.currentTime:.2+(round*OFF+v.currentTime)%(2*OFF)}
  /* from = the film that was on before; two rounds of the chase sound different */
  function sync(v,from){if(from&&v._k==='b')round=from==='b'?1-round:0;if(!on_||!buf.b||!buf.a)return;
   if(now&&now.k===v._k){var p=C.currentTime-now.t,q=at(v),d;if(now.k==='b'){p=.2+((p-.2)%(2*OFF)+2*OFF)%(2*OFF);d=Math.abs(p-q);d=Math.min(d,2*OFF-d)}else d=Math.abs(p-q);if(d<.12)return}
   play(v._k,at(v),from==='a'?.8:.15)}
  function rest(x){if(!C)return;if(x){if(C.state==='running'&&(performance.now()>bt||document.hidden))C.suspend()}else if(on_&&!Q&&C.state!=='running')C.resume()}
  function quiet(){if(C&&C.state==='running')C.suspend()}
  /* quieter as the T-rex leaves the screen, silent before the next scene is there */
  function vol(k){if(G&&Math.abs(G.gain.value-k*.85)>.004)G.gain.setTargetAtTime(k*.85,C.currentTime,.06)}
  var bt=0;window.tsSoundOn=function(){return on_};/* k = which sound, v = how loud. A bed goes on until its loudness is 0 (the file has .2 s of run-in and run-out around the loop) */
  var beds={},LM=null;function lim(){if(!LM){LM=C.createDynamicsCompressor();LM.threshold.value=-5;LM.knee.value=4;LM.ratio.value=14;LM.attack.value=.002;LM.release.value=.14;var q=C.createGain();q.gain.value=.84;LM.connect(q);q.connect(C.destination)}return LM}function need(k){if(!buf[k]&&!beds['_'+k]){beds['_'+k]=1;get(k).catch(function(){beds['_'+k]=0})}return buf[k]}
  window.tsNeed=function(l){if(on_)l.forEach(need)};
  window.tsBed=function(k,v){var b=beds[k];if(!on_||document.hidden||Q)v=0;if(!b&&!v)return;if(v){bt=Math.max(bt,performance.now()+900);if(C.state!=='running')C.resume()}
   if(!b){if(!need(k))return;b=beds[k]={s:C.createBufferSource(),g:C.createGain(),v:0};b.s.buffer=buf[k];b.s.loop=true;b.s.loopStart=.2;b.s.loopEnd=buf[k].duration-.25;b.g.gain.value=0;b.s.connect(b.g);b.g.connect(lim());b.s.start(0,.2)}
   if(Math.abs(v-b.v)>.01||(!v&&b.v)){var dn=v<b.v;b.v=v;b.g.gain.setTargetAtTime(v,C.currentTime,dn?.07:.25);b.z=0}if(!v){b.z=b.z||performance.now();if(performance.now()-b.z>900){try{b.s.stop()}catch(e){}beds[k]=null}}};
  /* one-time sounds: held until they are over (Safari throws away a sound nobody holds), and a sound that is still loading is played when it is here, up to 1.2 s late */
  var live=[];function one(k,v){var x=C.createBufferSource(),g=C.createGain(),h={x:x,g:g};bt=Math.max(bt,performance.now()+buf[k].duration*1000+400);x.buffer=buf[k];g.gain.value=v;x.connect(g);g.connect(lim());live.push(h);x.onended=function(){x.disconnect();g.disconnect();live.splice(live.indexOf(h),1)};
   var go=function(){x.start(0)};if(C.state==='running')go();else{var p=C.resume();p&&p.then?p.then(go,go):go()}return h}
  window.tsBang=function(k,v){if(!on_||document.hidden||Q)return;var h=null,dead=false,t=performance.now();
   (function wait(){if(dead||!on_)return;if(need(k))h=one(k,v);else if(performance.now()-t<1200)setTimeout(wait,60)})();
   return{off:function(){dead=true;if(h)h.g.gain.setTargetAtTime(0,C.currentTime,.12)}}};window.tsBoom=function(){var k='t';if(!on_||!buf[k]||document.hidden||Q)return;bt=performance.now()+3200;C.resume();var x=C.createBufferSource(),g=C.createGain();x.buffer=buf[k];g.gain.value=.5;x.connect(g);g.connect(C.destination);var h={x:x,g:g};live.push(h);x.onended=function(){live.splice(live.indexOf(h),1)};x.start()};
  function label(){b.classList.toggle('on',on_);b.setAttribute('aria-pressed',on_?'true':'false');$('span',b).textContent=on_?'Sound on':'Turn sound on'}
  if(b&&!(window.AudioContext||window.webkitAudioContext))b.hidden=true;
  if(b)b.addEventListener('click',function(){if(on_){on_=false;want=false;hush(.2);return label()}
   if(!C){C=new(window.AudioContext||window.webkitAudioContext)();G=C.createGain();G.gain.value=.85;G.connect(C.destination)}
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
   C.resume();on_=true;label();if(!buf.t)get('t').catch(function(){});setTimeout(function(){tsNeed(['n','g','s','d','h'])},2500);
   Promise.all([buf.a||get('a'),buf.b||get('b')]).then(function(){if(!on_)return;if(cur._k==='a'&&!cur.ended){cur.currentTime=0;hit=false;start()}else want=true}).catch(function(){on_=false;label()})});
  return{sync:sync,rest:rest,vol:vol,quiet:quiet}})();
 if(still()){calm();A.pause()}else if(A.paused)start();
 document.addEventListener('visibilitychange',function(){if(document.hidden)snd.rest(true)});
 setInterval(function(){Q=!!(document.querySelector('#cf.on,.gp-on')||scrollY<innerHeight*.5&&document.activeElement&&document.activeElement.closest('.cbox')&&document.activeElement.value);if(Q)snd.quiet();var v=cur,t=v.currentTime,end=v.duration||0;
  if(!on[0]||still()){if(!v.paused)v.pause();snd.vol(0);snd.rest(true);return}
  var away=held?cl(low):0;snd.vol(1-away);if(!document.hidden)snd.rest(away>=1);if(held){if(!v.paused)v.pause();return}
  if(blocked||going)return;
  if(v.paused&&!v.ended&&v.readyState>2)start();
  var now=Date.now()>wait;
  if(v._k==='a'){
   if(now&&nxt._k!=='b'&&(t>.1&&(v!==A||loaded())||t>end*.6))prep(nxt,'b',0);
   /* slow internet: the end of the attack goes into slow motion instead of stopping */
   if(end){var r=end-t<1&&!(nxt._ok&&nxt.readyState>2)?.4:1;if(v.playbackRate!==r&&v.playbackRate!==3)v.playbackRate=r}
   if(t>=HIT)roar();
   if(v.ended&&t>1&&nxt._k==='b'&&nxt._ok)take();
   return}
  /* sound was just turned on: the attack once more */
  if(want){if(now&&nxt._k!=='a')prep(nxt,'a',0);else if(nxt._k==='a'&&nxt._ok)return take()}
  else if(now&&nxt._k!=='b')prep(nxt,'b',IN);
  if(nxt._k==='b'&&nxt._ok&&t>=OFF+IN-.05)return take();
  if(v.ended){v.currentTime=end-OFF;v.play().catch(function(){})}},40);
 var T=tl('.s-hero',{end:'+=40%',scrub:.2}),UP=(innerWidth<=760||innerWidth<innerHeight?[1.5,6.25]:[10/24,4,6.5]),held=false,low=0;
 /* go: 0 not yet, .5 somebody scrolls slowly, 1 somebody is on the way down, 2 the headline is gone. Answers which flight can start now; +10 = with a short soft melt, so the chase
    never has to rush through its own lightning */
 rex.aim=function(go){if(held||still())return-1;var v=cur;if(!go||going){if(v.playbackRate!==1&&v._k==='b')v.playbackRate=1;return-1}
  if(v._k!=='b'){if(nxt._ok&&v.duration)v.playbackRate=3;return-1}
  var t=v.currentTime,n=next(t,UP),last=UP.length-1;if(v.readyState<2||v.seeking)return-1;
  if(t>UP[last]+.05&&n.gap>.06){v.playbackRate=t<7.2?.4:1;return go>1?10+last:-1}
  if(n.gap<.03)return n.i;if(go<2&&n.gap<.45){v.playbackRate=.35;return-1}v.playbackRate=go<1?1:Math.max(1,Math.min(5,n.gap*5));return-1};
 rex.clear=function(){return T.progress()>.985};T.to('.hshade',{opacity:0,duration:.85},.1);
 rex.hold=function(x){if(x===held)return;held=x;cur.playbackRate=1;if(x)cur.pause();else if(on[0]&&!still()){cur.play().catch(function(){});snd.sync(cur);snd.rest(false)}};
 rex.quiet=function(x){low=x};T.to('.s-hero h1',{y:function(){return-(this.targets()[0].offsetTop+this.targets()[0].offsetHeight+40)},duration:.75,ease:'power2.in'},.05).to('.hbar',{yPercent:110,duration:.35},.06).to('.hsw',{autoAlpha:0,duration:.1},.02).to({},{duration:.01},.99)})();
/* 2 to 5. one big story: out of the chase and straight into her camera, the storm of thumbnails (Find), one line becomes the chase (Make), up into the T-rex's
   face, he talks with Craig's voice. Nothing ever covers the screen: both flights start on a real picture of the running chase and end on the exact next picture */
(function(){var s=$('.s-story'),I=S.indexOf(s),base=(window.BASE||'')+'media/',q=function(c){return $(c,s)},pt=ph||innerWidth<innerHeight,hh=function(){return innerHeight/100},top=function(){return s.offsetTop+69*hh()},T=tl('.s-story',{scrub:.35,invalidateOnRefresh:true,start:top,end:function(){return top()+1080*hh()}}),
  vis=function(e,v){gsap.set(e,{visibility:v?'inherit':'hidden'})},Ls={cam:q('.st-cam'),find:q('.st-find'),make:q('.st-make'),talk:q('.st-talk')};
 /* a film that follows the scroll, every picture can be a start. Never asks for the very first or last picture (one browser hangs on those) */
 function reel(v){var R={v:v,rdy:false,auto:false,slow:[]},busy=false,t0=0,ask=.03,k=0;
  R.load=function(u){if(R.u||still())return;R.u=u;v.addEventListener('loadeddata',function(){if(R.rdy)return;R.rdy=true;var p=v.play();(p||Promise.resolve()).then(function(){v.pause();R.at(k)},function(){R.at(k)})});
   fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){v.onerror=function(){v.onerror=null;v.src=u;v.load()};v.src=URL.createObjectURL(b);v.preload='auto';v.load()}).catch(function(){v.src=u;v.preload='auto';v.load()})};
  R.at=function(x){k=x;if(!R.rdy)return;var e=(v.duration||5)-.03;ask=.03+x*(e-.03);
   if(R.auto){if(x>=1){v.pause();v.currentTime=e}else if(x>0&&v.paused&&v.currentTime<e-.05)v.play().catch(function(){});else if(x<=0){v.pause();v.currentTime=.03}return}
   if(busy||Math.abs(v.currentTime-ask)<.009)return;busy=true;t0=performance.now();v.currentTime=ask};
  v.addEventListener('seeked',function(){if(R.auto)return;if(busy){var ms=performance.now()-t0;if(ms>1500&&R.slow.length)R.auto=true;R.slow.push(ms);if(R.slow.length>7)R.slow.shift();if(R.slow.length===7&&R.slow.slice().sort(function(a,b){return a-b})[3]>90)R.auto=true}busy=false;R.at(k)});return R}
 /* follows a goal like something heavy: speeds up softly, lands softly */
 function glide(o,goal,dt,w){var n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;while(n--){o.v+=(w*w*(goal-o.x)-2*w*o.v)*h;o.x+=o.v*h}if(Math.abs(goal-o.x)<.0004&&Math.abs(o.v)<.002){o.x=goal;o.v=0}}
 window.tsReel=reel;window.tsGlide=glide;
 var FL=$$('.st-cam video').map(reel),DV=reel(q('.st-dive video')),dive=q('.st-dive'),E=q('.st-end'),D=E.dataset,cx=+D[pt?'tx':'x'],cy=+D[pt?'ty':'y'],cr=+D[pt?'tr':'r'],ar=pt?9/16:16/9,P={z:0},big=innerWidth*Math.min(devicePixelRatio||1,2)>=2300;
 function load(){if(!s._l){s._l=1;$$('[data-ss]',s).forEach(function(e){e.srcset=e.dataset.ss});$$('[data-s]',s).forEach(function(e){e.src=e.dataset.s});$$('[data-p]',s).forEach(function(e){e.poster=pt?e.dataset.p.replace('st_talk.webp','st_talk_t.webp'):e.dataset.p})}
  FL.forEach(function(f,i){if(!pt||i<2)f.load(base+'st_fly'+'abc'[i]+'_'+(pt?'t':big?'x':'w')+'.mp4')})}
 /* 1. out of the chase. A little scroll and the chase hurries to the next picture a flight starts from; there the flight takes over, unseen. Back up: the other way round */
 var fl={x:0,v:0},air=-1,since=0,low=0,fade=0,out=null,G0=47,G1=286,pin=$('.pin',s),shown=false;
 function show(v){if(v!==shown){shown=v;pin.style.visibility=v?'visible':'hidden'}}
 function lift(i){if(out){out.kill();out=null}gsap.killTweensOf(pin);pin.style.opacity=1;air=i;fl.x=0;fl.v=0;FL.forEach(function(f,j){f.v.style.visibility=j===i?'inherit':'hidden'});FL[i].at(0);rex.hold(true)}
 gsap.ticker.add(function(t,ms){var y=scrollY/hh(),dt=Math.min(.05,ms/1000),far=on[I]&&y>G1+20&&T.time()>19;
  if(still()){show(y>=G0+60);FL.forEach(function(f){f.v.style.visibility='hidden'});return}
  if(air<0){if(far){show(true);rex.hold(true);return}if(!out)show(false);
   if(y<14){since=0;low=0;rex.aim(0);return}
   if(!low)low=performance.now();var go=y>=G0&&rex.clear(),i=rex.aim(go?2:performance.now()-low<800?1:.5),soft=i>9;if(soft)i-=10;if(!go){since=0;return}if(!since)since=performance.now();
   if(i>=0&&FL[i].rdy){lift(i);if(soft)fade=1}else if(performance.now()-since>1900){/* slow internet or the attack is still on: a short soft change instead */i=FL[1].rdy?1:FL[0].rdy?0:-1;if(i>=0){lift(i);fade=1}else if(E.complete&&E.naturalWidth){air=9;fl.x=1;fade=1;rex.hold(true)}}
   if(air<0)return;if(fade){pin.style.opacity=0;gsap.to(pin,{opacity:1,duration:.4});fade=0}}
  var goal=Math.max(0,Math.min(1,(y-G0)/(G1-G0)));
  if(air<9){glide(fl,goal,dt,8);if(far){fl.x=1;fl.v=0}FL[air].at(Math.max(0,Math.min(1,fl.x)))}
  rex.quiet(far?1:Math.max(0,Math.min(1,fl.x*1.25)));
  if(y<G0-2&&(air===9||fl.x<.006)){air=-1;since=0;rex.hold(false);if(y<G0-7||air===9)out=gsap.to(pin,{opacity:0,duration:.28,onComplete:function(){out=null;show(false);pin.style.opacity=1}});else show(false);return}
  show(true);fly()});
 /* the last picture goes on growing, straight into the glass */
 function fly(){var w=innerWidth,h=innerHeight,W=Math.max(w,h*ar),H=W/ar,z=P.z,e=z*z*(3-2*z),k=Math.pow(pt?9:7,z*z*.35+z*.65),X0=(w-W)/2+cx*W,Y0=(h-H)/2+cy*H,X=X0+(w/2-X0)*e,Y=Y0+(h/2-Y0)*e,R=cr*W*k*(1+1.1*Math.max(0,z-.45));
  E.style.transform='translate3d('+(X-cx*W*k-(w-W)/2)+'px,'+(Y-cy*H*k-(h-H)/2)+'px,0) scale('+k+')';
  E.style.visibility=z>0||air===9||still()?'inherit':'hidden';
  var pre=z<=0&&fl.x>.25&&fl.x<.93;/* paints the wall once, unseen, so it is ready when the glass opens */if(pre){Ls.find.style.clipPath='none';Ls.find.style.opacity=.004;return}
  Ls.find.style.clipPath=z>=1?'none':z>0?'circle('+R+'px at '+X+'px '+Y+'px)':'circle(0px at 50% 50%)';Ls.find.style.opacity=Math.min(1,z/.14)}
 /* lightning */
 function bolt(){if(still()||calmer)return;glow();var b=q('.st-bolt');gsap.killTweensOf(b);gsap.fromTo(b,{opacity:1},{opacity:0,duration:1.1,ease:'power2.in'})}
 /* the storm of thumbnails */
 var got=0;function pics(){if(got)return;got=1;$$('[data-w]',s).forEach(function(m){m.onload=function(){if(m.naturalWidth<=120)m.style.opacity=0};m.src='https://i.ytimg.com/vi/'+m.dataset.w+'/mqdefault.jpg'})}
 /* the editor: its little screen grows until it is the whole window (on phones until it is as wide as the phone) */
 var ed=q('.st-ed'),vx=.2443,vy=.0869,vw=.5329,vh=.4357;
 function fill(k){var w=ed.offsetWidth,h=ed.offsetHeight,Z=(pt?innerWidth/(w*vw):Math.max(innerWidth/(w*vw),innerHeight/(h*vh)))*1.012,ox=ed.offsetLeft+w*(vx+vw/2),oy=ed.offsetTop+h*(vy+vh/2);return k==='s'?Z:k==='x'?innerWidth/2-ox:innerHeight*(pt?.33:.5)-oy}
 var clipAt=0,mv=$$('.st-make video');function clip(v){if(v._l||still())return;v._l=1;v.muted=true;v.src=base+'trex_b_'+(pt?'t':'w')+'.mp4?v=2';v.preload='auto';v.load()}
 /* who is talking */
 var tv=$$('.st-talk video'),bt=$$('.st-pick button'),hear=q('.st-hear'),cur=0,snd=false;
 function face(v){if(v._l)return;v._l=1;v.src=base+(v.dataset.v==='trex'?'st_talk_'+(pt?'t':'w'):'v_'+v.dataset.v)+'.mp4'+(v.dataset.v==='trex'?'?v=2':'');v.preload='auto';v.load()}
 function say(x){snd=x;tv.forEach(function(v,i){if(i!==cur){v.pause();v.muted=true;return}face(v);v.loop=!x;v.muted=!x;try{v.currentTime=0}catch(e){}v.play().catch(function(){if(x){/* this phone wants a tap first */say(false)}})});hear.setAttribute('aria-pressed',x);$('span',hear).textContent=x?'Stop':'Hear it'}
 function face0(){cur=0;bt.forEach(function(b,i){b.setAttribute('aria-pressed',i===0)});tv.forEach(function(v,i){v.pause();v.style.visibility=i?'hidden':'inherit'})}
 function who(k){var was=cur;cur=k;bt.forEach(function(b,i){b.setAttribute('aria-pressed',i===k)});if(was!==k){tv.forEach(function(v,i){v.style.visibility=i===k?'inherit':'hidden'})}say(true)}
 bt.forEach(function(b,i){b.addEventListener('click',function(){who(i)})});hear.addEventListener('click',function(){say(!snd)});tv.forEach(function(v){v.addEventListener('ended',function(){if(snd)say(false)})});
 var wv=q('.st-wv'),X=wv.getContext('2d');function size(){wv.width=innerWidth;wv.height=innerHeight*.1;fly()}addEventListener('resize',size);
 /* only the scene on screen is there for the browser; only its films run */
 var at='',B={find:24.2,make:47.3,talk:84.2};
 function scene(t){var k=t>=B.talk?'talk':t>=B.make?'make':t>=B.find?'find':t>=17?'glass':'cam',pm=t>45.2&&t<B.make,key=k+pm;
  if(key===at)return;at=key;vis(Ls.cam,k==='cam'||k==='glass');vis(Ls.find,k!=='make'&&k!=='talk');vis(Ls.make,k==='make'||pm);vis(Ls.talk,k==='talk');now=k;
  if(k!==old){if(old==='talk'&&snd)say(false);if(k==='talk'&&on[I])arrive=performance.now();old=k}}
 /* 2. up into his face: the same trick, out of the finished film in the editor. On phones the little window opens up to the whole screen on the way */
 var dv={x:0,v:0},dup=false,DT=pt?[2.5]:[4],ONE=7.625;
 function off(x){if(x!==dup){dup=x;dive.style.visibility=x?'visible':'hidden'}}
 function frame(g){var m=mv[1].getBoundingClientRect(),w=innerWidth,h=innerHeight,a=pt?9/16:16/9,F=Math.max(m.width,m.height*a),k=Math.min(1,g/(pt?.3:.06)),j=1-k*k*(3-2*k),W=Math.max(w,h*a),z=F/W,X=m.left+(m.width-F)*.5+F/2,Y=m.top+(m.height-F/a)*.42+F/a/2;
  DV.v.style.transform='translate('+(X-w/2)*j+'px,'+(Y-h/2)*j+'px) scale('+(1+(z-1)*j)+')';dive.style.clipPath=j?'inset('+Math.max(0,m.top)*j+'px '+Math.max(0,w-m.right)*j+'px '+Math.max(0,h-m.bottom)*j+'px '+Math.max(0,m.left)*j+'px)':'none'}
 function up(n,dt){var v=mv[1];if(n<75.6||n>=B.talk||still()||!DV.rdy){off(false);dv.x=dv.v=0;/* slow motion while the words are there: the takeoff picture waits for us */var sl=n>66&&v.currentTime<DT[0]&&v.currentTime>.4?.6:1;if(v.playbackRate!==sl)v.playbackRate=sl;return}
  var goal=Math.max(0,Math.min(1,(n-77.6)/6.2));
  if(!dup){var g=next(v.currentTime,DT).gap;if(n<77.6){v.playbackRate=v.currentTime<DT[0]&&g>.1?.6:1;return}if(!v._l||v.readyState<2||g<.03||g>.7){/* close by: wait for the exact picture; far away: a short soft melt */var far=g>=.03;v.pause();DV.at(0);frame(0);off(true);gsap.killTweensOf(dive);gsap.fromTo(dive,{opacity:far?0:1},{opacity:1,duration:far?.4:.01})}else{v.playbackRate=Math.max(1,g*4);return}}
  if(n<77.5&&dv.x<.006){off(false);v.playbackRate=1;dv.x=dv.v=0;return}
  glide(dv,goal,dt,9);DV.at(Math.max(0,Math.min(1,dv.x)));frame(dv.x)}
 var now='cam',old='',arrive=0,mvd=0;addEventListener('scroll',function(){mvd=performance.now()},{passive:true});
 gsap.ticker.add(function(t){var go=on[I]&&!still()&&!document.hidden,m=go&&(now==='make'||Ls.make.style.visibility!=='hidden'),k=go&&(now==='talk'||Ls.talk.style.visibility!=='hidden'),n=T.time();
  if(go){if(fl.x>.02||n>4)pics();var calm=performance.now()-mvd>260&&fl.x>.9;if(n>30||calm&&n>10)mv.forEach(clip);if(n>58||calm&&n>24)face(tv[0]);}
  if(go&&(n>56||calm&&n>17))DV.load(base+'st_face_'+(pt?'t':'w')+'.mp4');if(go)up(n,Math.min(.05,(arguments[1]||16)/1000));else off(false);
  /* past him: quiet at once, not only when he is completely covered */
  var tr=T.scrollTrigger;if(k&&(scrollY>tr.end+innerHeight*.12||window.tsQuiet&&tsQuiet()))k=false;
  mv.forEach(function(v,i){var y=m&&!(i&&dup)&&(i?n>60:n<65);if(y&&v.paused&&v._l)v.play().catch(function(){});else if(!y&&!v.paused)v.pause()});
  mv.forEach(function(v){if(v.currentTime>8.1)v.currentTime-=7.625});if(n<62.3||n>90)clipAt=0;else if(!clipAt&&go&&mv[1].readyState>1){clipAt=1;if(n<66)mv[1].currentTime=.5}
  if(!k&&now!=='talk'&&!snd){if(cur)face0();else if(tv[0]._l&&tv[0].currentTime>.02&&tv[0].paused)tv[0].currentTime=0}
  if(!k){if(!tv[cur].paused){tv[cur].pause();if(snd){snd=false;say(false);tv[cur].pause()}}return}
  /* the visitor turned the sound on at the top: then he just starts talking when you get to him */
  if(arrive&&now==='talk'&&n>86&&performance.now()-arrive>350){arrive=0;if(window.tsSoundOn&&tsSoundOn()&&!snd)say(true)}
  var soon=window.tsSoundOn&&tsSoundOn()&&(arrive||now!=='talk');if(soon&&!snd&&!tv[cur].paused){tv[cur].pause();tv[cur].currentTime=0}
  if(tv[cur].paused&&!snd&&!soon&&tv[cur]._l)tv[cur].play().catch(function(){});
  var w=wv.width,h=wv.height,c=Math.round(w/11),d=tv[cur].duration||10,p=tv[cur].currentTime/d;X.clearRect(0,0,w,h);for(var i=0;i<c;i++){var a=Math.abs(Math.sin(i*1.7)*Math.cos(i*.37))*(.45+.55*Math.sin(t*(snd?9:3)+i*.5)),b=(.1+.9*a)*h;X.fillStyle=i/c<p?'#D4FF3A':'rgba(255,255,255,.3)';X.fillRect(i*11,h-b,6,b)}});
 ScrollTrigger.create({trigger:s,start:'top 20%',onEnter:load,onEnterBack:load,onRefresh:function(t){if(t.progress>0)load()}});document.addEventListener('herofilm',function(){setTimeout(load,1500)});
 /* the timeline: 100 steps */
 var ty=q('.st-type span'),tx=ty.dataset.t,o={n:0,v:0},vn=q('.st-n b'),win=q('.st-win'),app=q('.st-app'),G=q('.st-grid');ty.textContent='';gsap.set('.st-ft>*,.st-same>*,.st-tt>*',{autoAlpha:0});
 T.eventCallback('onUpdate',function(){scene(T.time())});
 T.to(P,{z:1,duration:6.9,onUpdate:fly},17.2)
  .fromTo(G,{scale:.74,yPercent:10},{scale:1.25,yPercent:-7,duration:27},16)
  .call(function(){if(on[I]&&T.time()<31)bolt()},null,27.5).fromTo(win,{autoAlpha:0,scale:1.5},{autoAlpha:1,scale:1.5,duration:.01},27.5).to(win,{scale:1,duration:1.4,ease:'power3.out'},27.55).fromTo('.st-psst',{opacity:0},{opacity:1,duration:.5},28.9).to('.st-psst',{opacity:0,duration:.4},31)
  .to(win,{x:function(){return app.offsetLeft+app.offsetWidth/2-innerWidth/2},y:function(){return app.offsetTop+app.offsetHeight*(pt?.5:.42)-win.offsetTop-win.offsetHeight/2},scale:function(){return Math.min(1.35,app.offsetWidth*.76/win.offsetWidth,app.offsetHeight*.9/win.offsetHeight)},duration:2.6,ease:'power2.inOut'},31.2).to('.st-dim',{opacity:1,duration:2.6},31.2)
  .fromTo('.st-ft>*',{y:60,autoAlpha:0},{y:0,autoAlpha:1,stagger:.35,duration:1.2,ease:'power2.out'},33).to(o,{v:2.2,duration:2.2,onUpdate:function(){vn.textContent=o.v.toFixed(1)}},33.2)
  .fromTo(app,{xPercent:pt?0:130,yPercent:pt?-150:0,rotationY:pt?0:-30,transformPerspective:1400},{xPercent:0,yPercent:0,rotationY:pt?0:-6,duration:3,ease:'power3.out'},36.2).to(win,{autoAlpha:0,duration:.1},39.1).fromTo('.st-app img',{yPercent:0},{yPercent:function(){var i=q('.st-app img'),d=i.offsetHeight-app.offsetHeight;return d>0?-100*d/i.offsetHeight:0},duration:3,ease:'power1.inOut'},39.6)
  .to('.st-ft',{xPercent:pt?0:-130,yPercent:pt?70:0,autoAlpha:0,duration:2,ease:'power2.in'},43.6).to(app,{xPercent:pt?0:135,yPercent:pt?-160:0,rotationY:pt?0:-34,duration:2,ease:'power2.in'},43.6).to('.st-per',{scale:1.7,duration:4,ease:'power2.in'},43.4).fromTo(Ls.make,{opacity:0},{opacity:1,duration:1.7},45.4)
  /* make */
  .fromTo('.st-mk',{scale:.72,opacity:0},{scale:1,opacity:1,duration:1.5,ease:'power2.out',immediateRender:true},46.1).fromTo('.st-type',{scale:.72,autoAlpha:0},{scale:1,autoAlpha:1,duration:1.5,ease:'power2.out'},46.1)
  .to(o,{n:tx.length,duration:4.3,onUpdate:function(){ty.textContent=tx.slice(0,Math.round(o.n))}},47.6).to('.st-mk',{opacity:0,y:-50,duration:.8},52).to('.st-type',{y:pt?0:'4vh',scale:pt?.9:.72,duration:1.2,ease:'power2.inOut'},52.3);
 [[-500,-200,-36],[0,-500,0],[500,-200,36],[-300,500,-22],[300,500,22]].forEach(function(a,i){T.fromTo('.st-p'+(i+1),{autoAlpha:0,x:pt?a[0]*.6:a[0],y:a[1],rotationY:a[2],scale:.5,transformPerspective:1000},{autoAlpha:1,x:0,y:0,rotationY:a[2]/4,scale:1,duration:2.1,ease:'back.out(1.3)'},53.2+i*.9)});
 T.to('.st-type',{autoAlpha:0,duration:.6},60.6).to('.st-pc',{x:function(i,e){return innerWidth/2-e.offsetLeft-e.offsetWidth/2},y:function(i,e){return innerHeight*.42-e.offsetTop-e.offsetHeight/2},rotationY:0,scale:.12,duration:1.9,stagger:.1,ease:'power3.in'},60.9).set('.st-pc',{autoAlpha:0},63.3)
  .fromTo(ed,{autoAlpha:0,scale:.12},{autoAlpha:1,scale:1,duration:2.2,ease:'back.out(1.2)'},62.5)
  .to(ed,{scale:function(){return fill('s')},x:function(){return fill('x')},y:function(){return fill('y')},duration:4,ease:'power2.inOut'},67.2).fromTo('.st-sh',{opacity:0},{opacity:1,duration:1.2},70.8).fromTo('.st-same>*',{y:60,autoAlpha:0},{y:0,autoAlpha:1,stagger:.35,duration:1.1,ease:'power2.out'},71.2)
  /* talk */
  .to('.st-same>*',{y:-70,autoAlpha:0,stagger:.2,duration:1.1,ease:'power2.in'},75.9).to('.st-sh',{opacity:0,duration:1.5},76.2).fromTo('.st-ts',{opacity:0},{opacity:1,duration:1.6},84.3).fromTo('.st-wv',{opacity:0},{opacity:1,duration:1.6},84.3)
  .fromTo('.st-tt>*',{x:-70,autoAlpha:0},{x:0,autoAlpha:1,stagger:.3,duration:1.3,ease:'power2.out'},84.6).fromTo('.st-rec',{y:30,opacity:0},{y:0,opacity:1,duration:1.4,ease:'power2.out'},86.6).to({},{duration:.1},99.9);
 gsap.set([Ls.find,Ls.make,Ls.talk],{visibility:'hidden'});size();scene(0);
 window.tsTalk=function(){var x=T.scrollTrigger,y=x.start+(x.end-x.start)*.9;lenis?lenis.scrollTo(y,{duration:2.4}):scrollTo(0,y)};window.tsStory={T:T,s:function(){var f=FL[air]||FL[0];return{at:at,air:air,x:fl.x,z:P.z,dup:dup,dx:dv.x,rdy:FL[0].rdy&&FL[1].rdy,auto:FL[0].auto||FL[1].auto||DV.auto,slow:f.slow.slice(),ct:f.v.currentTime,snd:snd}}}})();
/* 5. faces */
(function(){var f=$$('.fc'),w=$$('.words p'),B=['#FF2EA6','#5B17F5','#FFB21E','#0A7F5F','#FF5A1F','#170B3B','#2266FF','#E3163F'],pin=$('.s-face .pin'),T=tl('.s-face',{scrub:.25}),last=-1;gsap.set(f,{opacity:0});gsap.set(w,{opacity:0});
 function go(k){if(k===last)return;var o=last;last=k;pin.style.background=B[k];pin.style.setProperty('--fb',B[k]);f.forEach(function(e,j){gsap.killTweensOf(e);gsap.set(e,{opacity:j===k?1:0})});w.forEach(function(e,j){gsap.killTweensOf(e);gsap.set(e,{opacity:j===k?1:0})});gsap.fromTo(f[k],{scale:.86,rotate:k%2?5:-5,y:60},{scale:1,rotate:0,y:0,duration:.55,ease:'back.out(3)'});gsap.fromTo($$('span',w[k]),{x:function(i){return(i%2?1:-1)*innerWidth*.7}},{x:0,duration:.75,stagger:.05,ease:'expo.out'})}
 gsap.ticker.add(function(t){if(on[2]&&!still()&&last>=0)w[last].style.transform='translateX('+(Math.sin(t*.7)*2.2)+'vw)'});T.to({},{duration:10});T.from('.ft>*',{y:80,opacity:0,stagger:.2,duration:1},1);T.eventCallback('onUpdate',function(){go(Math.max(0,Math.min(7,Math.floor((T.progress()-.1)/.108))))});go(0)})();
/* 6. test screening: a real movie palace. The scroll runs the film while people get bored and leave. The moment the screen rips, the film runs by itself: fast out of
   the screen, real speed for the roar, so the sound fits his mouth. Scrolling back up winds it back */
(function(){var s=$('.s-show'),i=S.indexOf(s),box=$('.pal',s),pt=ph||innerWidth<innerHeight,M=tsReel($('video',s)),v=M.v,A=$('.pal-a',s),Z=$('.pal-z',s),L=$('.left b'),o={p:0,n:100,z:0},g={x:0,v:0},
  RIP=pt?5.93:6.5,FAST=pt?7.45:7.8,HITP=(RIP-.03)/9.98,DREAD=pt?.44:.445,run=false,done=false,t0=0,kick=0,n0=100,seen='',said=[0,0],cry=null,hush=0,T=tl('.s-show',{scrub:.5});
 if(pt)[A,Z].forEach(function(e){e.src=e.dataset.t});
 T.fromTo('.t1 h2',{scale:.8,opacity:0},{scale:1,opacity:1,duration:7,ease:'power2.out'},13).to('.t1',{opacity:0,y:-90,scale:1.06,duration:6,ease:'power1.in'},27).to('.pal-sh',{opacity:0,duration:8},29)
  .to(o,{p:1,duration:62},19).from('.s-show .left',{opacity:0,y:40,duration:3.5},34.5).to(o,{n:69,duration:18},36.5).to('.s-show .left',{opacity:0,y:-30,duration:3},54)
  .to(o,{z:1,duration:20},80).from('.t2',{opacity:0,duration:6},80).from('.t2>*',{y:90,opacity:0,stagger:2,duration:7,ease:'power2.out'},81).to({},{duration:.1},99.9);
 ScrollTrigger.create({trigger:s,start:'top 420%',onEnter:load,onEnterBack:load,onRefresh:function(t){if(t.progress>0)load()}});
 function load(){M.load((window.BASE||'')+'media/mv_'+(pt?'t':innerWidth*Math.min(devicePixelRatio||1,2)>=2300?'x':'w')+'.mp4')}
 function pick(k){if(k!==seen){seen=k;A.style.visibility=k==='a'?'inherit':'hidden';Z.style.visibility=k==='z'?'inherit':'hidden';v.style.visibility=k==='v'?'inherit':'hidden'}}pick('a');
 function bed(a,b){if(window.tsBed){tsBed('h',a);tsBed('d',b)}}
 function halt(){if(run){run=false;v.pause();v.playbackRate=1}}
 function rip(){run=true;t0=performance.now();kick=1;if(!calmer)glow(1);if(window.tsBang)cry=tsBang('n',1.35);M.auto=false;v.playbackRate=1;var q=v.play();q&&q.catch&&q.catch(function(){run=false;done=true})}
 gsap.ticker.add(function(t,ms){var P=T.scrollTrigger.progress;
  if(!on[i]){bed(0,0);if(run||cry){halt();if(cry)cry.off();cry=null}var b=s.getBoundingClientRect().top<-innerHeight;g.x=b?1:0;g.v=0;done=b;said=[b,b];if(window.tsNeed&&!b&&s.getBoundingClientRect().top<innerHeight*3)tsNeed(['n','g','s','d','h']);return}
  var dt=Math.min(.05,ms/1000),back=o.p<HITP-.05;
  if(back&&(run||done)){halt();done=false;if(cry)cry.off();cry=null}
  if(run){var c=v.currentTime;v.playbackRate=c<FAST?2.3:1;g.x=Math.min(1,(c-.03)/9.95);g.v=0;if(c>=(v.duration||10)-.06||v.ended){halt();done=true;g.x=1}else if(v.paused&&performance.now()-t0>400){halt();done=true}}
  else{var was=g.x;tsGlide(g,done?1:o.p,dt,11);if(!done&&!still()&&was<HITP&&g.x>=HITP&&o.p>=HITP){if(M.rdy)rip();else{done=true;kick=1;if(window.tsBang)cry=tsBang('n',1.35)}}}
  var x=Math.max(0,Math.min(1,g.x));
  if(M.rdy&&!still()){pick('v');if(!run)M.at(x)}else pick(x<HITP?'a':'z');
  var n=Math.round(o.n);if(n!==n0){n0=n;L.textContent=n}
  /* what you hear: the bored room, then something behind the screen, then him */
  var up=cl((P-.04)/.13),dr=cl((x-DREAD)/(HITP-DREAD)),end=cl((.985-P)/.05);
  if(run||done)bed(0,done?.32*end:0);else{var qh=performance.now()-hush,qt=qh<1500?0:cl((qh-1500)/700);/* the room stops for a moment, so the gasp stands alone */bed(up*.62*(1-.82*cl(dr*2.2))*qt,dr*.66*qt)}
  if(!run&&!done){if(x>.2&&!said[0]){said[0]=1;window.tsBang&&tsBang('s',.58)}if(x>DREAD+.006&&!said[1]){said[1]=1;hush=performance.now();setTimeout(function(){if(on[i]&&!run&&!done&&window.tsBang)tsBang('g',1)},170)}if(x<.12)said[0]=0;if(x<DREAD-.06)said[1]=0}
  /* the floor shakes: once when he breaks through, again while he roars */
  kick*=Math.exp(-dt*3.2);if(kick<.004)kick=0;var e=run?(performance.now()-t0)/1000:9,r=e>.55&&e<2.5?Math.sin((e-.55)/1.95*Math.PI)*.55:0,k=calmer?0:Math.max(kick,r),pre=calmer||run||done?0:dr*dr*.16;
  box.style.transform='translate3d('+(Math.sin(t*47)*(k*9+pre*9))+'px,'+(Math.cos(t*39)*(k*8+pre*8))+'px,0) scale('+(1.02+o.z*.065+k*.035)+')'});
 window.tsShow={T:T,s:function(){return{x:g.x,p:o.p,rdy:M.rdy,auto:M.auto,slow:M.slow.slice(),seen:seen,run:run,done:done,ct:v.currentTime,rate:v.playbackRate}}}})();
/* 7. the sideways room */
(function(){var r=$('.rail'),T=tl('.s-toys');T.to(r,{x:function(){return-(r.scrollWidth-innerWidth)},duration:6,ease:'none'},2.35).to({},{duration:.4});T.scrollTrigger.vars.invalidateOnRefresh=true;
 var sk={v:0};ScrollTrigger.create({trigger:'.s-toys',start:'top top',end:'bottom bottom',onUpdate:function(t){var v=gsap.utils.clamp(-9,9,t.getVelocity()/-260);if(Math.abs(v)>Math.abs(sk.v)){sk.v=v;gsap.to(sk,{v:0,duration:.8,ease:'power3',overwrite:true,onUpdate:function(){gsap.set('.toy',{skewX:sk.v,scale:1-Math.abs(sk.v)*.006})}})}}});
 (function(){var h=$('.hv');if(!h)return;var V=$$('video',h),c=-1;setInterval(function(){var r=h.getBoundingClientRect(),v=r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;if(!v||document.hidden){if(c>=0)V[c].pause();return}if(still()&&c>=0)return;c=(c+1)%V.length;V.forEach(function(e,i){if((i===c||i===(c+1)%V.length)&&!e.src){e.preload='auto';e.src=e.dataset.src}e.classList.toggle('on',i===c);if(i===c){if(!still()){var q=e.play();q&&q.catch&&q.catch(function(){})}}else e.pause()})},1700)})();
 var P=$$('.ps i'),I=$$('.ics img');gsap.ticker.add(function(t){if(!on[S.length-1]&&!S[S.length-1].firstElementChild.classList.contains('warm')||still())return;P.forEach(function(e,i){var a=t*.55+i*Math.PI*2/P.length,z=Math.cos(a);e.style.transform='translate3d('+(Math.sin(a)*(ph?30:27))+'vw,'+(-z*14)+'px,'+(z*330-330)+'px) rotateY('+(Math.sin(a)*42)+'deg)';e.style.zIndex=Math.round(z*50+60);e.style.filter='brightness('+(.62+.38*(z+1)/2)+')'});
  I.forEach(function(e,i){var o=i<9,a=t*(o?.22:-.34)+i*Math.PI*2/(o?9:5),k=o?1:.42;e.style.left=(50+Math.cos(a)*42*k-6)+'%';e.style.top=(33+Math.sin(a*1.1)*28*k-6)+'%';e.style.transform='rotate('+(Math.sin(t+i)*14)+'deg) scale('+(1+Math.sin(a)*.18)+')'})})})();
/* after: marquees that speed up with the scroll */
$$('.mq div').forEach(function(d,i){d.innerHTML+=d.innerHTML;var x=0,b=i%2?1:-1,v=0,see=false,h=0;new IntersectionObserver(function(e){see=e[0].isIntersecting;h=d.scrollWidth/2}).observe(d.parentNode);ScrollTrigger.create({trigger:d,start:'top bottom',end:'bottom top',onUpdate:function(t){v=Math.min(14,Math.abs(t.getVelocity())/170)}});gsap.ticker.add(function(t,dt){if(!see||still())return;x+=b*dt*.05*(1+v);v*=.95;if(h)x=((x%h)-h)%h;d.style.transform='translate3d('+x+'px,0,0)'})});
gsap.from('.reel>div',{rotationY:70,z:-500,opacity:0,stagger:.09,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.reel',start:'top 85%'}});
/* header steps aside on the way down */
var hd=$('.top'),ly=0;addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-ly)>6){hd.classList.toggle('away',y>ly&&y>innerHeight*.5&&!hd.classList.contains('open'));ly=y}},{passive:true});
/* tubesearch.app/#pricing and #tools from emails and older pages */
(function(){var h={pricing:'#pricing',tools:'#app',app:'#app'}[location.hash.slice(1)];if(!h)return;if('scrollRestoration' in history)history.scrollRestoration='manual';addEventListener('load',function(){setTimeout(function(){ScrollTrigger.refresh();var e=$(h),y=e.getBoundingClientRect().top+scrollY-(h==='#pricing'?110:40);lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)},350)})})();
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id==='#v'){e.preventDefault();tsTalk()}})});
ScrollTrigger.refresh();window.tsFilm={S:S,on:on,at:function(i,p){var s=S[i],a=s.offsetTop,b=a+s.offsetHeight-innerHeight*(i<S.length-1?2:1);return a+(b-a)*p}};
})();
