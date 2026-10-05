/* Homepage V2 · interface: the quick selector, the benefits finder, the birthday starter. No scroll effects here. */
(function(){
  function $(id){ return document.getElementById(id); }
  function all(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Award polish: keep the selector fast, but make it read as five playful Full Games worlds rather than generic UI tabs. */
  var polish = document.createElement('style');
  polish.id = 'v2AwardPolish';
  polish.textContent = [
    '.v2-pick{overflow:clip}',
    '.v2-pick .v2-wrap{gap:34px}',
    '.v2-pick h2{font-size:clamp(42px,6vw,82px);line-height:.94;letter-spacing:-.025em;max-width:9ch;text-wrap:balance}',
    '.v2-tabs{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;align-items:stretch;perspective:900px}',
    '.v2-tab{position:relative;isolation:isolate;min-height:148px;padding:18px 16px 16px;flex-direction:column;justify-content:flex-end;align-items:flex-start;overflow:hidden;border-radius:30px;box-shadow:0 7px 0 #1b1f4b;transform:translateY(0) rotate(var(--v2-tilt,0deg));transition:transform 220ms cubic-bezier(.2,.8,.2,1),box-shadow 220ms ease,background 180ms ease}',
    '.v2-tab:nth-child(1){--v2-tilt:1.2deg}.v2-tab:nth-child(2){--v2-tilt:-1deg}.v2-tab:nth-child(3){--v2-tilt:.7deg}.v2-tab:nth-child(4){--v2-tilt:-.8deg}.v2-tab:nth-child(5){--v2-tilt:1deg}',
    '.v2-tab::before{content:"";position:absolute;z-index:-1;width:128px;height:128px;inset:-38px -34px auto auto;border-radius:50%;background:rgba(230,248,102,.46);transform:scale(.78);transition:transform 260ms cubic-bezier(.2,.9,.2,1),opacity 180ms ease}',
    '.v2-tab img{position:absolute;inset:12px auto auto 12px;width:84px;height:84px;transform:rotate(5deg);filter:drop-shadow(0 10px 9px rgba(27,31,75,.2))}',
    '.v2-tab span{position:relative;z-index:2;max-width:11ch;font-size:clamp(17px,1.55vw,22px);line-height:1.02}',
    '.v2-tab:hover{transform:translateY(-7px) rotate(0deg);box-shadow:0 14px 0 #1b1f4b}',
    '.v2-tab:hover::before,.v2-tab[aria-selected="true"]::before{transform:scale(1.18)}',
    '.v2-tab:hover img,.v2-tab[aria-selected="true"] img{transform:rotate(-7deg) scale(1.1)}',
    '.v2-tab[aria-selected="true"]{background:#e6f866;transform:translateY(3px) rotate(0deg);box-shadow:0 4px 0 #1b1f4b}',
    '.v2-panel{position:relative;grid-template-columns:minmax(220px,.72fr) minmax(0,1.28fr);min-height:310px;gap:clamp(24px,5vw,68px);padding:clamp(26px,4vw,54px);border-radius:38px;box-shadow:0 10px 0 #1b1f4b;overflow:hidden}',
    '.v2-panel::after{content:"בחרתם עולם";position:absolute;inset:22px auto auto 26px;font-size:12px;font-weight:700;letter-spacing:.08em;opacity:.48}',
    '.v2-panel__prop{max-width:280px;justify-self:center;transform:rotate(-4deg)}',
    '.v2-panel__body h3{font-size:clamp(38px,5vw,68px);letter-spacing:-.025em}',
    '.v2-panel__body p{font-size:clamp(18px,1.7vw,22px)}',
    '.v2-panel__fact{font-size:clamp(20px,2vw,27px)}',
    'html.v2-ball-muted .v2-ball{opacity:.42!important;filter:saturate(.82);transition:opacity 180ms ease}',
    '@media(max-width:899px){.v2-pick{padding-bottom:72px}.v2-pick h2{font-size:clamp(40px,12vw,62px)}.v2-tabs{display:flex;gap:10px;overflow-x:auto;padding:3px 4px 15px;margin-inline:-4px;scroll-snap-type:x proximity;scrollbar-width:none}.v2-tabs::-webkit-scrollbar{display:none}.v2-tab{flex:0 0 132px;min-height:128px;scroll-snap-align:start;border-radius:26px;transform:none}.v2-tab img{width:70px;height:70px}.v2-tab:hover,.v2-tab[aria-selected="true"]{transform:translateY(2px)}.v2-panel{grid-template-columns:108px minmax(0,1fr);min-height:0;gap:18px;padding:24px 20px;border-radius:28px}.v2-panel::after{display:none}.v2-panel__prop{width:108px}.v2-panel__body h3{font-size:34px}}',
    '@media(max-width:520px){.v2-panel{grid-template-columns:1fr}.v2-panel__prop{width:92px;justify-self:start;margin-bottom:-6px}.v2-panel__body .fg-row{gap:8px}}',
    '@media(prefers-reduced-motion:reduce){.v2-tab,.v2-tab img,.v2-tab::before,.v2-panel__prop{transition:none!important;animation:none!important;transform:none!important}}'
  ].join('');
  document.head.appendChild(polish);

  /* The ball is connective tissue while the user is choosing or finding a benefit: present, but deliberately quiet. */
  var quietHosts = [document.getElementById('pick'), document.getElementById('benefits')].filter(Boolean);
  if (quietHosts.length && 'IntersectionObserver' in window) {
    var visibleQuiet = new Set();
    new IntersectionObserver(function(entries){
      entries.forEach(function(entry){ if (entry.isIntersecting) visibleQuiet.add(entry.target); else visibleQuiet.delete(entry.target); });
      document.documentElement.classList.toggle('v2-ball-muted', visibleQuiet.size > 0);
    }, { rootMargin:'-12% 0px -12% 0px', threshold:0.08 }).observe(quietHosts[0]);
    if (quietHosts[1]) {
      var quietObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){ if (entry.isIntersecting) visibleQuiet.add(entry.target); else visibleQuiet.delete(entry.target); });
        document.documentElement.classList.toggle('v2-ball-muted', visibleQuiet.size > 0);
      }, { rootMargin:'-12% 0px -12% 0px', threshold:0.08 });
      quietObserver.observe(quietHosts[1]);
    }
  }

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