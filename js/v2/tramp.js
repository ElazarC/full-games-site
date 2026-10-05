/* Homepage V2 · the trampoline mat. The trampoline itself is one rendered object (assets/v2/trampoline.webp); this canvas
   lies exactly on its jumping mat and makes it alive. The net is Elazar's spring mesh (points joined by Hooke springs,
   anchored to their rest position, damped every frame: STRUCTURAL / ANCHOR / DAMPING / PRESS_RADIUS are his values), laid
   out here as a round mat seen from above and in front: every point only moves down and up, the rim is fixed to the pad.

     FGTramp.init(canvas)        build the mesh for the canvas' current size
     FGTramp.press(x, depth)     something heavy sits on the mat at local x (centre line), pushing it `depth` pixels down
     FGTramp.hit(x, power)       an impact: a ring runs out through the net
     FGTramp.release(kick)       the weight leaves; the mat snaps back up, overshoots and rings out
     FGTramp.rimY()              how far down the mat is right now under the weight (pixels)
     FGTramp.maxDip              the deepest dip that still reads well at this size
     FGTramp.setActive(bool)     simulate and draw only while the scene is on screen */
(function(){
  var STRUCTURAL = 0.115, ANCHOR = 0.032, DAMPING = 0.895, PRESS_RADIUS = 86;
  var MAT = [46, 54, 100];                                             /* the mat's colour in the render */
  var API = window.FGTramp = { ready: false, maxDip: 40 };
  var canvas, ctx, width = 0, height = 0, N = 0, pts = [], frame = 0, active = false, quiet = 0;
  var cx = 0, cy = 0, a = 1, b = 1, R = 60;
  var weight = { u: 0, v: 0, d: 0, on: false }, pulse = 0, pu = 0, pv = 0;
  function at(i, j){ return (i < 0 || j < 0 || i >= N || j >= N) ? null : pts[j * N + i]; }

  function build(){
    var rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    if (!width || !height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = width / 2; cy = height / 2; a = width / 2; b = height / 2;
    R = Math.min(PRESS_RADIUS * 1.15, a * 0.46);
    API.maxDip = Math.round(Math.min(40, b * 0.5));
    N = width < 300 ? 19 : 25; pts = [];
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var u = (i / (N - 1)) * 2 - 1, v = (j / (N - 1)) * 2 - 1, r = Math.hypot(u, v);
      pts.push(r > 1.04 ? null : { u: u, v: v, h: 0, vh: 0, pinned: r > 0.93 });
    }
    draw();
  }
  /* distance on the mat itself (it is round: the ellipse is only the viewing angle) */
  function dist(p, u, v){ return Math.hypot((p.u - u) * a, (p.v - v) * a); }
  function update(){
    var i, j, p, q, energy = 0;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      p = at(i, j); if (!p) continue;
      q = at(i + 1, j); if (q) { var f1 = (q.h - p.h) * STRUCTURAL; if (!p.pinned) p.vh += f1; if (!q.pinned) q.vh -= f1; }
      q = at(i, j + 1); if (q) { var f2 = (q.h - p.h) * STRUCTURAL; if (!p.pinned) p.vh += f2; if (!q.pinned) q.vh -= f2; }
    }
    for (i = 0; i < pts.length; i++) {
      p = pts[i]; if (!p) continue;
      if (p.pinned) { p.h = 0; p.vh = 0; continue; }
      p.vh -= p.h * ANCHOR;
      if (weight.on) {                                               /* the ball's weight drags the net down with it */
        var d = dist(p, weight.u, weight.v);
        if (d < R) {
          var f = Math.pow(1 - d / R, 1.6); p.vh += ((weight.d - p.h) * 0.16 + 1.2) * f;
          if (d < R * 0.4) { var k = 1 - d / (R * 0.4); p.h += (weight.d - p.h) * 0.45 * k; p.vh *= 1 - 0.5 * k; }   /* under the ball the net is under the ball */
        }
      }
      if (pulse > 0.025) { var pd = dist(p, pu, pv); if (pd < R * 1.3) p.vh += pulse * Math.pow(1 - pd / (R * 1.3), 1.7) * 2.2; }
      p.vh *= DAMPING; p.h += p.vh;
      energy += Math.abs(p.vh);
    }
    pulse *= 0.79; if (pulse < 0.01) pulse = 0;
    return energy;
  }
  function sx(p){ return cx + p.u * a; }
  function sy(p){ return cy + p.v * b + p.h; }
  function centre(){ var i = Math.round((weight.u + 1) / 2 * (N - 1)), j = Math.round((weight.v + 1) / 2 * (N - 1)); return at(Math.max(0, Math.min(N - 1, i)), Math.max(0, Math.min(N - 1, j))) || pts[(N * N - 1) / 2]; }
  function draw(){
    if (!ctx || !N) return;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, a * 0.985, b * 0.985, 0, 0, Math.PI * 2); ctx.clip();
    /* the mat: the render's own colour, melting into the picture at the rim */
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, b / a);
    var g = ctx.createRadialGradient(0, 0, a * 0.55, 0, 0, a * 0.985), col = MAT.join(',');
    g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(0.8, 'rgba(' + col + ',.92)'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, a, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    var c = centre(), dip = Math.max(0, c.h), wx = cx + weight.u * a, wy = cy + weight.v * b;
    /* the hollow: darker where the net is deep, with light catching the far slope */
    if (dip > 1) {
      var k = Math.min(1, dip / API.maxDip);
      ctx.save(); ctx.translate(wx, wy + dip * 0.55); ctx.scale(1, 0.5);
      var sh = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.25);
      sh.addColorStop(0, 'rgba(8,10,38,' + (0.85 * k).toFixed(3) + ')'); sh.addColorStop(0.55, 'rgba(8,10,38,' + (0.45 * k).toFixed(3) + ')'); sh.addColorStop(1, 'rgba(10,12,44,0)');
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, R * 1.25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(wx, wy - R * 0.2); ctx.scale(1, 0.34);
      var hl = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 1.2);
      hl.addColorStop(0, 'rgba(150,170,255,0)'); hl.addColorStop(0.75, 'rgba(150,170,255,' + (0.16 * k).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(150,170,255,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(0, 0, R * 1.2, Math.PI, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    /* the net: one line per row and per column, brighter where it moves */
    var i, j, p, on, e, n;
    ctx.lineJoin = 'round';
    for (j = 1; j < N - 1; j++) {
      e = 0; n = 0; ctx.beginPath(); on = false;
      for (i = 0; i < N; i++) { p = at(i, j); if (!p) { on = false; continue; } on ? ctx.lineTo(sx(p), sy(p)) : ctx.moveTo(sx(p), sy(p)); on = true; e += Math.abs(p.vh); n++; }
      e = Math.min(0.2, e / Math.max(1, n) * 0.12);
      ctx.strokeStyle = 'rgba(170,196,255,' + (0.15 + e).toFixed(3) + ')'; ctx.lineWidth = 0.8 + e * 1.4; ctx.stroke();
    }
    for (i = 1; i < N - 1; i++) {
      e = 0; n = 0; ctx.beginPath(); on = false;
      for (j = 0; j < N; j++) { p = at(i, j); if (!p) { on = false; continue; } on ? ctx.lineTo(sx(p), sy(p)) : ctx.moveTo(sx(p), sy(p)); on = true; e += Math.abs(p.vh); n++; }
      e = Math.min(0.2, e / Math.max(1, n) * 0.12);
      ctx.strokeStyle = 'rgba(170,196,255,' + (0.13 + e).toFixed(3) + ')'; ctx.lineWidth = 0.7 + e * 1.3; ctx.stroke();
    }
    /* the contact point: a coral ring that tightens as the mat stretches */
    if (dip > 2 || pulse > 0.05) {
      var t = Math.min(1, dip / API.maxDip), rr = R * (0.62 - 0.18 * t) + pulse * 6;
      ctx.beginPath(); ctx.ellipse(wx, wy + dip, rr, rr * (b / a) * 1.15, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,79,94,' + Math.min(0.9, 0.25 + t * 0.6 + pulse * 0.3).toFixed(3) + ')'; ctx.lineWidth = 2 + t * 1.5;
      ctx.shadowColor = 'rgba(255,79,94,.8)'; ctx.shadowBlur = 6 + t * 6; ctx.stroke(); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  function loop(){
    if (!active) return;
    var e = update(); draw();
    quiet = (e < 0.4 && !weight.on && !pulse) ? quiet + 1 : 0;       /* at rest and empty: stop burning frames */
    if (quiet > 40) { frame = 0; return; }
    frame = requestAnimationFrame(loop);
  }
  function wake(){ quiet = 0; if (active && !frame) frame = requestAnimationFrame(loop); }
  function toU(x){ return Math.max(-0.6, Math.min(0.6, (x - cx) / a)); }

  API.init = function(el){
    canvas = el; ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return false;
    API.ready = true; build();
    window.addEventListener('resize', function(){ build(); wake(); }, { passive: true });
    /* the mat answers to a finger or the mouse as well, as in the original */
    var down = false;
    function aim(e){ var r = canvas.getBoundingClientRect(), u = (e.clientX - r.left - cx) / a, v = (e.clientY - r.top - cy) / b, m = Math.hypot(u, v); if (m > 0.7) { u *= 0.7 / m; v *= 0.7 / m; } weight.u = u; weight.v = v; weight.d = API.maxDip * 0.8; }
    canvas.addEventListener('pointerdown', function(e){ down = true; aim(e); weight.on = true; wake(); });
    canvas.addEventListener('pointermove', function(e){ if (down) { aim(e); wake(); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ canvas.addEventListener(n, function(){ if (down) { down = false; API.release(0.9); } }); });
    return true;
  };
  API.rebuild = function(){ if (API.ready) build(); };
  API.press = function(x, depth){ weight.u = toU(x); weight.v = 0; weight.d = depth; weight.on = true; wake(); };
  API.hit = function(x, power){ pu = toU(x); pv = 0; pulse = Math.max(pulse, power); wake(); };
  API.release = function(kick){
    weight.on = false; pulse = 0; kick = kick || 1;
    for (var i = 0; i < pts.length; i++) { var p = pts[i]; if (!p || p.pinned) continue; var d = dist(p, weight.u, weight.v), r = R * 1.5; if (d < r) p.vh -= kick * 3.4 * Math.pow(1 - d / r, 1.4) * Math.min(1, p.h / 24 + 0.25); }
    wake();
  };
  API.still = function(x, depth){                                  /* a settled state, no motion */
    weight.on = false; pulse = 0; weight.u = toU(x); weight.v = 0;
    for (var i = 0; i < pts.length; i++) { var p = pts[i]; if (!p) continue; var d = dist(p, weight.u, 0); p.vh = 0; p.h = (p.pinned || d >= R) ? 0 : depth * Math.pow(1 - d / R, 1.6); }
    draw();
  };
  API.rimY = function(){ return N ? Math.max(-60, centre().h) : 0; };
  API.setActive = function(on){ if (on === active) return; active = on; if (on) wake(); else { cancelAnimationFrame(frame); frame = 0; } };
})();
