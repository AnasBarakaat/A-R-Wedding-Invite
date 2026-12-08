/* Anas & Reem · wedding site */
(function () {
  'use strict';

  var C = window.WEDDING_CONFIG || {};
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var SVGNS = 'http://www.w3.org/2000/svg';
  var SPARK = 'M0 -1 Q0.13 -0.13 1 0 Q0.13 0.13 0 1 Q-0.13 0.13 -1 0 Q-0.13 -0.13 0 -1Z';

  function $(id) { return document.getElementById(id); }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function store(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { return null; }
    return null;
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  /* =========================================================
     1 · Twinkling star field
     ========================================================= */
  (function buildField() {
    var field = $('skyField');
    if (!field) return;
    var seed = 20261212;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var W = 1600, H = 1000, frag = document.createDocumentFragment(), i, g, inner;
    for (i = 0; i < 160; i++) {
      g = svg('g', { transform: 'translate(' + (rnd() * W).toFixed(1) + ' ' + (rnd() * H).toFixed(1) + ')' });
      inner = svg('g', { 'class': 'tw tw-dot', style: '--t:' + (2 + rnd() * 3).toFixed(2) + 's;--d:-' + (rnd() * 5).toFixed(2) + 's' }, g);
      svg('circle', { r: (0.6 + rnd() * 1.5).toFixed(2), fill: rnd() > 0.85 ? '#F2E9B8' : '#F7F2EC' }, inner);
      frag.appendChild(g);
    }
    for (i = 0; i < 36; i++) {
      var s = 3 + rnd() * 7;
      g = svg('g', { transform: 'translate(' + (rnd() * W).toFixed(1) + ' ' + (rnd() * H).toFixed(1) + ') scale(' + s.toFixed(2) + ')' });
      inner = svg('g', { 'class': 'tw', style: '--t:' + (2.2 + rnd() * 2.4).toFixed(2) + 's;--d:-' + (rnd() * 4).toFixed(2) + 's' }, g);
      svg('path', { d: SPARK, fill: rnd() > 0.7 ? '#F2E9B8' : '#F7F2EC' }, inner);
      frag.appendChild(g);
    }
    field.appendChild(frag);
  })();

  /* =========================================================
     2 · Connect the stars (swipe)
     ========================================================= */
  var SKIES = {
    libra: { name: 'Libra', latin: 'Libra · the scales',
      pts: [[16, 82], [30, 46], [55, 10], [78, 40], [70, 76], [84, 94]], path: [0, 1, 2, 3, 4, 5] },
    pisces: { name: 'Pisces', latin: 'Pisces · the two fish',
      pts: [[80, 50], [89, 42], [96, 52], [88, 61], [66, 60], [47, 69], [8, 90], [15, 66], [22, 42], [27, 20], [17, 6]],
      path: [0, 1, 2, 3, 0, 4, 5, 6, 7, 8, 9, 10] }
  };
  var LEDE = coarse
    ? 'Swipe across the stars to draw the sign.\nStart at the one that’s blinking.'
    : 'Click and drag across the stars to draw the sign.\nStart at the one that’s blinking.';
  function setLede(text) {   // \n becomes a line break
    ledeEl.textContent = '';
    text.split('\n').forEach(function (part, i) {
      if (i) ledeEl.appendChild(document.createElement('br'));
      ledeEl.appendChild(document.createTextNode(part));
    });
  }

  var skyEl = $('sky'), box = $('skyBox'), gGhost = $('ghosts'), gLines = $('lines'), rubber = $('rubber'),
      gStars = $('cstars'), btnWrap = $('starButtons'), countEl = $('skyCount'), titleEl = $('sky-title'),
      ledeEl = $('skyLede'), nameEl = $('skyName'), nextLink = $('skyNext');
  var picks = Array.prototype.slice.call(document.querySelectorAll('.pick'));
  var sky = { sign: 'libra', step: 0, drawing: false, last: null, done: false };

  function cur() { return SKIES[sky.sign]; }
  function P(i) { var p = cur().pts[i]; return { x: 6 + p[0] * 0.88, y: 6 + p[1] * 0.88 }; }
  function nextIdx() { var s = cur(); return sky.step < s.path.length ? s.path[sky.step] : -1; }

  function buildSky() {
    var s = cur();
    gGhost.textContent = ''; gLines.textContent = ''; gStars.textContent = ''; btnWrap.textContent = '';
    for (var k = 1; k < s.path.length; k++) {
      var a = P(s.path[k - 1]), b = P(s.path[k]);
      svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, gGhost);
    }
    s.pts.forEach(function (_, i) {
      var p = P(i);
      var g = svg('g', { transform: 'translate(' + p.x + ' ' + p.y + ')' }, gStars);
      var star = svg('g', { 'class': 'cstar', 'data-i': i, style: '--d:-' + (i * 0.27).toFixed(2) + 's' }, g);
      svg('circle', { 'class': 'ring', r: 2.8 }, star);
      var sc = svg('g', { transform: 'scale(3.3)' }, star);
      svg('path', { 'class': 'core', d: SPARK }, sc);

      var b = document.createElement('button');
      b.type = 'button';
      b.style.left = p.x + '%';
      b.style.top = p.y + '%';
      b.addEventListener('click', function (e) {
        if (e.detail === 0 && i === nextIdx()) { connect(); focusNext(); }   // keyboard only: taps don't count
      });
      btnWrap.appendChild(b);
    });
    update();
  }

  function update() {
    var s = cur(), n = nextIdx(), lit = {};
    s.path.slice(0, sky.step).forEach(function (i) { lit[i] = true; });
    Array.prototype.forEach.call(gStars.querySelectorAll('.cstar'), function (g) {
      var i = +g.getAttribute('data-i');
      g.classList.toggle('is-next', i === n);
      g.classList.toggle('is-done', !!lit[i] && i !== n);
    });
    Array.prototype.forEach.call(btnWrap.children, function (b, i) {
      b.tabIndex = i === n ? 0 : -1;
      b.setAttribute('aria-label', 'Star ' + (i + 1) + (i === n ? ', next. Press Enter to join it' : lit[i] ? ', joined' : ''));
    });
    countEl.textContent = Object.keys(lit).length + ' of ' + s.pts.length + ' stars';
  }

  function focusNext() {
    var n = nextIdx();
    if (n >= 0 && btnWrap.children[n]) btnWrap.children[n].focus();
  }

  function connect() {
    var s = cur();
    if (sky.step > 0) {
      var a = P(s.path[sky.step - 1]), b = P(s.path[sky.step]);
      svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, gLines);
    }
    sky.step++;
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { /* ignore */ } }
    update();
    if (sky.step >= s.path.length) complete();
  }

  function complete() {
    sky.done = true;
    skyEl.classList.add('is-done');
    rubber.classList.remove('on');
    titleEl.textContent = 'There it is. ' + cur().name + '.';
    ledeEl.textContent = 'Now scroll down. Someone has news.';
    nameEl.textContent = cur().latin;
    nextLink.hidden = false;
    unlock();
    store('ar-sky', '1');
  }

  function resetSky() {
    sky.step = 0; sky.done = false; sky.drawing = false;
    skyEl.classList.remove('is-done');
    titleEl.textContent = 'First, a small task.';
    setLede(LEDE);
    nameEl.textContent = '';
    nextLink.hidden = true;
    rubber.classList.remove('on');
    buildSky();
  }

  function local(e) {
    var r = box.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100, unit: 100 / r.width };
  }
  function segDist(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    var t = L ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / L, 0, 1) : 0;
    var x = a.x + t * dx - p.x, y = a.y + t * dy - p.y;
    return Math.sqrt(x * x + y * y);
  }
  function sweep(a, b) {
    var s = cur(), R = Math.max(6, 26 * b.unit), guard = 0;
    while (!sky.done && sky.step < s.path.length && guard++ < 24) {
      if (segDist(P(s.path[sky.step]), a, b) <= R) connect(); else break;
    }
  }
  function drawRubber(p) {
    if (sky.step < 1 || sky.done || !sky.drawing) { rubber.classList.remove('on'); return; }
    var a = P(cur().path[sky.step - 1]);
    rubber.setAttribute('x1', a.x); rubber.setAttribute('y1', a.y);
    rubber.setAttribute('x2', p.x); rubber.setAttribute('y2', p.y);
    rubber.classList.add('on');
  }

  box.addEventListener('pointerdown', function (e) {
    if (sky.done) return;
    sky.drawing = true;
    try { box.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    var p = local(e);
    sky.last = p;
    sweep(p, p);
    drawRubber(p);
    e.preventDefault();
  });
  box.addEventListener('pointermove', function (e) {
    if (!sky.drawing || sky.done) return;
    var evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    if (!evs.length) evs = [e];
    for (var i = 0; i < evs.length; i++) {
      var p = local(evs[i]);
      sweep(sky.last, p);
      sky.last = p;
    }
    drawRubber(sky.last);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
    box.addEventListener(t, function () { sky.drawing = false; rubber.classList.remove('on'); });
  });

  picks.forEach(function (btn) {
    btn.addEventListener('click', function () {
      sky.sign = btn.getAttribute('data-sign');
      picks.forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      resetSky();
    });
  });
  $('skyReset').addEventListener('click', resetSky);
  if (C.signCaption) { var cap = $('signCaption'); cap.textContent = C.signCaption; cap.hidden = false; }
  setLede(LEDE);
  buildSky();

  /* scroll lock until the sign is drawn (never for returning guests, deep links or screens too short to fit it) */
  function unlock() { root.classList.remove('sky-locked'); }
  (function lock() {
    if (store('ar-sky') === '1') return;
    if (location.hash && location.hash !== '#sky') return;
    if (window.scrollY > 10) return;
    if (skyEl.scrollHeight > window.innerHeight + 4) return;
    root.classList.add('sky-locked');
  })();
  Array.prototype.forEach.call(document.querySelectorAll('a[href="#names"]'), function (a) {
    a.addEventListener('click', unlock);
  });

  /* =========================================================
     3 · Names reveal
     ========================================================= */
  if ('IntersectionObserver' in window && !reduce) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
    }, { threshold: 0.35 });
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (n) { revealIO.observe(n); });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (n) { n.classList.add('in'); });
  }

  /* =========================================================
     4 · Countdown
     ========================================================= */
  var target = Date.parse(C.weddingStartUTC || '2026-12-12T17:00:00Z');
  var cd = { d: $('cdDays'), h: $('cdHours'), m: $('cdMins'), s: $('cdSecs'), text: $('cdText') };
  var lastMinute = -1;
  function tick() {
    var left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
    cd.d.textContent = pad2(d); cd.h.textContent = pad2(h); cd.m.textContent = pad2(m); cd.s.textContent = pad2(s);
    var minute = Math.floor(left / 60);
    if (minute !== lastMinute) {
      lastMinute = minute;
      cd.text.textContent = left > 0
        ? d + ' days, ' + h + ' hours and ' + m + ' minutes until the wedding.'
        : 'It’s the wedding day.';
    }
  }
  tick();
  setInterval(tick, 1000);

  /* =========================================================
     5 · Through the window (scroll zoom)
     ========================================================= */
  var win = $('window'), scene = $('scene'), winDark = false, navTone = function () {};
  var winFades = [], gardenLayer = $('gardenLayer');
  if (win && scene && !reduce) {
    root.classList.add('fx');
    win.classList.add('zoom');
    winFades = Array.prototype.slice.call(win.querySelectorAll('.win-copy > *'));
  }
  /* zoom into the middle cell of the left pane until it fills the screen */
  var CELL = { x: 342.5 / 1002, y: 698 / 1216, w: 151 / 1002, h: 216 / 1216 };   // the glass pane the zoom flies into
  var winSticky = win.querySelector('.win-sticky'), papers = Array.prototype.slice.call(win.querySelectorAll('.win-paper'));
  var winGrain = win.querySelector('.win-grain');
  var zoomMax = 20;
  function measureZoom() {
    if (!win.classList.contains('zoom')) return;
    var prev = scene.style.transform;
    scene.style.transform = 'none';
    var sr = scene.getBoundingClientRect(), wr = winSticky.getBoundingClientRect();
    scene.style.transform = prev;
    var ox = sr.left - wr.left + CELL.x * sr.width, oy = sr.top - wr.top + CELL.y * sr.height;
    var cw = CELL.w * sr.width, ch = CELL.h * sr.height;
    zoomMax = 1.12 * Math.max(2 * ox / cw, 2 * (wr.width - ox) / cw, 2 * oy / ch, 2 * (wr.height - oy) / ch, 2);
  }
  function placePaper() {
    var sr = scene.getBoundingClientRect(), wr = winSticky.getBoundingClientRect();
    var L = sr.left - wr.left + 1, T = sr.top - wr.top + 1, Rr = sr.right - wr.left - 1, B = sr.bottom - wr.top - 1;
    var W = wr.width, H = wr.height;
    function set(el, x, y, w, h) { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = Math.max(0, w) + 'px'; el.style.height = Math.max(0, h) + 'px'; }
    set(papers[0], 0, 0, W, T);                    // above the window
    set(papers[1], 0, B, W, H - B);                // below
    set(papers[2], 0, T - 1, L, B - T + 2);        // left
    set(papers[3], Rr, T - 1, W - Rr, B - T + 2);  // right
  }
  function winFrame() {
    if (!win.classList.contains('zoom')) return;
    var r = win.getBoundingClientRect();
    var total = r.height - winSticky.offsetHeight;   // the distance the window page stays pinned
    if (total <= 0) return;
    var p = clamp(-r.top / total, 0, 1);
    var fade = clamp((p - 0.1) / 0.28, 0, 1);
    var z = clamp((p - 0.18) / 0.82, 0, 1);
    var scale = 1 + z * z * z * (zoomMax - 1);
    scene.style.transform = 'scale(' + scale.toFixed(3) + ')';
    winFades.forEach(function (n) { n.style.opacity = (1 - fade).toFixed(3); });
    if (winGrain) winGrain.style.opacity = (1 - z).toFixed(3);
    placePaper();
    var dark = scale > 3;
    if (dark !== winDark) { winDark = dark; navTone(); }
  }
  if (win.classList.contains('zoom')) {
    measureZoom();
    winFrame();
    window.addEventListener('resize', function () { measureZoom(); winFrame(); });
  }

  /* =========================================================
     6 · Agenda: highlight one moment at a time while scrolling
     ========================================================= */
  var ag = $('agenda'), agItems = Array.prototype.slice.call(document.querySelectorAll('.ag-item'));
  var agWrap = $('agendaWrap'), agFill = $('agFill'), agTrack = ag.querySelector('.ag-track'), agView = ag.querySelector('.agenda-viewport');
  agItems.forEach(function (it) {
    var holder = it.querySelector('.ag-star');
    var s = svg('svg', { viewBox: '-1.4 -1.4 2.8 2.8', 'aria-hidden': 'true' }, holder);
    svg('circle', { 'class': 'halo', r: 1.05 }, s);
    svg('path', { 'class': 'spark', d: SPARK }, s);
  });
  var agActive = -1, agY = null;
  function agDots() {
    return agItems.map(function (it) { var st = it.querySelector('.ag-star'); return it.offsetTop + st.offsetTop + st.offsetHeight / 2; });
  }
  function agSetActive(a) {
    if (a === agActive) return;
    agActive = a;
    agItems.forEach(function (it, i) {
      it.classList.toggle('is-active', i === a);
      it.classList.toggle('is-past', i < a);
      it.classList.toggle('is-future', i > a);
    });
  }
  if (reduce) {
    agItems.forEach(function (it) { it.classList.add('is-past'); });
    requestAnimationFrame(function () {
      var ys = agDots();
      agTrack.style.top = agFill.style.top = ys[0] + 'px';
      agTrack.style.bottom = 'auto';
      agTrack.style.height = agFill.style.height = (ys[ys.length - 1] - ys[0]) + 'px';
    });
  } else {
    ag.classList.add('animated');
    agSetActive(0);
  }
  function agFrame() {
    if (!ag.classList.contains('animated')) return;
    var r = ag.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    if (total <= 0) return;
    var p = clamp(-r.top / total, 0, 1);
    var n = agItems.length, t = p * (n - 1);
    agSetActive(Math.round(t));
    var ys = agDots();
    var i0 = Math.floor(t), i1 = Math.min(n - 1, i0 + 1), y = ys[i0] + (ys[i1] - ys[i0]) * (t - i0);
    agTrack.style.top = agFill.style.top = ys[0] + 'px';
    agTrack.style.bottom = 'auto';
    agTrack.style.height = (ys[n - 1] - ys[0]) + 'px';
    agFill.style.height = Math.max(0, y - ys[0]) + 'px';
    var want = agView.clientHeight * 0.36 - y;
    agY = agY === null ? want : agY + (want - agY) * 0.2;
    agWrap.style.transform = 'translate3d(0,' + agY.toFixed(1) + 'px,0)';
  }

  /* one animation loop for the two scroll scenes, running only while one is on screen */
  var onScreen = { win: false, ag: false }, looping = false;
  function loop() {
    if (onScreen.win) winFrame();
    if (onScreen.ag) agFrame();
    if (onScreen.win || onScreen.ag) requestAnimationFrame(loop); else looping = false;
  }
  function kick() { if (!looping && (onScreen.win || onScreen.ag)) { looping = true; requestAnimationFrame(loop); } }
  if ('IntersectionObserver' in window) {
    var sceneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === win) onScreen.win = en.isIntersecting;
        if (en.target === ag) onScreen.ag = en.isIntersecting;
      });
      kick();
    }, { rootMargin: '100px 0px' });
    if (win && win.classList.contains('zoom')) sceneIO.observe(win);
    if (ag.classList.contains('animated')) sceneIO.observe(ag);
  }
  window.addEventListener('resize', function () { agY = null; kick(); });

  /* =========================================================
     7 · RSVP
     ========================================================= */
  var url = String(C.appsScriptUrl || '').trim();
  var live = /^https:\/\/script\.google(usercontent)?\.com\//.test(url);
  var form = $('rsvpForm'), nameIn = $('guestName'), emailIn = $('guestEmail'), submitBtn = $('rsvpSubmit'),
      nameErr = $('nameError'), emailErr = $('emailError'), formErr = $('formError'), done = $('rsvpDone');
  if (!live) $('previewNote').hidden = false;
  if (C.rsvpDeadline) { var dl = $('rsvpDeadline'); dl.textContent = C.rsvpDeadline; dl.hidden = false; }

  function fieldError(input, holder, msg) {
    holder.textContent = msg || '';
    holder.hidden = !msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', holder.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  }
  function formError(msg) { formErr.textContent = msg || ''; formErr.hidden = !msg; }
  function showDone(status, email) {
    var titles = { resent: 'You’re already on the list.' };
    var texts = {
      saved: 'Your pass is on its way to ' + email + '. Show the QR code at the door on the 12th.',
      resent: 'We’ve sent your pass to ' + email + ' again. Show the QR code at the door on the 12th.',
      pending: 'Your pass will reach ' + email + ' soon. Show the QR code at the door on the 12th.'
    };
    $('doneTitle').textContent = titles[status] || 'You’re on the list.';
    $('doneText').textContent = texts[status] || texts.saved;
    form.hidden = true;
    done.hidden = false;
    done.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formError('');
    var name = nameIn.value.replace(/\s+/g, ' ').trim();
    var email = emailIn.value.trim().toLowerCase();
    var bad = false;
    if (name.length < 2) { fieldError(nameIn, nameErr, 'Please enter your full name.'); bad = true; } else fieldError(nameIn, nameErr, '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fieldError(emailIn, emailErr, 'Please enter a valid email address, so we can send your pass.'); bad = true; } else fieldError(emailIn, emailErr, '');
    if (bad) { (nameErr.hidden ? emailIn : nameIn).focus(); return; }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    function finish() { submitBtn.disabled = false; submitBtn.textContent = 'Send my RSVP'; }

    if (!live) { setTimeout(function () { finish(); showDone('saved', email); }, 900); return; }

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    fetch(url, { method: 'POST', body: new URLSearchParams({ action: 'rsvp', name: name, email: email }), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) showDone(data.status, email);
        else formError((data && data.message) || 'Something went wrong. Please try again.');
      })
      .catch(function () { formError('We couldn’t reach the RSVP service. Check your connection and try again.'); })
      .then(function () { clearTimeout(timer); finish(); });
  });
  $('rsvpAgain').addEventListener('click', function () {
    form.reset();
    done.hidden = true;
    form.hidden = false;
    nameIn.focus();
  });

  /* calendar */
  (function () {
    var start = (C.weddingStartUTC || '2026-12-12T17:00:00Z').replace(/[-:]/g, '').replace(/\.\d+/, '');
    var end = (C.weddingEndUTC || '2026-12-13T01:00:00Z').replace(/[-:]/g, '').replace(/\.\d+/, '');
    var q = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Anas & Reem’s Wedding',
      dates: start + '/' + end,
      location: 'Jumeirah Gulf of Bahrain, Ulfa & Wafaa Ballroom',
      details: 'Ladies from 8:00 PM, gentlemen from 10:30 PM. Bring the QR pass from your RSVP email.'
    });
    $('calGoogle').href = 'https://calendar.google.com/calendar/render?' + q.toString();
  })();

  /* =========================================================
     8 · FAQ (from config.js)
     ========================================================= */
  (function () {
    var list = $('faqList');
    (C.faq || []).forEach(function (item) {
      if (!item || !item.q || !item.a) return;
      var d = document.createElement('details');
      var s = document.createElement('summary');
      var q = document.createElement('span'); q.textContent = item.q;
      var pm = document.createElement('span'); pm.className = 'pm'; pm.setAttribute('aria-hidden', 'true');
      s.appendChild(q); s.appendChild(pm);
      var p = document.createElement('p'); p.innerHTML = item.a;
      d.appendChild(s); d.appendChild(p);
      list.appendChild(d);
    });
  })();

  /* =========================================================
     9 · Pill navigation
     ========================================================= */
  (function () {
    var nav = $('pillNav');
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-sec]'));
    links.forEach(function (a) { a.addEventListener('click', unlock); });

    // highlight the section in the middle of the screen
    if ('IntersectionObserver' in window) {
      var secIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            var on = a.getAttribute('data-sec') === en.target.id;
            a.classList.toggle('is-current', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-48% 0px -48% 0px' });
      ['sky', 'names', 'window', 'agenda', 'rsvp', 'faq'].forEach(function (id) { if ($(id)) secIO.observe($(id)); });
    }

    // light or dark pill, depending on what is behind it
    var queued = false;
    function tone() {
      queued = false;
      var r = nav.getBoundingClientRect(), t = 'light';
      var els = document.elementsFromPoint ? document.elementsFromPoint(window.innerWidth / 2, r.top + r.height / 2) : [];
      for (var i = 0; i < els.length; i++) {
        if (nav.contains(els[i]) || !els[i].closest) continue;
        var sec = els[i].closest('[data-tone]');
        if (!sec) continue;
        t = sec.getAttribute('data-tone');
        if (sec.id === 'window' && winDark) t = 'dark';
        break;
      }
      if (nav.getAttribute('data-tone') !== t) nav.setAttribute('data-tone', t);
    }
    navTone = function () { if (!queued) { queued = true; requestAnimationFrame(tone); } };
    window.addEventListener('scroll', navTone, { passive: true });
    window.addEventListener('resize', navTone);
    tone();
  })();
})();
