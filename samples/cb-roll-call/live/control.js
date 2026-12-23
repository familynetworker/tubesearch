/* Trucks CB Sales roll call: the control panel. */
(function(){
var S=TCB.load(), E=TCB.esc, $=function(i){return document.getElementById(i);};
var STARTER=[
  {name:'Cobra 25 LTD Classic',price:'$129.99',url:'https://truckscbsales.com/cb-radio-products/cobra-25-ltd-classic',img:'https://content.app-sources.com/s/02901501600098512/uploads/wm-batch-2/cobra-25-ltd-classic__01-mxv5vwpvfxq1.jpg?format=webp'},
  {name:'Stryker SR-94HPC',price:'$139.99',url:'https://truckscbsales.com/cb-radio-products/stryker-sr-94hpc',img:'https://content.app-sources.com/s/02901501600098512/uploads/Images/SR94HPC-7319707.jpg?format=webp'},
  {name:'President Johnson II',price:'$149.00',url:'https://truckscbsales.com/cb-radio-products/president-johnson-ii',img:'https://content.app-sources.com/s/02901501600098512/uploads/President_CB/president-johnson-ii-8800270.jpg?format=webp'},
  {name:'Radioddity CB-900 PRO',price:'$129.99',url:'https://truckscbsales.com/cb-radio-products/radioddity-cb-900-pro',img:'https://content.app-sources.com/s/02901501600098512/uploads/Anytone_/01-01_7c30bf3f-e954-4985-817c-7c9ff79243c3-3974989.webp?format=webp'}];
if(!S.products || !S.products.length) S.products=STARTER.slice();
var SHOUTS=['Welcome to the roll call!','Thanks for checking in!','Happy birthday ___!','Welcome first-timers!','Big 10-4 to all the truckers out there!','Shop the deals at truckscbsales.com'];
var pw=localStorage.getItem('tcbPW')||'', link=null, curScene='';

/* ---------- OBS link ---------- */
function connect(){
  if(link) link.stop();
  link=TCB.obs({pw:pw, subs:4, onStatus:function(t,ok){var s=$('st');s.textContent=ok?'Connected to OBS':t;s.className='pill'+(ok?' ok':'');},
    onReady:function(api){ push(); api.req('GetCurrentProgramScene').then(function(r){ if(r){ curScene=r.currentProgramSceneName||r.sceneName||''; paintScene(); } }); },
    onEvent:function(type,d){ if(type==='CurrentProgramSceneChanged'){ curScene=d.sceneName; paintScene(); } }});
}
if(/[?&]demo=1/.test(location.search)){ window.TCB_NO_OBS=true; window.TCB_NO_FOCUS=true; $('st').textContent='Live demo (no OBS needed)'; $('st').className='pill ok'; }
if(!window.TCB_NO_OBS) connect();
function push(){ if(link) link.send('BroadcastCustomEvent',{eventData:{tcb:S}}); }
function commit(msg,bad){ S=TCB.save(S); push(); paint(); if(msg) toast(msg,bad); }
function toast(t,bad){var x=$('toast');x.textContent=t;x.className='toast show'+(bad?' bad':'');clearTimeout(x._t);x._t=setTimeout(function(){x.className='toast';},1800);}
function now(){ return Date.now(); }

/* ---------- scenes ---------- */
var SCN={start:'Starting soon',live:'Roll call',brb:'Be right back',night:'Goodnight'};
function scene(k){
  S.view=k; commit();
  var name=(S.scenes||{})[k];
  if(link && link.ok()){
    link.req('SetCurrentProgramScene',{sceneName:name}).then(function(r){ if(r===null) toast('OBS has no scene called "'+name+'". Check the names in Settings.',true); else toast(SCN[k]+' is on'); });
  } else toast(SCN[k]+' is on'+(window.TCB_NO_OBS?'':' (OBS is not connected)'));
}
function paintScene(){
  var sc=S.scenes||{}, on=null; for(var k in sc) if(sc[k]===curScene) on=k;
  if(!curScene) on=S.view||null;
  [].forEach.call(document.querySelectorAll('[data-sc]'),function(b){ b.classList.toggle('on',b.dataset.sc===on); });
  $('scNow').textContent='Scene: '+(curScene||(S.view?SCN[S.view]:'?'));
}
$('scenes').onclick=function(e){ var b=e.target.closest('[data-sc]'); if(b) scene(b.dataset.sc); };

/* ---------- caller memory ---------- */
function hist(){ try{return JSON.parse(localStorage.getItem('tcbHist')||'{}')||{};}catch(e){return {};} }
function saveHist(h){ localStorage.setItem('tcbHist',JSON.stringify(h)); paintMem(); }
function keyOf(h,n){ return String(h||n||'').trim().toLowerCase(); }
function today(){ var p=TCB.partsIn(S.tz,new Date()); return p.y+'-'+('0'+p.mo).slice(-2)+'-'+('0'+p.d).slice(-2); }
function dnum(d){ var a=d.split('-'); return Date.UTC(+a[0],+a[1]-1,+a[2])/864e5; }
function streak(dates,d){ // weeks in a row ending today (a day early or late still counts)
  var set=dates.map(dnum), t=dnum(d), n=1;
  while(set.some(function(x){ var g=t-7*n-x; return g>=-1 && g<=1; })) n++;
  return n;
}
function memoFor(h,n){
  var k=keyOf(h,n); if(!k) return null; var e=hist()[k];
  if(!e) return {first:true};
  var dates=e.dates.filter(function(x){return x!==today();});
  if(!dates.length) return {first:true, again:true};
  return {e:e, visits:dates.length, streak:streak(dates,today())};
}
function paintMemo(){
  var m=memoFor($('h').value,$('n').value), d=$('memo');
  if(!m){ d.innerHTML=''; return; }
  if(m.first) d.innerHTML='<span class="f">★ New caller: they get a FIRST TIME CHECK-IN pop-up</span>';
  else if(m.streak>1) d.innerHTML='<span class="r">🔥 Regular: '+m.streak+' weeks in a row ('+m.visits+' check-ins before tonight)</span>';
  else d.innerHTML='<span class="b">👋 Welcome back: checked in '+m.visits+' time'+(m.visits===1?'':'s')+' before</span>';
}
function paintKnown(){
  var h=hist(), html='';
  Object.keys(h).sort().slice(0,500).forEach(function(k){ var e=h[k]; html+='<option value="'+E(e.h||e.n)+'">'+E((e.n?e.n+' · ':'')+(e.loc||''))+'</option>'; });
  $('known').innerHTML=html;
}
function paintMem(){ var n=Object.keys(hist()).length; $('memCount').textContent='Remembering '+n+' caller'+(n===1?'':'s')+' from past roll calls. Memory is saved on this computer.'; paintKnown(); }
$('h').addEventListener('input',function(){
  var e=hist()[keyOf(this.value)];
  if(e){ if(!$('n').value) $('n').value=e.n||''; if(!$('l').value) $('l').value=e.loc||''; }
  paintMemo();
});
$('n').addEventListener('input',paintMemo);

/* ---------- check-ins ---------- */
function add(){
  var n=$('n').value.trim(), h=$('h').value.trim(), l=$('l').value.trim();
  if(!n && !h){ $('n').focus(); return; }
  var m=memoFor(h,n), tag=null;
  if(m && m.first) tag='first'; else if(m && m.streak>1) tag=m.streak;
  var k=keyOf(h,n), H=hist(), d=today();
  H[k]=H[k]||{dates:[]}; H[k].n=n||H[k].n; H[k].h=h||H[k].h; H[k].loc=l||H[k].loc; if(H[k].dates.indexOf(d)<0) H[k].dates.push(d);
  saveHist(H);
  S.checkins=S.checkins||[];
  S.checkins.push({id:now()+'-'+Math.floor(Math.random()*1e4), n:n, h:h, loc:l, t:now(), tag:tag, k:k});
  $('n').value='';$('h').value='';$('l').value='';$('paste').value='';$('memo').innerHTML='';$('n').focus();
  commit('10-4! '+(h||n)+' is on the board'+(tag==='first'?' (first time!)':''));
}
function unremember(c){ // taking a check-in back also takes back tonight's visit
  var k=c.k||keyOf(c.h,c.n), H=hist(), e=H[k]; if(!e) return;
  if((S.checkins||[]).some(function(x){return x!==c && (x.k||keyOf(x.h,x.n))===k;})) return;
  var d=today(); e.dates=e.dates.filter(function(x){return x!==d;}); if(!e.dates.length) delete H[k]; saveHist(H);
}
$('add').onclick=add;
['n','h','l'].forEach(function(id){ $(id).addEventListener('keydown',function(e){ if(e.key==='Enter') add(); }); });
$('paste').addEventListener('input',function(){
  var t=this.value.replace(/^\s*(checking in|check in|checkin|checked in)\s*/i,'').replace(/[.!]+$/,'').trim();
  if(!t) return;
  var parts, n='', h='', l='', m=t.match(/\b\d[\w-]*\b/);
  if(m){ n=m[0]; t=t.replace(m[0],'').replace(/^[\s,]+/,''); }
  parts=t.split(/\s*,\s*/);
  if(parts.length>=2){ h=parts[0]; l=parts.slice(1).join(', '); } else { var w=t.split(/\s+/); h=w.shift()||''; l=w.join(' '); }
  $('n').value=n; $('h').value=h; $('l').value=l; paintMemo();
});
$('paste').addEventListener('keydown',function(e){ if(e.key==='Enter') add(); });
$('list').onclick=function(e){
  var b=e.target.closest('button'); if(!b) return;
  var id=b.closest('.it').dataset.id, cs=S.checkins, c=cs.filter(function(x){return x.id===id;})[0]; if(!c) return;
  var a=b.dataset.a;
  if(a==='mic'){ S.mic=(S.mic&&S.mic.id===id)?null:{id:id,at:now()}; commit(S.mic?(c.h||c.n)+' is on the mic':'Off the mic'); }
  if(a==='spot'){ S.spot={id:id,at:now()}; commit('Showing '+(c.h||c.n)+' again'); }
  if(a==='del'){ unremember(c); S.checkins=cs.filter(function(x){return x.id!==id;}); if(S.mic&&S.mic.id===id) S.mic=null; commit('Removed'); }
  if(a==='edit'){
    var n=prompt('Number',c.n); if(n===null) return; var h=prompt('Handle',c.h); if(h===null) return; var l=prompt('Location',c.loc); if(l===null) return;
    c.n=n.trim(); c.h=h.trim(); c.loc=l.trim(); commit('Updated');
  }
};
$('undo').onclick=function(){ if(!(S.checkins||[]).length) return; var c=S.checkins.pop(); unremember(c); if(S.mic&&S.mic.id===c.id) S.mic=null; commit('Took back '+(c.h||c.n)); };
$('micOff').onclick=function(){ S.mic=null; commit('Off the mic'); };
setInterval(function(){
  if(!S.mic){ $('micT').textContent=''; return; }
  var s=Math.max(0,Math.floor((now()-S.mic.at)/1000)); $('micT').textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);
},500);

/* ---------- sounds ---------- */
var SOUNDS=window.TCB_SOUNDS||[], FAV=['roger','airhorn','truckhorn','applause','bigcheer','rimshot','ding','squelch','drumroll'], FKEYS='QWERTYUIO';
var CATS=[['fav','★ Favorites'],['radio','Radio'],['road','Road & trucks'],['crowd','Crowd'],['hype','Hype'],['money','Money'],['funny','Funny'],['bells','Bells'],['all','All '+SOUNDS.length]], scat='fav';
function sById(id){ return SOUNDS.filter(function(x){return x.id===id;})[0]; }
function paintSounds(){
  $('stabs').innerHTML=CATS.map(function(c){return '<button data-cat="'+c[0]+'"'+(c[0]===scat?' class="on"':'')+'>'+E(c[1])+'</button>';}).join('');
  var q=$('sfind').value.trim().toLowerCase(), list;
  if(q) list=SOUNDS.filter(function(x){return (x.n+' '+x.c+' '+x.id).toLowerCase().indexOf(q)>=0;});
  else if(scat==='fav') list=FAV.map(sById).filter(Boolean);
  else if(scat==='all') list=SOUNDS; else list=SOUNDS.filter(function(x){return x.c===scat;});
  $('sb').innerHTML=list.map(function(x){ var k=FAV.indexOf(x.id); return '<button data-fx="'+x.id+'"><span>'+x.i+'</span>'+E(x.n)+(k>=0?'<kbd>'+FKEYS[k]+'</kbd>':'')+'</button>'; }).join('')||'<div class="hint">No sound matches that.</div>';
}
$('stabs').onclick=function(e){ var b=e.target.closest('[data-cat]'); if(!b) return; scat=b.dataset.cat; $('sfind').value=''; paintSounds(); };
$('sfind').addEventListener('input',paintSounds);
function fx(name){ S.fx={name:name,at:now()}; commit(); var b=document.querySelector('[data-fx="'+name+'"]'); if(b){ b.classList.add('hit'); setTimeout(function(){b.classList.remove('hit');},300); } }
$('sb').onclick=function(e){ var b=e.target.closest('[data-fx]'); if(b) fx(b.dataset.fx); };
paintSounds();

/* ---------- shout-outs ---------- */
$('shoutChips').innerHTML=SHOUTS.map(function(t){return '<button>'+E(t)+'</button>';}).join('');
$('shoutChips').onclick=function(e){ var b=e.target.closest('button'); if(!b) return; $('shoutT').value=b.textContent; var i=b.textContent.indexOf('___'); $('shoutT').focus(); if(i>=0) $('shoutT').setSelectionRange(i,i+3); };
function shout(){ var t=$('shoutT').value.trim(); if(!t) return $('shoutT').focus(); S.shout={text:t,at:now()}; $('shoutT').value=''; commit('Shout-out sent'); }
$('shoutGo').onclick=shout; $('shoutT').addEventListener('keydown',function(e){ if(e.key==='Enter') shout(); });

/* ---------- products ---------- */
var prodT=null;
function paintProds(){
  $('prods').innerHTML=(S.products||[]).map(function(p,i){
    var on=S.prod&&S.prod.name===p.name;
    return '<div class="pc'+(on?' on':'')+'" data-i="'+i+'"><div class="pim">'+(p.img?'<img src="'+E(p.img)+'" alt="">':'')+'</div><b>'+E(p.name)+'</b><i>'+E(p.price||'')+'</i><div class="row"><button data-a="show">'+(on?'On screen':'Show')+'</button><button data-a="del" class="danger" title="Remove">✕</button></div></div>';
  }).join('');
}
$('prods').onclick=function(e){
  var b=e.target.closest('button'); if(!b) return; var i=+b.closest('.pc').dataset.i, p=S.products[i];
  if(b.dataset.a==='show'){ S.prod={name:p.name,price:p.price,url:p.url,img:p.img,at:now()}; commit(p.name+' is on screen');
    clearTimeout(prodT); if($('prodAuto').checked) prodT=setTimeout(function(){ if(S.prod&&S.prod.name===p.name){ S.prod=null; commit(); } },30000); }
  if(b.dataset.a==='del'){ if(!confirm('Remove '+p.name+' from the list?')) return; S.products.splice(i,1); commit('Removed'); }
};
$('prodHide').onclick=function(){ S.prod=null; commit('Product hidden'); };
$('prodAuto').checked=localStorage.getItem('tcbProdAuto')==='1';
$('prodAuto').onchange=function(){ localStorage.setItem('tcbProdAuto',this.checked?'1':'0'); };
$('pAdd').onclick=function(){
  var p={name:$('pName').value.trim(),price:$('pPrice').value.trim(),url:$('pUrl').value.trim(),img:$('pImg').value.trim()};
  if(!p.name) return $('pName').focus();
  S.products.push(p); ['pName','pPrice','pUrl','pImg'].forEach(function(x){$(x).value='';}); commit('Added '+p.name);
};

/* ---------- giveaway ---------- */
var winT=null;
function spin(){
  var cs=(S.checkins||[]).filter(function(c){ return !$('wFirst').checked || c.tag==='first'; });
  if(cs.length<2){ toast('Need at least 2 callers on the board for the wheel',true); return; }
  var win=Math.floor(Math.random()*cs.length), c=cs[win];
  S.wheel={at:now(), names:cs.map(function(x){return x.h||x.n;}), win:win, c:{loc:c.loc,n:c.n}};
  commit(); $('winner').textContent='Spinning... the winner shows on screen in about 7 seconds.';
  clearTimeout(winT); winT=setTimeout(function(){ $('winner').innerHTML='🏆 Winner: <b>'+E(c.h||c.n)+'</b> '+E(c.loc||''); },7200);
}
$('spin').onclick=spin;
$('wheelOff').onclick=function(){ S.wheel=null; commit('Wheel closed'); };

/* ---------- after the show ---------- */
$('credits').onclick=function(){ scene('night'); };
$('fbCopy').onclick=function(){
  var T=TCB.tally(S), cs=S.checkins||[], first=cs.filter(function(c){return c.tag==='first';}).length, dn=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][S.day];
  var t='📻 What a '+dn+' Night Roll Call on Channel '+S.ch+'! 📻\n\n'+cs.length+' stations checked in'+(T.nStates?' from '+T.nStates+' state'+(T.nStates===1?'':'s'):'')+(T.nDx?' plus DX from '+Object.keys(T.dx).join(', '):'')+'.'
    +(T.far?'\nFarthest station: '+(T.far.c.h||T.far.c.n)+' in '+T.far.g.name+(T.far.mi?' (about '+T.far.mi.toLocaleString()+' miles)':'')+'!':'')
    +(first?'\nWelcome to our '+first+' first-timer'+(first===1?'':'s')+'!':'')
    +'\n\nThanks for checking in:\n'+cs.map(function(c){return '• '+[c.n,c.h].filter(Boolean).join(' ')+(c.loc?' ('+c.loc+')':'');}).join('\n')
    +'\n\nSee you next '+dn+' at '+((+S.hour)%12||12)+':'+('0'+S.min).slice(-2)+(+S.hour<12?' AM ':' PM ')+S.tzName+' on Channel '+S.ch+'. 73s!\n🛒 truckscbsales.com';
  copy(t,'Facebook post copied. Paste it into Facebook.');
};
$('listCopy').onclick=function(){ copy((S.checkins||[]).map(function(c){return [c.n,c.h,c.loc].join('\t');}).join('\n'),'List copied'); };
$('csv').onclick=function(){
  var rows=[['Time','Number','Handle','Location','First time','Weeks in a row']].concat((S.checkins||[]).map(function(c){ var d=new Date(c.t); return [d.toLocaleTimeString(),c.n,c.h,c.loc,c.tag==='first'?'yes':'',c.tag>1?c.tag:'']; }));
  var csv=rows.map(function(r){return r.map(function(v){ v=String(v==null?'':v); if(/^[=+\-@]/.test(v)) v="'"+v; return '"'+v.replace(/"/g,'""')+'"';}).join(',');}).join('\r\n');
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='roll-call-'+today()+'.csv'; document.body.appendChild(a); a.click(); a.remove();
  toast('Spreadsheet saved to your Downloads');
};
function copy(t,msg){ (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast(msg);},function(){ var ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');}catch(e){} ta.remove(); toast(msg); }); }
window.tcbFbText=function(){ var x=null; var orig=copy; copy=function(t){x=t;}; $('fbCopy').onclick(); copy=orig; return x; };
var sure=0;
$('clear').onclick=function(){
  var b=this;
  if(!sure){ sure=1; b.classList.add('sure'); b.textContent='Tap again to clear everyone'; setTimeout(function(){sure=0;b.classList.remove('sure');b.textContent='Clear the board for a new night';},3500); return; }
  sure=0; S.checkins=[]; S.spot=null; S.mic=null; S.wheel=null; S.prod=null; b.classList.remove('sure'); b.textContent='Clear the board for a new night'; commit('Board cleared. Have a good roll call!');
};

/* ---------- memory backup ---------- */
$('memExport').onclick=function(){ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(hist(),null,1)],{type:'application/json'})); a.download='roll-call-memory-'+today()+'.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Memory backup saved to your Downloads'); };
$('memImport').onclick=function(){ $('memFile').click(); };
$('memFile').onchange=function(){ var f=this.files[0]; if(!f) return; f.text().then(function(t){ try{ var h=JSON.parse(t), H=hist(); for(var k in h){ if(!h[k]||!h[k].dates) continue; if(!H[k]) H[k]=h[k]; else { h[k].dates.forEach(function(d){ if(H[k].dates.indexOf(d)<0) H[k].dates.push(d); }); } } saveHist(H); toast('Backup loaded'); }catch(e){ toast('That file is not a memory backup',true); } }); };
var fsure=0;
$('memForget').onclick=function(){ var b=this; if(!fsure){ fsure=1; b.classList.add('sure'); b.textContent='Tap again to forget everyone'; setTimeout(function(){fsure=0;b.classList.remove('sure');b.textContent='Forget everyone';},3500); return; } fsure=0; localStorage.removeItem('tcbHist'); paintMem(); b.classList.remove('sure'); b.textContent='Forget everyone'; toast('Memory cleared'); };

/* ---------- settings ---------- */
function fill(){
  $('ch').value=S.ch; $('mhz').value=S.mhz; $('mode').value=S.mode; $('day').value=S.day; $('base').value=S.base||'KY';
  $('time').value=('0'+S.hour).slice(-2)+':'+('0'+S.min).slice(-2);
  $('tz').value=S.tz+'|'+S.tzName; $('title').value=S.title; $('ticker').value=S.ticker; $('input').value=S.input; $('micInput').value=S.micInput||'';
  $('beep').checked=!!S.beep; $('ckSound').checked=S.ckSound!==false; $('deck').checked=!!S.deck; $('side').value=S.side||'auto'; $('tci').value=S.tci||''; $('pw').value=pw;
  var sc=S.scenes||{}; $('scStart').value=sc.start||''; $('scLive').value=sc.live||''; $('scBrb').value=sc.brb||''; $('scNight').value=sc.night||'';
}
$('saveset').onclick=function(){
  S.ch=$('ch').value.trim(); S.mhz=$('mhz').value.trim(); S.mode=$('mode').value; S.day=+$('day').value; S.base=$('base').value.trim()||'KY';
  var tm=($('time').value||'20:00').split(':'); S.hour=+tm[0]; S.min=+tm[1];
  var tz=$('tz').value.split('|'); S.tz=tz[0]; S.tzName=tz[1];
  S.title=$('title').value.trim()||'SATURDAY NIGHT ROLL CALL'; S.ticker=$('ticker').value.trim(); S.input=$('input').value.trim(); S.micInput=$('micInput').value.trim();
  S.beep=$('beep').checked; S.ckSound=$('ckSound').checked; S.deck=$('deck').checked; S.side=$('side').value; S.tci=$('tci').value.trim();
  S.scenes={start:$('scStart').value.trim()||'Starting Soon',live:$('scLive').value.trim()||'Roll Call',brb:$('scBrb').value.trim()||'Be Right Back',night:$('scNight').value.trim()||'Goodnight'};
  var np=$('pw').value; if(np!==pw){ pw=np; localStorage.setItem('tcbPW',pw); connect(); }
  commit('Settings saved');
};

/* ---------- painting ---------- */
function paint(){
  var cs=S.checkins||[], T=TCB.tally(S);
  $('tC').textContent=cs.length; $('tS').textContent=T.nStates+(T.nDx?' +'+T.nDx:''); $('tF').textContent=cs.filter(function(c){return c.tag==='first';}).length;
  $('tFar').textContent=T.far?((T.far.c.h||T.far.c.n)+' · '+T.far.g.name+(T.far.mi?' · ~'+T.far.mi.toLocaleString()+' mi':' (home state)')):'-';
  $('list').innerHTML=cs.length?cs.slice().reverse().map(function(c,i){
    var tg=c.tag==='first'?'<span class="tg">FIRST TIME</span>':(c.tag>1?'<span class="tg">🔥 '+c.tag+' WEEKS</span>':'');
    var onMic=S.mic&&S.mic.id===c.id;
    return '<div class="it'+(onMic?' mic':'')+'" data-id="'+c.id+'"><span class="i">'+(cs.length-i)+'</span><span class="n">'+E(c.n)+'</span><span><div class="h">'+E(c.h)+tg+'</div><div class="l">'+E(c.loc)+'</div></span><span class="b"><button data-a="mic" class="m" title="On the mic">🎙</button><button data-a="spot" title="Show them big again">Again</button><button data-a="edit">Edit</button><button data-a="del" class="danger" title="Remove">✕</button></span></div>';
  }).join(''):'<div class="hint">Nobody yet. The first check-in goes here.</div>';
  var mc=S.mic&&cs.filter(function(c){return c.id===S.mic.id;})[0];
  $('micCard').classList.toggle('on',!!mc); $('micWho').textContent=mc?((mc.n?mc.n+' · ':'')+(mc.h||'')+(mc.loc?' · '+mc.loc:'')):'Nobody on the mic';
  paintProds(); paintScene();
}

/* ---------- keyboard ---------- */
var FXK={}; FAV.forEach(function(id,i){ FXK[FKEYS[i].toLowerCase()]=id; });
document.addEventListener('keydown',function(e){
  var tag=(e.target.tagName||'').toLowerCase();
  if(e.key==='Escape' && (tag==='input'||tag==='textarea')){ e.target.blur(); return; }
  if(tag==='input'||tag==='textarea'||tag==='select'||e.ctrlKey||e.metaKey||e.altKey) return;
  var k=e.key.toLowerCase();
  if(k>='1'&&k<='4'){ scene(['start','live','brb','night'][+k-1]); e.preventDefault(); }
  else if(FXK[k]){ fx(FXK[k]); e.preventDefault(); }
  else if(k==='n'){ $('n').focus(); e.preventDefault(); }
  else if(k==='m'){ S.mic=null; commit('Off the mic'); }
  else if(k==='s'){ $('shoutT').focus(); e.preventDefault(); }
  else if(k==='p'){ S.prod=null; commit('Product hidden'); }
  else if(k==='g'){ spin(); }
});

window.addEventListener('storage',function(e){ if(e.key===TCB.KEY){ S=TCB.load(); paint(); } });
fill(); paint(); paintMem(); TCB.save(S); if(!window.TCB_NO_FOCUS) $('n').focus();
window.tcbCtl={state:function(){return S;},hist:hist};
})();
