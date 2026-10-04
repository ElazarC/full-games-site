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
