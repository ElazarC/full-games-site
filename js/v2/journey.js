/* Homepage V2 · the journey.  THE BALL TRAVELS. THE WORLDS REACT. GAIMI GIVES IT SOUL.

   One ball element lives for the whole page. Its position is kept in document coordinates (S.x, S.y) together with a depth
   (S.s: below 1 it is far away, small and BEHIND the page content; above 1 it is close to the camera, large and soft).
   Scroll decides which stage we are in; each stage either lets the ball follow the scroll along a lane of waypoints, or
   fires one time-based event:

     0 lane A    from Gaimi's foot, out into the distance behind the selector, close past the camera, round the benefits,
                 and down into the ball pool
     1 pool      the ball is a physics body inside the pool               (js/v2/pool.js)
     2 lane B    out of the pool, towards the camera, across to the trampoline
     3 trampoline the ball sinks into the spring mesh and is fired up      (js/v2/tramp.js)
     4 arcade    the ball flies into the screen and the machine switches on; scrolling then moves the camera into the
                 screen, which opens onto the laser world                   (js/v2/arcade.js, pinned scene)
     5 laser     the digital ball is a point of light that stretches into a beam
     6 —         no ball: the birthday and the real world
     7 finale    the ball comes back out of the distance and Gaimi catches it

   Layout is read only in measure(); the frame loop reads scrollY and writes transforms.
   prefers-reduced-motion: no flight and no pinned scene. The same stages show as still states that cross-fade. */
