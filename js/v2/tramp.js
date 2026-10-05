/* Homepage V2 · the trampoline bed. The net is Elazar's spring mesh (grid of points joined by Hooke springs, anchored to
   their rest position, damped every frame: STRUCTURAL / ANCHOR / DAMPING are his values), redrawn in the look of this page:
   a navy bed between the lime pads, a light mesh, and a living coral rim where the ball lands.

     FGTramp.init(canvas)        build the mesh for the canvas' current size
     FGTramp.press(x, depth)     something heavy sits on the rim at local x, pushing it `depth` pixels down
     FGTramp.release(kick)       the weight leaves; the bed snaps back and rings out
     FGTramp.rimY()              where the rim is right now under the weight (canvas pixels from the rest line)
     FGTramp.setActive(bool)     simulate and draw only while the scene is on screen */
(function(){
  var STRUCTURAL = 0.115, ANCHOR = 0.032, DAMPING = 0.895, PRESS_RADIUS = 86;
  var API = window.FGTramp = { ready: false, top: 26 };
  var canvas, ctx, width = 0, height = 0, rows = 0, cols = 0, points = [], frame = 0, active = false;
  var weight = { x: 0, d: 0, on: false }, pulse = 0, pulseX = 0, quiet = 0;
  function idx(r, c){ return r * cols + c; }

  function build(){
    var rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    if (!width || !height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mobile = width < 380;
    cols = Math.min(96, Math.max(mobile ? 34 : 46, Math.ceil(width / (mobile ? 9.5 : 8))));
    rows = mobile ? 16 : 22;
    var depth = API.depth = Math.min(height - API.top - 96, Math.max(96, width * 0.3));
    points = [];
    for (var r = 0; r < rows; r++) {
      var t = r / (rows - 1), curved = Math.pow(t, 1.5);
      var y = API.top + depth * curved;
      var half = width * (0.5 - t * 0.085);                       /* the bed narrows as it goes down, like a skirt */
      for (var c = 0; c < cols; c++) {
        var u = (c / (cols - 1)) * 2 - 1, x = width * 0.5 + u * half;
        /* the rim is free to dip under the ball; the sides and the bottom edge are fixed to the frame */
        points.push({ x: x, y: y, ox: x, oy: y, vx: 0, vy: 0, pinned: r === rows - 1 || c === 0 || c === cols - 1 });
      }
    }
    draw();
  }
  function spring(a, b){
    var dx = b.x - a.x, dy = b.y - a.y, odx = b.ox - a.ox, ody = b.oy - a.oy;
    var len = Math.hypot(dx, dy) || 0.001, rest = Math.hypot(odx, ody), force = (len - rest) * STRUCTURAL;
    var fx = dx / len * force, fy = dy / len * force;
    if (!a.pinned) { a.vx += fx; a.vy += fy; } if (!b.pinned) { b.vx -= fx; b.vy -= fy; }
  }
  function update(){
    var r, c, p, energy = 0;
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      p = points[idx(r, c)];
      if (c < cols - 1) spring(p, points[idx(r, c + 1)]);
      if (r < rows - 1) spring(p, points[idx(r + 1, c)]);
    }
    var wy = API.top + weight.d, R = PRESS_RADIUS * (width < 380 ? 0.8 : 1.15);
    for (var i = 0; i < points.length; i++) {
      p = points[i];
      if (p.pinned) { p.x = p.ox; p.y = p.oy; continue; }
      p.vx += (p.ox - p.x) * ANCHOR; p.vy += (p.oy - p.y) * ANCHOR;
      if (weight.on) {                                              /* the ball's weight drags the net down with it */
        var dx = weight.x - p.x, dy = wy - p.y, dist = Math.hypot(dx, dy);
        if (dist < R) {
          var f = Math.pow(1 - dist / R, 1.6); p.vx += dx * 0.02 * f; p.vy += (dy * 0.16 + 1.2) * f;
          /* right under the ball the net cannot be anywhere but under the ball */
          if (Math.abs(dx) < R * 0.42 && p.oy < API.top + 14) { var h = 1 - Math.abs(dx) / (R * 0.42); p.y += (wy - p.y) * 0.45 * h; p.vy *= 1 - 0.5 * h; }
        }
      }
      if (pulse > 0.025) {                                          /* a hit, or the kick of the release */
        var ix = pulseX - p.x, iy = API.top - p.y, idist = Math.hypot(ix, iy);
        if (idist < R * 1.3) { var g = Math.pow(1 - idist / (R * 1.3), 1.7); p.vy += pulse * g * 2.65; p.vx += (p.x - pulseX) * Math.abs(pulse) * g * 0.0028; }
      }
      p.vx *= DAMPING; p.vy *= DAMPING; p.x += p.vx; p.y += p.vy;
      energy += Math.abs(p.vx) + Math.abs(p.vy);
    }
    pulse *= 0.79; if (Math.abs(pulse) < 0.01) pulse = 0;
    return energy;
  }
  function draw(){
    if (!ctx || !rows) return;
    ctx.clearRect(0, 0, width, height); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var r, c, p;
    /* the bed itself */
    ctx.beginPath();
    for (c = 0; c < cols; c++) { p = points[idx(0, c)]; c ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
    for (r = 1; r < rows; r++) { p = points[idx(r, cols - 1)]; ctx.lineTo(p.x, p.y); }
    for (c = cols - 2; c >= 0; c--) { p = points[idx(rows - 1, c)]; ctx.lineTo(p.x, p.y); }
    for (r = rows - 2; r > 0; r--) { p = points[idx(r, 0)]; ctx.lineTo(p.x, p.y); }
    ctx.closePath();
    var grad = ctx.createLinearGradient(0, API.top, 0, API.top + API.depth);
    grad.addColorStop(0, 'rgba(27,31,75,.96)'); grad.addColorStop(1, 'rgba(27,31,75,.72)');
    ctx.fillStyle = grad; ctx.fill();
    /* the mesh: rows, then columns, brighter where the net is moving */
    for (r = 1; r < rows; r += 1) {
      var e = 0; for (c = 0; c < cols; c += 4) { p = points[idx(r, c)]; e += Math.hypot(p.vx, p.vy); }
      var glow = Math.min(0.5, e / (cols / 4) * 0.18);
      ctx.beginPath(); for (c = 0; c < cols; c++) { p = points[idx(r, c)]; c ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.strokeStyle = 'rgba(160,220,255,' + (0.16 + glow).toFixed(3) + ')'; ctx.lineWidth = 0.7 + glow * 1.8; ctx.stroke();
    }
    for (c = 1; c < cols - 1; c += 2) {
      var e2 = 0; for (r = 0; r < rows; r += 3) { p = points[idx(r, c)]; e2 += Math.hypot(p.vx, p.vy); }
      var glow2 = Math.min(0.5, e2 / (rows / 3) * 0.2);
      ctx.beginPath(); for (r = 0; r < rows; r++) { p = points[idx(r, c)]; r ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.strokeStyle = 'rgba(160,220,255,' + (0.1 + glow2).toFixed(3) + ')'; ctx.lineWidth = 0.6 + glow2 * 1.7; ctx.stroke();
    }
    /* a living rim makes the exact contact point unmistakable */
    function rim(){ ctx.beginPath(); for (var k = 0; k < cols; k++) { var q = points[idx(0, k)]; k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); } }
    rim(); ctx.strokeStyle = '#1b1f4b'; ctx.lineWidth = 9; ctx.stroke();
    rim(); ctx.strokeStyle = '#ff4f5e'; ctx.lineWidth = 4 + Math.min(2.2, Math.abs(pulse) * 0.5);
    ctx.shadowColor = 'rgba(255,79,94,.8)'; ctx.shadowBlur = 4 + Math.abs(pulse) * 4; ctx.stroke(); ctx.shadowBlur = 0;
  }
  function loop(){
    if (!active) return;
    var e = update(); draw();
    /* when the net has come to rest and nothing is on it, stop burning frames */
    quiet = (e < 0.6 && !weight.on && !pulse) ? quiet + 1 : 0;
    if (quiet > 40) { frame = 0; return; }
    frame = requestAnimationFrame(loop);
  }
  function wake(){ quiet = 0; if (active && !frame) frame = requestAnimationFrame(loop); }

  API.init = function(el){
    canvas = el; ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return false;
    API.ready = true; build();
    window.addEventListener('resize', function(){ build(); wake(); }, { passive: true });
    /* the net answers to a finger or the mouse as well, as in the original */
    var down = false;
    function at(e){ var r = canvas.getBoundingClientRect(); weight.x = e.clientX - r.left; weight.d = Math.max(0, e.clientY - r.top - API.top); }
    canvas.addEventListener('pointerdown', function(e){ down = true; at(e); weight.on = true; wake(); });
    canvas.addEventListener('pointermove', function(e){ if (down) { at(e); wake(); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ canvas.addEventListener(n, function(){ if (down) { down = false; API.release(0.9); } }); });
    return true;
  };
  API.rebuild = function(){ if (API.ready) { build(); wake(); } };
  API.press = function(x, depth){ weight.x = x; weight.d = depth; weight.on = true; wake(); };
  API.hit = function(x, power){ pulseX = x; pulse = Math.max(pulse, power); wake(); };
  API.release = function(kick){                                    /* the bed snaps back up and overshoots the rest line */
    weight.on = false; pulse = 0; kick = kick || 1;
    var R = PRESS_RADIUS * 1.5;
    for (var i = 0; i < points.length; i++) { var p = points[i], dx = Math.abs(weight.x - p.x); if (!p.pinned && dx < R) p.vy -= kick * 5.2 * Math.pow(1 - dx / R, 1.4) * Math.min(1, (p.y - p.oy) / 30 + 0.25); }
    wake();
  };
  API.still = function(x, depth){                                  /* reduced motion: a small, settled dip under the ball */
    if (!API.ready) return;
    weight.x = x; weight.d = depth; weight.on = depth > 0;
    for (var i = 0; i < 90; i++) update();
    if (!weight.on) points.forEach(function(p){ p.x = p.ox; p.y = p.oy; p.vx = p.vy = 0; });
    draw();
  };
  API.rimY = function(){
    if (!rows) return 0;
    var c = Math.round((weight.x / Math.max(1, width)) * (cols - 1)); c = Math.max(0, Math.min(cols - 1, c));
    return points[idx(0, c)].y - API.top;
  };
  API.setActive = function(on){ if (on === active) return; active = on; if (on) wake(); else { cancelAnimationFrame(frame); frame = 0; } };
})();
