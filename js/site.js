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
