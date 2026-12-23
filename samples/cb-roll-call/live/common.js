/* Trucks CB Sales roll call: shared code for the screen, the control page and the countdown. */
(function () {
  var KEY = 'tcbRC';
  var DEF = {
    ch: '21', mhz: '27.215', mode: 'AM',
    title: 'SATURDAY NIGHT ROLL CALL',
    host: 'Trucks CB Sales',
    day: 6, hour: 20, min: 0, tz: 'America/Chicago', tzName: 'CST',
    ticker: 'LET\'S MAKE CB RADIO GREAT AGAIN!! ★ Drop your NUMBER, HANDLE and LOCATION in the chat ★ Shop CB radios, antennas and truckerized transmitters at TRUCKSCBSALES.COM ★ Call the shop (270) 861-5192 ★ Like, subscribe and share the roll call',
    input: '', beep: false, deck: true, tci: 'ws://127.0.0.1:40001', rev: 0, checkins: [], spot: null,
    base: 'KY', scenes: { start: 'Starting Soon', live: 'Roll Call', brb: 'Be Right Back', night: 'Goodnight' },
    mic: null, fx: null, shout: null, prod: null, wheel: null, products: [], ckSound: true, view: 'live', side: 'auto', micInput: ''
  };
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    var o = {};
    for (var k in DEF) o[k] = (s[k] === undefined) ? JSON.parse(JSON.stringify(DEF[k])) : s[k];
    return o;
  }
  function save(s) {
    s.rev = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }

  /* ---------- OBS websocket (v5, built into OBS 28+) ---------- */
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function sha(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(b64); }
  function obs(opt) {
    // opt: {pw, port, subs, onEvent(type,data), onStatus(text,ok)}
    var ws, ok = false, closed = false, wait = 2000, reqN = 0, pend = {};
    var api = { send: function () { return false; }, ok: function () { return ok; }, stop: function () { closed = true; try { ws.close(); } catch (e) {} } };
    function status(t, g) { if (opt.onStatus) opt.onStatus(t, g); }
    function go() {
      if (closed) return;
      try { ws = new WebSocket('ws://127.0.0.1:' + (opt.port || 4455)); } catch (e) { return later(); }
      ws.onmessage = function (m) {
        var d; try { d = JSON.parse(m.data); } catch (e) { return; }
        if (d.op === 0) {
          var id = { rpcVersion: 1, eventSubscriptions: opt.subs || 1 };
          var a = d.d.authentication;
          if (a) {
            if (!opt.pw) { status('OBS wants a password', false); return; }
            sha(opt.pw + a.salt).then(function (x) { return sha(x + a.challenge); }).then(function (r) {
              id.authentication = r; ws.send(JSON.stringify({ op: 1, d: id }));
            });
          } else ws.send(JSON.stringify({ op: 1, d: id }));
        } else if (d.op === 2) {
          ok = true; wait = 2000; status('Connected to OBS', true); if (opt.onReady) opt.onReady(api);
        } else if (d.op === 7 && pend[d.d.requestId]) {
          var cb = pend[d.d.requestId]; delete pend[d.d.requestId];
          cb(d.d.requestStatus && d.d.requestStatus.result ? (d.d.responseData || {}) : null, d.d.requestStatus);
        } else if (d.op === 5 && opt.onEvent) {
          opt.onEvent(d.d.eventType, d.d.eventData || {});
        }
      };
      ws.onclose = function (e) {
        ok = false;
        status(e.code === 4009 ? 'Wrong OBS password' : 'Not connected to OBS', false);
        later();
      };
      ws.onerror = function () {};
    }
    function later() { if (closed) return; setTimeout(go, wait); wait = Math.min(wait * 1.6, 15000); }
    api.send = function (type, data) {
      if (!ok) return false;
      ws.send(JSON.stringify({ op: 6, d: { requestType: type, requestId: 'r' + (++reqN), requestData: data || {} } }));
      return true;
    };
    api.req = function (type, data) {
      return new Promise(function (res) {
        if (!ok) return res(null);
        var id = 'q' + (++reqN); pend[id] = res;
        ws.send(JSON.stringify({ op: 6, d: { requestType: type, requestId: id, requestData: data || {} } }));
        setTimeout(function () { if (pend[id]) { delete pend[id]; res(null); } }, 4000);
      });
    };
    go();
    return api;
  }

  /* ---------- time in the show's time zone ---------- */
  function partsIn(tz, date) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' });
    var o = {};
    f.formatToParts(date).forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { y: +o.year, mo: +o.month, d: +o.day, h: (+o.hour) % 24, mi: +o.minute, s: +o.second, wd: wd };
  }
  function zoned(y, mo, d, h, mi, tz) {
    var guess = Date.UTC(y, mo - 1, d, h, mi, 0);
    for (var i = 0; i < 2; i++) {
      var p = partsIn(tz, new Date(guess));
      var asUtc = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
      guess += Date.UTC(y, mo - 1, d, h, mi, 0) - asUtc;
    }
    return guess;
  }
  function nextShow(s, now) {
    now = now || Date.now();
    var p = partsIn(s.tz, new Date(now));
    for (var i = 0; i < 8; i++) {
      var base = new Date(Date.UTC(p.y, p.mo - 1, p.d + i, 12));
      var wd = (p.wd + i) % 7;
      if (wd !== +s.day) continue;
      var t = zoned(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), +s.hour, +s.min, s.tz);
      if (t > now - 10 * 60e3) return t; // "on the air" for the first 10 minutes
    }
    return now;
  }

  /* ---------- night highway background ---------- */
  function sky(cv, opt) {
    opt = opt || {};
    var g = cv.getContext('2d'), W = cv.width, H = cv.height, t0 = performance.now();
    var stars = [];
    for (var i = 0; i < 260; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * 0.62, r: Math.random() * 1.6 + 0.3, p: Math.random() * 6.3, s: 0.5 + Math.random() * 2 });
    // mesa skyline like the logo
    var mesa = [], x = 0;
    while (x < W + 60) {
      var w = 60 + Math.random() * 170, hgt = 40 + Math.random() * 120, flat = Math.random() < 0.45;
      mesa.push([x, w, flat ? hgt : hgt * 0.55, flat]);
      x += w;
    }
    var hz = H * (opt.horizon || 0.66);
    var level = 0;
    function frame(now) {
      var t = (now - t0) / 1000;
      var lv = opt.level ? opt.level() : 0;
      level += (lv - level) * 0.15;
      var sk = g.createLinearGradient(0, 0, 0, hz);
      sk.addColorStop(0, '#02030c'); sk.addColorStop(0.55, '#0b1440'); sk.addColorStop(0.86, '#3b1d4f'); sk.addColorStop(1, '#ff7a2a');
      g.fillStyle = sk; g.fillRect(0, 0, W, hz + 2);
      stars.forEach(function (s) {
        var a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p));
        g.globalAlpha = a; g.fillStyle = '#cfe0ff';
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
      });
      g.globalAlpha = 1;
      // sun glow pulses with the radio
      var sx = W * 0.5, sy = hz + 10, rr = 260 + level * 90;
      var sg = g.createRadialGradient(sx, sy, 10, sx, sy, rr * 2.2);
      sg.addColorStop(0, 'rgba(255,170,60,' + (0.55 + level * 0.4) + ')'); sg.addColorStop(0.35, 'rgba(255,90,40,.25)'); sg.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = sg; g.fillRect(0, 0, W, hz + 2);
      // mesas
      g.fillStyle = '#12081f';
      mesa.forEach(function (m) {
        g.beginPath();
        g.moveTo(m[0], hz);
        if (m[3]) { g.lineTo(m[0] + m[1] * 0.12, hz - m[2]); g.lineTo(m[0] + m[1] * 0.88, hz - m[2]); }
        else { g.lineTo(m[0] + m[1] * 0.5, hz - m[2]); }
        g.lineTo(m[0] + m[1], hz); g.closePath(); g.fill();
      });
      // road / ground
      var gr = g.createLinearGradient(0, hz, 0, H);
      gr.addColorStop(0, '#0d0820'); gr.addColorStop(1, '#03020a');
      g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
      // perspective grid (neon blue) moving toward us
      g.strokeStyle = 'rgba(70,140,255,.38)'; g.lineWidth = 1.2;
      for (var k = -24; k <= 24; k++) {
        g.beginPath(); g.moveTo(W / 2 + k * 18, hz); g.lineTo(W / 2 + k * 260, H); g.stroke();
      }
      var sp = (t * 0.55) % 1;
      for (var j = 0; j < 16; j++) {
        var z = (j + sp) / 16, yy = hz + (H - hz) * z * z;
        g.globalAlpha = Math.min(1, z * 1.6) * 0.5;
        g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke();
      }
      g.globalAlpha = 1;
      // highway centre dashes in amber
      for (var d = 0; d < 14; d++) {
        var z1 = ((d + sp * 2) % 14) / 14, z2 = z1 + 0.025;
        var y1 = hz + (H - hz) * z1 * z1, y2 = hz + (H - hz) * z2 * z2;
        g.fillStyle = 'rgba(255,190,60,' + (0.25 + z1 * 0.7) + ')';
        var w1 = 2 + z1 * 16, w2 = 2 + z2 * 16;
        g.beginPath(); g.moveTo(W / 2 - w1, y1); g.lineTo(W / 2 + w1, y1); g.lineTo(W / 2 + w2, y2); g.lineTo(W / 2 - w2, y2); g.fill();
      }
      if (opt.hole) { var h = opt.hole; g.clearRect(h[0], h[1], h[2], h[3]); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- where is a caller? state from the location text ---------- */
  var ST = {AL:['Alabama',32.8,-86.8],AK:['Alaska',64.7,-152],AZ:['Arizona',34.3,-111.7],AR:['Arkansas',34.9,-92.4],CA:['California',37.2,-119.5],CO:['Colorado',39,-105.5],CT:['Connecticut',41.6,-72.7],DE:['Delaware',39,-75.5],FL:['Florida',28.6,-82.4],GA:['Georgia',32.7,-83.4],HI:['Hawaii',20.8,-156.3],ID:['Idaho',44.4,-114.6],IL:['Illinois',40,-89.2],IN:['Indiana',39.9,-86.3],IA:['Iowa',42.1,-93.5],KS:['Kansas',38.5,-98.4],KY:['Kentucky',37.5,-85.3],LA:['Louisiana',31.1,-92],ME:['Maine',45.4,-69.2],MD:['Maryland',39,-76.8],MA:['Massachusetts',42.3,-71.8],MI:['Michigan',44.3,-85.4],MN:['Minnesota',46.3,-94.3],MS:['Mississippi',32.7,-89.7],MO:['Missouri',38.4,-92.5],MT:['Montana',47,-109.6],NE:['Nebraska',41.5,-99.8],NV:['Nevada',39.3,-116.6],NH:['New Hampshire',43.7,-71.6],NJ:['New Jersey',40.2,-74.7],NM:['New Mexico',34.4,-106.1],NY:['New York',42.9,-75.5],NC:['North Carolina',35.6,-79.4],ND:['North Dakota',47.5,-100.5],OH:['Ohio',40.3,-82.8],OK:['Oklahoma',35.6,-97.5],OR:['Oregon',43.9,-120.6],PA:['Pennsylvania',40.9,-77.8],RI:['Rhode Island',41.7,-71.5],SC:['South Carolina',33.9,-80.9],SD:['South Dakota',44.4,-100.2],TN:['Tennessee',35.9,-86.4],TX:['Texas',31.5,-99.3],UT:['Utah',39.3,-111.7],VT:['Vermont',44.1,-72.7],VA:['Virginia',37.5,-78.9],WA:['Washington',47.4,-120.5],WV:['West Virginia',38.6,-80.6],WI:['Wisconsin',44.6,-89.9],WY:['Wyoming',43,-107.5],DC:['Washington DC',38.9,-77]};
  var NICK = {ozarks:'MO',smokies:'TN',panhandle:'FL',appalachia:'WV','bluegrass':'KY','lone star':'TX',chicago:'IL',nashville:'TN',memphis:'TN',louisville:'KY',lexington:'KY',atlanta:'GA',detroit:'MI',dallas:'TX',houston:'TX',denver:'CO',phoenix:'AZ','st. louis':'MO','st louis':'MO','kansas city':'MO',indianapolis:'IN',evansville:'IN',cincinnati:'OH',columbus:'OH',cleveland:'OH',pittsburgh:'PA',philadelphia:'PA',baltimore:'MD',richmond:'VA',charlotte:'NC',raleigh:'NC',birmingham:'AL',jackson:'MS','little rock':'AR','oklahoma city':'OK',tulsa:'OK','new orleans':'LA',miami:'FL',orlando:'FL',tampa:'FL'};
  var DX = {canada:'Canada',ontario:'Canada',quebec:'Canada','nova scotia':'Canada','british columbia':'Canada',alberta:'Canada',manitoba:'Canada',saskatchewan:'Canada','new brunswick':'Canada',newfoundland:'Canada',mexico:'Mexico','puerto rico':'Puerto Rico',england:'UK','united kingdom':'UK',uk:'UK',scotland:'UK',wales:'UK',ireland:'Ireland',australia:'Australia','new zealand':'New Zealand',germany:'Germany',france:'France',italy:'Italy',spain:'Spain',portugal:'Portugal',brazil:'Brazil',argentina:'Argentina',chile:'Chile',colombia:'Colombia',venezuela:'Venezuela',japan:'Japan',philippines:'Philippines','south africa':'South Africa',netherlands:'Netherlands',belgium:'Belgium',poland:'Poland',russia:'Russia',bahamas:'Bahamas',cuba:'Cuba',jamaica:'Jamaica','dominican republic':'Dominican Republic'};
  var DXLL = {Canada:[50,-90],Mexico:[23,-102],'Puerto Rico':[18.2,-66.5],UK:[53,-1.5],Ireland:[53.2,-8],Australia:[-25,134],'New Zealand':[-41,174],Germany:[51,10],France:[46.5,2.5],Italy:[42.8,12.5],Spain:[40.3,-3.7],Portugal:[39.6,-8],Brazil:[-10,-52],Argentina:[-34,-64],Chile:[-33,-71],Colombia:[4.5,-74],Venezuela:[7,-66],Japan:[36,138],Philippines:[12.8,122],'South Africa':[-29,24],Netherlands:[52.2,5.3],Belgium:[50.6,4.6],Poland:[52,19],Russia:[56,38],Bahamas:[24.5,-77.5],Cuba:[21.8,-79.5],Jamaica:[18.1,-77.3],'Dominican Republic':[18.8,-70.3]};
  var NAMES = Object.keys(ST).map(function (k) { return [ST[k][0].toLowerCase(), k]; }).sort(function (a, b) { return b[0].length - a[0].length; });
  function geo(loc) {
    var t = ' ' + String(loc || '').toLowerCase().replace(/st\. /g, 'st ').replace(/[^a-z ]+/g, ' ') + ' ';
    var k, i;
    for (k in DX) if (t.indexOf(' ' + k + ' ') >= 0) return { dx: DX[k], name: DX[k], lat: DXLL[DX[k]][0], lon: DXLL[DX[k]][1] };
    for (i = 0; i < NAMES.length; i++) if (t.indexOf(' ' + NAMES[i][0] + ' ') >= 0) return one(NAMES[i][1]);
    var m = String(loc || '').match(/(?:^|,\s*|\s)([A-Z]{2})\.?\s*$/) || String(loc || '').match(/,\s*([A-Za-z]{2})\b/);
    if (m && ST[m[1].toUpperCase()]) return one(m[1].toUpperCase());
    for (k in NICK) if (t.indexOf(' ' + k + ' ') >= 0) return one(NICK[k]);
    return null;
  }
  function one(c) { return { st: c, name: ST[c][0], lat: ST[c][1], lon: ST[c][2] }; }
  function miles(a, b) {
    if (!a || !b) return 0;
    var R = 3959, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
    var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  function tally(s) { // states, DX, farthest from the base
    var base = geo(s.base) || one('KY'), sts = {}, dx = {}, far = null;
    (s.checkins || []).forEach(function (c) {
      var g = geo(c.loc); if (!g) return;
      if (g.st) sts[g.st] = (sts[g.st] || 0) + 1; else dx[g.dx] = (dx[g.dx] || 0) + 1;
      var d = miles(base, g); if (!far || d > far.mi) far = { mi: d, c: c, g: g };
    });
    return { base: base, states: sts, dx: dx, nStates: Object.keys(sts).length, nDx: Object.keys(dx).length, far: far };
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function qs(k) { return new URLSearchParams(location.search).get(k); }

  window.TCB = { KEY: KEY, DEF: DEF, load: load, save: save, obs: obs, geo: geo, miles: miles, tally: tally, ST: ST, partsIn: partsIn, nextShow: nextShow, sky: sky, esc: esc, qs: qs };
})();