(function(){
  var ball = document.getElementById('v2Ball');
  if (!ball) return;
  var root = document.documentElement, ballImg = ball.querySelector('img');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, anim = !!G && !reduced;
  if (reduced) root.classList.add('v2-reduced');
  function $(id){ return document.getElementById(id); }
  var kicker = $('v2Kicker'), catcher = $('v2Catcher'), mesh = $('v2Mesh'), cab = $('v2Cab'), screen = $('v2Screen'),
      arc = $('v2Arc'), arcView = $('v2ArcView'), arcCopy = $('v2ArcCopy'), arcWord = arc.querySelector('.fg-giant'), laserPinEl = $('v2LaserPin'), beam = $('v2Beam'), target = $('v2Target'), poolWrap = $('poolWrap');
  var sec = {}; ['hero', 'pick', 'benefits', 'jimbori', 'jump', 'arcade', 'laser', 'boss'].forEach(function(n){ sec[n] = $(n); });
  var arcGaimi = sec.arcade.querySelector('.v2-arcade__gaimi');
  var staticArcade = reduced;                               /* reduced motion: the arcade is a normal, un-pinned section */
  if (staticArcade) sec.arcade.classList.add('v2-arcade--static');

  var mute = 1;
  var S = { x: 0, y: 0, s: 1, rot: 0, sx: 1, sy: 1, o: 0 };   /* the ball: document x/y, depth, spin, squash, opacity */
  var M = { ok: false }, size = 60, vh = 0, vw = 0, stage = -1, tl = null, mobile = false, kicked = false, lastBlur = -1, lastFar = null, arcP = 0, arcState = '';

  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function range(v, a, b){ return clamp((v - a) / (b - a), 0, 1); }
  function cubic(v){ return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }

  /* ------------------------------------------------------------------ measuring (the only place that reads layout) */
  function rect(el){ var r = el.getBoundingClientRect(); return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height }; }
  function point(name){ var el = document.querySelector('[data-ball="' + name + '"]'); if (!el) return { x: 0, y: 0 }; var r = rect(el); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function measure(){
    vh = window.innerHeight; vw = document.documentElement.clientWidth; size = ball.offsetWidth || 60; mobile = vw < 900;
    M.foot = point('foot'); M.drop = point('drop'); M.hands = point('hands');
    var hero = rect(sec.hero), pick = rect(sec.pick), ben = rect(sec.benefits);
    var pw = rect(poolWrap);
    M.poolX = pw.x; M.poolBottom = pw.y + pw.h; M.surface = M.poolBottom - vh * 0.20;
    var mr = rect(mesh);
    M.mesh = mr; M.net = { x: mr.x + mr.w / 2, y: mr.y + mr.h / 2 };            /* the middle of the mat */
    M.quiet = [pick.y - 40, ben.y - vh * 0.12];                              /* beside the selector the ball is only connective tissue */
    M.arc = rect(sec.arcade); M.stageH = arc.offsetHeight || vh;
    if (!miniOn && !staticArcade) { var lh = laserPinEl.offsetHeight + 'px'; if (sec.laser.style.minHeight !== lh) sec.laser.style.minHeight = lh; }      /* the section keeps its place while its content is the picture */
    var ls = rect(sec.laser), tg = rect(target);
    M.laser = ls; M.target = { x: tg.x + tg.w / 2 - ls.x, y: tg.y + tg.h / 2 - ls.y };
    M.bossTop = rect(sec.boss).y;
    /* the join point: after half a screen of scrolling the ball is on the lane, a little below the middle of the viewport */
    M.T = vh * 0.5; M.joinY = Math.max(M.foot.y + 40, M.T + vh * 0.56);
    /* lane A: where the ball is (x, depth) at each height of the page */
    var edge = mobile ? 0.965 : 0.957, near = mobile ? 1.9 : 2.4;
    M.laneA = [
      { y: M.foot.y, x: M.foot.x, s: 1 },
      { y: hero.y + hero.h - 30, x: vw * 0.15, s: 1.4 },                      /* towards the camera as it leaves the hero */
      { y: pick.y + 40, x: vw * 0.9, s: 0.5 },                                 /* away and out to the edge: it does not perform around the doors */
      { y: pick.y + pick.h * 0.56, x: vw * edge, s: 0.42 },                    /* far out at the right edge */
      { y: ben.y + 6, x: vw * 0.5, s: Math.min(near, 1.5) },                                  /* close past the camera, between two scenes */
      { y: ben.y + (mobile ? 150 : 200), x: vw * 0.1, s: 0.56 },               /* round behind Gaimi */
      { y: ben.y + ben.h * 0.56, x: vw * (1 - edge), s: 0.46 },                /* far out at the left edge */
      { y: ben.y + ben.h - 26, x: vw * 0.47, s: mobile ? 1.5 : 1.75 },         /* forward again */
      { y: M.surface - size * 0.5, x: M.drop.x, s: 1 }                         /* and down into the pool */
    ].sort(function(a, b){ return a.y - b.y; });
    var a = M.poolBottom + size * 0.5, b = M.net.y - size * 0.46;
    M.laneB = [{ y: a, x: M.drop.x, s: 1 }, { y: a + (b - a) * 0.5, x: mobile ? vw * 0.14 : (M.drop.x + M.net.x) / 2, s: mobile ? 1.35 : 1.7 }, { y: b, x: M.net.x, s: 1 }];
    beam.setAttribute('viewBox', '0 0 ' + Math.round(ls.w) + ' ' + Math.round(ls.h));
    /* the beam leaves from where the arcade screen opened: the middle of the top edge */
    M.beam = mobile
      ? [[ls.w * 0.5, 0], [14, ls.h * 0.16], [14, Math.max(ls.h * 0.2, M.target.y - 60)], [M.target.x, M.target.y]]
      : [[ls.w * 0.5, 0], [M.target.x, M.target.y]];
    var pts = M.beam.map(function(p){ return Math.round(p[0]) + ',' + Math.round(p[1]); }).join(' ');
    $('v2BeamGlow').setAttribute('points', pts); $('v2BeamCore').setAttribute('points', pts);
    M.beamLen = $('v2BeamCore').getTotalLength ? $('v2BeamCore').getTotalLength() : 1000;
    M.ok = true;
    if (stage >= 5) beamStatic();
  }
  var mt = 0;
  function remeasure(){ clearTimeout(mt); mt = setTimeout(function(){ if (window.FGTramp) FGTramp.rebuild(); measure(); }, 120); }

  /* ------------------------------------------------------------------ painting: one transform, plus depth */
  function paint(){
    var y = S.y - window.scrollY, px = size * S.s;
    if (S.o <= 0.001 || y < -px * 1.5 || y > vh + px * 1.5) { ball.style.opacity = '0'; return; }
    var q = M.quiet && stage === 0 && S.y > M.quiet[0] && S.y < M.quiet[1] ? 0.5 : 1; mute += (q - mute) * 0.12;
    var o = S.o * mute; ball.style.opacity = o < 0.995 ? o.toFixed(3) : '1';
    ball.style.transform = 'translate3d(' + (S.x - size / 2).toFixed(1) + 'px,' + (y - size / 2).toFixed(1) + 'px,0) rotate(' + S.rot.toFixed(1) + 'deg) scale(' + (S.s * S.sx).toFixed(3) + ',' + (S.s * S.sy).toFixed(3) + ')';
    var far = S.s < 0.8;                                    /* far away: it passes BEHIND headings and cards */
    if (far !== lastFar) { lastFar = far; ball.style.zIndex = far ? '0' : '120'; }
    var blur = S.s > 1.45 ? Math.round((S.s - 1.45) * 4) / 2 : 0;       /* close to the camera: slightly out of focus */
    if (blur !== lastBlur) { lastBlur = blur; ballImg.style.filter = 'drop-shadow(0 12px 12px rgba(27,31,75,.28))' + (blur ? ' blur(' + blur + 'px)' : ''); }
  }
  /* x and depth along a lane of waypoints, eased between them */
  function lane(y, pts, out){
    var a = pts[0], b = pts[pts.length - 1], i;
    if (y <= a.y) { out.x = a.x; out.s = a.s; return; }
    if (y >= b.y) { out.x = b.x; out.s = b.s; return; }
    for (i = 1; i < pts.length; i++) if (y <= pts[i].y) { a = pts[i - 1]; b = pts[i]; break; }
    var t = smooth((y - a.y) / Math.max(1, b.y - a.y));
    out.x = a.x + (b.x - a.x) * t; out.s = a.s + (b.s - a.s) * t;
  }
  function kill(){ if (tl) { tl.kill(); tl = null; } }

  /* ------------------------------------------------------------------ world reactions */
  function screenOn(flash){
    if (window.FGArcade && FGArcade.ready) FGArcade.setOn(true);
    screen.classList.add('on'); sec.arcade.classList.add('is-on');
    if (flash && anim) { screen.classList.remove('flash'); void screen.offsetWidth; screen.classList.add('flash'); }
  }
  function screenOff(){ if (window.FGArcade) FGArcade.setOn(false); screen.classList.remove('on', 'flash'); sec.arcade.classList.remove('is-on'); }
  function beamOff(){ beam.classList.remove('on', 'dim'); target.classList.remove('hit'); }
  function beamStatic(){
    beam.classList.add('on', 'dim');
    ['v2BeamGlow', 'v2BeamCore'].forEach(function(id){ $(id).style.strokeDasharray = 'none'; $(id).style.strokeDashoffset = '0'; });
    var e = M.beam[M.beam.length - 1]; $('v2BeamDot').setAttribute('cx', e[0]); $('v2BeamDot').setAttribute('cy', e[1]);
  }
  /* where the arcade screen is right now, in document coordinates */
  function screenDoc(){
    var p = window.FGArcade && FGArcade.ready && !staticArcade ? FGArcade.screenPoint() : null;
    if (!p) { var r = screen.getBoundingClientRect(); p = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return { x: p.x + window.scrollX, y: p.y + window.scrollY };
  }

  /* ------------------------------------------------------------------ the events */
  /* 3 · trampoline: anticipation → impact → compression → release. The ball's weight drags the spring mesh down; the ball
        itself rides on the mesh, so what you see is the net's own physics. Then it is fired up and away. */
  /* 3 · trampoline. Not a tween: the ball is simulated. Gravity pulls it down all the time; while it is in the mat, the
        mat pushes back like a spring and takes a little of the energy. So the speed never jumps: it falls, sinks, is
        carried up, leaves the mat, slows, falls again, each time a little lower, and comes to rest. */
  function playTramp(){
    var T = window.FGTramp, D = (T && T.maxDip) || 34, lx = M.net.x - M.mesh.x;
    var rest = M.net.y - size * 0.46;                                  /* the ball's centre when it just touches the mat */
    var GRAV = 2300, fall = Math.max(60, rest - S.y);
    var K = 2 * GRAV * (fall + D) / (D * D);                           /* stiff enough that the first landing sinks about D */
    var C = 2 * Math.sqrt(K) * 0.09;                                  /* what the mat keeps: each bounce is about half the last */
    var y = S.y, vy = Math.max(0, 0.35 * Math.sqrt(2 * GRAV * 40)), x0 = S.x, s0 = S.s, t = 0, tx = Math.sqrt(2 * fall / GRAV), spin = fall * 0.9;
    var inMat = false, calm = 0, last = performance.now(), prox = { k: 0 };
    S.o = 1;
    function step(){
      var now = performance.now(), dt = Math.min(0.034, (now - last) / 1000); last = now;
      var n = 4, h = dt / n, i;
      for (i = 0; i < n; i++) {
        var pen = y - rest, acc = GRAV;
        if (pen > 0) acc += -K * pen - C * vy;
        vy += acc * h; y += vy * h;
      }
      t += dt;
      var kx = smooth(clamp(t / tx, 0, 1)); S.x = x0 + (M.net.x - x0) * kx; S.s = s0 + (1 - s0) * kx;
      var dip = Math.max(0, y - rest);
      if (dip > 0.5) {
        if (!inMat) { inMat = true; if (T) T.hit(lx, Math.min(1.6, Math.abs(vy) / 700)); }
        if (T) T.press(lx, dip);
      } else if (inMat) { inMat = false; if (T) T.release(Math.min(1.4, Math.abs(vy) / 800)); }
      S.y = y;
      var sq = Math.min(1, dip / D); S.sy = 1 - 0.16 * sq; S.sx = 1 + 0.12 * sq;
      spin *= Math.pow(0.35, dt); S.rot += spin * dt;
      /* at rest: lying in a small hollow of its own */
      calm = (Math.abs(vy) < 26 && Math.abs(y - (rest + GRAV / K)) < 2.5) ? calm + dt : 0;
      if (calm > 0.25) { S.sx = S.sy = 1; if (T) T.still(lx, Math.max(5, GRAV / K + 4)); S.y = rest + Math.max(5, GRAV / K + 4) * 0.8; tl.kill(); tl = null; }
    }
    tl = G.to(prox, { k: 1, duration: 12, ease: 'none', onUpdate: step, onComplete: function(){ tl = null; } });
  }
  /* 4 · arcade: the ball arcs in from above, shrinks with depth and enters the SCREEN. The machine switches on. */
  function playArcade(){
    var sx = clamp(vw * 0.5 + (mobile ? 110 : 300), 0, vw), sy0 = window.scrollY - size * 1.2, st = { k: 0 };
    var big = mobile ? 1.9 : 2.3, small = mobile ? 0.75 : 0.85;       /* it comes in large, close to the camera, and is still a real ball when it hits */
    S.x = sx; S.y = sy0; S.o = 1; S.s = big; S.sx = S.sy = 1;
    tl = G.timeline({ onComplete: function(){ tl = null; } });
    tl.to(st, { k: 1, duration: 0.8, ease: 'power1.in', onUpdate: function(){
        var t = screenDoc(), k = st.k;                           /* the target moves with the camera: aim at it every frame */
        S.x = sx + (t.x - sx) * k; S.y = sy0 + (t.y - sy0) * k * k; S.s = big + (small - big) * k; S.rot += 11; } })
      .call(function(){ var t = screenDoc(); impact(t.x - window.scrollX, t.y - window.scrollY); screenOn(true); })
      .to(S, { sx: 1.35, sy: 0.6, duration: 0.07, ease: 'power2.out' })                        /* it flattens on the glass */
      .to(S, { s: 0.15, o: 0, duration: 0.16, ease: 'power2.in' })                            /* and is swallowed by the screen */
      .set(S, { sx: 1, sy: 1 });
  }
  /* the hit: a flash, two rings and sparks at the screen, and the cabinet takes the knock */
  var hitEl = null;
  function impact(x, y){
    if (!hitEl) {
      hitEl = document.createElement('div'); hitEl.className = 'v2-hit'; hitEl.setAttribute('aria-hidden', 'true');
      var h = '<i class="v2-hit__flash"></i><i class="v2-hit__ring"></i><i class="v2-hit__ring v2-hit__ring--b"></i>';
      for (var i = 0; i < 10; i++) h += '<i class="v2-hit__spark" style="--a:' + (i * 36 + (i % 2 ? 9 : -7)) + 'deg;--d:' + (i % 3 ? 1 : 0.72) + ';--c:' + ['#e6f866', '#ff4f5e', '#5cc8f5', '#ffd23f'][i % 4] + '"></i>';
      hitEl.innerHTML = h; document.body.appendChild(hitEl);
    }
    hitEl.style.left = x + 'px'; hitEl.style.top = y + 'px';
    hitEl.classList.remove('go'); arcView.classList.remove('is-hit'); void hitEl.offsetWidth; hitEl.classList.add('go'); arcView.classList.add('is-hit');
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
  /* 7 · finale: the ball is a ball again. It comes back out of the distance, and Gaimi catches it. */
  function playCatch(){
    S.x = M.hands.x - (mobile ? 110 : 320); S.y = window.scrollY - size * 0.4; S.o = 1; S.s = 0.3; S.sx = S.sy = 1;
    tl = G.timeline({ onComplete: function(){ tl = null; } });
    tl.to(S, { x: M.hands.x, duration: 0.95, ease: 'power1.out' })
      .to(S, { y: M.hands.y, duration: 0.95, ease: 'power2.in' }, 0)
      .to(S, { s: 1, duration: 0.95, ease: 'power2.in' }, 0)
      .to(S, { rot: '+=420', duration: 0.95 }, 0)
      .call(function(){ catcher.classList.remove('caught'); void catcher.offsetWidth; catcher.classList.add('caught'); })
      .to(S, { y: M.hands.y + 8, sy: 0.9, sx: 1.08, duration: 0.09 })
      .to(S, { y: M.hands.y, sy: 1, sx: 1, duration: 0.4, ease: 'elastic.out(1.2,0.4)' });
  }

  /* ------------------------------------------------------------------ stages */
  function laneY(sy){                    /* lane A: at scroll 0 the ball is at Gaimi's foot; within half a screen it joins the lane */
    return sy < M.T ? M.foot.y + (M.joinY - M.foot.y) * smooth(sy / M.T) * (sy / M.T) : M.joinY + (sy - M.T);
  }
  function laneBY(sy){ return sy + vh * 0.56; }
  function stageAt(sy){
    if (sy + vh * 0.66 >= M.hands.y) return 7;
    if (sy + vh * 0.3 >= M.bossTop) return 6;
    if (staticArcade ? sy + vh * 0.5 >= M.laser.y + 70 : sy >= M.laser.y - vh * 0.03) return 5;   /* the laser world is revealed in place when the arcade screen opens */
    if (sy + vh * (staticArcade ? 0.6 : 0.5) >= M.arc.y + (staticArcade ? M.arc.h * 0.4 : 0)) return 4;
    if (sy + vh * (mobile ? 0.86 : 0.8) >= M.net.y) return 3;                                 /* the mat is in the lower part of the screen: the ball drops onto it now */
    if (laneBY(sy) >= M.poolBottom + size * 0.5) return 2;
    if (laneY(sy) >= M.surface - size * 0.5) return 1;
    return 0;
  }
  function enter(to, from){
    var fwd = to === from + 1 && from >= 0;      /* one step forward: play the event. Anything else: jump to the still state. */
    kill();
    S.s = 1; S.sx = S.sy = 1;
    /* into the pool and out of it. A fast flick of the thumb can jump straight over the pool's short stretch of scroll:
       the ball still lands in it, and only then comes out underneath. */
    var throughPool = anim && to === 2 && (from === 1 || from === 0);
    clearTimeout(poolT);
    if (window.FGPool && to !== 1) {
      if (throughPool) {
        if (from === 0) FGPool.splash(M.drop.x - M.poolX, size * 0.72, mobile ? 13 : 9, ballImg.src, mobile ? 2 : 1.4);
        poolT = setTimeout(function(){ FGPool.removeBig(); }, 700);
      } else FGPool.removeBig();
    }
    emergeAt = throughPool ? performance.now() + (from === 0 ? 520 : 160) : 0;
    if (window.FGTramp && FGTramp.ready && !(to === 3 && fwd && anim)) FGTramp.still(M.net.x - M.mesh.x, to === 3 && !anim ? 14 : 0);
    var intoArcade = anim && to === 4 && (from === 3 || from === 2);        /* also when a fast scroll jumped over the trampoline */
    if (to < 4) screenOff(); else if (!intoArcade) screenOn(false);
    if (to < 5) beamOff(); else if (!(to === 5 && fwd && anim)) beamStatic();
    if (to !== 7) catcher.classList.remove('caught');
    switch (to) {
      case 0: S.o = 1; break;
      case 1: S.o = 0; if (window.FGPool) FGPool.splash((fwd ? S.x : M.drop.x) - M.poolX, size * 0.72, fwd && anim ? (mobile ? 13 : 8) : 0, ballImg.src, mobile ? 1.8 : 1); break;
      case 2: S.o = 1; break;
      case 3: if (fwd && anim) playTramp(); else if (!anim) { S.x = M.net.x; S.y = M.net.y + 14 - size * 0.46; S.o = 1; } else S.o = 0; break;
      case 4: S.o = 0; if (intoArcade) playArcade(); break;
      case 5: S.o = 0; if (fwd && anim) playLaser(); break;
      case 6: S.o = 0; break;
      case 7: if (fwd && anim) playCatch(); else { S.x = M.hands.x; S.y = M.hands.y; S.rot = 0; S.o = 1; } break;
    }
    stage = to;
  }

  /* ------------------------------------------------------------------ the pinned arcade scene: scroll moves the camera */
  function arcadeFrame(sy){
    if (staticArcade) { if (window.FGArcade && FGArcade.ready && sy + vh > M.arc.y && sy < M.arc.y + M.arc.h) FGArcade.render(0, true); return; }
    /* the camera starts to move a little before the scene is pinned, once most of the machine is on screen */
    var SH = M.stageH || vh, span = Math.max(1, M.arc.h - SH), lead = SH * 0.22, p = clamp((sy - (M.arc.y - lead)) / ((span + lead) * 0.93), 0, 1);   /* the last of the scroll is slack: the camera has arrived before the scene lets go */
    var st = sy < M.arc.y ? 'before' : sy >= M.arc.y + span ? 'after' : 'pinned';
    if (sy + vh * 1.3 < M.arc.y || sy > M.arc.y + M.arc.h + vh * 0.3) { arcState = st; miniOff(true); return; }   /* not on screen: the laser section is an ordinary section */
    var use3d = window.FGArcade && FGArcade.ready;
    if (use3d) {
      FGArcade.live = st !== 'before';                                 /* the screen lights only once the scene is held still */
      /* past the end the scene is let go: the camera is put at its last position at once, nothing trails behind the page */
      p = FGArcade.render(st === 'after' ? 1 : p, st === 'after');
    }
    var changed = st !== arcState; arcState = st;
    var hNow = use3d ? FGArcade.hole : 0;
    if (!changed && Math.abs(p - arcP) < 0.0005 && arcP !== 0 && Math.abs(hNow - holeP) < 0.001) return;
    arcP = p; holeP = hNow;
    var copy = 1 - smooth(range(p, 0.1, 0.24));
    arcCopy.style.opacity = copy.toFixed(3); arcCopy.style.pointerEvents = copy < 0.4 ? 'none' : '';
    arcCopy.style.transform = 'translate3d(0,' + (-(1 - copy) * 30).toFixed(1) + 'px,0)';
    if (arcGaimi) arcGaimi.style.setProperty('--hide', (1 - copy).toFixed(3));
    if (arcWord) arcWord.style.opacity = (1 - smooth(range(p, 0.25, 0.45))).toFixed(3);         /* the word leaves before the screen fills the view */
    arcView.style.setProperty('--centre', smooth(range(p, 0.12, 0.46)).toFixed(4));
    /* the laser world on the machine's screen: the whole section, laid onto the glass in perspective (a homography from
       the viewport-sized section to the four corners of the picture). The canvas has a window there. As the camera
       arrives the picture becomes the viewport itself, so at the end the section is simply in its place. */
    if (use3d && st === 'pinned') {
      var hole = FGArcade.hole;
      if (hole > 0.002) {
        /* the section is taken out of the scroll (fixed) while it is the picture, so the page moving under the finger
           cannot shake it: only the camera moves it */
        var q = FGArcade.quad();
        if (!miniOn) { miniOn = true; laserPinEl.classList.add('is-mini'); miniKey = ''; }
        var key = q.w + '|' + q.h + '|' + q.ex.toFixed(3) + '|' + q.ey.toFixed(3);
        if (key !== miniKey) {
          miniKey = key;
          laserPinEl.style.setProperty('--sw', q.w + 'px'); laserPinEl.style.setProperty('--sh', q.h + 'px');
          laserPinEl.style.setProperty('--ex', (q.ex * q.w).toFixed(1) + 'px'); laserPinEl.style.setProperty('--ey', (q.ey * q.h).toFixed(1) + 'px');
        }
        laserPinEl.style.transform = homography(q.w, q.h, q.pts, 0);
        laserPinEl.style.opacity = hole > 0.995 ? '' : hole.toFixed(3);
        laserPinEl.style.visibility = '';
      } else { miniOff(false); laserPinEl.style.visibility = 'hidden'; }
    } else if (st === 'after' || (!use3d && p > 0.9)) miniOff(true);
    else { miniOff(false); laserPinEl.style.visibility = 'hidden'; }
    var open = smooth(range(p, 0.93, 1));                                                    /* the last of the cabinet dissolves */
    arcView.style.opacity = (1 - open).toFixed(3);
    arc.style.visibility = st === 'after' ? 'hidden' : '';
    if (!use3d) cab.style.transform = 'scale(' + (1 + cubic(range(p, 0.42, 0.9)) * 6).toFixed(3) + ')';   /* no WebGL: the still image moves in instead */
  }

  var poolT = 0, emergeAt = 0;
  var miniOn = false, holeP = -1, miniKey = '';
  function miniOff(show){
    if (miniOn) { miniOn = false; laserPinEl.classList.remove('is-mini'); laserPinEl.style.transform = ''; laserPinEl.style.opacity = ''; }
    if (show) laserPinEl.style.visibility = '';
  }
  /* CSS matrix3d that maps the rectangle (0,0,w,h) onto four viewport points; `top` is where the element really is */
  function homography(w, h, q, top){
    var x0 = q[0][0], y0 = q[0][1] - top, x1 = q[1][0], y1 = q[1][1] - top, x2 = q[2][0], y2 = q[2][1] - top, x3 = q[3][0], y3 = q[3][1] - top;
    var dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1 || 1e-6;
    var g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
    var a = (x1 - x0 + g * x1) / w, d = (y1 - y0 + g * y1) / w, b = (x3 - x0 + k * x3) / h, e = (y3 - y0 + k * y3) / h;
    return 'matrix3d(' + [a, d, 0, g / w, b, e, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(function(n){ return +n.toFixed(7); }).join(',') + ')';
  }
  var tmp = { x: 0, s: 1 };
  function frame(now){
    if (M.ok) {
      var sy = window.scrollY, to = stageAt(sy);
      if (to < stage && stageAt(sy + 70) >= stage) to = stage;                                 /* hysteresis on the way back up */
      if (to !== stage) enter(to, stage);
      if (stage === 0) {
        if (!anim) { S.x = M.foot.x; S.y = M.foot.y; S.s = 1; S.o = 1; }
        else {
          if (sy > 6 && !kicked) { kicked = true; kicker.classList.remove('kick'); void kicker.offsetWidth; kicker.classList.add('kick'); }   /* Gaimi kicks: the journey starts */
          else if (sy <= 1 && kicked) kicked = false;
          var y = laneY(sy), prog = y - M.foot.y;
          lane(y, M.laneA, tmp);
          S.x = tmp.x; S.s = tmp.s; S.o = 1;
          /* at rest it waits by the foot; on the move it bounces along, lower when it is far away */
          S.y = y - (prog > 2 ? Math.abs(Math.sin(prog / 130)) * (mobile ? 16 : 30) * Math.min(1.4, tmp.s) * smooth(prog / 200) : Math.sin(now / 420) * 2);
          S.rot = -prog * 0.55;
        }
      } else if (stage === 2) {
        if (!anim) S.o = 0;
        else { var yb = clamp(laneBY(sy), M.laneB[0].y, M.laneB[2].y); lane(yb, M.laneB, tmp); S.x = tmp.x; S.s = tmp.s; S.y = yb; S.rot = (yb - M.laneB[0].y) * 0.6; S.o = clamp((now - emergeAt) / 220, 0, 1); }
      }
      arcadeFrame(sy);
      paint();
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ heavy parts are loaded only when they are nearly on screen */
  function loadScript(src, done, module){
    var s = document.createElement('script'); if (module) s.type = 'module'; s.src = src; s.onload = done || null; document.head.appendChild(s);
  }
  function whenNear(el, margin, fn){
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin + 'px 0px' });
    io.observe(el);
  }
  function whileVisible(el, fn){ if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ fn(es[0].isIntersecting); }, { rootMargin: '160px 0px' }).observe(el); else fn(true); }
  if (window.FGPool) {
    whenNear(sec.jimbori, 1400, function(){
      function go(){ if (FGPool.init()) { remeasure(); if (stage === 1) enter(1, -1); } }
      if (window.Matter) go(); else loadScript(root.getAttribute('data-matter') || 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js', go);
    });
    whileVisible(sec.jimbori, function(on){ FGPool.setActive(on); });
    FGPool.onRebuild = remeasure;
  }
  if (window.FGTramp) { FGTramp.init(mesh); whileVisible(sec.jump, function(on){ FGTramp.setActive(on); }); }
  /* three.js and the model (about 1.7 MB together) are fetched only on the way to the arcade */
  whenNear(sec.arcade, 1800, function(){ loadScript(arcView.getAttribute('data-src'), null, true); });

  /* ------------------------------------------------------------------ go */
  measure();
  var lastW = window.innerWidth;
  window.addEventListener('resize', function(){ var w = window.innerWidth; if (w === lastW && window.matchMedia('(pointer: coarse)').matches) return; lastW = w; remeasure(); }, { passive: true });
  window.addEventListener('load', function(){ measure(); });
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  S.x = M.foot.x; S.y = M.foot.y; S.o = 1;
  var s0 = stageAt(window.scrollY); stage = -1; enter(s0, -1);
  requestAnimationFrame(frame);
  window.FGJourney = { impact: impact, state: function(){ return { stage: stage, x: Math.round(S.x), y: Math.round(S.y), s: +S.s.toFixed(2), o: S.o, arc: +arcP.toFixed(3), arcState: arcState }; } };
})();
