/* Homepage V2 · interface: the quick selector, the benefits finder, the birthday starter. No scroll effects here. */
(function(){
  function $(id){ return document.getElementById(id); }
  function all(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---- quick selector: tabs. Hover previews on desktop, click or arrow keys select. A navigation tool, not a show. ---- */
  var tabs = all('.v2-tab');
  function select(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab, panel = $(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.hidden = !on; if (on) { panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in'); } }
    });
    if (focus) tab.focus();
  }
  var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches, ht = 0;
  tabs.forEach(function(tab, i){
    tab.addEventListener('click', function(){ select(tab); });
    if (hoverable) {
      tab.addEventListener('mouseenter', function(){ clearTimeout(ht); ht = setTimeout(function(){ if (tab.getAttribute('aria-selected') !== 'true') select(tab); }, 110); });
      tab.addEventListener('mouseleave', function(){ clearTimeout(ht); });
    }
    tab.addEventListener('keydown', function(e){
      var k = e.key, n = tabs.length, j = -1;
      /* RTL: the left arrow moves forward */
      if (k === 'ArrowLeft' || k === 'ArrowDown') j = (i + 1) % n;
      else if (k === 'ArrowRight' || k === 'ArrowUp') j = (i - 1 + n) % n;
      else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
      if (j > -1) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ---- benefits: recognise → find my club → understand → continue to purchase ---- */
  var search = $('v2ClubSearch'), clubs = all('.v2-club'), none = $('v2ClubsNone'), box = $('v2Benefit'), filter = 'all';
  function norm(s){ return (s || '').toLowerCase().replace(/["'׳״+\-\s]/g, ''); }
  function apply(){
    var q = norm(search.value), shown = 0;
    clubs.forEach(function(c){
      var ok = (filter === 'all' || c.dataset.kind === filter) && (!q || norm(c.dataset.search).indexOf(q) > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    none.hidden = shown > 0;
    /* one match left: show its benefit straight away */
    if (q && shown === 1) pick(clubs.filter(function(c){ return !c.hidden; })[0], true);
  }
  function pick(c, quiet){
    clubs.forEach(function(x){ x.setAttribute('aria-pressed', String(x === c)); });
    $('v2BenefitTitle').textContent = 'חברי ' + c.dataset.name + ': פול גיימס משתתף במועדון שלכם';
    box.hidden = false;
    if (!quiet) box.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  if (search) {
    search.addEventListener('input', apply);
    clubs.forEach(function(c){ c.addEventListener('click', function(){ pick(c); }); });
    all('.v2-chip').forEach(function(ch){
      ch.addEventListener('click', function(){
        filter = ch.dataset.filter;
        all('.v2-chip').forEach(function(x){ x.setAttribute('aria-pressed', String(x === ch)); });
        apply();
      });
    });
  }

  /* ---- birthday boss level: the celebration starts once, when the scene arrives ---- */
  var boss = $('boss'), conf = $('v2Confetti');
  if (conf) {
    var cols = ['#e6f866', '#ffd23f', '#5cc8f5', '#b79df7', '#ffffff', '#1b1f4b'], n = window.innerWidth < 900 ? 12 : 22, html = '';
    for (var i = 0; i < n; i++) {
      var left = (i * 37 + 11) % 100, d = ((i * 53) % 90) / 100, t = 1.9 + ((i * 29) % 13) / 10, x = ((i * 71) % 160) - 80, r = 300 + (i * 97) % 500;
      html += '<i style="left:' + left + '%;background:' + cols[i % cols.length] + ';--d:' + d + 's;--t:' + t + 's;--x:' + x + 'px;--r:' + r + 'deg;--sy:' + (6 + (i * 13) % 40) + '%"></i>';
    }
    conf.innerHTML = html;
  }
  if (boss && 'IntersectionObserver' in window) {
    new IntersectionObserver(function(es, io){ if (es[0].isIntersecting) { boss.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.35 }).observe(boss);
  } else if (boss) boss.classList.add('is-in');

  /* ---- "when are we celebrating?": the visitor has already started the booking when they reach the birthday page ---- */
  var when = $('v2When'), date = $('v2Date');
  if (date) {
    var now = new Date(), iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.min = iso;
  }
  if (when) when.addEventListener('submit', function(e){
    e.preventDefault();
    var q = [];
    if (date.value) q.push('date=' + encodeURIComponent(date.value));
    if ($('v2Kids').value) q.push('kids=' + encodeURIComponent($('v2Kids').value));
    location.href = 'birthday.html' + (q.length ? '?' + q.join('&') : '') + '#check-date';
  });
})();

/* background words: a slow drift to the left while their section crosses the screen */
(function(){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var words = [].slice.call(document.querySelectorAll('.v2 .fg-giant')).map(function(el){ return { el: el, host: el.closest('section') || el.parentNode, last: null }; });
  if (!words.length) return;
  var tick = false;
  function run(){
    tick = false;
    var vh = window.innerHeight, range = Math.min(window.innerWidth * 0.16, 190);
    words.forEach(function(w){
      var r = w.host.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var t = (vh - r.top) / (vh + r.height), x = Math.round((0.5 - t) * range * 2) / 2;      /* enters from the right, leaves to the left */
      if (x !== w.last) { w.last = x; w.el.style.setProperty('--drift', x + 'px'); }
    });
  }
  window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  window.addEventListener('resize', run, { passive: true });
  run();
})();
