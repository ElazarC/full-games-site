/* Homepage V3 · everything on the page that is not the 3D world: the selector, the benefits finder, the party form,
   the dock, the dial. Plain script, no dependencies; it works the same when the world cannot run. */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var all = function(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- what shall we play: five doors (tabs), one showcase. The chosen world hops in the scene behind. */
  var tabs = all('.v3-door'), doors = $('v3Doors');
  function select(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab, panel = $(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.classList.toggle('is-on', on); if (on) { panel.removeAttribute('aria-hidden'); panel.removeAttribute('inert'); } else { panel.setAttribute('aria-hidden', 'true'); panel.setAttribute('inert', ''); } }
    });
    if (window.FGWorld && FGWorld.hop) FGWorld.hop(tab.getAttribute('data-world'));
    if (doors && doors.scrollWidth > doors.clientWidth + 4) {
      var d = tab.getBoundingClientRect(), r = doors.getBoundingClientRect();
      doors.scrollBy({ left: (d.left + d.width / 2) - (r.left + r.width / 2), behavior: reduced ? 'auto' : 'smooth' });
    }
    if (focus) tab.focus({ preventScroll: true });
  }
  tabs.forEach(function(tab, i){
    tab.addEventListener('click', function(){ select(tab); });
    tab.addEventListener('keydown', function(e){
      var k = e.key, n = tabs.length, j = -1;
      if (k === 'ArrowLeft' || k === 'ArrowDown') j = (i + 1) % n;          /* RTL: the left arrow moves forward */
      else if (k === 'ArrowRight' || k === 'ArrowUp') j = (i - 1 + n) % n;
      else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
      if (j > -1) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ---- benefits: find my club → what to do next. The site never states the amount: that is the club's. */
  var search = $('v3ClubSearch'), clubs = all('.v3-club'), none = $('v3ClubsNone'), box = $('v3Benefit'), title = $('v3BenefitTitle'), filter = 'all';
  function apply(){
    var q = (search.value || '').trim().toLowerCase(), shown = 0;
    clubs.forEach(function(c){ var ok = (filter === 'all' || c.getAttribute('data-kind') === filter) && (!q || c.getAttribute('data-search').toLowerCase().indexOf(q) > -1); c.hidden = !ok; if (ok) shown++; });
    none.hidden = shown > 0;
    if (q && shown === 1) pick(clubs.filter(function(c){ return !c.hidden; })[0], true);
  }
  function pick(c, quiet){
    clubs.forEach(function(x){ x.setAttribute('aria-pressed', String(x === c)); });
    title.textContent = 'חברי ' + c.getAttribute('data-name') + ': פול גיימס משתתף במועדון שלכם';
    box.hidden = false;
    if (!quiet) box.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }
  if (search) {
    search.addEventListener('input', apply);
    all('.v3-chip').forEach(function(ch){ ch.addEventListener('click', function(){ filter = ch.getAttribute('data-filter'); all('.v3-chip').forEach(function(x){ x.setAttribute('aria-pressed', String(x === ch)); }); apply(); }); });
    clubs.forEach(function(c){ c.addEventListener('click', function(){ pick(c); }); });
  }

  /* ---- the party form carries what was typed into the real date-check form */
  var when = $('v3When');
  if (when) when.addEventListener('submit', function(e){
    e.preventDefault();
    var d = when.elements.date.value, k = when.elements.kids.value, q = [], err = $('v3WhenErr');
    /* say what is missing, next to the field, and stay */
    var bad = !d ? [when.elements.date, 'בחרו תאריך, ונבדוק אם הוא פנוי.'] : (k && (+k < 5 || +k > 60)) ? [when.elements.kids, 'אפשר בין 5 ל-60 ילדים.'] : null;
    [when.elements.date, when.elements.kids].forEach(function(f){ f.removeAttribute('aria-invalid'); });
    if (bad) { bad[0].setAttribute('aria-invalid', 'true'); err.textContent = bad[1]; err.hidden = false; bad[0].focus(); return; }
    err.hidden = true;
    if (d) q.push('date=' + encodeURIComponent(d)); if (k) q.push('kids=' + encodeURIComponent(k));
    location.href = 'birthday.html' + (q.length ? '?' + q.join('&') : '') + '#check-date';
  });

  /* ---- which part of the day we are in: the dial, the tone of the fixed chrome, the dock */
  var secs = all('.v3-sec'), dial = all('#v3Dial a'), dock = $('v3Dock'), arc = $('arcade'), arcCopy = $('v3ArcCopy'), foot = document.querySelector('.v3-foot'), world = $('v3World'), tick = false;
  function run(){
    tick = false;
    var vh = window.innerHeight, mid = vh * 0.5, cur = secs[0];
    secs.forEach(function(s){ var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; });
    document.body.setAttribute('data-tone', cur.getAttribute('data-tone') || 'day');
    var id = cur.id === 'real' ? 'boss' : cur.id;
    dial.forEach(function(a){ a.classList.toggle('is-on', a.getAttribute('href') === '#' + id); });
    /* the dock steps aside where the page already offers the same action */
    if (dock) { var away = cur.id === 'boss' || cur.id === 'finale' || window.scrollY < vh * 0.4; var m = $('fgMobile'); if (m && !m.hidden) away = true; if (foot && foot.getBoundingClientRect().top < vh * 0.9) away = true; dock.classList.toggle('is-away', away); }
    /* the world fades away as the footer comes up, so nothing of it peeks over the footer's edge */
    if (world && foot) { var ft = foot.getBoundingClientRect().top, end = Math.max(vh - foot.offsetHeight, vh * 0.3), wo = Math.max(0, Math.min(1, (ft - end) / Math.max(1, vh * 0.95 - end)));   /* gone by the time the page ends */ world.style.opacity = wo < 1 ? wo.toFixed(3) : ''; world.style.visibility = wo < 0.01 ? 'hidden' : ''; }
    /* the words of the arcade leave as the camera starts to move in */
    if (arc && arcCopy && !document.documentElement.classList.contains('v3-static')) {
      var r = arc.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh))), o = 1 - Math.max(0, Math.min(1, (p - 0.12) / 0.2));
      arcCopy.style.opacity = o.toFixed(3); arcCopy.style.transform = 'translate3d(0,' + ((1 - o) * -24).toFixed(1) + 'px,0)'; arcCopy.style.pointerEvents = o < 0.4 ? 'none' : '';
      arcCopy.style.visibility = o < 0.01 ? 'hidden' : '';
    }
  }
  window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  window.addEventListener('resize', run, { passive: true });
  run();

  /* ---- no WebGL: the world module marks the page static; if the module never loads at all, do it here */
  window.addEventListener('load', function(){ setTimeout(function(){ if (!window.FGWorld || !FGWorld.ready) document.documentElement.classList.add('v3-static'); }, 6000); });
})();
