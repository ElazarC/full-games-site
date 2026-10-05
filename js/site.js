/* Header: the "המתחם" dropdown and the mobile menu. */
(function(){
  var btn = document.getElementById('fgMegaBtn'), mega = document.getElementById('fgMega');
  var burger = document.getElementById('fgBurger'), mob = document.getElementById('fgMobile'), close = document.getElementById('fgClose');
  function setMega(open){ if (!mega) return; mega.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
  function setMob(open){ if (!mob) return; mob.hidden = !open; document.documentElement.style.overflow = open ? 'hidden' : ''; }
  if (btn) btn.addEventListener('click', function(e){ e.preventDefault(); setMega(mega.hidden); });
  if (burger) burger.addEventListener('click', function(e){ e.preventDefault(); setMob(true); });
  if (close) close.addEventListener('click', function(e){ e.preventDefault(); setMob(false); });
  document.addEventListener('click', function(e){
    if (mega && !mega.hidden && !mega.contains(e.target) && !btn.contains(e.target)) setMega(false);
    var a = e.target.closest && e.target.closest('a');
    if (a && mega && mega.contains(a)) setMega(false);
    if (a && mob && mob.contains(a) && a !== close) setMob(false);
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { setMega(false); setMob(false); } });
})();

/* Continuous sky: every section's background moves to a fixed layer; layers cross-fade by scroll position.
   Between a light world and a dark one the fade passes through a coral "sunset" layer, so the mix never turns muddy. */
(function(){
  var root = document.querySelector('body > .fg-page:not(.fg-mobile)');
  if (!root) return;
  var secs = [], sky = document.createElement('div');
  sky.className = 'fg-sky'; sky.setAttribute('aria-hidden', 'true');
  function isDark(cs){ var m = cs.color.match(/[\d.]+/g) || [0, 0, 0]; return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 150; }
  Array.prototype.forEach.call(root.children, function(el){
    var cs = getComputedStyle(el);
    var hasBg = cs.backgroundImage !== 'none' || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent');
    if (!hasBg || el.tagName === 'FOOTER' || cs.position === 'absolute' || cs.position === 'fixed') return;
    var s = { el: el, dark: isDark(cs), layer: document.createElement('i'), bridge: null };
    s.layer.style.backgroundImage = cs.backgroundImage; s.layer.style.backgroundColor = cs.backgroundColor;
    var prev = secs[secs.length - 1];
    sky.appendChild(s.layer);
    if (prev && prev.dark !== s.dark) {
      s.bridge = document.createElement('i');
      s.bridge.style.backgroundImage = s.dark
        ? 'linear-gradient(180deg,#ff8a5c 0%,#ff4f5e 45%,#8a3fa0 100%)'
        : 'linear-gradient(180deg,#8a3fa0 0%,#ff4f5e 55%,#ffb36b 100%)';
      sky.appendChild(s.bridge);
    }
    secs.push(s);
  });
  if (secs.length < 2) return;
  document.body.insertBefore(sky, document.body.firstChild);
  secs.forEach(function(s){ s.el.classList.add('fg-skyed'); });
  document.documentElement.classList.add('has-sky');
  var ticking = false;
  function ease(o){ o = o < 0 ? 0 : o > 1 ? 1 : o; return o * o * (3 - 2 * o); }
  function update(){
    ticking = false;
    var vh = window.innerHeight, mid = vh * 0.5;
    for (var i = 1; i < secs.length; i++) {
      var s = secs[i], top = s.el.getBoundingClientRect().top;
      var band = vh * (s.bridge ? 0.9 : 0.6);
      var o = (mid + band * 0.5 - top) / band;
      o = o < 0 ? 0 : o > 1 ? 1 : o;
      if (s.bridge) {
        /* first half: the sunset comes in over the old sky; second half: the new sky comes in under it and the sunset leaves */
        s.layer.style.opacity = o < 0.5 ? '0' : '1';
        s.bridge.style.opacity = (o < 0.5 ? ease(o * 2) : 1 - ease((o - 0.5) * 2)).toFixed(3);
      } else {
        s.layer.style.opacity = ease(o).toFixed(3);
      }
    }
  }
  function onScroll(){ if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

/* Live "open now" indicator. Hours: Sun–Thu 10:00–19:30; Friday and holiday eves 10:00 until two hours before
   Shabbat/holiday begins (candle lighting, computed from the sunset in Holon); Saturday and holidays closed.
   In production the hours and the holiday dates come from the site's options page. */
(function(){
  var OPEN = 10 * 60, CLOSE = 19 * 60 + 30, LAT = 32.011, LON = 34.774, CANDLES_BEFORE_SUNSET = 20, CLOSE_BEFORE_CANDLES = 120, SOON = 45;
  var HOLIDAYS = ['2026-10-03', '2027-04-22', '2027-04-28', '2027-06-11', '2027-10-02', '2027-10-03', '2027-10-11', '2027-10-16', '2027-10-23'];
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  function ilNow(){
    var p = {}, f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    f.formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day, min: (+p.hour % 24) * 60 + +p.minute };
  }
  function key(y, m, d){ return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; }
  function addDays(o, n){ var t = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
  function dow(o){ return new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay(); }
  function isHoliday(o){ return HOLIDAYS.indexOf(key(o.y, o.m, o.d)) > -1; }
  /* sunset in Holon, as minutes after local midnight (NOAA approximation, good to a minute or two) */
  function sunset(o){
    var rad = Math.PI / 180, N = Math.floor((Date.UTC(o.y, o.m - 1, o.d) - Date.UTC(o.y, 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (N - 1 + 0.5);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(dec)) - Math.tan(LAT * rad) * Math.tan(dec)) / rad;
    var utc = 720 - 4 * (LON - ha) - eq;
    var noonUtc = Date.UTC(o.y, o.m - 1, o.d, 12);
    var off = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', hour: '2-digit', hour12: false }).format(new Date(noonUtc)) - 12;
    return Math.round(utc + off * 60);
  }
  /* opening window of a given day, or null when closed */
  function hours(o){
    var w = dow(o);
    if (w === 6 || isHoliday(o)) return null;
    if (w === 5 || isHoliday(addDays(o, 1))) {
      var close = Math.floor((sunset(o) - CANDLES_BEFORE_SUNSET - CLOSE_BEFORE_CANDLES) / 5) * 5;
      return close > OPEN ? [OPEN, close] : null;
    }
    return [OPEN, CLOSE];
  }
  function hhmm(m){ var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }
  function state(){
    var n = ilNow(), h = hours(n);
    if (h && n.min >= h[0] && n.min < h[1]) return { cls: h[1] - n.min <= SOON ? 'soon' : 'open', label: h[1] - n.min <= SOON ? 'נסגר בקרוב' : 'פתוח עכשיו', sub: 'עד', time: hhmm(h[1]) };
    if (h && n.min < h[0]) return { cls: 'closed', label: 'סגור עכשיו', sub: 'נפתח היום ב-', time: hhmm(h[0]) };
    for (var i = 1; i < 10; i++) {
      var d = addDays(n, i), hh = hours(d);
      if (hh) return { cls: 'closed', label: 'סגור עכשיו', sub: i === 1 ? 'נפתח מחר ב-' : 'נפתח ביום ' + DAYS[dow(d)] + ' ב-', time: hhmm(hh[0]) };
    }
    return { cls: 'closed', label: 'סגור עכשיו', sub: '', time: '' };
  }
  function paint(){
    var s = state();
    Array.prototype.forEach.call(document.querySelectorAll('.fg-status'), function(el){
      el.classList.remove('fg-status--open', 'fg-status--soon', 'fg-status--closed');
      el.classList.add('fg-status--' + s.cls);
      var short = el.closest('.fg-mobile') && s.cls !== 'closed';
      el.innerHTML = '<span class="fg-status__dot"></span>' + s.label + (short || !s.time ? '' : ' <span class="fg-status__sub">· ' + s.sub + (s.sub === 'עד' ? ' ' : '') + '<span dir="ltr">' + s.time + '</span></span>');
    });
    /* the coming Friday's closing time */
    var n = ilNow(), f = addDays(n, (5 - dow(n) + 7) % 7), fh = hours(f);
    Array.prototype.forEach.call(document.querySelectorAll('[data-fg-friday]'), function(el){ el.textContent = fh ? '10:00–' + hhmm(fh[1]) : 'סגור'; });
  }
  paint(); setInterval(paint, 60000);
  window.fgStatus = state;
})();

/* Lead forms (demo): required-field hearts, friendly validation, and a thank-you state. Nothing is sent anywhere yet. */
(function(){
  Array.prototype.forEach.call(document.querySelectorAll('form[data-fg-form]'), function(form){
    var req = form.querySelectorAll('[required]'), hearts = form.querySelectorAll('.fg-heart');
    function ok(el){
      var v = el.value.trim();
      if (!v) return false;
      if (el.type === 'tel') { var d = v.replace(/\D/g, ''); return /^0\d{8,9}$/.test(d); }
      return true;
    }
    function progress(){
      var n = 0; Array.prototype.forEach.call(req, function(el){ if (ok(el)) n++; });
      Array.prototype.forEach.call(hearts, function(h, i){ h.classList.toggle('fg-heart--on', i < n); });
      var box = form.querySelector('.fg-hearts'); if (box) box.setAttribute('aria-label', 'מולאו ' + n + ' מתוך ' + req.length + ' שדות החובה');
    }
    function mark(el, msg){
      var f = el.closest('.fg-field'); if (!f) return;
      var e = f.querySelector('.fg-field__error');
      f.classList.toggle('fg-field--error', !!msg);
      if (msg && !e) { e = document.createElement('span'); e.className = 'fg-field__error'; f.appendChild(e); }
      if (e) { e.textContent = msg || ''; e.hidden = !msg; }
    }
    form.addEventListener('input', function(e){ progress(); if (e.target.matches('[required]') && ok(e.target)) mark(e.target, ''); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var first = null;
      Array.prototype.forEach.call(req, function(el){
        var good = ok(el);
        mark(el, good ? '' : (el.type === 'tel' && el.value.trim() ? 'נראה שחסרה ספרה, בדקו את מספר הטלפון' : 'רגע, חסר לנו את זה'));
        if (!good && !first) first = el;
      });
      if (first) { first.focus(); return; }
      form.innerHTML = '<div class="fg-thanks"><h2 style="margin:0;font-size:clamp(30px,3.4vw,44px)">תודה! הפרטים אצלנו.</h2><p style="margin:0;font-size:18px">' + (form.getAttribute('data-thanks') || '') +
        '</p><a class="fg-btn fg-btn--secondary" href="https://wa.me/972533873891" target="_blank" rel="noopener">וואטסאפ</a></div>';
      form.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    progress();
  });
})();

/* Always a call to action: compact sticky header, and the action dock that appears once the hero buttons scroll away.
   The dock steps aside while the section that holds the same action (a form) is on screen, and while a menu is open. */
(function(){
  var dock = document.getElementById('fgDock'), root = document.documentElement;
  if (dock) root.classList.add('has-dock');
  var target = dock && dock.getAttribute('data-hide') ? document.getElementById(dock.getAttribute('data-hide')) : null;
  var footer = document.querySelector('footer.fg-page'), pulsed = false;
  function onScreen(el, margin){ if (!el) return false; var r = el.getBoundingClientRect(); return r.top < window.innerHeight - margin && r.bottom > margin; }
  function update(){
    var y = window.scrollY;
    root.classList.toggle('is-scrolled', y > 40);
    if (!dock) return;
    var mob = document.getElementById('fgMobile'), menuOpen = mob && !mob.hidden;
    var show = y > Math.min(420, window.innerHeight * 0.5) && !onScreen(target, 120) && !menuOpen;
    dock.classList.toggle('on', show);
    /* one friendly nudge when the visitor reaches the last part of the page */
    if (show && !pulsed && footer && footer.getBoundingClientRect().top < window.innerHeight * 1.6) { pulsed = true; dock.classList.add('pulse'); }
  }
  var tick = false;
  window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(function(){ tick = false; update(); }); } }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  document.addEventListener('click', function(e){
    setTimeout(update, 0);
    /* measurement hook: every action click reports where it was clicked (GA4/GTM picks this up in production) */
    var a = e.target.closest && e.target.closest('a.fg-btn, a[data-cta]');
    if (a && window.dataLayer) window.dataLayer.push({ event: 'cta_click', cta_text: a.textContent.trim(), cta_location: a.getAttribute('data-cta') || 'page', cta_target: a.getAttribute('href') });
  });
  update();
})();
