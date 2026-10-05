/* Homepage V2 · interface: the quick selector, the benefits finder, the birthday starter. No scroll effects here. */
(function(){
  function $(id){ return document.getElementById(id); }
  function all(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---- the selector: five doors (tabs) and one showcase. Click, tap or arrow keys choose; hover only makes the prop answer. ---- */
  var tabs = all('.v2-door'), doors = $('v2Doors'), show = $('v2Show');
  function select(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab, panel = $(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.classList.toggle('is-on', on); if (on) { panel.removeAttribute('aria-hidden'); panel.removeAttribute('inert'); } else { panel.setAttribute('aria-hidden', 'true'); panel.setAttribute('inert', ''); } }
    });
    var w = tab.getAttribute('data-world');
    if (show) { show.setAttribute('data-world', w); all('.v2-show__sky', show).forEach(function(k){ k.classList.toggle('is-on', k.getAttribute('data-world') === w); }); }
    /* on a phone the chosen door slides into view inside its own row (the page itself does not move) */
    if (doors && doors.scrollWidth > doors.clientWidth + 4) {
      var d = tab.getBoundingClientRect(), r = doors.getBoundingClientRect();
      doors.scrollBy({ left: (d.left + d.width / 2) - (r.left + r.width / 2), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (focus) tab.focus({ preventScroll: true });
  }
  tabs.forEach(function(tab, i){
    tab.addEventListener('click', function(){ select(tab); });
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
      var t = (vh - r.top) / (vh + r.height), x = Math.round((0.5 - t) * range * 2) / 2;
      if (x !== w.last) { w.last = x; w.el.style.setProperty('--drift', x + 'px'); }
    });
  }
  window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  window.addEventListener('resize', run, { passive: true });
  run();
})();
/* hero: the worlds around Gaimi lean a little towards the pointer (desktop only) */
(function(){
  var hero = document.getElementById('hero');
  if (!hero || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var props = [].slice.call(hero.querySelectorAll('.v2-orbit')), tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  function run(){
    x += (tx - x) * 0.1; y += (ty - y) * 0.1;
    props.forEach(function(p, i){ var k = 10 + (i % 3) * 7; p.style.setProperty('--px', (x * k).toFixed(1) + 'px'); p.style.setProperty('--py', (y * k).toFixed(1) + 'px'); });
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(run) : 0;
  }
  hero.addEventListener('pointermove', function(e){ var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
  hero.addEventListener('pointerleave', function(){ tx = ty = 0; if (!raf) raf = requestAnimationFrame(run); });
})();
