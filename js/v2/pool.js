/* Homepage V2 · the ball pool. Physics, drag and throw are Elazar's original Matter.js code (src/pool.js), wrapped as a
   small API so the journey can drop the travelling ball in and take it out again:
     FGPool.init()               build the pool (called when the Jimbori scene is near the viewport)
     FGPool.setActive(bool)      run the simulation only while the scene is on screen
     FGPool.splash(x, r, vy, src) the big ball lands at local x and pushes its neighbours (a believable hit, not an explosion)
     FGPool.removeBig()          the big ball leaves the pool */
(function(){
  var pool = document.getElementById('pool');
  var grabHint = document.getElementById('grabHint');
  var ballSources = ['assets/elements/ball-orange.webp', 'assets/elements/ball-turquoise.webp', 'assets/elements/ball-yellow.webp', 'assets/elements/ball-indigo.webp'];
  var API = window.FGPool = { ready: false, visibleRatio: 0.20, heightRatio: 0.55 };
  if (!pool) return;
  var Engine, Bodies, Composite, Body, engine;
  var frame = 0, active = false, bodies = [], bodyEls = new Map(), ballDepths = new Map(), nextId = 1;
  var bigBody = null, worldH = 0, visibleH = 0;
  function rowSeed(v){ return (v * 13 + 11) % 17; }

  function addBall(body, id, diameter, depth, src){
    bodies.push(body); ballDepths.set(id, depth);
    var el = document.createElement('div');
    el.className = 'pool-ball depth-' + Math.min(3, Math.floor(depth * 4));
    el.style.width = diameter + 'px'; el.style.height = diameter + 'px';
    var img = document.createElement('img'); img.src = src; img.alt = ''; img.draggable = false;
    el.appendChild(img); pool.appendChild(el); bodyEls.set(id, el);
    attachDrag(el, id);
    return el;
  }

  function build(){
    var width = pool.clientWidth;
    visibleH = window.innerHeight * API.visibleRatio;
    worldH = window.innerHeight * API.heightRatio;
    pool.parentElement.style.height = worldH + 'px';
    Composite.clear(engine.world, false, true);
    bodies = []; bodyEls.clear(); ballDepths.clear(); pool.innerHTML = ''; bigBody = null;
    /* mobile: fewer rows and so fewer bodies; four depth planes stay */
    var mobile = width < 600, baseR = mobile ? 22 : 30, rowCount = mobile ? 5 : 8;
    var backDiameter = baseR * 2 * 0.86;
    var visualRowGap = Math.max(10, (visibleH - backDiameter) / (rowCount - 1));
    var id = 1;
    for (var row = 0; row < rowCount; row++) {
      var depth = row / Math.max(1, rowCount - 1);
      var plane = row % 4, planeCategory = 1 << (plane + 1);
      var visualRadius = Math.round(baseR * (1.18 - depth * 0.42));
      var collisionRadius = visualRadius * 0.81;
      var diameter = visualRadius * 2;
      var y = worldH - visualRadius * 0.72 - row * visualRowGap;
      var offset = row % 2 ? diameter * 0.42 : 0;
      for (var x = visualRadius - offset; x < width + visualRadius; x += diameter * 0.82) {
        var jitter = ((id * 17) % 9) - 4;
        var body = Bodies.circle(x + jitter, y, collisionRadius, {
          restitution: 0.43 + ((id * 11) % 18) / 100,
          friction: 0.028 + ((id * 7) % 16) / 1000,
          frictionStatic: 0.08,
          frictionAir: 0.004 + ((id * 5) % 8) / 1000,
          density: 0.0008 + ((id * 13) % 7) / 10000,
          collisionFilter: { category: planeCategory, mask: planeCategory | 1 },
          label: String(id)
        });
        body.plugin.visualRadius = visualRadius;
        addBall(body, id, diameter, depth, ballSources[(id * 7 + rowSeed(id)) % ballSources.length]);
        id++;
      }
    }
    nextId = id;
    var wallOptions = { isStatic: true, collisionFilter: { category: 1, mask: 0xffff } };
    var walls = [];
    for (var p = 0; p < 4; p++) {
      walls.push(Bodies.rectangle(width / 2, worldH + 45 - p * visibleH * 0.14, width + 180, 90, { isStatic: true, collisionFilter: { category: 1, mask: 1 << (p + 1) } }));
    }
    /* a floor only the big ball rests on (the depth floors above ignore it) */
    walls.push(Bodies.rectangle(width / 2, worldH + 45, width + 180, 90, { isStatic: true, collisionFilter: { category: 64, mask: 1 } }));
    walls.push(Bodies.rectangle(-45, worldH / 2, 90, worldH * 2, wallOptions));
    walls.push(Bodies.rectangle(width + 45, worldH / 2, 90, worldH * 2, wallOptions));
    walls.push(Bodies.rectangle(width / 2, -400, width + 180, 80, wallOptions));
    Composite.add(engine.world, bodies.concat(walls));
    for (var s = 0; s < 6; s++) Engine.update(engine, 1000 / 60);
    pool.classList.add('is-ready');
    paint();
  }

  /* the travelling ball becomes a real body: it lands with weight and nudges the balls around it */
  API.splash = function(cx, r, vy, src, power){
    power = power || 1;
    if (!API.ready) return;
    API.removeBig(true);
    var cy = worldH - visibleH - r * 0.9, id = nextId++;
    var big = Bodies.circle(cx, cy, r * 0.9, {
      restitution: 0.3, friction: 0.03, frictionAir: 0.008, density: 0.0022,
      collisionFilter: { category: 1, mask: 0xffff }, label: String(id)
    });
    big.plugin.visualRadius = r;
    var el = addBall(big, id, r * 2, 0, src);
    el.classList.add('pool-big');
    Composite.add(engine.world, big);
    Body.setVelocity(big, { x: 0, y: vy });
    bigBody = big;
    if (vy > 0) {
      var reach = Math.max(r * 2.6, 92) * Math.sqrt(power);
      for (var i = 0; i < bodies.length; i++) {
        var nb = bodies[i]; if (nb === big || nb.isStatic) continue;
        var dx = nb.position.x - cx, dy = nb.position.y - (cy + r), distance = Math.hypot(dx, dy);
        if (distance > reach || distance < 1) continue;
        var falloff = Math.pow(1 - distance / reach, 1.5);
        Body.applyForce(nb, nb.position, { x: (dx / distance) * 0.0085 * falloff * nb.mass * 7 * power, y: (-0.013 - Math.abs(dy / distance) * 0.005) * falloff * nb.mass * 8 * power });
        Body.setAngularVelocity(nb, nb.angularVelocity + (dx > 0 ? 1 : -1) * falloff * 0.22);
      }
    }
    if (grabHint) grabHint.classList.add('on');
  };
  API.removeBig = function(silent){
    if (!bigBody) return;
    var id = Number(bigBody.label), el = bodyEls.get(id), gone = bigBody;
    Composite.remove(engine.world, gone);
    bodies = bodies.filter(function(x){ return x !== gone; });
    if (el) el.remove(); bodyEls.delete(id); ballDepths.delete(id); bigBody = null;
    if (!silent && grabHint) grabHint.classList.remove('on');
  };

  function paint(){
    for (var i = 0; i < bodies.length; i++) {
      var body = bodies[i], el = bodyEls.get(Number(body.label));
      if (!el) continue;
      var r = Number(body.plugin.visualRadius || body.circleRadius || 24);
      var depth = ballDepths.get(Number(body.label)) || 0;
      el.style.transform = 'translate3d(' + (body.position.x - r) + 'px,' + (body.position.y - r) + 'px,0) rotate(' + body.angle + 'rad)';
      el.style.zIndex = String(Math.round(body.position.y + (1 - depth) * 1200));
    }
  }
  function render(){
    if (!active) return;
    Engine.update(engine, 1000 / 60);
    paint();
    frame = requestAnimationFrame(render);
  }
  /* simulate only while the scene is on screen */
  API.setActive = function(on){
    if (!API.ready || on === active) return;
    active = on; cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(render);
  };
  var lastW = window.innerWidth;
  function resize(){
    if (!API.ready || Math.abs(window.innerWidth - lastW) < 2) return;
    lastW = window.innerWidth;
    build();
    if (API.onRebuild) API.onRebuild();
  }

  var drag = null;
  function pointInPool(evt){ var rect = pool.getBoundingClientRect(); return { x: evt.clientX - rect.left, y: evt.clientY - rect.top }; }
  function findBody(id){ for (var i = 0; i < bodies.length; i++) if (Number(bodies[i].label) === id) return bodies[i]; return null; }
  function attachDrag(el, id){
    el.addEventListener('pointerdown', function(evt){
      var body = findBody(id); if (!body) return;
      evt.preventDefault(); el.setPointerCapture(evt.pointerId);
      var p = pointInPool(evt); Body.setStatic(body, true);
      drag = { id: id, pointerId: evt.pointerId, x: p.x, y: p.y, time: performance.now(), vx: 0, vy: 0 };
    });
    el.addEventListener('pointermove', function(evt){
      if (!drag || drag.pointerId !== evt.pointerId) return;
      evt.preventDefault();
      var body = findBody(drag.id); if (!body) return;
      var p = pointInPool(evt), now = performance.now(), dt = Math.max(10, now - drag.time);
      drag.vx = (p.x - drag.x) / dt * 15; drag.vy = (p.y - drag.y) / dt * 15;
      drag.x = p.x; drag.y = p.y; drag.time = now;
      Body.setPosition(body, p);
      var handSpeed = Math.min(18, Math.hypot(drag.vx, drag.vy));
      if (handSpeed > 0.6) {
        for (var i = 0; i < bodies.length; i++) {
          var nb = bodies[i]; if (nb === body || nb.isStatic) continue;
          var dx = nb.position.x - p.x, dy = nb.position.y - p.y, distance = Math.hypot(dx, dy);
          var reach = (nb.circleRadius || 20) + Number(body.plugin.visualRadius || 28) * 1.45;
          if (distance > reach || distance < 1) continue;
          var influence = (1 - distance / reach) * handSpeed;
          Body.applyForce(nb, nb.position, { x: (dx / distance) * influence * 0.00042 + drag.vx * 0.000018, y: (dy / distance) * influence * 0.00042 + drag.vy * 0.000018 });
          Body.setAngularVelocity(nb, nb.angularVelocity + (dx > 0 ? 1 : -1) * influence * 0.004);
        }
      }
    });
    function release(evt){
      if (!drag || drag.pointerId !== evt.pointerId) return;
      var body = findBody(drag.id);
      if (body) {
        Body.setStatic(body, false);
        var speed = Math.hypot(drag.vx, drag.vy), limit = speed > 22 ? 22 / speed : 1;
        var launch = { x: drag.vx * limit, y: drag.vy * limit };
        Body.setVelocity(body, launch);
        Body.setAngularVelocity(body, Math.max(-0.32, Math.min(0.32, launch.x * 0.018)));
        for (var i = 0; i < bodies.length; i++) {
          var nb = bodies[i]; if (nb === body || nb.isStatic) continue;
          var dx = nb.position.x - body.position.x, dy = nb.position.y - body.position.y, distance = Math.hypot(dx, dy);
          if (distance >= 145 || distance < 1) continue;
          var falloff = Math.pow(1 - distance / 145, 1.7);
          var directional = Math.max(2.5, Math.hypot(launch.x, launch.y)) * falloff;
          Body.applyForce(nb, nb.position, { x: (launch.x * 0.00002 + (dx / distance) * 0.00015) * directional, y: (launch.y * 0.00002 + (dy / distance) * 0.00015) * directional });
        }
      }
      drag = null;
    }
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  }


  API.init = function(){
    if (API.ready || !window.Matter) return false;
    Engine = Matter.Engine; Bodies = Matter.Bodies; Composite = Matter.Composite; Body = Matter.Body;
    engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.00145 } });
    engine.positionIterations = 8; engine.velocityIterations = 7; engine.constraintIterations = 3;
    API.ready = true;
    build();
    window.addEventListener('resize', resize, { passive: true });
    return true;
  };
})();
