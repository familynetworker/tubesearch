/* Trucks CB Sales radio deck: a redrawn, animated version of the radio meter screen.
   Sits in the big window of rollcall.html. Only the waterfall part stays see-through,
   so the real waterfall from the radio software shows through underneath. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = `
#deck{position:absolute;left:40px;top:178px;width:1260px;height:708px;z-index:2;font-family:Teko,sans-serif}
#deck .vfo{position:absolute;left:0;top:0;width:1260px;height:96px;display:flex;align-items:center;gap:14px;padding:0 18px;
  background:linear-gradient(180deg,rgba(10,16,40,.97),rgba(4,6,16,.97));border-bottom:2px solid rgba(127,176,255,.35)}
.pill{font-family:Bungee;font-size:17px;padding:5px 12px 2px;border-radius:8px;border:2px solid #24407a;color:#7fb0ff;background:#071029;white-space:nowrap}
.pill.dim{color:#2e3d63;border-color:#162447}
.pill.am{color:#ffc23d;border-color:#7a5a12}
.freqbox{flex:1;height:76px;border-radius:12px;background:#020306;border:2px solid #1d2233;box-shadow:inset 0 0 26px #000;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
.freqbox .gh,.freqbox .fv{font-family:D7;font-size:58px;letter-spacing:2px}
.freqbox .gh{position:absolute;color:rgba(56,214,255,.06)}
.freqbox .fv{position:relative;color:#38d6ff;text-shadow:0 0 14px #38d6ff,0 0 40px rgba(56,214,255,.6)}
.freqbox .fv small{font-size:34px;opacity:.85}
.freqbox em{position:absolute;right:14px;bottom:8px;font-family:Bungee;font-style:normal;font-size:16px;color:#38d6ff;opacity:.8}
.freqbox::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent);transform:translateX(-100%);animation:fsweep 5s ease-in-out infinite}
@keyframes fsweep{60%,100%{transform:translateX(100%)}}
.trx{display:flex;flex-direction:column;gap:6px}
.trx b{font-family:Bungee;font-size:20px;padding:4px 14px 1px;border-radius:8px;text-align:center;background:#0d0d0d;color:#2a2a2a;border:2px solid #222;transition:.08s}
.trx b.rx.on{background:#0a3;color:#eaffef;border-color:#3f6;box-shadow:0 0 18px #3f6}
.trx b.tx.on{background:#c4101e;color:#fff;border-color:#ff5560;box-shadow:0 0 22px #ff2b3a}
.sread{width:150px;height:76px;border-radius:12px;background:#020306;border:2px solid #1d2233;display:flex;flex-direction:column;align-items:center;justify-content:center}
.sread span{font-family:Bungee;font-size:13px;color:#5f6f99;letter-spacing:2px}
.sread b{font-family:D14;font-size:30px;color:#ffc23d;text-shadow:0 0 12px rgba(255,194,61,.8)}
#deck .mid{position:absolute;left:0;top:96px;width:1260px;height:318px;display:flex;background:linear-gradient(180deg,rgba(5,8,22,.97),rgba(3,5,14,.97))}
.am-wrap{width:540px;height:318px;padding:12px 10px 12px 16px;position:relative}
.am{width:100%;height:100%;border-radius:16px;position:relative;overflow:hidden;
  background:radial-gradient(ellipse at 50% 120%,#ffe3a0 0%,#f5c76a 35%,#c9882c 70%,#6b4110 100%);box-shadow:inset 0 0 40px rgba(60,30,0,.85),0 0 0 3px #14161d,0 0 30px rgba(255,170,60,.35)}
.am svg{position:absolute;inset:0}
.am .glass{position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.35) 0%,rgba(255,255,255,.06) 30%,transparent 45%);pointer-events:none}
.am .lit{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(255,240,200,.0),transparent 70%);mix-blend-mode:screen;pointer-events:none}
.stack{flex:1;padding:12px 18px 10px 8px;display:flex;flex-direction:column;justify-content:space-between}
.mrow{display:grid;grid-template-columns:150px 1fr 92px;align-items:center;gap:10px;height:32px}
.mrow .ml{font-family:Bungee;font-size:15px;color:#8ea3cf;letter-spacing:1px;white-space:nowrap}
.mrow .seg{height:20px;display:flex;gap:3px;position:relative}
.mrow .seg i{flex:1;border-radius:2px;background:#0f1a16}
.mrow .seg i.on{background:#39ff7a;box-shadow:0 0 8px #39ff7a}
.mrow .seg i.y.on{background:#ffd23a;box-shadow:0 0 8px #ffd23a}
.mrow .seg i.r.on{background:#ff2b3a;box-shadow:0 0 8px #ff2b3a}
.mrow .seg .pk{position:absolute;top:-3px;width:4px;height:26px;background:#fff;box-shadow:0 0 8px #fff;border-radius:2px;transition:left .05s}
.mrow .mv{font-family:Bungee;font-size:20px;color:#ffc23d;text-align:right;text-shadow:0 0 8px rgba(255,194,61,.7)}
#deck .wfa{position:absolute;left:0;top:414px;width:1260px;height:294px;pointer-events:none}
.wfa .scale{position:absolute;left:0;right:0;top:0;height:30px;background:linear-gradient(180deg,rgba(4,6,16,.95),rgba(4,6,16,.7));border-top:2px solid rgba(127,176,255,.35);border-bottom:1px solid rgba(127,176,255,.25)}
.wfa .scale span{position:absolute;top:5px;transform:translateX(-50%);font-family:Bungee;font-size:14px;color:#9fb6e6}
.wfa .scale i{position:absolute;bottom:0;width:2px;height:8px;background:#7fb0ff}
.wfa canvas{position:absolute;left:0;top:30px}
.wfa .band{position:absolute;top:30px;bottom:0;background:linear-gradient(90deg,rgba(255,194,61,0),rgba(255,194,61,.12),rgba(255,194,61,0));border-left:1px dashed rgba(255,194,61,.5);border-right:1px dashed rgba(255,194,61,.5)}
.wfa .cline{position:absolute;top:30px;bottom:0;width:2px;background:#ff2b3a;box-shadow:0 0 12px #ff2b3a}
.wfa .ctag{position:absolute;top:36px;transform:translateX(-50%);font-family:Bungee;font-size:18px;padding:3px 10px 0;border-radius:6px;background:#c4101e;box-shadow:0 0 16px rgba(255,43,58,.8)}
.wfa .lbl2{position:absolute;left:12px;top:38px;font-family:Bungee;font-size:14px;letter-spacing:2px;color:#9fb6e6;text-shadow:0 1px 3px #000}
#deck .wfsample{position:absolute;left:0;top:444px;width:1260px;height:264px;object-fit:cover;z-index:-1}
`;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function svgEl(p, n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }

  window.TCBDeck = function (o) {
    // o: {level(), state(), demo, hole(array to change)}
    var S0 = o.state();
    var d = document.createElement('div'); d.id = 'deck';
    var rows = [['MIC', 'dB'], ['LEVELER', 'dB'], ['LEVELER GAIN', 'dB'], ['CFC AVERAGE', 'dB'], ['CFC COMPRESS', 'dB'], ['ALC', 'dB'], ['ALC GROUP', 'dB'], ['SWR', '']];
    d.innerHTML =
      '<div class="vfo"><div style="display:flex;flex-direction:column;gap:6px"><span class="pill">VFO A</span><span class="pill dim">SPLIT</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="pill am" id="dkMode">AM</span><span class="pill">11M BAND</span></div>' +
      '<div class="freqbox"><span class="gh">88.888 888</span><span class="fv" id="dkF"></span><em>MHz</em></div>' +
      '<div class="sread"><span>SIGNAL</span><b id="dkS">S0</b></div>' +
      '<div class="trx"><b class="rx" id="dkRx">RX</b><b class="tx" id="dkTx">TX</b></div></div>' +
      '<div class="mid"><div class="am-wrap"><div class="am"><svg viewBox="0 0 514 294" id="dkSvg"></svg><div class="lit" id="dkLit"></div><div class="glass"></div></div></div>' +
      '<div class="stack" id="dkStack">' + rows.map(function (r, i) { return '<div class="mrow"><span class="ml">' + r[0] + '</span><div class="seg" data-i="' + i + '"></div><span class="mv">0</span></div>'; }).join('') + '</div></div>' +
      '<div class="wfa"><div class="scale" id="dkScale"></div><canvas id="dkSpec" width="1260" height="70"></canvas><div class="band" id="dkBand"></div><div class="cline" id="dkLine"></div><div class="ctag" id="dkTag">CH 21</div><div class="lbl2" style="top:104px">LIVE WATERFALL</div></div>';
    document.body.appendChild(d);
    if (o.demo && /[?&]clip=1/.test(location.search)) { // live demo: a real stream clip plays in the waterfall window
      var cv2 = document.createElement('video'); cv2.className = 'wfsample'; cv2.src = 'clip/stream.mp4'; cv2.muted = true; cv2.loop = true; cv2.playsInline = true; cv2.autoplay = true;
      cv2.style.objectFit = 'cover'; d.appendChild(cv2); cv2.play().catch(function () {});
      var lvS = document.createElement('script'); lvS.src = 'clip/stream_lv.js'; document.head.appendChild(lvS);
      window.__lv0 = null; window.tcbClip = cv2;
      window.__lvFn = function () { var L = window.TCB_CLIP_LV; if (!L || cv2.paused) return 0; return L[Math.floor(cv2.currentTime * 30)] || 0; };
      var sb = document.createElement('button'); sb.id = 'clipSnd'; sb.textContent = '🔊 TAP TO HEAR THE REAL STREAM';
      sb.style.cssText = 'position:absolute;left:50%;top:150px;transform:translateX(-50%);z-index:5;font-family:Bungee;font-size:30px;padding:16px 34px 10px;border-radius:40px;border:3px solid #fff;background:linear-gradient(180deg,#ff3b47,#b30d1a);color:#fff;cursor:pointer;box-shadow:0 0 40px rgba(255,43,58,.8)';
      window.tcbClipSound = function () { cv2.muted = false; cv2.volume = 1; cv2.play().catch(function () {}); sb.remove(); };
      sb.onclick = window.tcbClipSound; d.querySelector('.wfa').appendChild(sb); d.querySelector('.wfa').style.pointerEvents = 'auto';
    } else if (o.demo) { // preview only: a made-up moving waterfall (the real one comes from the radio program)
      var wc = document.createElement('canvas'); wc.className = 'wfsample'; wc.width = 630; wc.height = 132; d.appendChild(wc);
      var wg = wc.getContext('2d'); wg.fillStyle = '#02040c'; wg.fillRect(0, 0, 630, 132);
      var carriers = [[130, .5], [500, .35], [228, .25]];
      setInterval(function () {
        wg.drawImage(wc, 0, 0, 630, 131, 0, 1, 630, 131);
        var img = wg.createImageData(630, 1), lv = window.tcbDeckLv || 0;
        for (var x = 0; x < 630; x++) {
          var v = Math.random() * 0.16, dd;
          carriers.forEach(function (c) { dd = (x - c[0]) / 3; v += c[1] * Math.exp(-dd * dd) * (0.7 + Math.random() * 0.3); });
          dd = (x - 315) / (6 + lv * 10); v += lv * 1.1 * Math.exp(-dd * dd) * (0.6 + Math.random() * 0.4);
          v = Math.min(1, v);
          var r = v < .55 ? 0 : (v - .55) * 560, g = v < .2 ? v * 300 : 60 + v * 195, bl = v < .5 ? 60 + v * 390 : 255 - (v - .5) * 300;
          img.data[x * 4] = r; img.data[x * 4 + 1] = g; img.data[x * 4 + 2] = bl; img.data[x * 4 + 3] = 255;
        }
        wg.putImageData(img, 0, 0);
      }, 45);
    }
    // only the waterfall stays see-through
    if (o.hole) { o.hole[0] = 40; o.hole[1] = 178 + 444; o.hole[2] = 1260; o.hole[3] = 264; }

    /* --- analog meter --- */
    var svg = d.querySelector('#dkSvg'), cx = 257, cy = 400;
    function pt(a, r) { var t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
    function arc(r, a0, a1, col, w) { svgEl(svg, 'path', { d: 'M' + pt(a0, r).join(' ') + ' A' + r + ' ' + r + ' 0 0 1 ' + pt(a1, r).join(' '), fill: 'none', stroke: col, 'stroke-width': w }); }
    var A0 = -40, A1 = 40;
    // S scale
    arc(330, A0, 14, '#2a1a06', 3); arc(330, 14, A1, '#b3121f', 6);
    var sm = ['1', '3', '5', '7', '9', '+20', '+40', '+60'];
    sm.forEach(function (m, i) {
      var a = A0 + (A1 - A0) * i / 7, p1 = pt(a, 330), p2 = pt(a, 314), p3 = pt(a, 348);
      svgEl(svg, 'line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: i > 4 ? '#b3121f' : '#2a1a06', 'stroke-width': 3 });
      var t = svgEl(svg, 'text', { x: p3[0], y: p3[1] + 6, 'text-anchor': 'middle', 'font-family': 'Bungee', 'font-size': 17, fill: i > 4 ? '#b3121f' : '#2a1a06' }); t.textContent = m;
    });
    for (var k = 0; k <= 28; k++) { var a = A0 + (A1 - A0) * k / 28, p1 = pt(a, 330), p2 = pt(a, 322); svgEl(svg, 'line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: '#3a2a10', 'stroke-width': 1.5 }); }
    // power scale
    arc(270, A0, A1, '#1b4fb0', 4);
    var pm = ['0', '5', '10', '25', '50', '75', '100W'];
    pm.forEach(function (m, i) {
      var a = A0 + (A1 - A0) * i / 6, p1 = pt(a, 270), p2 = pt(a, 284), p3 = pt(a, 252);
      svgEl(svg, 'line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: '#1b4fb0', 'stroke-width': 3 });
      var t = svgEl(svg, 'text', { x: p3[0], y: p3[1] + 6, 'text-anchor': 'middle', 'font-family': 'Bungee', 'font-size': 14, fill: '#1b4fb0' }); t.textContent = m;
    });
    // SWR scale
    arc(212, A0 + 8, A1 - 8, '#2a1a06', 2);
    ['1', '1.5', '2', '3', '∞'].forEach(function (m, i) {
      var a = A0 + 8 + (A1 - A0 - 16) * i / 4, p3 = pt(a, 196);
      var t = svgEl(svg, 'text', { x: p3[0], y: p3[1] + 5, 'text-anchor': 'middle', 'font-family': 'Teko', 'font-size': 18, fill: '#3a2a10' }); t.textContent = m;
    });
    [['S', pt(A0 - 6, 340)], ['PO', pt(A0 - 7, 272)], ['SWR', pt(A0 + 2, 206)]].forEach(function (l) {
      var t = svgEl(svg, 'text', { x: l[1][0], y: l[1][1], 'text-anchor': 'middle', 'font-family': 'Bungee', 'font-size': 15, fill: '#2a1a06' }); t.textContent = l[0];
    });
    var brand = svgEl(svg, 'text', { x: cx, y: 256, 'text-anchor': 'middle', 'font-family': 'Bungee', 'font-size': 18, fill: '#5a3a0c', 'letter-spacing': 2 }); brand.textContent = 'TRUCKS CB SALES';
    var pkN = svgEl(svg, 'line', { x1: cx, y1: cy, x2: cx, y2: cy - 345, stroke: 'rgba(179,18,31,.35)', 'stroke-width': 3 });
    var nd = svgEl(svg, 'line', { x1: cx, y1: cy, x2: cx, y2: cy - 350, stroke: '#c4101e', 'stroke-width': 4, 'stroke-linecap': 'round' });
    svgEl(svg, 'rect', { x: 0, y: 262, width: 514, height: 40, fill: '#14161d' });
    svgEl(svg, 'circle', { cx: cx, cy: 300, r: 34, fill: '#0b0c10' });

    /* --- bar meters --- */
    var segs = [].slice.call(d.querySelectorAll('.seg')), NSEG = 32;
    segs.forEach(function (s) { for (var j = 0; j < NSEG; j++) { var e = document.createElement('i'); if (j >= 22) e.className = j >= 28 ? 'r' : 'y'; s.appendChild(e); } var p = document.createElement('div'); p.className = 'pk'; s.appendChild(p); });
    var vals = rows.map(function () { return 0; }), peaks = rows.map(function () { return 0; }), pkT = rows.map(function () { return 0; });
    var TXL = rows.map(function (r) { return r[0]; }), RXL = ['SIGNAL', 'SIGNAL AVG', 'NOISE FLOOR', 'AGC', 'AGC GAIN', 'AUDIO', 'ADC', 'SQUELCH'], lastMode = null, avgS = 0;
    function dbmOf(p) { return p <= 4 / 7 ? -121 + p * 7 / 4 * 48 : -73 + (p - 4 / 7) * 7 / 3 * 60; }

    /* --- waterfall scale + spectrum --- */
    var spec = d.querySelector('#dkSpec'), sg = spec.getContext('2d');
    function scale() {
      var S = o.state(), f = R.f || parseFloat(S.mhz) || 27.215, span = 0.12, html = '';
      for (var x = -0.05; x <= 0.0501; x += 0.01) {
        var px = 630 + x / span * 1260;
        html += '<span style="left:' + px + 'px">' + (f + x).toFixed(3) + '</span><i style="left:' + px + 'px"></i>';
      }
      d.querySelector('#dkScale').innerHTML = html;
      var bw = 0.010 / span * 1260;
      var b = d.querySelector('#dkBand'); b.style.left = (630 - bw / 2) + 'px'; b.style.width = bw + 'px';
      d.querySelector('#dkLine').style.left = '629px'; d.querySelector('#dkTag').style.left = '630px';
      d.querySelector('#dkTag').textContent = 'CH ' + S.ch;
      var fs = (f.toFixed(6)).split('.'); // 27.215000
      d.querySelector('#dkF').innerHTML = fs[0] + '.' + fs[1].slice(0, 3) + ' <small>' + fs[1].slice(3) + '</small>';
      d.querySelector('#dkMode').textContent = R.mode || S.mode || 'AM';
    }

    /* --- real readings from the radio program (TCI link: Thetis, ExpertSDR and others) --- */
    var R = { at: 0, link: false };
    function num(x) { var v = parseFloat(x); return isNaN(v) ? null : v; }
    function tciLine(line) {
      line = line.trim(); if (!line) return;
      var k = line.indexOf(':'), name = (k < 0 ? line : line.slice(0, k)).toLowerCase(), a = k < 0 ? [] : line.slice(k + 1).split(','), now = Date.now();
      if (name === 'vfo' && +a[0] === 0 && +a[1] === 0) { var f = num(a[2]); if (f) R.f = f / 1e6; }
      else if (name === 'modulation' && +a[0] === 0) R.mode = String(a[1] || '').toUpperCase();
      else if (name === 'trx' && +a[0] === 0) R.tx = /true/i.test(a[1]);
      else if ((name === 'rx_smeter' || name === 'rx_channel_sensors') && +a[0] === 0) { R.dbm = num(a[a.length - 1]); R.at = now; }
      else if (name === 'tx_sensors' && +a[0] === 0) { R.mic = num(a[1]); R.pw = num(a[3]) != null ? num(a[3]) : num(a[2]); R.swr = num(a[4]); }
      else if (name === 'tx_power') R.pw = num(a[a.length - 1]);
      else if (name === 'tx_swr') R.swr = num(a[a.length - 1]);
    }
    function tciGo() {
      var url = String(o.state().tci || '').trim(); if (!url || o.demo) return;
      var ws; try { ws = new WebSocket(url); } catch (e) { return setTimeout(tciGo, 8000); }
      ws.onopen = function () { R.link = true; ws.send('rx_sensors_enable:true,100;'); ws.send('tx_sensors_enable:true,100;'); };
      ws.onmessage = function (m) { if (typeof m.data === 'string') m.data.split(';').forEach(tciLine); };
      ws.onclose = function () { R.link = false; setTimeout(tciGo, 8000); };
      ws.onerror = function () {};
    }
    tciGo(); scale();
    window.tcbDeckFeed = function (text) { R.link = true; String(text).split(';').forEach(tciLine); }; // for testing
    window.tcbDeckState = function () { return R; };
    function sPos(dbm) { return dbm <= -73 ? Math.max(0, (dbm + 121) / 48) * 4 / 7 : Math.min(1, 4 / 7 + (dbm + 73) / 60 * 3 / 7); }
    var PW = [0, 5, 10, 25, 50, 75, 100];
    function pPos(w) { if (w <= 0) return 0; for (var q = 1; q < PW.length; q++) if (w <= PW[q]) return (q - 1 + (w - PW[q - 1]) / (PW[q] - PW[q - 1])) / 6; return 1; }
    function sText(dbm) { return dbm > -73 ? 'S9+' + Math.round((dbm + 73) / 10) * 10 : 'S' + Math.max(1, Math.round(9 + (dbm + 73) / 6)); }
    function clamp(v) { return Math.max(0, Math.min(1, v)); }

    /* --- live values --- */
    var micHold = 0, sN = 0, sV = 0, pV = 0, pPk = 0, pPkT = 0, tx = false, txUntil = 0, nextTx = Date.now() + 6000, lastRev = null, lastF = null, lastM = null;
    function frame() {
      var now = Date.now(), S = o.state(), lv = o.level();
      if (S.rev !== lastRev || R.f !== lastF || R.mode !== lastM) { lastRev = S.rev; lastF = R.f; lastM = R.mode; scale(); }
      var live = R.link && now - R.at < 3000;
      if (o.demo && (window.__lv || window.__lvFn)) tx = false; // sample video with a real recording: receive only
      else if (o.demo) { // pretend: Craig transmits now and then
        if (!tx && now > nextTx) { tx = true; txUntil = now + 5000 + Math.random() * 3000; }
        if (tx && now > txUntil) { tx = false; nextTx = now + 9000 + Math.random() * 6000; }
      } else tx = !!(R.link && R.tx);
      // your own mic: talking into it puts the screen on transmit (when the radio program isn't telling us)
      var ml = o.mic ? o.mic() : 0, micTx = false;
      if (!(R.link && !o.demo) && ml > 0.1) micHold = now + 450;
      if (!(R.link && !o.demo) && now < micHold) { tx = true; micTx = true; }
      var realTx = tx && R.link && !o.demo;
      var talk = tx ? (realTx ? (R.mic != null ? clamp((R.mic + 40) / 40) : lv) : micTx ? Math.min(1, ml * 1.15) : 0.55 + 0.4 * Math.abs(Math.sin(now / 110)) * Math.random()) : lv;
      var sTarget = tx ? 0.08 : (live && R.dbm != null ? sPos(R.dbm) : Math.min(1, lv * 1.08));
      var pTarget = tx ? (realTx && R.pw != null ? pPos(R.pw) : Math.min(1, 0.35 + talk * 0.6)) : 0;
      sV += (sTarget - sV) * 0.18; pV += (pTarget - pV) * (pTarget > pV ? 0.35 : 0.08);
      var tgt = tx ? pV : sV; sN += (tgt - sN) * 0.22;
      window.tcbDeckLv = Math.max(sV, tx ? pV : 0);
      nd.setAttribute('transform', 'rotate(' + (A0 + (A1 - A0) * sN) + ' ' + cx + ' ' + cy + ')');
      if (sN > pPk || now - pPkT > 1400) { pPk = sN; pPkT = now; }
      pkN.setAttribute('transform', 'rotate(' + (A0 + (A1 - A0) * pPk) + ' ' + cx + ' ' + cy + ')');
      d.querySelector('#dkLit').style.background = 'radial-gradient(ellipse at 50% 100%,rgba(255,240,200,' + (0.15 + Math.max(sV, pV) * 0.55) + '),transparent 70%)';
      var txt;
      if (tx) txt = (realTx && R.pw != null ? Math.round(R.pw) : Math.round(pV * 100)) + 'W';
      else if (live && R.dbm != null) txt = sText(R.dbm);
      else { var su = Math.min(7, Math.round(sV * 7 * 1.3)); txt = sV < 0.04 ? 'S1' : (su <= 4 ? 'S' + (su * 2 + 1) : 'S9+' + ((su - 4) * 20)); }
      d.querySelector('#dkS').textContent = txt;
      d.querySelector('#dkRx').classList.toggle('on', !tx && (live && R.dbm != null ? R.dbm > -100 : lv > 0.18));
      d.querySelector('#dkTx').classList.toggle('on', tx);
      // bar meters: receive meters while listening, transmit meters while you talk
      var mode = tx ? 'tx' : 'rx';
      if (mode !== lastMode) {
        lastMode = mode; var labs = tx ? TXL : RXL;
        [].forEach.call(d.querySelectorAll('.mrow .ml'), function (el, k) { el.textContent = labs[k]; el.style.color = tx ? '#ffb0b6' : '#9fffc0'; el.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: k * 30, fill: 'backwards' }); });
        d.querySelector('#dkStack').dataset.mode = mode;
      }
      avgS += (sV - avgS) * 0.03;
      var nf = 0.1 + Math.random() * 0.04;
      var t2 = tx ? [talk, talk * 0.9, 0.3 + talk * 0.4, talk * 0.7, talk * 0.85, talk * 0.55, talk * 0.6, 0.12 + talk * 0.12]
                  : [sV, avgS, nf, Math.min(1, sV * 0.85 + 0.05), Math.max(0.08, 0.78 - sV * 0.6), lv, Math.min(1, 0.18 + sV * 0.45 + Math.random() * 0.05), sV > 0.16 ? 0.6 : 0.04];
      for (var i = 0; i < rows.length; i++) {
        var target = tx ? Math.min(1, t2[i] * (0.9 + Math.random() * 0.2)) : t2[i];
        if (tx && i === 7 && realTx && R.swr != null) target = clamp((R.swr - 1) / 2);
        vals[i] += (target - vals[i]) * (target > vals[i] ? 0.5 : 0.12);
        if (vals[i] > peaks[i] || now - pkT[i] > 1200) { peaks[i] = vals[i]; pkT[i] = now; }
        var on = Math.round(vals[i] * NSEG), seg = segs[i].children;
        for (var j = 0; j < NSEG; j++) seg[j].classList.toggle('on', j < on);
        seg[NSEG].style.left = (peaks[i] * 100) + '%';
        var mv = segs[i].nextSibling;
        if (tx) {
          if (i === 7) mv.textContent = (realTx && R.swr != null ? R.swr : 1 + vals[i] * 2).toFixed(1);
          else if (i === 0 && realTx && R.mic != null) mv.textContent = Math.round(R.mic);
          else mv.textContent = Math.round(vals[i] * 40 - 30);
        } else {
          if (i === 0) mv.textContent = Math.round(live && R.dbm != null ? R.dbm : dbmOf(vals[0]));
          else if (i === 1) mv.textContent = Math.round(dbmOf(vals[1]));
          else if (i === 2) mv.textContent = Math.round(-121 + vals[2] * 40);
          else if (i === 7) mv.textContent = vals[7] > 0.5 ? 'OPEN' : 'SHUT';
          else if (i === 4) mv.textContent = Math.round(vals[i] * 40);
          else mv.textContent = Math.round(vals[i] * 40 - 40);
        }
      }
      // spectrum trace
      sg.clearRect(0, 0, 1260, 70);
      var grd = sg.createLinearGradient(0, 0, 0, 70); grd.addColorStop(0, 'rgba(56,214,255,.55)'); grd.addColorStop(1, 'rgba(56,214,255,0)');
      sg.beginPath(); sg.moveTo(0, 70);
      for (var x = 0; x <= 1260; x += 6) {
        var dd = (x - 630) / 50, sig = (tx ? pV : sV) * Math.exp(-dd * dd) * 52;
        var y = 66 - (Math.random() * 7 + sig + 3 * Math.exp(-Math.pow((x - 260) / 14, 2)) + 4 * Math.exp(-Math.pow((x - 990) / 10, 2)));
        sg.lineTo(x, y);
      }
      sg.lineTo(1260, 70); sg.closePath(); sg.fillStyle = grd; sg.fill();
      sg.strokeStyle = '#7fe8ff'; sg.lineWidth = 2; sg.shadowColor = '#38d6ff'; sg.shadowBlur = 10; sg.stroke(); sg.shadowBlur = 0;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
