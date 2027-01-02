/* /niche/<name> and /niches: the words are in the page already (server/src/nichepage.js), this adds the wall, the slider, the jar and the list's sorting. */
(function(){var D=window.ND;if(!D)return;
var $=function(s){return document.querySelector(s)},L=D.ch||[],nf=function(n){return n>=1e7?Math.round(n/1e6)+'M':n>=999500?+(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':''+n},still=document.body.classList.contains('still');
[].forEach.call(document.querySelectorAll('.wn img'),function(i){function f(){if(i.naturalWidth&&i.naturalWidth<=120)i.closest('.wn').style.display='none'}if(i.complete)f();i.addEventListener('load',f)});   /* a video that was taken down */
/* the list */
var ul=$('.nll');if(ul){var it=[].slice.call(ul.children),q=$('#nlq'),no=$('.nl0');[].forEach.call(document.querySelectorAll('.nl-c button'),function(b){b.addEventListener('click',function(){[].forEach.call(document.querySelectorAll('.nl-c button'),function(x){x.classList.toggle('on',x===b)});var k=b.getAttribute('data-s'),old=it.map(function(x){return x.getBoundingClientRect().top});it.slice().sort(function(a,c){return c.getAttribute('data-'+k)-a.getAttribute('data-'+k)}).forEach(function(x){ul.appendChild(x)});if(window.gsap&&!document.body.classList.contains('still'))it.forEach(function(x,i){var d=old[i]-x.getBoundingClientRect().top;if(d)gsap.fromTo(x,{y:Math.max(-900,Math.min(900,d))},{y:0,duration:.7,ease:'power4.out',clearProps:'transform'})})})});
q.addEventListener('input',function(){var v=q.value.trim().toLowerCase(),n=0;it.forEach(function(x){var s=!v||x.getAttribute('data-n').indexOf(v)>-1;x.hidden=!s;n+=s});no.hidden=n>0});
if(window.gsap&&!still){gsap.from('.nl-h h1,.nl-h .lead,.nl-c',{y:60,opacity:0,stagger:.12,duration:.8,ease:'power4.out'});if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);gsap.from(x.target.querySelector('u'),{width:0,duration:1,ease:'power4.out'})}})});it.forEach(function(x){io.observe(x)})}}return}
/* the top */
$('#ns').addEventListener('change',function(){location.href='/niche/'+this.value});
var W=$('.nwall'),h='',cols=innerWidth<=760?4:8,pool=D.wall||[];if(pool.length)for(var i=0;i<cols*9;i++)h+='<img src="https://i.ytimg.com/vi/'+encodeURIComponent(pool[(i*7)%pool.length])+'/mqdefault.jpg" alt="" onerror="this.style.visibility=\'hidden\'">';W.innerHTML=h;
if(window.gsap&&!still){gsap.to(W,{y:-90,duration:16,yoyo:true,repeat:-1,ease:'sine.inOut'});gsap.from('.nko b',{scale:7,duration:1.3,ease:'power4.out'});gsap.from('.nq>*',{y:50,opacity:0,stagger:.12,delay:.7,duration:.7,ease:'power4.out'})}
/* money */
var R=$('#mv'),md=function(){var x=Math.pow(10,3+R.value/100*4),d;x=x>=1e6?Math.round(x/1e5)*1e5:x>=1e4?Math.round(x/1e3)*1e3:Math.round(x/100)*100;$('.mvv').textContent=x.toLocaleString('en-US')+' views';d=x/1000*D.rpm;$('.mout b').textContent='$'+(d>=1000?Math.round(d/10)*10:Math.round(d)).toLocaleString('en-US')};R.addEventListener('input',md);md();
/* jar */
var cv=$('#jar');if(!cv)return;var x=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1),B=[],w0,h0,g=null,mxv=L[0]?L[0][2]:1;
function size(){w0=cv.clientWidth;h0=cv.clientHeight;cv.width=w0*dp;cv.height=h0*dp}size();addEventListener('resize',size);
var K=L.slice(0,36),area=K.reduce(function(a,c){return a+c[2]/mxv+.12},0),sc=Math.sqrt(w0*.72*h0*.42/area/Math.PI);sc=Math.min(sc,w0*.17);
K.forEach(function(c,i){var im=new Image();im.src=c[1];B.push({c:c,r:Math.max(17,sc*Math.sqrt(c[2]/mxv+.05)),x:w0*(.3+.4*((i*37)%10)/10),y:-60-i*70,vx:0,vy:0,a:0,im:im})});
function fr(){requestAnimationFrame(fr);var b=cv.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight||document.hidden||document.body.classList.contains('still'))return;var l=w0*.12,r=w0*.88,f=h0-16;
 for(var s=0;s<3;s++){B.forEach(function(p){if(p===g){return}p.vy+=.16;p.vx*=.996;p.vy*=.996;p.x+=p.vx;p.y+=p.vy;if(p.x<l+p.r){p.x=l+p.r;p.vx*=-.4}if(p.x>r-p.r){p.x=r-p.r;p.vx*=-.4}if(p.y>f-p.r){p.y=f-p.r;p.vy*=-.3;p.vx*=.96}p.a+=p.vx/p.r});
  for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){var p=B[i],q=B[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,o=p.r+q.r-d;if(o>0){dx/=d;dy/=d;var mp=p===g?0:q.r*q.r,mq=q===g?0:p.r*p.r,M=mp+mq||1;p.x-=dx*o*mp/M;p.y-=dy*o*mp/M;q.x+=dx*o*mq/M;q.y+=dy*o*mq/M;var rv=(q.vx-p.vx)*dx+(q.vy-p.vy)*dy;if(rv<0){rv*=-1.15;p.vx-=dx*rv*mp/M;p.vy-=dy*rv*mp/M;q.vx+=dx*rv*mq/M;q.vy+=dy*rv*mq/M}}}}
 x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w0,h0);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.roundRect(l-8,h0*.1,r-l+16,h0*.9-6,[10,10,46,46]);x.fill();
 B.forEach(function(p){x.save();x.translate(p.x,p.y);x.rotate(p.a);x.beginPath();x.arc(0,0,p.r,0,7);x.fillStyle='#6A26FF';x.fill();x.clip();if(p.im.naturalWidth)x.drawImage(p.im,-p.r,-p.r,p.r*2,p.r*2);x.restore();x.beginPath();x.arc(p.x,p.y,p.r-1.5,0,7);x.lineWidth=p.c[4]<=60?5:3;x.strokeStyle=p.c[4]<=60?'#6A26FF':'#fff';x.stroke()});
 x.strokeStyle='#170B3B';x.lineWidth=7;x.beginPath();x.roundRect(l-8,h0*.1,r-l+16,h0*.9-6,[10,10,46,46]);x.stroke();x.fillStyle='#170B3B';x.beginPath();x.roundRect(l-20,h0*.075,r-l+40,20,8);x.fill()}fr();
var lp;function pt(e){var b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
cv.addEventListener('pointerdown',function(e){var q=pt(e);g=B.filter(function(p){return Math.hypot(p.x-q[0],p.y-q[1])<p.r+5})[0]||null;lp=q;if(g){cv.setPointerCapture(e.pointerId);$('#jsel').textContent=g.c[0]+': '+nf(g.c[2])+' views a month, '+nf(g.c[3])+' subscribers, '+(g.c[4]<730?g.c[4]+' days old.':Math.round(g.c[4]/365)+' years old.')}});
cv.addEventListener('pointermove',function(e){if(!g)return;var q=pt(e);g.vx=(q[0]-lp[0])*.45;g.vy=(q[1]-lp[1])*.45;g.x=q[0];g.y=q[1];lp=q});['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(){g=null})});
window.tsJar=function(){return{n:B.length,settled:B.every(function(p){return p.y>0&&p.y<h0&&p.x>0&&p.x<w0}),b:B.map(function(p){return[p.x,p.y,p.r]})}};
})();
