/* Homepage V3 · everything on the page that is not the 3D world: the selector, the party tabs, the birthday chooser,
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

  /* ---- tabs in a glass (what the party includes, the steps, the rooms, the questions) */
  all('.v3-tabs__list').forEach(function(list){
    var ts = all('[role="tab"]', list);
    function show(t, focus){
      ts.forEach(function(x){ var on = x === t, p = $(x.getAttribute('aria-controls')); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; if (p) p.hidden = !on; });
      if (focus) t.focus();
    }
    ts.forEach(function(t, i){
      t.addEventListener('click', function(){ show(t); });
      t.addEventListener('keydown', function(e){
        var n = ts.length, j = e.key === 'ArrowLeft' ? (i + 1) % n : e.key === 'ArrowRight' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
        if (j > -1) { e.preventDefault(); show(ts[j], true); }
      });
    });
  });

  /* ---- the birthday chooser: three choices, then the message as the venue would get it. Nothing is sent. */
  var PRICE = 79, form = $('v3BookForm'), sum = $('v3Sum'), daysBox = $('v3Days');
  var DAY = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], LET = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];
  if (daysBox) {
    /* the next three weeks, without Saturdays (closed). A row of days you swipe: no browser date picker */
    var d = new Date(), html = '', n = 0, off = 0;
    d.setHours(12, 0, 0, 0);
    while (n < 18) {
      if (d.getDay() !== 6) {
        var dm = d.getDate() + '.' + (d.getMonth() + 1), top = off === 0 ? 'היום' : off === 1 ? 'מחר' : LET[d.getDay()];
        html += '<label class="v3-day"><input type="radio" name="date" value="' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '" data-say="' + (d.getDay() === 5 ? 'שישי' : 'יום ' + DAY[d.getDay()]) + ', ' + dm + '"><span><small>' + top + '</small><b>' + dm + '</b></span></label>';
        n++;
      }
      d.setDate(d.getDate() + 1); off++;
    }
    daysBox.innerHTML = html;
  }
  function val(name){ var c = form.querySelector('input[name="' + name + '"]:checked'); return c || null; }
  if (form) {
    var err = $('v3BookErr');
    form.addEventListener('change', function(){ err.hidden = true; all('.v3-q', form).forEach(function(q){ q.removeAttribute('data-bad'); }); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var day = val('date'), kids = val('kids'), laser = val('laser');
      var miss = !day ? ['date', 'בחרו יום, ונבדוק אם הוא פנוי.'] : !kids ? ['kids', 'כמה ילדים מגיעים? בחרו מספר.'] : !laser ? ['laser', 'עם לייזר טאג או בלי?'] : null;
      if (miss) {
        var first = form.querySelector('input[name="' + miss[0] + '"]'), q = first.closest('.v3-q');
        q.setAttribute('data-bad', 'true'); err.textContent = miss[1]; err.hidden = false; first.focus(); return;
      }
      var k = +kids.value, withLaser = laser.value === 'yes', room = k <= 15 ? 18 : k <= 20 ? 25 : 60;
      $('v3SumMsg').textContent = 'היי פול גיימס! רוצים לחגוג יום הולדת ב' + day.getAttribute('data-say') + ', עם ' + k + ' ילדים, ' + (withLaser ? 'כולל לייזר טאג' : 'בלי לייזר') + '. התאריך פנוי?';
      $('v3SumRoom').textContent = room + ' מ"ר, חדר פרטי רק לכם';
      $('v3SumPrice').textContent = 'החל מ-' + (PRICE * k).toLocaleString('he-IL') + ' ₪ (' + PRICE + ' ₪ לילד)' + (withLaser ? ', והלייזר בתוספת' : '');
      form.hidden = true; sum.hidden = false; sum.focus({ preventScroll: true });
      if (sum.getBoundingClientRect().top < 80) sum.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    });
    $('v3SumBack').addEventListener('click', function(){ sum.hidden = true; form.hidden = false; $('v3BookTitle').scrollIntoView({ block: 'nearest' }); var c = form.querySelector('input:checked') || form.querySelector('input'); if (c) c.focus({ preventScroll: true }); });
  }

  /* ---- which part of the day we are in: the dial, the tone of the fixed chrome, the dock */
  var secs = all('.v3-sec'), dial = all('#v3Dial a'), dock = $('v3Dock'), arc = $('arcade'), arcCopy = $('v3ArcCopy'), foot = document.querySelector('.v3-foot'), world = $('v3World'), tick = false;
  function run(){
    tick = false;
    var vh = window.innerHeight, mid = vh * 0.5, cur = secs[0];
    secs.forEach(function(s){ var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; });
    document.body.setAttribute('data-tone', cur.getAttribute('data-tone') || 'day');
    var id = cur.id === 'drop' ? 'pick' : cur.id;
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
  /* the loader: out once the world has drawn (or at 3.5s whatever happens), never before 1.2s */
  (function(){
    var root = document.documentElement, el = document.getElementById('v3Loader');
    if (!el || !root.classList.contains('v3-loading')) return;
    var t0 = performance.now(), done = false;
    function out(){ if (done) return; done = true; el.classList.add('is-out'); root.classList.remove('v3-loading'); root.setAttribute('data-loaded', ''); setTimeout(function(){ el.remove(); }, 800); }
    (function wait(){ if (done) return; var t = performance.now() - t0; if ((window.FGWorld && (FGWorld.ready || FGWorld.failed) && t > 1200) || t > 3500) out(); else setTimeout(wait, 100); })();
  })();
})();
