/* Homepage V2 · the arcade machine in 3D. The model, its normalisation, the camera path and the fit-to-viewport distance are
   Elazar's ArcadeScroll component (three.js + GLB), taken out of its React shell and its own page chrome:

     progress 0 → 1 (given by js/v2/journey.js from the scroll position of the pinned scene)
       orbit   the camera moves from a side-front view (30°) to square in front of the cabinet (90°)
       zoom    the camera travels from the full shot to the glass of the screen
     The screen is a separate plane with a live canvas texture, so it can be switched on when the ball flies in, and so
     the last thing the camera sees is the game itself. Then the view opens onto the laser world.

   Loaded only when the arcade scene is near the viewport. No WebGL: the still image stays. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const host = document.getElementById('v2ArcView');
const API = window.FGArcade = { ready: false, failed: false, on: false, hole: 0 };
const clamp = (v) => Math.max(0, Math.min(1, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const ease = (v) => v * v * (3 - 2 * v);
const cubic = (v) => v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2;

/* where each move sits inside the scene's scroll (shorter than the original 520vh pin) */
export const TIMING = { orbit: [0.04, 0.5], zoom: [0.42, 0.97], fade: [0.93, 1] };

let renderer, scene, camera, model, metrics, screen, hole, tex, tctx, current = 0, lastW = 0, lastH = 0, t0 = performance.now();

function init(){
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { API.failed = true; host.classList.add('no-webgl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = 'v2-arc__canvas';
  host.appendChild(renderer.domElement);
  /* the original three lights; the rim light takes the brand coral */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x241011, 2.35));
  const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4f5e, 3.8); rim.position.set(-5, 4, -4); scene.add(rim);

  new GLTFLoader().load(host.getAttribute('data-model'), (gltf) => {
    model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
    const scale = 2.72 / size.y;
    model.scale.setScalar(scale);
    /* translation is not affected by scale, so normalise with the scaled bounds: y = 0 is the cabinet floor */
    model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    scene.add(model);
    metrics = { axisX: size.x * scale, height: size.y * scale, axisZ: size.z * scale };
    addScreen();
    API.ready = true;
    host.classList.add('is-3d');
    if (API.onReady) API.onReady();
  }, undefined, () => { API.failed = true; host.classList.add('no-webgl'); });
}

/* the live screen. The glass was measured on the model (front projection): it is a convex CRT that leans back under the
   hood. The screen mesh is laid ON the glass: every vertex is dropped onto the model with a ray, so it sits inside the
   bezel and follows its curve; the rounded corners are cut in the texture. */
const GLASS = { top: 1.9675, bottom: 1.228, left: 0.423, right: -0.435, inset: 0.012 };   /* in normalised model units (height 2.72) */
function addScreen(){
  const c = document.createElement('canvas'); c.width = c.height = 256; tctx = c.getContext('2d');
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
  const k = metrics.height / 2.72, G = { top: GLASS.top * k - GLASS.inset, bottom: GLASS.bottom * k + GLASS.inset, left: GLASS.left * k - GLASS.inset, right: GLASS.right * k + GLASS.inset };
  const N = 14, pos = [], uv = [], index = [], ray = new THREE.Raycaster(), dir = new THREE.Vector3(-1, 0, 0), from = new THREE.Vector3();
  model.updateMatrixWorld(true);
  const drop = (y, z) => { from.set(5, y, z); ray.set(from, dir); const h = ray.intersectObject(model, true)[0]; return h ? h.point.x : null; };
  const xs = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const v = i / N, u = j / N, y = G.top + (G.bottom - G.top) * v, z = G.left + (G.right - G.left) * u;
    xs.push(drop(y, z)); pos.push(0, y, z); uv.push(u, 1 - v);
  }
  /* the plane the glass lies in (from its top and bottom middle); a vertex whose ray caught the bezel is put back on it */
  const yT = G.top - 0.06, yB = G.bottom + 0.06, xT = drop(yT, 0) ?? 0, xB = drop(yB, 0) ?? 0, slope = (xB - xT) / (yB - yT);
  const planeX = (y) => xT + (y - yT) * slope;
  for (let n = 0; n < xs.length; n++) {
    const y = pos[n * 3 + 1], px = planeX(y);
    let x = xs[n]; if (x === null || Math.abs(x - px) > 0.07) x = px;
    pos[n * 3] = x + 0.006;
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, d = a + N + 1, e = d + 1; index.push(a, d, b, b, d, e); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index);
  screen = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  screen.renderOrder = 2; scene.add(screen);
  /* the window: the same glass, but it ERASES what is drawn there (colour and alpha), so the page under the canvas shows
     through the screen. That page is the laser world: it is seen inside the machine before the camera arrives. */
  hole = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { uHole: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform float uHole; void main(){ vec2 q = abs(vUv - 0.5) - 0.5 + 0.085; float d = length(max(q, 0.0)) - 0.085; if (d > 0.0) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, uHole); }'
  }));
  hole.renderOrder = 1; hole.visible = false; scene.add(hole);
  const grow = 0.035;                                                     /* the cover's cut-out reaches a little under the bezel */
  API.corners = [[G.top + grow, G.left + grow], [G.top + grow, G.right - grow], [G.bottom - grow, G.right - grow], [G.bottom - grow, G.left + grow]]
    .map((c) => new THREE.Vector3(planeX(c[0]), c[0], c[1]));
  const cy = (G.top + G.bottom) / 2, tilt = Math.atan(slope);              /* the glass normal leans up by the same angle */
  API.screenBox = { c: new THREE.Vector3(planeX(cy) + 0.03, cy, (G.left + G.right) / 2), n: new THREE.Vector3(Math.cos(tilt), -Math.sin(tilt), 0).normalize(),
    w: Math.abs(G.left - G.right), h: (G.top - G.bottom) / Math.cos(tilt) };
  paintScreen(0, 0);
}
/* pixel game on the screen. As the camera closes in, the ball comes to the centre and turns into a point of light. */
function paintScreen(time, zoom){
  const g = tctx, W = 256;
  g.clearRect(0, 0, W, W); g.save();
  g.beginPath(); g.roundRect(0, 0, W, W, 22); g.clip();
  const bg = g.createRadialGradient(W / 2, W * 0.45, 10, W / 2, W / 2, W * 0.75);
  bg.addColorStop(0, '#3a2ea0'); bg.addColorStop(1, '#12163c');
  g.fillStyle = bg; g.fillRect(0, 0, W, W);
  const px = 8, tri = (v) => Math.abs(((v % 2) + 2) % 2 - 1);
  const bx = 24 + tri(time * 0.55) * (W - 72), by = 70 + tri(time * 1.5 + 0.3) * (W - 150);
  const k = ease(zoom), cx = bx + (W / 2 - 12 - bx) * k, cy = by + (W / 2 - 12 - by) * k;
  const snap = (v) => Math.round(v / px) * px;
  g.fillStyle = '#e6f866'; g.fillRect(snap(bx - 20 + (W / 2 - 32 - (bx - 20)) * k), W - 40, 64, 8);
  g.globalAlpha = (1 - k) * (Math.floor(time * 2) % 2 ? 1 : 0.25);
  g.fillStyle = '#ffd23f'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillText('START', W / 2, 40);
  g.globalAlpha = 1;
  g.fillStyle = '#ff9aa3'; g.fillRect(snap(cx), snap(cy), 24, 24);
  g.fillStyle = '#ff4f5e'; g.fillRect(snap(cx) + 4, snap(cy) + 4, 20, 20);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < W; y += 4) g.fillRect(0, y, W, 1);
  g.restore();
  tex.needsUpdate = true;
}

