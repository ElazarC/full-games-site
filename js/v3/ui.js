/* Homepage V3 · everything on the page that is not the 3D world: the selector, the party tabs, the open/closed status,
   the birthday chooser, the benefits club, the dock, the dial. Plain script, no dependencies; it works the same when the world cannot run. */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var all = function(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* a reload starts at the opening, not halfway down (a phone otherwise restores the old place under the loader) */
  if ('scrollRestoration' in history && !location.hash) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

  /* ---- what shall we play: five doors (tabs), one showcase. The chosen world hops in the scene behind. */
  var tabs = all('.v3-door'), doors = $('v3Doors');
  function select(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab, panel = $(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.classList.toggle('is-on', on); if (on) { panel.removeAttribute('aria-hidden'); panel.removeAttribute('inert'); } else { panel.setAttribute('aria-hidden', 'true'); panel.setAttribute('inert', ''); } }
    });
    if (window.FGWorld && FGWorld.hop) FGWorld.hop(tab.getAttribute('data-world'));
    if (hpin.on && !hpin.auto) { var i = tabs.indexOf(tab); window.scrollTo({ top: hpin.top + (hpin.len * i / Math.max(1, tabs.length - 1)), behavior: reduced ? 'auto' : 'smooth' }); }
    else if (!hpin.on && doors && doors.scrollWidth > doors.clientWidth + 4) {
      var d = tab.getBoundingClientRect(), r = doors.getBoundingClientRect();
      doors.scrollBy({ left: (d.left + d.width / 2) - (r.left + r.width / 2), behavior: reduced ? 'auto' : 'smooth' });
    }
    if (focus) tab.focus({ preventScroll: true });
  }
  /* on a phone the doors are a row wider than the screen: the section holds still and the vertical scroll walks the row
     sideways, so every door passes by, and the one in the middle is the one shown. Off the phone, or with reduced motion, nothing of this. */
  var hpin = { on: false, auto: false, top: 0, len: 0, dist: 0 }, pick = $('pick'), mqPhone = window.matchMedia('(max-width:820px)'), hRaf = 0;
  function hLayout(){
    if (!pick || !doors) return;
    doors.style.transform = ''; pick.style.height = '';
    hpin.on = mqPhone.matches && !reduced; pick.classList.toggle('is-hpin', hpin.on);
    if (!hpin.on) return;
    var a = tabs[0].getBoundingClientRect(), b = tabs[tabs.length - 1].getBoundingClientRect(), r = doors.getBoundingClientRect();
    hpin.dist = Math.max(0, (a.right - b.left) - (r.width - 36));   /* RTL: the row runs off to the left */
    hpin.len = Math.round(hpin.dist * 1.6);
    pick.style.height = (window.innerHeight + hpin.len) + 'px';
    hpin.top = pick.getBoundingClientRect().top + window.scrollY;
    hMove();
  }
  function hMove(){
    hRaf = 0; if (!hpin.on) return;
    var p = Math.min(1, Math.max(0, (window.scrollY - hpin.top) / Math.max(1, hpin.len)));
    var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;   /* eased at both ends: no jolt going in or out of the pin */
    e = p * .55 + e * .45;
    doors.style.transform = 'translate3d(' + (e * hpin.dist).toFixed(1) + 'px,0,0)';
    var k = Math.round(e * (tabs.length - 1)), t = tabs[k];
    if (t && t.getAttribute('aria-selected') !== 'true') { hpin.auto = true; select(t); hpin.auto = false; }
  }
  window.addEventListener('scroll', function(){ if (hpin.on && !hRaf) hRaf = requestAnimationFrame(hMove); }, { passive: true });
  var hW = window.innerWidth; window.addEventListener('resize', function(){ if (Math.abs(window.innerWidth - hW) < 2) return; hW = window.innerWidth; clearTimeout(hLayout.t); hLayout.t = setTimeout(hLayout, 150); });   /* only a real width change: the phone's address bar coming and going must not move the page */
  if (document.readyState === 'complete') hLayout(); else window.addEventListener('load', hLayout);
  setTimeout(hLayout, 1600);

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

  /* ---- open or closed: the same rule as the live birthday page. Sun-Thu 10:00-19:30; Friday open until about two hours
     before Shabbat; Saturday closed. Israel time, whatever the visitor's clock says. Open: the call leads; closed or
     closing within the hour: WhatsApp leads. */
  var OPEN = 600, CLOSE = 1170, WAIT = ' · שלחו וואטסאפ ונחזור אליכם';
  function ilNow(){
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', hour12: false, weekday: 'short', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
  }
  function fmt(m){ return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
  var now = ilNow(), state, msg, short;
  if (now.wd >= 0 && now.wd <= 4) {
    if (now.mins < OPEN) { state = 'closed'; short = 'סגור כרגע'; msg = 'נפתחים היום ב-' + fmt(OPEN) + WAIT; }
    else if (now.mins < CLOSE - 60) { state = 'open'; short = 'פתוח עכשיו'; msg = 'פתוח עכשיו · עד ' + fmt(CLOSE); }
    else if (now.mins < CLOSE) { state = 'soon'; short = 'נסגר בקרוב'; msg = 'נסגרים ב-' + fmt(CLOSE) + ' · עוד אפשר לתפוס אותנו בטלפון'; }
    else { state = 'closed'; short = 'סגור כרגע'; msg = (now.wd === 4 ? 'נפתחים מחר ב-' + fmt(OPEN) : 'נפתחים מחר ב-' + fmt(OPEN)) + WAIT; }
  } else if (now.wd === 5) {
    if (now.mins < OPEN) { state = 'closed'; short = 'סגור כרגע'; msg = 'נפתחים היום ב-' + fmt(OPEN) + WAIT; }
    else { state = 'soon'; short = 'פתוח היום'; msg = 'שישי: פתוח עד שעתיים לפני כניסת השבת'; }
  } else { state = 'closed'; short = 'סגור בשבת'; msg = 'נפתחים ביום ראשון ב-' + fmt(OPEN) + WAIT; }
  var lead = state === 'open' ? 'call' : 'wa';
  document.documentElement.setAttribute('data-hours', state);
  all('[data-status]').forEach(function(e){ e.textContent = msg; });
  var stat = $('v3Stat');
  if (stat) {
    stat.querySelector('[data-status-short]').textContent = short;
    var more = stat.querySelector('[data-status-more]'); if (more) more.textContent = msg.indexOf(short) === 0 ? msg.slice(short.length) : ' · ' + msg;
  }
  all('[data-contact]').forEach(function(box){
    all('[data-role]', box).forEach(function(a){ var on = a.getAttribute('data-role') === lead; a.classList.toggle('is-lead', on); a.classList.toggle('v3-btn--ghost', !on && a.classList.contains('v3-btn')); });
    var first = box.querySelector('[data-role="' + lead + '"]'), other = box.querySelector('[data-role]:not([data-role="' + lead + '"])');
    if (first && other && first.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_PRECEDING) box.insertBefore(first, other);   /* the leading one comes first */
  });

  /* ---- the birthday chooser: three choices fill Gaimi's three hearts; the button opens WhatsApp with the message written */
  var PRICE = 79, WA_NUM = '972527386018', form = $('v3BookForm'), sum = $('v3Sum'), daysBox = $('v3Days'), hearts = $('v3Hearts'), soFar = $('v3SoFar');
  var DAY = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], LET = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];
  if (daysBox) {
    /* the next seven open days, without Saturdays (closed), and without today once today is over. No browser date picker */
    var d = new Date(), html = '', n = 0, off = 0;
    d.setHours(12, 0, 0, 0);
    if (state === 'closed' && now.mins >= OPEN) { d.setDate(d.getDate() + 1); off = 1; }
    while (n < 7) {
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
  function message(day, k, withLaser){ return 'היי! רוצים לחגוג יום הולדת ב' + day.getAttribute('data-say') + ', עם ' + k + ' ילדים, ' + (withLaser ? 'כולל לייזר טאג' : 'בלי לייזר') + '. התאריך פנוי?'; }
  function waLink(text){ return 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(text); }
  var lastN = 0;
  /* all three full: a little shower of pixel hearts out of the box */
  function burst(){
    var box = document.createElement('span'); box.className = 'v3-hburst'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 12; i++) {
      var h = document.createElement('i'), a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, d = 46 + Math.random() * 40;
      h.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); h.style.setProperty('--dy', (Math.sin(a) * d - 20).toFixed(0) + 'px'); h.style.setProperty('--r', ((Math.random() - 0.5) * 80).toFixed(0) + 'deg');
      h.style.animationDelay = (Math.random() * 90).toFixed(0) + 'ms'; box.appendChild(h);
    }
    hearts.appendChild(box); setTimeout(function(){ box.remove(); }, 1300);
  }
  function progress(){
    var day = val('date'), kids = val('kids'), laser = val('laser'), n = (day ? 1 : 0) + (kids ? 1 : 0) + (laser ? 1 : 0);
    if (hearts) {
      all('svg', hearts).forEach(function(h, i){
        var was = h.classList.contains('on'); h.classList.toggle('on', i < n);
        if (i < n && !was && !reduced) { h.classList.remove('pop'); void h.getBoundingClientRect(); h.classList.add('pop'); }   /* each heart pops as it fills */
      });
      hearts.setAttribute('aria-label', 'נבחרו ' + n + ' מתוך 3');
      if (n === 3 && lastN !== 3 && !reduced) { hearts.classList.remove('is-full'); void hearts.offsetWidth; hearts.classList.add('is-full'); burst(); }
    }
    lastN = n;
    if (soFar) {
      var parts = []; if (day) parts.push(day.getAttribute('data-say')); if (kids) parts.push(kids.value + ' ילדים'); if (laser) parts.push(laser.value === 'yes' ? 'עם לייזר' : 'בלי לייזר');
      var est = kids ? ' · החל מ-' + (PRICE * +kids.value).toLocaleString('he-IL') + ' ₪' : '';
      soFar.textContent = n === 0 ? 'בחרו למעלה, או פשוט דברו איתנו.' : n < 3 ? 'עד עכשיו: ' + parts.join(' · ') + est : 'מעולה: ' + parts.join(' · ') + est + '. עכשיו רק לשלוח.';
    }
  }
  if (form) {
    var err = $('v3BookErr');
    form.addEventListener('change', function(){ err.hidden = true; all('.v3-q', form).forEach(function(q){ q.removeAttribute('data-bad'); }); progress(); });
    progress();
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var day = val('date'), kids = val('kids'), laser = val('laser');
      var miss = !day ? ['date', 'בחרו יום, ונבדוק אם הוא פנוי.'] : !kids ? ['kids', 'כמה ילדים מגיעים? בחרו מספר.'] : !laser ? ['laser', 'עם לייזר טאג או בלי?'] : null;
      if (miss) {
        var first = form.querySelector('input[name="' + miss[0] + '"]'), q = first.closest('.v3-q');
        q.setAttribute('data-bad', 'true'); err.textContent = miss[1]; err.hidden = false; first.focus(); return;
      }
      var k = +kids.value, withLaser = laser.value === 'yes', room = k <= 15 ? 18 : k <= 20 ? 25 : 60, text = message(day, k, withLaser), url = waLink(text);
      /* one new tab, from the click itself. (window.open with 'noopener' always returns null, so a "blocked" fallback
         opened WhatsApp a second time in this tab.) If a browser blocks it, the summary card's link opens it again. */
      var go = document.createElement('a'); go.href = url; go.target = '_blank'; go.rel = 'noopener'; document.body.appendChild(go); go.click(); go.remove();
      $('v3SumMsg').textContent = text;
      $('v3SumWa').href = url;
      $('v3SumRoom').textContent = room + ' מ"ר, חדר VIP רק לכם';
      $('v3SumPrice').textContent = 'החל מ-' + (PRICE * k).toLocaleString('he-IL') + ' ₪ (' + PRICE + ' ₪ לילד)' + (withLaser ? ', והלייזר בתוספת' : '');
      form.hidden = true; sum.hidden = false; sum.focus({ preventScroll: true });
      if (sum.getBoundingClientRect().top < 80) sum.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    });
    $('v3SumBack').addEventListener('click', function(){ sum.hidden = true; form.hidden = false; $('v3BookTitle').scrollIntoView({ block: 'nearest' }); var c = form.querySelector('input:checked') || form.querySelector('input'); if (c) c.focus({ preventScroll: true }); });
  }

  /* ---- the benefits club: a dialog from the header chip. Find my club → what to do next. The amount is the club's. */
  var dlg = $('v3Club');
  if (dlg) {
    all('[data-club-open]').forEach(function(b){ b.addEventListener('click', function(){ if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); var i = $('v3ClubSearch'); if (i && window.matchMedia('(pointer:fine)').matches) i.focus(); }); });
    all('[data-club-close]').forEach(function(b){ b.addEventListener('click', function(){ dlg.close ? dlg.close() : dlg.removeAttribute('open'); }); });
    dlg.addEventListener('click', function(e){ if (e.target === dlg && dlg.close) dlg.close(); });   /* a tap outside the card closes it */
    var search = $('v3ClubSearch'), clubs = all('.v3-club'), none = $('v3ClubsNone'), box = $('v3Benefit'), title = $('v3BenefitTitle'), filter = 'all';
    function apply(){
      var q = (search.value || '').trim().toLowerCase(), shown = 0;
      clubs.forEach(function(c){ var ok = (filter === 'all' || c.getAttribute('data-kind') === filter) && (!q || c.getAttribute('data-search').toLowerCase().indexOf(q) > -1); c.hidden = !ok; if (ok) shown++; });
      none.hidden = shown > 0;
      if (q && shown === 1) choose(clubs.filter(function(c){ return !c.hidden; })[0]);
    }
    function choose(c){
      clubs.forEach(function(x){ x.setAttribute('aria-pressed', String(x === c)); });
      title.textContent = (c.getAttribute('data-kind') === 'cash' ? 'קאשבק דרך ' : 'הטבה דרך ') + c.getAttribute('data-name');
      box.hidden = false;
    }
    search.addEventListener('input', apply);
    all('.v3-chip', dlg).forEach(function(ch){ ch.addEventListener('click', function(){ filter = ch.getAttribute('data-filter'); all('.v3-chip', dlg).forEach(function(x){ x.setAttribute('aria-pressed', String(x === ch)); }); apply(); }); });
    clubs.forEach(function(c){ c.addEventListener('click', function(){ choose(c); }); });
  }

  /* ---- the last question turns over: אז... משחקים? / באים לחגוג? ... One every 2.6 s, paused off screen and for reduced motion */
  var turn = $('v3Turn');
  if (turn && !reduced) {
    var words = turn.getAttribute('data-words').split('|'), wi = 0, seen = false;
    /* every word must fit the line on any phone: size the line once, by its longest word, so it never changes size as it turns */
    var fitTurn = function(){
      turn.style.fontSize = ''; var keep = turn.textContent, box = turn.parentNode.getBoundingClientRect().width, max = 0;
      words.forEach(function(w){ turn.textContent = w; max = Math.max(max, turn.getBoundingClientRect().width); });
      turn.textContent = keep;
      if (max > box * 0.97) turn.style.fontSize = (box * 0.95 / max).toFixed(3) + 'em';
    };
    fitTurn(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTurn);
    var tW = window.innerWidth; window.addEventListener('resize', function(){ if (Math.abs(window.innerWidth - tW) > 1) { tW = window.innerWidth; fitTurn(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen = es[0].isIntersecting; }).observe(turn);
    var tabsEl = document.querySelector('#real .v3-tabs');
    if (tabsEl && 'IntersectionObserver' in window) { var tio = new IntersectionObserver(function(es){ if (es[0].isIntersecting) { tabsEl.classList.add('is-seen'); tio.disconnect(); } }, { threshold: 0.25 }); tio.observe(tabsEl); }
    setInterval(function(){
      if (!seen || document.hidden) return;
      turn.classList.add('is-out');
      setTimeout(function(){ wi = (wi + 1) % words.length; turn.textContent = words[wi]; turn.classList.remove('is-out'); turn.classList.add('is-in'); setTimeout(function(){ turn.classList.remove('is-in'); }, 420); }, 260);
    }, 2600);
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
    if (dock) { var away = cur.id === 'boss' || cur.id === 'finale' || window.scrollY < vh * 0.4; if (foot && foot.getBoundingClientRect().top < vh * 0.9) away = true; dock.classList.toggle('is-away', away); }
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
