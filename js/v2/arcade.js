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
const API = window.FGArcade = { ready: false, failed: false, on: false };
const clamp = (v) => Math.max(0, Math.min(1, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const ease = (v) => v * v * (3 - 2 * v);
const cubic = (v) => v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2;

/* where each move sits inside the scene's scroll (shorter than the original 520vh pin) */
export const TIMING = { orbit: [0.12, 0.56], zoom: [0.6, 0.93], fade: [0.9, 0.995] };

let renderer, scene, camera, model, metrics, screen, tex, tctx, current = 0, lastW = 0, lastH = 0, t0 = performance.now();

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

/* the live screen: a plane just in front of the glass, facing +X like the cabinet front */
function addScreen(){
  const c = document.createElement('canvas'); c.width = c.height = 256; tctx = c.getContext('2d');
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
  /* measured against the model: the glass is recessed under the hood and leans back a little */
  const S = API.screenBox = { w: metrics.axisZ * 0.677, h: metrics.height * 0.254, y: metrics.height * 0.596, x: 0.2, tilt: -0.2 };
  screen = new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0 }));
  screen.rotation.order = 'YXZ'; screen.rotation.y = Math.PI / 2; screen.rotation.x = S.tilt;
  screen.position.set(S.x, S.y, 0);
  scene.add(screen);
  paintScreen(0, 0);
}
/* pixel game on the screen. As the camera closes in, the ball comes to the centre and turns into a point of light. */
function paintScreen(time, zoom){
  const g = tctx, W = 256;
  const bg = g.createRadialGradient(W / 2, W * 0.45, 10, W / 2, W / 2, W * 0.75);
  bg.addColorStop(0, '#3a2ea0'); bg.addColorStop(1, '#12163c');
  g.fillStyle = bg; g.fillRect(0, 0, W, W);
  const px = 8, tri = (v) => Math.abs(((v % 2) + 2) % 2 - 1);
  const bx = 24 + tri(time * 0.55) * (W - 72), by = 70 + tri(time * 1.5 + 0.3) * (W - 150);
  const k = ease(zoom), cx = bx + (W / 2 - 12 - bx) * k, cy = by + (W / 2 - 12 - by) * k;
  const snap = (v) => Math.round(v / px) * px;
  if (k < 0.98) {
    g.fillStyle = '#e6f866'; g.fillRect(snap(bx - 20 + (W / 2 - 32 - (bx - 20)) * k), W - 40, 64, 8);
    g.globalAlpha = (1 - k) * (Math.floor(time * 2) % 2 ? 1 : 0.25);
    g.fillStyle = '#ffd23f'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillText('START', W / 2, 40);
    g.globalAlpha = 1;
  }
  g.fillStyle = '#ff9aa3'; g.fillRect(snap(cx), snap(cy), 24, 24);
  g.fillStyle = '#ff4f5e'; g.fillRect(snap(cx) + 4, snap(cy) + 4, 20, 20);
  if (k > 0.05) {                                                  /* the ball becomes light */
    const glow = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, 20 + k * 150);
    glow.addColorStop(0, 'rgba(255,255,255,' + (0.95 * k) + ')'); glow.addColorStop(0.25, 'rgba(230,248,102,' + (0.7 * k) + ')'); glow.addColorStop(1, 'rgba(230,248,102,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, W);
  }
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < W; y += 4) g.fillRect(0, y, W, 1);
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
  const radius = fitDistance(angle, metrics) * THREE.MathUtils.lerp(1.12, 1, ease(range(p, 0.26, TIMING.orbit[1])));
  const fullView = new THREE.Vector3(Math.sin(angle) * radius, metrics.height * 0.49, Math.cos(angle) * radius);
  const S = API.screenBox;
  /* stop a little in front of the glass and look slightly inwards; never through the cabinet body */
  const screenView = new THREE.Vector3(S.x + 0.62, S.y + 0.02, 0);
  camera.position.lerpVectors(fullView, screenView, zoom);
  const bodyTarget = new THREE.Vector3(0, metrics.height * 0.49, 0);
  camera.lookAt(bodyTarget.lerp(new THREE.Vector3(S.x - 0.08, S.y, 0), zoom));
  return zoom;
}

/* called every frame by the journey while the scene is on screen */
API.render = function(target, instant){
  if (!API.ready) return;
  resize();
  current = instant ? target : current + (target - current) * 0.09;       /* the camera eases after the scroll */
  const zoom = place(current);
  const want = API.on ? 1 : 0, m = screen.material;
  m.opacity += (want - m.opacity) * 0.2; screen.visible = m.opacity > 0.01;
  if (screen.visible) paintScreen((performance.now() - t0) / 1000, zoom);
  renderer.render(scene, camera);
  return current;
};
API.setOn = function(on){ API.on = on; };
/* where the screen is on the page right now, in viewport pixels (the ball aims here) */
API.screenPoint = function(p){
  if (!API.ready) return null;
  resize(); place(p === undefined ? current : p); camera.updateMatrixWorld();
  const v = new THREE.Vector3(API.screenBox.x, API.screenBox.y, 0).project(camera), r = host.getBoundingClientRect();
  return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
};

init();
