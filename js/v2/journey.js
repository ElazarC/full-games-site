/* Homepage V2 · the journey.  THE BALL TRAVELS. THE WORLDS REACT. GAIMI GIVES IT SOUL.

   One ball element lives for the whole page. Its position is kept in document coordinates (S.x, S.y) and painted with a
   single transform per frame. The page is split into stages by scroll position; scroll only decides WHICH stage we are in,
   and each stage either lets the ball follow the scroll along a lane, or fires one time-based event:

     0 lane A    hero → selector → benefits → ball pool      (after Gaimi's kick)
     1 pool      the ball is a physics body inside the pool  (js/v2/pool.js)
     2 lane B    out of the pool, across to the trampoline
     3 trampoline anticipation → impact → compression → release
     4 arcade    the ball flies into the screen and the machine switches on
     5 laser     the digital ball becomes a point of light, then a beam
     6 quiet     no ball: quiet moment, birthday, real world
     7 finale    the ball comes back and Gaimi catches it

   Layout is read only in measure(); the frame loop reads scrollY and writes transforms.
   prefers-reduced-motion: no flight. The same stages show as still states that cross-fade. */
(function(){
  var ball = document.getElementById('v2Ball');
  if (!ball) return;
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, anim = !!G && !reduced;
  if (reduced) root.classList.add('v2-reduced');
  function $(id){ return document.getElementById(id); }
  var kicker = $('v2Kicker'), catcher = $('v2Catcher'), tramp = $('v2Tramp'), cab = $('v2Cab'), screen = $('v2Screen'),
      beam = $('v2Beam'), target = $('v2Target'), poolWrap = $('poolWrap'), arcadeSec = $('arcade'), laserSec = $('laser'), quietSec = $('quiet');
  var net = $('v2Net'), netFill = $('v2NetFill'), netMesh = $('v2NetMesh'), shadow = $('v2TrampShadow');

  var S = { x: 0, y: 0, s: 1, rot: 0, sx: 1, sy: 1, o: 0 };   /* the ball, in document coordinates */
  var M = { ok: false }, size = 60, vh = 0, vw = 0, stage = -1, tl = null, kicked = false, netD = 0, mobile = false;

  /* ------------------------------------------------------------------ measuring (the only place that reads layout) */
  function rect(el){ var r = el.getBoundingClientRect(); return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height }; }
  function point(name){ var el = document.querySelector('[data-ball="' + name + '"]'); if (!el) return { x: 0, y: 0 }; var r = rect(el); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function measure(){
    vh = window.innerHeight; vw = document.documentElement.clientWidth; size = ball.offsetWidth || 60; mobile = vw < 900;
    M.foot = point('foot'); M.rest = point('rest'); M.pick = point('pick'); M.ben = point('benefits'); M.drop = point('drop'); M.hands = point('hands');
    /* the ball has to land where it can be seen on the first screen */
    M.rest.y = Math.min(M.rest.y, vh - size * 0.9);
    var pw = rect(poolWrap);
    M.poolX = pw.x; M.poolBottom = pw.y + pw.h; M.surface = M.poolBottom - vh * 0.20;
    var t = rect(tramp);
    M.netK = t.w / 400; M.net = { x: t.x + t.w / 2, y: t.y + (t.w * 220 / 400) * (78 / 220) };
    var sc = rect(screen); M.screen = { x: sc.x + sc.w / 2, y: sc.y + sc.h / 2 };
    var ls = rect(laserSec), tg = rect(target);
    M.laser = ls; M.target = { x: tg.x + tg.w / 2 - ls.x, y: tg.y + tg.h / 2 - ls.y };
    M.quietTop = rect(quietSec).y;
    beam.setAttribute('viewBox', '0 0 ' + Math.round(ls.w) + ' ' + Math.round(ls.h));
    var p0x = Math.max(ls.w * 0.06, Math.min(ls.w * 0.94, M.screen.x - ls.x));
    M.beam = mobile
      ? [[ls.w * 0.5, 0], [14, ls.h * 0.16], [14, Math.max(ls.h * 0.2, M.target.y - 60)], [M.target.x, M.target.y]]
      : [[p0x, 0], [M.target.x, M.target.y]];
    var pts = M.beam.map(function(p){ return Math.round(p[0]) + ',' + Math.round(p[1]); }).join(' ');
    $('v2BeamGlow').setAttribute('points', pts); $('v2BeamCore').setAttribute('points', pts);
    M.beamLen = $('v2BeamCore').getTotalLength ? $('v2BeamCore').getTotalLength() : 1000;
    M.ok = true;
    setNet(netD);
    if (stage >= 5) beamStatic();
  }
  var mt = 0;
  function remeasure(){ clearTimeout(mt); mt = setTimeout(function(){ measure(); }, 120); }

  /* ------------------------------------------------------------------ painting */
  function paint(){
    var y = S.y - window.scrollY;
    if (S.o <= 0.001 || y < -size * 2 || y > vh + size * 2) { ball.style.opacity = '0'; return; }
    ball.style.opacity = S.o < 1 ? S.o.toFixed(3) : '1';
    ball.style.transform = 'translate3d(' + (S.x - size / 2).toFixed(1) + 'px,' + (y - size / 2).toFixed(1) + 'px,0) rotate(' + S.rot.toFixed(1) + 'deg) scale(' + (S.s * S.sx).toFixed(3) + ',' + (S.s * S.sy).toFixed(3) + ')';
  }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  /* x along a lane: a polyline of anchor points, eased between them */
  function laneX(y, pts){
    if (y <= pts[0].y) return pts[0].x;
    for (var i = 1; i < pts.length; i++) if (y <= pts[i].y) { var a = pts[i - 1], b = pts[i]; return a.x + (b.x - a.x) * smooth((y - a.y) / Math.max(1, b.y - a.y)); }
    return pts[pts.length - 1].x;
  }
  function kill(){ if (tl) { tl.kill(); tl = null; } }

  /* ------------------------------------------------------------------ world reactions */
  /* trampoline bed: a quadratic curve whose middle sits `d` pixels below the frame */
  function setNet(d){
    netD = d;
    if (!M.ok) return;
    var v = d / M.netK, y0 = 78, c = y0 + 2 * v;
    net.setAttribute('d', 'M72 ' + y0 + ' Q200 ' + c.toFixed(1) + ' 328 ' + y0);
    netFill.setAttribute('d', 'M72 ' + y0 + ' Q200 ' + c.toFixed(1) + ' 328 ' + y0 + ' L328 ' + (y0 + 9) + ' Q200 ' + (c + 9).toFixed(1) + ' 72 ' + (y0 + 9) + ' Z');
    netMesh.setAttribute('d', 'M84 ' + (y0 + 4.5) + ' Q200 ' + (c + 4.5).toFixed(1) + ' 316 ' + (y0 + 4.5));
    shadow.setAttribute('rx', (150 - clamp(v, -20, 60) * 0.5).toFixed(1));
  }
  function screenOn(flash){
    screen.classList.add('on'); arcadeSec.classList.add('is-on');
    if (flash && anim) { screen.classList.remove('flash'); void screen.offsetWidth; screen.classList.add('flash'); }
  }
  function screenOff(){ screen.classList.remove('on', 'flash'); arcadeSec.classList.remove('is-on'); if (G) G.set(cab, { scale: 1 }); }
  function beamOff(){ beam.classList.remove('on', 'dim'); target.classList.remove('hit'); }
  function beamStatic(){
    beam.classList.add('on', 'dim');
    ['v2BeamGlow', 'v2BeamCore'].forEach(function(id){ $(id).style.strokeDasharray = 'none'; $(id).style.strokeDashoffset = '0'; });
    var e = M.beam[M.beam.length - 1]; $('v2BeamDot').setAttribute('cx', e[0]); $('v2BeamDot').setAttribute('cy', e[1]);
  }

  /* ------------------------------------------------------------------ the events */
  /* 0 · Gaimi starts the journey: a kick, and the ball bounces down to the bottom of the first screen */
  function playKick(){
    S.x = M.foot.x; S.y = M.foot.y; S.o = 1; S.s = 1; S.rot = 0;
    if (!anim || window.scrollY > 60) { kicked = true; return; }
    tl = G.timeline({ delay: 0.7, onComplete: function(){ kicked = true; tl = null; } });
    tl.call(function(){ kicker.classList.add('kick'); })
      .to(S, { x: M.rest.x, duration: 1.15, ease: 'power1.out' }, 0.16)
      .to(S, { y: M.rest.y, duration: 1.15, ease: 'bounce.out' }, 0.16)
      .to(S, { rot: -420, duration: 1.15, ease: 'power1.out' }, 0.16);
  }
  /* 3 · trampoline: anticipation → impact → compression → release. Physics is the star: no particles, no camera. */
  function playTramp(){
    var D = mobile ? 54 : 88, st = { d: 0 }, ride = true, ny = M.net.y;
    S.x = M.net.x; S.o = 1; S.s = 1;
    function follow(){ setNet(st.d); if (ride) S.y = ny + st.d - size * 0.46; }
    tl = G.timeline({ onUpdate: follow, onComplete: function(){ tl = null; } });
    tl.to(st, { d: D, duration: 0.5, ease: 'power3.out' })                                   /* the bed sinks, the ball slows */
      .to(S, { sy: 0.8, sx: 1.14, duration: 0.3, ease: 'power2.out' }, 0.16)
      .to(st, { d: D + 5, duration: 0.16, ease: 'sine.inOut' })                              /* tension at the lowest point */
      .to(st, { d: -D * 0.22, duration: 0.13, ease: 'power2.in' })                           /* release */
      .call(function(){ ride = false; })
      .addLabel('fire')
      .to(S, { y: ny - vh * 1.15, duration: 0.62, ease: 'power2.out' }, 'fire')              /* the ball is fired upwards */
      .to(S, { sy: 1.24, sx: 0.86, duration: 0.14, ease: 'power2.out' }, 'fire')
      .to(S, { sy: 1, sx: 1, duration: 0.36 }, 'fire+=0.14')
      .to(S, { rot: '+=260', duration: 0.62 }, 'fire')
      .to(st, { d: 0, duration: 1.1, ease: 'elastic.out(1.25,0.24)' }, 'fire')               /* the bed rings out */
      .set(S, { o: 0 }, 'fire+=0.64');
  }
  /* 4 · arcade: the ball arcs in from above, shrinks with depth, enters the SCREEN, and the machine switches on */
  function playArcade(){
    S.x = M.screen.x + (mobile ? 120 : 300); S.y = window.scrollY - size; S.o = 1; S.s = 1; S.sx = S.sy = 1;
    tl = G.timeline({ onComplete: function(){ tl = null; } });
    tl.to(S, { x: M.screen.x, duration: 0.82, ease: 'power1.in' })
      .to(S, { y: M.screen.y, duration: 0.82, ease: 'power2.in' }, 0)
      .to(S, { s: 0.2, rot: '+=300', duration: 0.82, ease: 'power2.in' }, 0)
      .set(S, { o: 0 })
      .call(function(){ screenOn(true); })
      .to(cab, { scale: mobile ? 1.1 : 1.26, duration: 0.7, ease: 'power2.out' })           /* the framing moves in on the screen */
      .to(cab, { scale: 1, duration: 1.0, ease: 'power2.inOut' }, '+=1.5');
  }
  /* 5 · laser: the rule of the ball is broken here. A point of light stretches into a beam and hits the target. */
  function playLaser(){
    var dot = $('v2BeamDot'), glow = $('v2BeamGlow'), core = $('v2BeamCore'), L = M.beamLen, p = M.beam, pr = { t: 0 };
    beam.classList.remove('dim'); beam.classList.add('on');
    [glow, core].forEach(function(e){ e.style.strokeDasharray = L + ' ' + L; e.style.strokeDashoffset = L; });
    dot.setAttribute('cx', p[0][0]); dot.setAttribute('cy', p[0][1]);
    function at(len){ var q = core.getPointAtLength(len); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); }
    tl = G.timeline({ onComplete: function(){ tl = null; beam.classList.add('dim'); } });
    tl.fromTo(dot, { attr: { r: 0 } }, { attr: { r: 9 }, duration: 0.3, ease: 'back.out(2)' })
      .to(pr, { t: 1, duration: mobile ? 0.55 : 0.34, ease: 'power2.in', onUpdate: function(){
        var o = L * (1 - pr.t); glow.style.strokeDashoffset = o; core.style.strokeDashoffset = o; at(L * pr.t); } }, '+=0.12')
      .call(function(){ target.classList.remove('hit'); void target.offsetWidth; target.classList.add('hit'); })
      .to(dot, { attr: { r: 5 }, duration: 0.5 });
  }
  /* 7 · finale: the ball is a ball again, and Gaimi catches it. The loop that opened in the hero closes. */
  function playCatch(){
    S.x = M.hands.x - (mobile ? 90 : 220); S.y = window.scrollY - size; S.o = 1; S.s = 1; S.sx = S.sy = 1;
    tl = G.timeline({ onComplete: function(){ tl = null; } });
    tl.to(S, { x: M.hands.x, duration: 0.8, ease: 'power1.out' })
      .to(S, { y: M.hands.y, duration: 0.8, ease: 'power2.in' }, 0)
      .to(S, { rot: '+=360', duration: 0.8 }, 0)
      .call(function(){ catcher.classList.remove('caught'); void catcher.offsetWidth; catcher.classList.add('caught'); })
      .to(S, { y: M.hands.y + 8, sy: 0.9, sx: 1.08, duration: 0.09 })
      .to(S, { y: M.hands.y, sy: 1, sx: 1, duration: 0.4, ease: 'elastic.out(1.2,0.4)' });
  }

  /* ------------------------------------------------------------------ stages */
  function stageAt(sy){
    var d = sy + vh * 0.56;
    if (sy + vh * 0.66 >= M.hands.y) return 7;
    if (sy + vh * 0.3 >= M.quietTop) return 6;
    if (sy + vh * 0.5 >= M.laser.y + 70) return 5;
    if (sy + vh * 0.62 >= M.screen.y) return 4;
    if (d >= M.net.y - size * 0.46) return 3;
    if (d >= M.poolBottom + size * 0.5) return 2;
    if (d >= M.surface - size * 0.5) return 1;
    return 0;
  }
  function enter(to, from){
    var fwd = to === from + 1 && from >= 0;      /* one step forward: play the event. Anything else: jump to the still state. */
    kill();
    S.s = 1; S.sx = S.sy = 1; ball.classList.remove('is-light');
    if (window.FGPool && to !== 1) FGPool.removeBig();
    if (!(to === 3 && fwd && anim)) setNet(to === 3 && !anim ? 16 : 0);
    if (to < 4) screenOff(); else screenOn(false);
    if (to < 5) beamOff(); else if (!(to === 5 && fwd && anim)) beamStatic();
    if (to !== 7) catcher.classList.remove('caught');
    switch (to) {
      case 0: S.o = 1; if (!kicked) { S.x = M.foot.x; S.y = M.foot.y; } break;
      case 1: S.o = 0; if (window.FGPool) FGPool.splash((fwd ? S.x : M.drop.x) - M.poolX, size * 0.72, fwd && anim ? 8 : 0, ball.querySelector('img').src); break;
      case 2: S.o = 1; if (anim && from === 1) { S.s = 0.6; tl = G.to(S, { s: 1, duration: 0.45, ease: 'back.out(2.4)' }); } break;
      case 3: if (fwd && anim) playTramp(); else if (!anim) { S.x = M.net.x; S.y = M.net.y + 16 - size * 0.46; S.o = 1; } else S.o = 0; break;
      case 4: S.o = 0; if (fwd && anim) playArcade(); break;
      case 5: S.o = 0; if (fwd && anim) playLaser(); break;
      case 6: S.o = 0; break;
      case 7: if (fwd && anim) playCatch(); else { S.x = M.hands.x; S.y = M.hands.y; S.rot = 0; S.o = 1; } break;
    }
    stage = to;
  }
  function frame(){
    if (M.ok) {
      var sy = window.scrollY, to = stageAt(sy);
      if (to < stage && stageAt(sy + 70) >= stage) to = stage;                                   /* hysteresis on the way back up */
      if (to !== stage) enter(to, stage);
      var d = sy + vh * 0.56, y;
      if (stage === 0 && kicked) {
        if (!anim) { S.x = M.foot.x; S.y = M.foot.y; S.o = 1; }
        else {
          y = clamp(d, M.rest.y, M.surface - size * 0.5);
          var end = { x: M.drop.x, y: M.surface - size * 0.5 };
          S.x = laneX(y, [M.rest, M.pick, M.ben, end]);
          S.y = y - (y > M.rest.y ? Math.abs(Math.sin((y - M.rest.y) / 120)) * (mobile ? 12 : 24) : 0);   /* it bounces along */
          S.rot = -420 - (y - M.rest.y) * 0.5; S.o = 1;
        }
      } else if (stage === 0 && !kicked && sy > 140) { kill(); kicked = true; }
      else if (stage === 2 && anim) {
        var a = M.poolBottom + size * 0.5, b = M.net.y - size * 0.46;
        y = clamp(d, a, b);
        var k = (y - a) / Math.max(1, b - a);
        if (mobile) {            /* on a phone the copy sits in the ball's way: it slips down the edge and curves in at the end */
          var edge = Math.max(18, size * 0.5);
          S.x = k < 0.2 ? M.drop.x + (edge - M.drop.x) * smooth(k / 0.2) : edge + (M.net.x - edge) * smooth((k - 0.72) / 0.28);
        } else S.x = M.drop.x + (M.net.x - M.drop.x) * smooth(k);
        S.y = y; S.rot = (y - a) * 0.6;
      } else if (stage === 2) S.o = 0;
      paint();
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ the pool is built only when it is nearly on screen */
  function loadMatter(done){
    if (window.Matter) return done();
    var s = document.createElement('script');
    s.src = root.getAttribute('data-matter') || 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js';
    s.onload = done; document.head.appendChild(s);
  }
  var jim = $('jimbori');
  if ('IntersectionObserver' in window && window.FGPool) {
    var near = new IntersectionObserver(function(es){
      if (!es[0].isIntersecting) return;
      near.disconnect();
      loadMatter(function(){ if (FGPool.init()) { remeasure(); if (stage === 1) enter(1, -1); } });
    }, { rootMargin: '1400px 0px' });
    near.observe(jim);
    new IntersectionObserver(function(es){ FGPool.setActive(es[0].isIntersecting); }, { rootMargin: '120px 0px' }).observe(jim);
    FGPool.onRebuild = remeasure;
  }

  /* ------------------------------------------------------------------ go */
  measure();
  window.addEventListener('resize', remeasure, { passive: true });
  window.addEventListener('load', function(){ measure(); });
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  stage = stageAt(window.scrollY);
  if (stage === 0) { stage = 0; playKick(); } else { kicked = true; var s0 = stage; stage = -1; enter(s0, -1); }
  requestAnimationFrame(frame);
  window.FGJourney = { state: function(){ return { stage: stage, kicked: kicked, x: Math.round(S.x), y: Math.round(S.y), o: S.o, netD: netD }; } };
})();
