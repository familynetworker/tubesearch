/* Trucks CB Sales roll call: things the control page can make happen on screen.
   On the mic banner, shout-outs, product card, giveaway wheel, sound board, check-in map. */
(function () {
  var css = `
#micBar{position:absolute;left:58px;top:640px;z-index:8;display:flex;align-items:center;gap:18px;padding:10px 26px 6px 14px;border-radius:16px;
  background:linear-gradient(90deg,rgba(150,10,24,.96),rgba(40,6,14,.94));border:3px solid #ff5560;box-shadow:0 0 34px rgba(255,43,58,.7);
  transform:translateX(-130%);transition:transform .7s cubic-bezier(.2,1.3,.4,1);font-family:Teko,sans-serif;max-width:1220px}
#micBar.on{transform:none}
#micBar .mi{width:62px;height:62px;border-radius:50%;background:#ff2b3a;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 0 rgba(255,43,58,.8);animation:micp 1.2s infinite}
@keyframes micp{70%{box-shadow:0 0 0 22px rgba(255,43,58,0)}100%{box-shadow:0 0 0 0 rgba(255,43,58,0)}}
#micBar .mi svg{width:34px;height:34px}
#micBar .ml{font-family:Bungee;font-size:18px;color:#ffd0d4;letter-spacing:3px;line-height:1}
#micBar .mn{font-family:D7;font-size:40px;color:#ffc23d;text-shadow:0 0 14px rgba(255,194,61,.8)}
#micBar .mh{font-family:Bungee;font-size:42px;line-height:1;white-space:nowrap}
#micBar .mloc{font-size:34px;color:#ffd7a8;white-space:nowrap}
#micBar .mt{font-family:D7;font-size:32px;color:#fff;margin-left:10px;padding:4px 12px;border-radius:10px;background:rgba(0,0,0,.45)}
#shout{position:absolute;left:0;top:470px;width:100%;height:120px;z-index:18;pointer-events:none;overflow:hidden;display:none}
#shout.go{display:block}
#shout .sb{position:absolute;top:10px;left:100%;white-space:nowrap;display:flex;align-items:center;gap:22px;padding:14px 46px 8px;border-radius:60px;
  background:linear-gradient(90deg,#ff2e9a,#ff8a2a,#ffc23d);box-shadow:0 10px 50px rgba(255,80,120,.7),inset 0 3px 0 rgba(255,255,255,.5);
  font-family:Bungee;font-size:52px;color:#fff;text-shadow:0 4px 0 rgba(90,20,10,.6)}
#shout .sb i{font-style:normal;font-family:Caveat;font-size:52px;color:#2a0b3a;text-shadow:none}
#prod{position:absolute;left:58px;top:290px;width:600px;height:330px;z-index:9;border-radius:22px;padding:6px;
  background:linear-gradient(145deg,#fff2c2,#ffc23d 30%,#b0560f 60%,#ffd36a);box-shadow:0 20px 60px rgba(0,0,0,.7),0 0 40px rgba(255,194,61,.5);
  transform:translateX(-120%) rotate(-4deg);transition:transform .8s cubic-bezier(.2,1.3,.4,1)}
#prod.on{transform:none}
#prod .pi{width:100%;height:100%;border-radius:17px;background:radial-gradient(ellipse at 30% 0%,#24408f,#060a1e 70%);display:grid;grid-template-columns:250px 1fr;gap:16px;padding:16px;position:relative;overflow:hidden}
#prod .rib{position:absolute;top:18px;right:-50px;transform:rotate(35deg);background:#ff2b3a;padding:6px 60px 2px;font-family:Bungee;font-size:18px;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#prod .pim{background:#fff;border-radius:14px;display:flex;align-items:center;justify-content:center;overflow:hidden}
#prod .pim img{max-width:92%;max-height:92%;object-fit:contain}
#prod .pk{font-family:Bungee;font-size:18px;letter-spacing:3px;color:#ffc23d}
#prod .pn{font-family:Bungee;font-size:30px;line-height:1.05;margin-top:6px}
#prod .pp{font-family:Bungee;font-size:52px;color:#ffc23d;text-shadow:0 0 18px rgba(255,194,61,.7);margin-top:6px}
#prod .pq{display:flex;align-items:center;gap:12px;margin-top:8px}
#prod .pq canvas{width:96px;height:96px;background:#fff;border-radius:8px;padding:5px}
#prod .pq span{font-size:24px;line-height:1.05;color:#c9d6ff}
#wheelOv{position:absolute;inset:0;z-index:25;display:none;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(10,6,30,.75),rgba(0,0,0,.88))}
#wheelOv.on{display:flex}
#wheelOv .wt{position:absolute;top:60px;left:0;right:0;text-align:center;font-family:Bungee;font-size:64px;background:linear-gradient(180deg,#fff6d8,#ffc23d,#ff8a2a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #5a1c0a)}
#wheelOv canvas{width:780px;height:780px;margin-top:70px;filter:drop-shadow(0 20px 50px rgba(0,0,0,.8))}
#wheelOv .wp{position:absolute;top:168px;left:50%;margin-left:-28px;width:56px;height:70px;background:#ff2b3a;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 12px #ff2b3a)}
#wheelOv .ww{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(0);text-align:center;border-radius:28px;padding:8px;background:linear-gradient(145deg,#fff2c2,#ffc23d 30%,#b0560f 60%,#ffd36a);transition:transform .7s cubic-bezier(.2,1.5,.4,1)}
#wheelOv .ww.on{transform:translate(-50%,-50%) scale(1)}
#wheelOv .ww div{border-radius:22px;background:radial-gradient(ellipse at 50% 0%,#24408f,#060a1e 70%);padding:24px 60px 30px}
#wheelOv .ww b{display:block;font-family:Bungee;font-size:40px;color:#ffc23d;letter-spacing:4px}
#wheelOv .ww span{display:block;font-family:Bungee;font-size:84px;line-height:1.05}
#wheelOv .ww em{display:block;font-style:normal;font-size:46px;color:#7fb0ff}
#mapP{position:absolute;left:1330px;top:166px;width:550px;height:316px;animation-delay:.35s}
#mapP .mh{display:flex;justify-content:space-between;align-items:center;padding:10px 16px 0}
#mapP .mh b{font-family:Bungee;font-size:20px;background:linear-gradient(180deg,#fff,#9aa6c0);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:2px}
#mapP .mh span{font-family:D7;font-size:22px;color:#39ff7a;text-shadow:0 0 10px #39ff7a}
#mapP canvas{display:block;margin:4px auto 0}
#mapP .mf{display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:24px;line-height:1}
#mapP .mf .cnt2{font-family:Bungee;font-size:18px;color:#ffc23d}
#mapP .mf .far{color:#7fb0ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:330px;text-align:right}
#fxc{position:absolute;inset:0;z-index:30;pointer-events:none}
.flipper{transition:transform .7s cubic-bezier(.4,0,.2,1),opacity .7s;backface-visibility:hidden}
.fliphide{transform:perspective(1400px) rotateY(-90deg) scale(.92)!important;opacity:0;pointer-events:none}
#mapP.fliphide{transform:perspective(1400px) rotateY(90deg) scale(.92)!important}
`;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); var n = d.firstChild; document.body.appendChild(n); return n; }
  var E = function (t) { return TCB.esc(t); };

  var mic = el('<div id="micBar"><div class="mi"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg></div><div><div class="ml">ON THE MIC</div><div style="display:flex;align-items:baseline;gap:14px"><span class="mn"></span><span class="mh"></span><span class="mloc"></span></div></div><span class="mt">0:00</span></div>');
  var shout = el('<div id="shout"><div class="sb"></div></div>');
  var prod = el('<div id="prod"><div class="pi"><div class="rib">TONIGHT\'S DEAL</div><div class="pim"><img alt=""></div><div><div class="pk">TRUCKS CB SALES</div><div class="pn"></div><div class="pp"></div><div class="pq"><canvas width="160" height="160"></canvas><span>Scan to shop<br><b class="pu"></b></span></div></div></div></div>');
  var wheel = el('<div id="wheelOv"><div class="wt">GIVEAWAY TIME!</div><canvas width="780" height="780"></canvas><div class="wp"></div><div class="ww"><div><b>WE HAVE A WINNER!</b><span class="wn"></span><em class="wl"></em></div></div></div>');
  var fxc = el('<canvas id="fxc" width="1920" height="1080"></canvas>');

  /* ---------- sounds ---------- */
  var AC = null, files = {};
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function file(n, vol) {
    if (!/^[a-z0-9]+$/.test(n)) return;
    var a = files[n]; if (!a) { a = files[n] = new Audio('sfx/' + n + '.mp3'); }
    try { var b = a.cloneNode(); b.volume = vol == null ? 0.8 : vol; b.play().catch(function () {}); } catch (e) {}
  }
  function tone(type, f, t0, dur, vol, f2) {
    var c = ac(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0); if (f2) o.frequency.linearRampToValueAtTime(f2, c.currentTime + t0 + dur);
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    g.gain.setValueAtTime(0, c.currentTime + t0); g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + 0.03);
    g.gain.setValueAtTime(vol, c.currentTime + t0 + dur - 0.06); g.gain.linearRampToValueAtTime(0, c.currentTime + t0 + dur);
    o.connect(lp); lp.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, vol, hp) {
    var c = ac(); if (!c) return; var n = c.sampleRate * dur, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1000;
    s.buffer = b; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + t0);
  }
  var SYN = {
    airhorn: function () { [0, 0.55, 1.1].forEach(function (t, i) { tone('sawtooth', 466, t, i === 2 ? 0.9 : 0.42, 0.16); tone('sawtooth', 587, t, i === 2 ? 0.9 : 0.42, 0.12); tone('sawtooth', 698, t, i === 2 ? 0.9 : 0.42, 0.08); }); },
    truckhorn: function () { tone('sawtooth', 185, 0, 1.4, 0.2); tone('sawtooth', 233, 0, 1.4, 0.16); tone('square', 92, 0, 1.4, 0.06); },
    rimshot: function () { noise(0, 0.12, 0.6, 1500); tone('triangle', 180, 0, 0.12, 0.4, 90); noise(0.28, 0.1, 0.6, 1500); tone('triangle', 180, 0.28, 0.1, 0.4, 90); noise(0.55, 0.9, 0.35, 5000); },
  };
  function play(n) { if (SYN[n]) SYN[n](); else file(n); }
  window.tcbPlay = play;
  document.addEventListener('pointerdown', ac);

  /* ---------- confetti ---------- */
  var fg = fxc.getContext('2d'), parts = [];
  function confetti(x, y, n) { for (var i = 0; i < (n || 220); i++) { var a = Math.random() * 6.283, v = 5 + Math.random() * 18; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, l: 1, c: ['#ffc23d', '#ff8a2a', '#7fb0ff', '#ff2e9a', '#fff', '#39ff7a'][i % 6], s: 4 + Math.random() * 6, r: Math.random() * 6 }); } }
  (function loop() {
    fg.clearRect(0, 0, 1920, 1080);
    parts = parts.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.vx *= 0.99; p.l -= 0.007; p.r += 0.2;
      fg.save(); fg.globalAlpha = Math.max(0, p.l); fg.fillStyle = p.c; fg.translate(p.x, p.y); fg.rotate(p.r); fg.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fg.restore(); return p.l > 0 && p.y < 1200; });
    requestAnimationFrame(loop);
  })();

  /* ---------- on the mic ---------- */
  var micAt = 0;
  function showMic(m, S) {
    var c = m && (S.checkins || []).filter(function (x) { return x.id === m.id; })[0];
    if (!c) { mic.classList.remove('on'); micAt = 0; return; }
    mic.querySelector('.mn').textContent = c.n || '';
    mic.querySelector('.mh').textContent = c.h || '';
    mic.querySelector('.mloc').textContent = c.loc || '';
    micAt = m.at; mic.classList.add('on');
  }
  setInterval(function () { if (!micAt) return; var s = Math.max(0, Math.floor((Date.now() - micAt) / 1000)); mic.querySelector('.mt').textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, 250);

  /* ---------- shout-out ---------- */
  function showShout(t) {
    var sb = shout.querySelector('.sb'); sb.innerHTML = '<i>shout-out!</i> ' + E(t) + ' <i>★</i>';
    shout.classList.remove('go'); void shout.offsetWidth; shout.classList.add('go');
    var w = sb.offsetWidth + 1920;
    sb.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-w) + 'px)' }], { duration: Math.max(8000, w * 4.2), easing: 'linear' }).onfinish = function () { shout.classList.remove('go'); };
    file('sparkle', 0.6);
  }

  /* ---------- product card ---------- */
  var qrLoad = null;
  function qr(text, canvas) {
    if (!qrLoad) qrLoad = new Promise(function (res) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
    qrLoad.then(function () {
      var g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 160);
      if (!window.qrcode || !text) return;
      var q = qrcode(0, 'M'); q.addData(text); q.make(); var n = q.getModuleCount(), sz = 160 / n;
      g.fillStyle = '#000'; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(Math.floor(c * sz), Math.floor(r * sz), Math.ceil(sz), Math.ceil(sz));
    });
  }
  var prodKey = '';
  function showProd(p) {
    if (!p) { prod.classList.remove('on'); prodKey = ''; return; }
    var k = JSON.stringify(p); if (k === prodKey) return; prodKey = k;
    prod.querySelector('img').src = p.img || '';
    prod.querySelector('img').style.display = p.img ? '' : 'none';
    prod.querySelector('.pn').textContent = p.name || '';
    prod.querySelector('.pp').textContent = p.price || '';
    var url = p.url || 'https://truckscbsales.com';
    prod.querySelector('.pu').textContent = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 34);
    qr(url, prod.querySelector('canvas'));
    prod.classList.remove('on'); void prod.offsetWidth; prod.classList.add('on'); file('whoosh', 0.6);
  }

  /* ---------- giveaway wheel ---------- */
  var wcv = wheel.querySelector('canvas'), wg = wcv.getContext('2d'), COLS = ['#3f6fe0', '#ff8a2a', '#ff2e9a', '#24408f', '#ffc23d', '#8a5cff', '#c4101e', '#1f9e57'];
  function drawWheel(names, ang) {
    var R = 380, n = names.length; wg.clearRect(0, 0, 780, 780); wg.save(); wg.translate(390, 390); wg.rotate(ang);
    for (var i = 0; i < n; i++) {
      var a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832;
      wg.beginPath(); wg.moveTo(0, 0); wg.arc(0, 0, R, a0, a1); wg.closePath(); wg.fillStyle = COLS[i % COLS.length]; wg.fill();
      wg.strokeStyle = 'rgba(255,255,255,.6)'; wg.lineWidth = 3; wg.stroke();
      wg.save(); wg.rotate((a0 + a1) / 2); wg.fillStyle = '#fff'; wg.font = (n > 16 ? 22 : n > 10 ? 28 : 34) + 'px Bungee'; wg.textAlign = 'right'; wg.textBaseline = 'middle';
      wg.shadowColor = 'rgba(0,0,0,.6)'; wg.shadowBlur = 4; wg.fillText(String(names[i]).slice(0, 16), R - 24, 2); wg.restore();
    }
    wg.restore();
    wg.beginPath(); wg.arc(390, 390, R, 0, 6.2832); wg.lineWidth = 14; wg.strokeStyle = '#ffc23d'; wg.stroke();
    wg.beginPath(); wg.arc(390, 390, 64, 0, 6.2832); wg.fillStyle = '#0b1440'; wg.fill(); wg.lineWidth = 8; wg.strokeStyle = '#ffc23d'; wg.stroke();
    wg.fillStyle = '#ffc23d'; wg.font = '30px Bungee'; wg.textAlign = 'center'; wg.textBaseline = 'middle'; wg.fillText('CB', 390, 392);
  }
  var wheelTimer = null;
  function spin(w) {
    var names = w.names || []; if (!names.length) return;
    clearTimeout(wheelTimer); wheel.classList.add('on'); wheel.querySelector('.ww').classList.remove('on');
    var n = names.length, seg = 6.2832 / n, idx = w.win;
    // pointer is at the top (-90deg); land the middle of the winner's slice there
    var target = -Math.PI / 2 - (idx + 0.5) * seg + (Math.random() - 0.5) * seg * 0.6;
    var total = target - 6.2832 * 7, t0 = performance.now(), D = 7000, lastSeg = -1;
    play('drumroll');
    (function step(now) {
      var u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 4), ang = total * e;
      drawWheel(names, ang);
      var s = Math.floor(((-Math.PI / 2 - ang) / seg % n + n) % n); if (s !== lastSeg) { lastSeg = s; if (u < 0.97) file('tick', 0.35); }
      if (u < 1) return requestAnimationFrame(step);
      var c = w.c || {}; wheel.querySelector('.wn').textContent = names[idx]; wheel.querySelector('.wl').textContent = c.loc || '';
      wheel.querySelector('.ww').classList.add('on'); confetti(960, 540, 320); file('cheer', 0.7); file('slam', 0.6);
      wheelTimer = setTimeout(function () { wheel.classList.remove('on'); }, 9000);
    })(t0);
  }

  /* ---------- check-in map ---------- */
  var mapP = null, mcv, mg, feats = null, cent = {}, pins = {}, lastTally = null;
  function initMap() {
    var d = document.createElement('div'); d.className = 'panel enter'; d.id = 'mapP';
    d.innerHTML = '<div class="in"><div class="mh"><b>CHECK-IN MAP</b><span id="mpClock"></span></div><canvas width="520" height="232"></canvas><div class="mf"><span class="cnt2" id="mpCnt">0 STATES</span><span class="far" id="mpFar">Waiting for check-ins</span></div></div>';
    document.body.appendChild(d); mapP = d; mcv = d.querySelector('canvas'); mg = mcv.getContext('2d');
    function lib(u) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
    lib('https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js').then(function () {
      return fetch('https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json').then(function (r) { return r.json(); });
    }).then(function (topo) {
      feats = topojson.feature(topo, topo.objects.states).features;
      feats.forEach(function (f) { cent[f.properties.name] = centroid(f.geometry); });
    }).catch(function () {});
    setInterval(function () { var p = TCB.partsIn(window.tcbS ? window.tcbS.tz : 'America/Chicago', new Date()), h = p.h % 12 || 12; document.getElementById('mpClock').textContent = h + ':' + ('0' + p.mi).slice(-2) + (p.h < 12 ? ' A' : ' P'); }, 1000);
    requestAnimationFrame(drawMap);
    var radio = document.getElementById('radio');
    setTimeout(function () { [radio, d].forEach(function (x) { if (x) { x.style.animation = 'none'; x.classList.add('flipper'); } }); side(); }, 1600);
    d.classList.add('fliphide');
  }
  /* radio panel and map share one spot and flip like a card */
  var flipT = null, showingMap = false, lastAuto = Date.now();
  function show(map) {
    showingMap = map; var radio = document.getElementById('radio');
    if (radio) radio.classList.toggle('fliphide', map); if (mapP) mapP.classList.toggle('fliphide', !map);
  }
  function mode() { return (window.tcbS && window.tcbS.side) || 'auto'; }
  function side() { var m = mode(); show(m === 'map'); }
  function peekMap(ms) {
    if (!mapP || mode() !== 'auto') return;
    show(true); clearTimeout(flipT); flipT = setTimeout(function () { if (mode() === 'auto') show(false); }, ms);
  }
  setInterval(function () { if (mode() === 'auto' && !showingMap && Date.now() - lastAuto > 40000) { lastAuto = Date.now(); peekMap(9000); } }, 2000);
  function centroid(g) {
    var polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates, best = null, bestA = 0;
    polys.forEach(function (p) { var r = p[0], a = 0, x = 0, y = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += f; x += (r[j][0] + r[i][0]) * f; y += (r[j][1] + r[i][1]) * f; } a /= 2; if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = [x / (6 * a), y / (6 * a)]; } });
    return best;
  }
  var SC = Math.min(520 / 975, 228 / 610), OX = (520 - 975 * SC) / 2, OY = (232 - 610 * SC) / 2;
  function drawMap(now) {
    requestAnimationFrame(drawMap); if (!mg) return;
    var T = lastTally; mg.clearRect(0, 0, 520, 232);
    if (!feats) { mg.fillStyle = '#5f6f99'; mg.font = '18px Teko'; mg.fillText('Loading map...', 220, 120); return; }
    mg.save(); mg.translate(OX, OY); mg.scale(SC, SC);
    feats.forEach(function (f) {
      var name = f.properties.name, code = null; for (var k in TCB.ST) if (TCB.ST[k][0] === name) code = k;
      var has = T && code && T.states[code], base = T && T.base && T.base.st === code;
      mg.beginPath();
      var polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach(function (p) { p.forEach(function (r) { r.forEach(function (pt, i) { if (i) mg.lineTo(pt[0], pt[1]); else mg.moveTo(pt[0], pt[1]); }); mg.closePath(); }); });
      mg.fillStyle = base ? 'rgba(255,194,61,.55)' : has ? 'rgba(63,111,224,.75)' : 'rgba(40,52,96,.55)'; mg.fill();
      mg.lineWidth = 1.6; mg.strokeStyle = has ? '#7fb0ff' : 'rgba(127,176,255,.35)'; mg.stroke();
    });
    mg.restore();
    // pins
    var t = performance.now();
    Object.keys(pins).forEach(function (id) {
      var p = pins[id], c = cent[p.name]; if (!c) return;
      var age = (t - p.t0) / 1000, drop = Math.min(1, age / 0.6), x = OX + (c[0] + p.jx) * SC, y = OY + (c[1] + p.jy) * SC - (1 - drop) * 60;
      if (age < 3) { mg.beginPath(); mg.arc(x, y, 6 + age * 16, 0, 6.283); mg.strokeStyle = 'rgba(255,194,61,' + Math.max(0, 1 - age / 3) + ')'; mg.lineWidth = 4; mg.stroke(); }
      mg.beginPath(); mg.arc(x, y, 5, 0, 6.283); mg.fillStyle = p.fresh ? '#ffc23d' : '#ff2e9a'; mg.shadowColor = mg.fillStyle; mg.shadowBlur = 14; mg.fill(); mg.shadowBlur = 0;
      mg.lineWidth = 1.5; mg.strokeStyle = '#fff'; mg.stroke();
    });
  }
  function updMap(S, first) {
    if (!mapP) return;
    var T = lastTally = TCB.tally(S), ids = {};
    (S.checkins || []).forEach(function (c, i) {
      var g = TCB.geo(c.loc); if (!g || !g.st) return; ids[c.id] = 1;
      if (!pins[c.id]) pins[c.id] = { name: g.name, t0: first ? -1e9 : performance.now(), jx: (Math.random() - .5) * 26, jy: (Math.random() - .5) * 18 };
    });
    Object.keys(pins).forEach(function (id) { if (!ids[id]) delete pins[id]; pins[id] && (pins[id].fresh = false); });
    var last = (S.checkins || []).slice(-1)[0]; if (last && pins[last.id]) pins[last.id].fresh = true;
    document.getElementById('mpCnt').textContent = T.nStates + (T.nStates === 1 ? ' STATE' : ' STATES') + (T.nDx ? ' + ' + T.nDx + ' DX' : '');
    document.getElementById('mpFar').textContent = T.far ? 'Farthest: ' + (T.far.c.h || T.far.c.n) + ', ' + T.far.g.name + (T.far.mi ? ' · about ' + T.far.mi.toLocaleString() + ' mi' : ' (home state)') : 'Waiting for check-ins';
  }

  /* ---------- reacting to the control page ---------- */
  var seen = null;
  function fresh(o) { return o && o.at && Date.now() - o.at < 12000; }
  window.TCBFX = {
    init: function (opt) { if (opt.map) initMap(); },
    update: function (S) {
      window.tcbS = S;
      var first = seen === null; if (first) seen = {};
      ['fx', 'shout', 'wheel'].forEach(function (k) {
        var o = S[k]; if (!o || !o.at || seen[k] === o.at) return; seen[k] = o.at;
        if (first || !fresh(o)) return;
        if (k === 'fx') play(o.name);
        if (k === 'shout') showShout(o.text || '');
        if (k === 'wheel') spin(o);
      });
      if (S.wheel === null) { wheel.classList.remove('on'); }
      showMic(S.mic, S);
      showProd(S.prod);
      var n = (S.checkins || []).length;
      if (!first && mapP && n > (window.__tcbN || 0)) { lastAuto = Date.now(); setTimeout(function () { peekMap(7000); }, 4800); }
      window.__tcbN = n;
      if (mapP && (mode() !== 'auto' || mode() !== window.__tcbSide)) { clearTimeout(flipT); flipT = null; side(); }
      window.__tcbSide = mode();
      updMap(S, first);
    },
    confetti: confetti, play: play
  };
})();
