/* Trucks CB Sales roll call: Listen helper.
   Listens to the radio sound, writes down what's said (Whisper, free, runs on this computer)
   and suggests check-ins. It never adds anyone by itself: one tap adds a suggestion. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, E = function (t) { return TCB.esc(t); };
  var DEMO = /[?&]demo=1/.test(location.search);

  /* ---------- turning words into check-in suggestions ---------- */
  var U = { zero: 0, oh: 0, o: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
  var TEEN = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  var TENS = { twenty: 2, thirty: 3, forty: 4, fifty: 5, sixty: 6, seventy: 7, eighty: 8, ninety: 9 };
  var SKIPNUM = { '104': 1, '73': 1, '88': 1, '1033': 1, '1034': 1, '1020': 1, '1036': 1, '33': 1 };
  var STOP = ('i a an the hey hi roger okay ok yeah yes no mr mister man brother sir copy good night morning evening thanks thank you we that this '
    + 'double oh here there over breaker break channel check checking number old right well alright all come back go ahead read mail reading '
    + 'once again appreciate doubt about it its it\'s just real really what how who your my our out on in at to for of and but so '
    + 'radio station base mobile handle location gonna got get one two three four five six seven eight nine ten this is from hello did now being will go night know hope marry').split(' ');
  var STOPS = {}; STOP.forEach(function (w) { STOPS[w] = 1; });
  function numbers(text) {
    var tok = text.toLowerCase().replace(/[-–]/g, ' ').replace(/[,.;:!?]+/g, ' | ').replace(/[^a-z0-9| ]+/g, ' ').split(/\s+/).filter(Boolean), out = [], run = '', src = [], skip = false, skipped = {};
    function end() { if (run.length >= 2 && run.length <= 5 && !SKIPNUM[run] && !skip && !skipped[run] && !(run[0] === '0' && run.length < 3)) out.push({ n: run, words: src.join(' ') }); if (skip) skipped[run] = 1; run = ''; src = []; skip = false; }
    function begin(i) { if (!run) { var pv = tok[i - 1]; skip = pv === 'channel' || pv === 'on' || pv === 'ch'; } }
    for (var i = 0; i < tok.length; i++) {
      var w = tok[i], nx = tok[i + 1];
      if (w !== '|' && (/^\d+$/.test(w) || U[w] !== undefined || TEEN[w] !== undefined || TENS[w] !== undefined || w === 'double' || w === 'triple')) begin(i);
      if (/^\d+$/.test(w)) { run += w; src.push(w); continue; }
      if ((w === 'double' || w === 'triple') && nx && (U[nx] !== undefined || /^\d$/.test(nx))) {
        var d = U[nx] !== undefined ? String(U[nx]) : nx; run += w === 'double' ? d + d : d + d + d; src.push(w, nx); i++; continue;
      }
      if (U[w] !== undefined && (w !== 'o' && w !== 'oh' || run || (nx && (U[nx] !== undefined || nx === 'double')))) { run += String(U[w]); src.push(w); continue; }
      if (TEEN[w] !== undefined) { run += String(TEEN[w]); src.push(w); continue; }
      if (TENS[w] !== undefined) { var t = TENS[w]; if (nx && U[nx] !== undefined && U[nx] > 0) { run += String(t) + String(U[nx]); src.push(w, nx); i++; } else { run += String(t) + '0'; src.push(w); } continue; }
      end();
    }
    end();
    return out;
  }
  function knownIn(text, hist) {
    var t = ' ' + text.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ') + ' ', best = null;
    Object.keys(hist || {}).forEach(function (k) {
      var e = hist[k], h = (e.h || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim();
      if (h.length >= 3 && t.indexOf(' ' + h + ' ') >= 0 && (!best || h.length > best.h.length)) best = { e: e, h: h };
    });
    return best && best.e;
  }
  function handles(text) {
    var out = [], re = /(?:^|[^A-Za-z])((?:[A-Z][a-z']+)(?:\s+[A-Z][a-z']+){0,2})/g, m;
    while ((m = re.exec(text))) {
      var words = [], all = m[1].split(/\s+/), at = m.index + m[0].indexOf(m[1]), before = text.slice(0, at).replace(/\s+$/, '');
      var after = text.slice(at + m[1].length);
      if (all.length === 1 && (!before || /[.!?]$/.test(before)) && !/^[,\s]*(here|checking|coming|on the side|for the check)/i.test(after)) continue; // one capital word starting a sentence is just a sentence
      for (var i = 0; i < all.length; i++) { var w = all[i]; if (TCB.geo(w)) { if (words.length) break; else continue; } if (!STOPS[w.toLowerCase()] && w.indexOf("'") < 0) words.push(w); else if (words.length) break; }
      if (words.length) out.push(words.join(' '));
    }
    return out;
  }
  function parse(text, opt) {
    opt = opt || {};
    var known = knownIn(text, opt.hist), ns = numbers(text).filter(function (x) { return x.n !== String(opt.ch || ''); }), g = TCB.geo(text);
    var hs = handles(text);
    var mr = text.match(/\bMr\.?\s+([A-Z][A-Za-z']+(?:\s+[A-Z][A-Za-z']+){0,2})/); if (mr) { var mh = handles(mr[1])[0]; if (mh) { hs = hs.filter(function (x) { return x !== mh; }); hs.unshift(mh); } }
    if (known) return { n: known.n || (ns[0] && ns[0].n) || '', h: known.h || '', loc: known.loc || (g ? g.name : ''), known: true };
    var s = { n: ns[0] ? ns[0].n : '', h: hs[0] || '', loc: g ? g.name : '' };
    var have = (s.n ? 1 : 0) + (s.h ? 1 : 0) + (s.loc ? 1 : 0);
    return have >= 2 ? s : null;
  }
  window.tcbListenParse = parse; window.tcbListenNumbers = numbers;

  /* ---------- the speech model, in its own worker so typing never stutters ---------- */
  var worker = null, ready = false, busy = false, jobs = {}, jobN = 0;
  function startWorker(onProgress) {
    if (worker) return Promise.resolve();
    var code = "import {pipeline, env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2';\n" +
      "env.allowLocalModels=false; try{ await caches.keys(); }catch(e){ env.useBrowserCache=false; }\n" +
      "let asr=null;\n" +
      "self.onmessage=async(e)=>{ const m=e.data; try{\n" +
      " if(m.type==='load'){ asr=await pipeline('automatic-speech-recognition','Xenova/whisper-base.en',{dtype:'q8',progress_callback:p=>self.postMessage({type:'progress',p})}); self.postMessage({type:'ready'}); }\n" +
      " else if(m.type==='run'){ const r=await asr(m.audio,{max_new_tokens:60,no_repeat_ngram_size:3}); self.postMessage({type:'text',id:m.id,text:(r&&r.text)||''}); }\n" +
      "}catch(err){ self.postMessage({type:'error',id:m.id,msg:String(err&&err.message||err)}); } };";
    return new Promise(function (res, rej) {
      try { worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), { type: 'module' }); }
      catch (e) { return rej(e); }
      worker.onmessage = function (e) {
        var m = e.data;
        if (m.type === 'progress') onProgress(m.p);
        else if (m.type === 'ready') { ready = true; res(); }
        else if (m.type === 'text') { busy = false; var cb = jobs[m.id]; delete jobs[m.id]; if (cb) cb(m.text); }
        else if (m.type === 'error') { busy = false; if (!ready) rej(new Error(m.msg)); else status('Hiccup: ' + m.msg, true); }
      };
      worker.onerror = function (e) { rej(new Error(e.message || 'The speech model could not start')); };
      worker.postMessage({ type: 'load' });
    });
  }
  function transcribe(audio, cb) { busy = true; var id = ++jobN; jobs[id] = cb; worker.postMessage({ type: 'run', id: id, audio: audio }, [audio.buffer]); }

  /* ---------- audio in ---------- */
  var ctx = null, stream = null, proc = null, ring = new Float32Array(16000 * 20), ringPos = 0, ringFill = 0, timer = null, on = false;
  var demoAudio = null, lastEnd = 0;
  function pushSamples(x, rate) { // downsample to 16 kHz into the ring buffer
    var step = rate / 16000;
    for (var p = 0; p < x.length; p += step) { ring[ringPos] = x[Math.floor(p)]; ringPos = (ringPos + 1) % ring.length; ringFill = Math.min(ring.length, ringFill + 1); }
  }
  function lastSeconds(s) {
    var n = Math.min(ringFill, Math.floor(s * 16000)), out = new Float32Array(n);
    for (var i = 0; i < n; i++) out[i] = ring[(ringPos - n + i + ring.length) % ring.length];
    return out;
  }
  function clip() { try { var f = window.parent && window.parent.document.getElementById('scr'); return f && f.contentWindow.tcbClip; } catch (e) { return null; } }
  function loadDemoAudio() {
    if (demoAudio) return Promise.resolve();
    status('Getting the demo clip\'s sound...');
    return fetch('clip/stream.mp4').then(function (r) { return r.arrayBuffer(); }).then(function (b) {
      var c = new (window.AudioContext || window.webkitAudioContext)(); return c.decodeAudioData(b);
    }).then(function (buf) {
      var off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000), s = off.createBufferSource(); s.buffer = buf; s.connect(off.destination); s.start();
      return off.startRendering();
    }).then(function (r) { demoAudio = r.getChannelData(0); });
  }
  function listDevices() {
    var sel = $('lsSrc'); if (!sel || !navigator.mediaDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (ds) {
      var keep = sel.value, html = DEMO ? '<option value="demo">The demo stream clip</option>' : '';
      ds.filter(function (d) { return d.kind === 'audioinput'; }).forEach(function (d, i) { html += '<option value="' + E(d.deviceId) + '">' + E(d.label || ('Sound input ' + (i + 1))) + '</option>'; });
      sel.innerHTML = html || '<option value="">Your computer\'s sound input</option>';
      if (keep) sel.value = keep; var saved = localStorage.getItem('tcbLsSrc'); if (!keep && saved) sel.value = saved;
      if (!sel.value && sel.options.length) sel.selectedIndex = 0;
    }).catch(function () {});
  }

  function status(t, bad) { var s = $('lsStatus'); if (s) { s.textContent = t; s.style.color = bad ? '#ff9ba4' : '#8ea3cf'; } }
  function start() {
    var src = $('lsSrc').value; localStorage.setItem('tcbLsSrc', src);
    on = true; $('lsGo').textContent = 'Stop listening'; $('lsGo').classList.add('danger'); $('lsCard').classList.add('on');
    status('Loading the speech model (about 80 MB the first time, then it\'s saved on this computer)...');
    (src === 'demo' ? Promise.resolve() : openMic(src))
      .then(function () { if (src !== 'demo' && DEMO) status('Your mic is on: talk and the screen goes on transmit. Loading the speech model for suggestions...');
        return startWorker(function (p) { if (p && p.status === 'progress' && p.file && /onnx/.test(p.file)) status('Loading the speech model: ' + Math.round(p.progress || 0) + '%'); }); })
      .then(function () { return src === 'demo' ? loadDemoAudio() : null; })
      .then(function () { if (!on) return; status(src === 'demo' ? 'Listening to the demo clip. Suggestions show up below.' : DEMO ? 'Listening to your mic. In this demo your voice also puts the screen on transmit: talk and watch it go red TX.' : 'Listening. Suggestions show up below.'); lastEnd = 0; timer = setInterval(tick, 700); })
      .catch(function (e) { status('Could not start listening: ' + (e && e.message || e) + (location.protocol === 'file:' ? ' (If this panel is inside OBS, try opening control.html in Chrome for the Listen helper.)' : ''), true); stop(true); });
  }
  function openMic(id) {
    return navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      stream = st; listDevices();
      ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.resume) ctx.resume();
      var s = ctx.createMediaStreamSource(st); proc = ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = function (e) {
        var x = e.inputBuffer.getChannelData(0); pushSamples(x, ctx.sampleRate);
        if (DEMO) { var r = 0; for (var i = 0; i < x.length; i += 4) r += x[i] * x[i]; r = Math.sqrt(r / (x.length / 4));
          var lv = Math.max(0, Math.min(1, (20 * Math.log10(r + 1e-9) + 52) / 40));
          try { var w = window.parent.document.getElementById('scr').contentWindow; w.__micLv = lv; w.__micAt = Date.now(); } catch (er) {} }
      };
      s.connect(proc); proc.connect(ctx.destination); ringFill = 0;
    });
  }
  function stop(silent) {
    on = false; clearInterval(timer); timer = null;
    if (proc) { try { proc.disconnect(); } catch (e) {} proc = null; }
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; }
    $('lsGo').textContent = 'Start listening'; $('lsGo').classList.remove('danger'); $('lsCard').classList.remove('on');
    if (!silent) status('Stopped.');
  }
  var SEG = 6, lastMicAt = 0;
  function tick() {
    if (!on || busy || !ready) return;
    var audio;
    if (demoAudio) {
      var v = clip(); if (!v || v.paused) return;
      var t = v.currentTime; if (t < lastEnd - 2) lastEnd = Math.max(0, t - SEG);
      if (t - lastEnd < SEG) return;
      var a = Math.max(0, lastEnd - 1), b = t; lastEnd = t;
      audio = demoAudio.slice(Math.floor(a * 16000), Math.floor(b * 16000));
    } else {
      if (Date.now() - lastMicAt < SEG * 1000) return; lastMicAt = Date.now();
      audio = lastSeconds(SEG + 1);
      if (audio.length < 16000) return;
    }
    var rms = 0; for (var i = 0; i < audio.length; i += 8) rms += audio[i] * audio[i]; rms = Math.sqrt(rms / (audio.length / 8));
    if (rms < 0.003) return; // silence
    transcribe(audio, heard);
  }

  /* ---------- what it heard ---------- */
  var lines = [], sugs = [], dismissed = {};
  function heard(text) {
    text = String(text || '').replace(/♪[^♪]*♪?|\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim(); if (!text || text.length < 3) return;
    var ws = text.toLowerCase().split(/\W+/).filter(Boolean), uniq = {}; ws.forEach(function (w) { uniq[w] = 1; });
    if (ws.length > 8 && Object.keys(uniq).length / ws.length < 0.35) return; // stuck repeating itself over static
    if (text.length > 220) text = text.slice(0, 220) + '...';
    lines.push(text); if (lines.length > 4) lines.shift();
    $('lsText').innerHTML = lines.map(function (l) { return '<div>' + E(l) + '</div>'; }).join('');
    var S = window.tcbCtl ? window.tcbCtl.state() : TCB.load(), hist = window.tcbCtl ? window.tcbCtl.hist() : {};
    var s = parse(text, { hist: hist, ch: S.ch });
    if (!s) return;
    var key = (s.h || s.n).toLowerCase();
    if (dismissed[key]) return;
    if ((S.checkins || []).some(function (c) { return (c.h && c.h.toLowerCase() === (s.h || '').toLowerCase()) || (s.n && c.n === s.n && !s.h); })) return;
    if (sugs.some(function (x) { return (x.h || x.n).toLowerCase() === key; })) return;
    s.text = text; s.at = Date.now(); sugs.unshift(s); if (sugs.length > 6) sugs.pop();
    paint();
  }
  function paint() {
    $('lsSug').innerHTML = sugs.length ? sugs.map(function (s, i) {
      return '<div class="lsS" data-i="' + i + '"><div class="lsW"><b>' + E([s.n, s.h].filter(Boolean).join(' · ') || '?') + '</b>' + (s.loc ? ' <span>' + E(s.loc) + '</span>' : '') + (s.known ? ' <em>known caller</em>' : '') + '<small>heard: "' + E(s.text.slice(0, 110)) + '"</small></div>'
        + '<button data-a="add">Add</button><button data-a="fix">Fix first</button><button data-a="no" class="danger">✕</button></div>';
    }).join('') : '<div class="hint">Nothing to suggest yet. When someone says their number, handle or location, it shows up here.</div>';
  }
  function fill(s) { $('n').value = s.n || ''; $('h').value = s.h || ''; $('l').value = s.loc || ''; $('h').dispatchEvent(new Event('input')); }

  /* ---------- the card ---------- */
  function init() {
    var card = $('lsCard'); if (!card) return;
    listDevices();
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', listDevices);
    $('lsGo').onclick = function () { if (on) stop(); else start(); };
    $('lsSug').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var i = +b.closest('.lsS').dataset.i, s = sugs[i]; if (!s) return;
      if (b.dataset.a === 'add') { fill(s); $('add').click(); sugs.splice(i, 1); }
      else if (b.dataset.a === 'fix') { fill(s); sugs.splice(i, 1); $('h').focus(); }
      else { dismissed[(s.h || s.n).toLowerCase()] = 1; sugs.splice(i, 1); }
      paint();
    };
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