function resize(){
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h || (w === lastW && h === lastH)) return;
  lastW = w; lastH = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
/* the distance at which the whole cabinet fits, for this viewport and this camera angle (so it is never cropped on a phone) */
function fitDistance(angle, m){
  const vfov = THREE.MathUtils.degToRad(camera.fov), hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const projectedWidth = Math.abs(Math.cos(angle)) * m.axisX + Math.abs(Math.sin(angle)) * m.axisZ;
  const byHeight = (m.height * 0.5) / Math.tan(vfov / 2) / 0.8, byWidth = (projectedWidth * 0.5) / Math.tan(hfov / 2) / 0.8;
  return Math.max(byHeight, byWidth);
}
function place(p){
  const orbit = cubic(range(p, TIMING.orbit[0], TIMING.orbit[1])), zoom = cubic(range(p, TIMING.zoom[0], TIMING.zoom[1]));
  const angle = THREE.MathUtils.lerp(THREE.MathUtils.degToRad(30), THREE.MathUtils.degToRad(90), orbit);
  const radius = fitDistance(angle, metrics) * THREE.MathUtils.lerp(1.12, 1, ease(range(p, 0.2, TIMING.orbit[1])));
  const fullView = new THREE.Vector3(Math.sin(angle) * radius, metrics.height * 0.49, Math.cos(angle) * radius);
  const S = API.screenBox, t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  /* end square in front of the glass, close enough that the screen alone fills the viewport */
  const d = Math.min(S.h / (2 * t), S.w / (2 * t * camera.aspect)) * 0.8;
  const screenView = S.c.clone().addScaledVector(S.n, d);
  camera.position.lerpVectors(fullView, screenView, zoom);
  const bodyTarget = new THREE.Vector3(0, metrics.height * 0.49, 0);
  camera.lookAt(bodyTarget.lerp(S.c, Math.min(1, zoom * 1.5)));
  return zoom;
}

/* called every frame by the journey while the scene is on screen */
API.render = function(target, instant){
  if (!API.ready) return;
  resize();
  current = instant ? target : current + (target - current) * 0.2;       /* the camera eases after the scroll */
  const zoom = place(current);
  /* as the camera starts to close in, the game on the screen gives way to the window */
  const h = API.hole = ease(range(zoom, 0.04, 0.4));
  hole.visible = h > 0.002; hole.material.uniforms.uHole.value = h;
  const want = (API.on ? 1 : 0) * (1 - h), m = screen.material;
  m.opacity += (want - m.opacity) * 0.25; screen.visible = m.opacity > 0.01;
  if (screen.visible) paintScreen((performance.now() - t0) / 1000, zoom);
  renderer.render(scene, camera);
  return current;
};
API.setOn = function(on){ API.on = on; };
/* the four corners of the window on the page, in viewport pixels (clockwise from the top left) */
API.quad = function(){
  if (!API.ready) return null;
  camera.updateMatrixWorld(); const r = host.getBoundingClientRect(), v = new THREE.Vector3();
  return API.corners.map((c) => { v.copy(c).project(camera); return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height]; });
};
/* where the screen is on the page right now, in viewport pixels (the ball aims here) */
API.screenPoint = function(p){
  if (!API.ready) return null;
  resize(); place(p === undefined ? current : p); camera.updateMatrixWorld();
  const v = API.screenBox.c.clone().project(camera), r = host.getBoundingClientRect();
  return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
};

init();
