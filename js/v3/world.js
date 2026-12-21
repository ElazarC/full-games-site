/* Homepage V3 · one world. The whole page is a single 3D scene behind the text: the camera travels with the ball from Gaimi's
   foot in the morning, through the ball pool, the trampoline and the arcade machine at dusk, into the machine's screen
   (which is the laser arena), on to the birthday party, and back to Gaimi, who catches it. "A full day of fun."

   Two scenes: DAY (hero → arcade) and ARENA (laser → party → finale). The arena is rendered into the arcade screen; when
   the camera reaches the glass, the picture on the screen is exactly the viewport, and the page simply continues inside.

   Scroll gives one number, `u`: which keyframe the page is at (section k when that section is centred). Everything else
   follows from u: camera, sky, light, and which moment of the ball's journey is playing.

   The elements carry over from V2 with their rules (docs/Full_Games_Motion_UX_Spec_V1.9.md, chapters 29–30):
   one ball; real physics where it falls or bounces; events start while the thing is still coming up the screen; a fast
   scroll never cancels a big moment; reduced motion and no-WebGL get still pictures instead (handled in ui.js / CSS). */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const canvas = document.getElementById('v3World');
const root = document.documentElement;
const API = window.FGWorld = { ready: false, failed: false };
const coarse = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const range = (v, a, b) => clamp((v - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ------------------------------------------------------------------ palette: the brand's coral and lime (Gaimi's), night blue; orange (tang) is the ball's alone */
const C = { ink: 0x1b1f4b, cream: 0xfff7ea, tang: 0xff6a1f, coral: 0xff4f5e, lime: 0xe6f866, aqua: 0x23c4ff, mint: 0x36e2b4, sun: 0xffd23f, pink: 0xff4f9a, violet: 0x6b3df5 };

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { API.failed = true; root.classList.add('v3-static'); }

if (renderer) boot();

function boot(){
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 2 : 1.75));   /* a phone at 2: Gaimi stays crisp; the guard below steps down if it cannot keep up */
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const day = new THREE.Scene(), arena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.05, 400), camB = new THREE.PerspectiveCamera(38, 1, 0.05, 400);
  const tex = new THREE.TextureLoader();
  const img = (src) => { const t = tex.load(src); t.colorSpace = THREE.SRGBColorSpace; return t; };
  let W = 1, H = 1, aspect = 1, portrait = false;

  /* ---------------------------------------------------------------- small builders */
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.02 }, o));
  function billboard(src, h, mirror){
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h, h), new THREE.MeshBasicMaterial({ map: img(src), transparent: true, alphaTest: 0.04, toneMapped: false, depthWrite: false }));
    if (mirror) m.scale.x = -1;
    m.renderOrder = 5;
    return m;
  }
  function blob(r, o = 0.28){                                           /* a soft contact shadow */
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(21,13,56,' + o + ')'); gr.addColorStop(1, 'rgba(21,13,56,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; return m;
  }
  /* ---- the toys made for this world in Magnific (picture in Gaimi's style -> Tripo 3D -> assets/v3/*.glb). Each is loaded
     once and cloned; until it arrives (or if it never does) the simple shape it replaces stays, so nothing pops in. */
  const toyLoader = new GLTFLoader(), toys = {};
  function toy(name, use){
    if (!toys[name]) toys[name] = new Promise((ok) => toyLoader.load('assets/v3/' + name + '.glb', (g) => ok(g.scene), undefined, () => ok(null)));
    toys[name].then((src) => { if (!src) return; const o = src.clone(true); use(o); grow(o); });
  }
  /* a toy arrives softly: it grows from 80% with a small overshoot, it never pops in */
  function grow(o){ const w = o.parent; if (!w) return; const s0 = w.scale.x; fx(0.5, (k) => { const e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); w.scale.setScalar(s0 * (0.8 + 0.2 * e)); }, () => w.scale.setScalar(s0)); }
  /* a toy in a wrapper: `size` is its height (axis y) or its width (axis x); it stands on y = 0, centred */
  function toyWrap(o, size, axis = 'y', turn = 0){
    o.rotation.y += turn; o.updateMatrixWorld(true);   /* turn: some toys come out facing sideways */
    const b = new THREE.Box3().setFromObject(o), sz = b.getSize(V(0, 0, 0)), k = size / sz[axis], c = b.getCenter(V(0, 0, 0));
    o.scale.multiplyScalar(k); o.position.set(-c.x * k, -b.min.y * k, -c.z * k);
    const w = new THREE.Group(); w.add(o); w.userData = { w: sz.x * k, h: sz.y * k, d: sz.z * k }; return w;
  }
  function island(r, color, side){                                      /* a round platform: a soft top and a darker skirt */
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.97, 0.28, 56), mat(color)); top.position.y = -0.14;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.55, 1.1, 56), mat(side, { roughness: 0.75 })); skirt.position.y = -0.83;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, 1.1, 56), mat(side, { roughness: 0.75 })); tip.rotation.x = Math.PI; tip.position.y = -1.93;
    g.add(top, skirt, tip);
    /* the platform toy: a cushioned mint top in a coral bumper ring with arcade buttons, a soft lavender cone below */
    toy('platform', (o) => { const t = toyWrap(o, r * 2.1, 'x'); t.position.y = 0.04 - t.userData.h; t.rotation.y = r * 1.7; g.add(t); top.visible = skirt.visible = tip.visible = false; });
    return g;
  }
  function hoop(p, color, r = 0.8){
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 14, 56), mat(color, { roughness: 0.35, emissive: color, emissiveIntensity: 0.12, transparent: true }));
    m.position.copy(p); m.userData.base = 1; return m;
  }

  /* ================================================================ DAY SCENE */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8866cc, 1.6); day.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.position.set(6, 10, 8); day.add(sun);
  const rim = new THREE.DirectionalLight(0xff8fd0, 0.8); rim.position.set(-8, 3, -6); day.add(rim);
  day.fog = new THREE.Fog(0xbfe8ff, 12, 31);

  /* clouds (day) and stars (night) */
  const clouds = new THREE.Group(); day.add(clouds);
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.96 });
  [[-9, 4, -6, 1.6], [10, 6, -10, 2.1], [-12, -2, -20, 2.4], [11, -3, -17, 1.5], [-10, -8, -32, 2.2], [15, -6, -30, 1.8], [2, 7, -26, 2.6], [-14, 2, -40, 2.0], [16, -12, -44, 2.2], [-9, -14, -44, 1.6]]
    .forEach((c, i) => {
      const g = new THREE.Group(), s = c[3];
      [[0, 0, 0, 1], [0.9, -0.12, 0.1, 0.72], [-0.85, -0.16, -0.1, 0.66], [0.25, 0.34, -0.2, 0.7]].forEach((b) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(b[3], 20, 14), cloudMat); m.position.set(b[0], b[1], b[2]); m.scale.y = 0.72; g.add(m);
      });
      g.position.set(c[0], c[1], c[2]); g.scale.setScalar(s); g.userData.x = c[0]; g.userData.k = 0.25 + (i % 4) * 0.12; clouds.add(g);
    });
  const starGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 420; i++) sp.push((Math.random() - 0.5) * 120, -40 + Math.random() * 70, -20 - Math.random() * 70);
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0, depthWrite: false })); day.add(stars);

  /* ---- 0 · the hero island: Gaimi, the ball at his foot, the five worlds in the air around him */
  const GH = 3.5;                                                       /* Gaimi's height in the world */
  const heroIsle = island(2.5, C.mint, 0x1fb892); day.add(heroIsle);
  const gaimi = billboard('assets/v2/gaimi-kick.webp', GH, true); gaimi.position.set(0, GH / 2 - 0.05, 0); day.add(gaimi);
  const heroShadow = blob(1.5); heroShadow.position.set(0.1, 0.012, 0.1); day.add(heroShadow);
  const FOOT = V((0.13 - 0.5) * GH - 0.05, 0.36, 0.5);                   /* the ball waits here (same point of the picture as in V2) */
  const worlds = {};
  [['birthday', 2.3, 3.5, -0.6, 1.25], ['laser', -2.5, 3.4, -0.4, 1.2], ['arcade', 3.0, 1.75, 0.3, 1.1], ['jimbori', 1.9, 0.45, 1.3, 1.0], ['jump', -3.0, 1.9, 0.5, 1.05]]
    .forEach((w, i) => { const b = billboard('assets/props/' + w[0] + '.webp', w[4]); b.position.set(w[1], w[2], w[3]); b.userData = { y: w[2], i, hop: 0 }; worlds[w[0]] = b; day.add(b); });

  /* ---- 3 · the ball pool */
  const POOL = V(0, -6, -22), TUB = 2.55;
  const pool = new THREE.Group(); pool.position.copy(POOL); day.add(pool);
  const tub = new THREE.Mesh(new THREE.TorusGeometry(TUB + 0.25, 0.5, 22, 72), mat(C.pink, { roughness: 0.42 })); tub.rotation.x = Math.PI / 2; tub.position.y = 0.42; pool.add(tub);
  const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(TUB + 0.3, TUB + 0.1, 0.3, 64), mat(0xd92f7c)); tubFloor.position.y = -0.1; pool.add(tubFloor);
  const tubIsle = island(2.95, 0xffe9f3, 0xff9cc6); tubIsle.position.y = -0.22; pool.add(tubIsle);

  /* ---- 4 · the trampoline */
  const TR = V(8, -10, -36), RIM = 2.25, MAT_Y = 1.25;
  const tramp = new THREE.Group(); tramp.position.copy(TR); day.add(tramp);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(RIM + 0.18, 0.34, 20, 72), mat(C.lime, { roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = MAT_Y; tramp.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, MAT_Y, 12), mat(C.violet));
    leg.position.set(Math.cos(a) * (RIM + 0.2), MAT_Y / 2, Math.sin(a) * (RIM + 0.2)); tramp.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(C.coral)); foot.position.set(leg.position.x, 0.08, leg.position.z); tramp.add(foot);
  }
  const trIsle = island(3.3, 0xfff1c2, 0xffc24a); trIsle.position.y = -0.02; tramp.add(trIsle);
  const trShadow = blob(2.4, 0.3); trShadow.position.y = 0.02; tramp.add(trShadow);

  /* ---- 5 · the arcade machine (placed when the model arrives) */
  const MACH = V(15, -14, -58), MS = 1.5;                              /* the model is normalised to 2.72 high, then scaled by MS */
  const machine = new THREE.Group(); machine.position.copy(MACH); day.add(machine);
  const mIsle = island(3.2, 0x3a2a8c, 0x241763); machine.add(mIsle);
  const reaction = billboard('assets/v2/gaimi-reaction.webp', 2.0); reaction.position.set(2.3, 1.0, 1.4); reaction.scale.setScalar(0.001); machine.add(reaction);
  const mLight = new THREE.PointLight(0xff4f9a, 0, 18, 1.4); mLight.position.set(-3, 3.4, 2.5); machine.add(mLight);
  const mKey = new THREE.SpotLight(0xffffff, 0, 30, 0.6, 0.6, 1.2); mKey.position.set(3, 7, 9); mKey.target.position.set(0, 2, 0); machine.add(mKey, mKey.target);
  const mBack = new THREE.PointLight(0x23c4ff, 0, 16, 1.4); mBack.position.set(3.5, 2.5, -2.5); machine.add(mBack);

  /* hoops along the way: the ball goes through them */
  const hoops = [hoop(V(-3.4, -0.4, -4.5), C.pink), hoop(V(-2.6, -1.9, -10.5), C.aqua), hoop(V(-1.6, -2.6, -17.5), C.sun),
                 hoop(V(3.6, -5.2, -26.5), C.violet), hoop(V(7.0, -5.6, -31.5), C.pink),
                 hoop(V(10.5, -6.6, -43), C.mint, 1.0), hoop(V(13.2, -8.4, -50.5), C.sun, 1.0)];
  hoops.forEach((h) => day.add(h));
  hoops[0].lookAt(hoops[1].position); hoops[1].lookAt(hoops[2].position); hoops[2].lookAt(POOL.x, POOL.y + 2, POOL.z);
  hoops[3].lookAt(hoops[4].position); hoops[4].lookAt(TR.x, TR.y + 3, TR.z); hoops[5].lookAt(hoops[6].position); hoops[6].lookAt(MACH.x, MACH.y + 3.5, MACH.z);

  /* ================================================================ ARENA SCENE (laser → party → finale) */
  const hemiB = new THREE.HemisphereLight(0x8a7cff, 0x1a0b3d, 0.9); arena.add(hemiB);
  const keyB = new THREE.DirectionalLight(0xffffff, 0.9); keyB.position.set(4, 8, 6); arena.add(keyB);
  arena.fog = new THREE.Fog(0x0c0724, 16, 60);
  /* the laser arena: a floor of light, walls to hide behind, beams */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 46), new THREE.MeshStandardMaterial({ color: 0x130a36, roughness: 0.35, metalness: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -6); arena.add(floor);
  const grid = new THREE.GridHelper(60, 40, 0x36e2b4, 0x6b3df5); grid.position.set(0, 0.01, -6); grid.material.transparent = true; grid.material.opacity = 0.75; arena.add(grid);
  const neon = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  /* high in the dark of the laser room, the FG mark as a faint violet silhouette, half lost in the fog */
  { const mk = new THREE.Mesh(new THREE.PlaneGeometry(10, 10 * 248 / 360), new THREE.MeshBasicMaterial({ map: img('assets/site/fun-games-mark.webp'), color: 0x5a3ad8, transparent: true, opacity: 0.5, alphaTest: 0.05, depthWrite: false, toneMapped: false, fog: true }));
    mk.position.set(-3.6, 7.2, -20); mk.lookAt(2.6, 1.9, 4.2); mk.renderOrder = -1; arena.add(mk); }
  /* the cover in the arena speaks Gaimi's language: every wall is a screen like his head. A round lime frame, a dark screen
     that glows with pixel art from his world (his face, a wink, the three hearts of his energy meter and of the laser gun,
     the gun itself, a target), and on the sides the round coral and aqua buttons of his headphones. */
  const LIME = 0xe6f866, CORAL = 0xff4f5e, SCREEN = '#1b1f4b', PIX = '#a6f2a0';
  function screenTex(kind, aspect, round){
    const ch = 256, cw = Math.round(ch * aspect), c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const paint = (pic) => {
      g.fillStyle = SCREEN; g.fillRect(0, 0, cw, ch);
      const glow = g.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); glow.addColorStop(0, 'rgba(166,242,160,.16)'); glow.addColorStop(1, 'rgba(166,242,160,0)'); g.fillStyle = glow; g.fillRect(0, 0, cw, ch);
      const sz = Math.min(cw, ch), ox = (cw - sz) / 2, oy = (ch - sz) / 2;
      const grid = (n) => { const q = sz / n; return (x, y, w = 1, h = 1, col = PIX) => { g.fillStyle = col; g.fillRect(Math.round(ox + x * q), Math.round(oy + y * q), Math.ceil(w * q), Math.ceil(h * q)); }; };
      if (kind === 'face' || kind === 'wink') {                         /* his face: pixel eyes with a dark pupil and a glint, a pixel smile */
        const p = grid(16), eye = (x) => { p(x, 4, 3, 5); p(x, 4, 1, 1, SCREEN); p(x + 2, 4, 1, 1, SCREEN); p(x, 8, 1, 1, SCREEN); p(x + 2, 8, 1, 1, SCREEN); p(x + 1, 6, 1, 2, SCREEN); p(x + 1, 5, 1, 1, '#ff8f9b'); };
        eye(3); if (kind === 'wink') { p(10, 7, 3, 1); p(10, 6, 1, 1); } else eye(10);
        p(5, 11); p(10, 11); p(6, 12, 4, 1);
      } else if (kind === 'hearts') {                                   /* the energy meter: three pixel hearts */
        const p = grid(27), heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
        for (let k = 0; k < 3; k++) heart.forEach((row, y) => [...row].forEach((ch2, x) => { if (ch2 === 'X') p(1 + k * 9 + x, 10 + y, 1, 1, '#ff4f5e'); }));
        p(3, 19, 21, 1, 'rgba(166,242,160,.5)');
      } else if (kind === 'target') {                                   /* a pixel target */
        const p = grid(17);
        [[1, '#ff4f5e'], [4, PIX], [7, '#ff4f5e']].forEach(([i, col]) => { const n = 17 - i * 2; p(i, i, n, 1, col); p(i, 16 - i, n, 1, col); p(i, i, 1, n, col); p(16 - i, i, 1, n, col); });
        p(8, 0, 1, 17, 'rgba(255,255,255,.35)'); p(0, 8, 17, 1, 'rgba(255,255,255,.35)');
      }
      if (pic) { const k = 0.82 * sz / Math.max(pic.width, pic.height); g.drawImage(pic, (cw - pic.width * k) / 2, (ch - pic.height * k) / 2, pic.width * k, pic.height * k); }
      g.fillStyle = 'rgba(255,255,255,.045)'; for (let y = 0; y < ch; y += 4) g.fillRect(0, y, cw, 1);   /* scan lines */
      if (round) { g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.roundRect(0, 0, cw, ch, ch * 0.16); g.fill(); g.globalCompositeOperation = 'source-over'; }   /* the toy's screen has round corners */
      t.needsUpdate = true;
    };
    paint(null);
    if (kind === 'gun') { const im = new Image(); im.onload = () => paint(im); im.src = 'assets/props/laser.webp'; }
    return t;
  }
  const WALL_TURN = -Math.PI / 2;
  const frameMat = mat(LIME, { roughness: 0.42 }), earMats = [mat(CORAL, { roughness: 0.38 }), mat(C.aqua, { roughness: 0.38 })];
  const earGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 32); earGeo.rotateZ(Math.PI / 2);
  [[-3.0, -5.2, 1.4, 2.4, 'face'], [4.5, -6, 1.8, 2.0, 'hearts'], [-2, -10, 2.4, 2.8, 'gun'], [6.5, -12, 1.4, 3.2, 'wink'], [-7.5, -13, 2.0, 2.2, 'hearts'], [1.5, -16, 3.0, 2.6, 'target']]
    .forEach(([x, z, w, h, kind]) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); arena.add(g);
      const frame = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.5, 4, 0.2), frameMat); frame.position.y = h / 2; g.add(frame);
      const sw = w - 0.34, sh = h - 0.34;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: screenTex(kind, sw / sh), toneMapped: false })); scr.position.set(0, h / 2, 0.255); g.add(scr);
      const parts = [frame, scr];
      [-1, 1].forEach((sd, i) => { const ear = new THREE.Mesh(earGeo, earMats[i]); ear.position.set(sd * (w / 2 + 0.07), h * 0.6, 0); g.add(ear); parts.push(ear); });
      /* the wall toy: a padded lime frame round a glowing night-blue screen, headphone buttons on its sides. Its own screen
         shows the three hearts; the others get one of Gaimi's pictures laid on the screen itself (found with a ray) */
      toy('laser-wall', (o) => {
        const t = toyWrap(o, h * 0.82, 'y', WALL_TURN), H = t.userData.h, W = t.userData.w; g.add(t); parts.forEach((m) => { m.visible = false; });
        if (kind === 'hearts') return;
        g.updateMatrixWorld(true); const ray = new THREE.Raycaster(V(x, H * 0.53, z + 5), V(0, 0, -1)), hit = ray.intersectObject(t, true)[0];
        const pw = W * 0.47, ph = H * 0.44, pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: screenTex(kind, pw / ph, true), transparent: true, toneMapped: false }));
        pane.position.set(0, H * 0.53, Math.max(hit ? hit.point.z - z + 0.012 : 0, t.userData.d / 2 + 0.015));   /* never inside the toy */ g.add(pane);
      });
    });
  /* laser light: a soft glowing tube (a bright thin core, a halo that fades to its edges), pulses running along it and
     faded ends, instead of a hard coloured stick */
  const BEAM_T = { value: 0 };
  function beamMat(color, len, speed = 1){
    return new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: BEAM_T, uLen: { value: len }, uOpacity: { value: 1 }, uSpeed: { value: speed } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uColor; uniform float uTime, uLen, uOpacity, uSpeed; varying vec3 vN; varying vec3 vV; varying float vY;\n' +
        'void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float core = pow(f, 9.0), glow = pow(f, 2.2);\n' +
        '  float pulse = 0.7 + 0.3 * sin(vY * uLen * 1.6 - uTime * 7.0 * uSpeed); float ends = smoothstep(0.0, 0.05, vY) * smoothstep(1.0, 0.95, vY);\n' +
        '  gl_FragColor = vec4((uColor * glow * 0.85 + vec3(1.0) * core * 0.9) * pulse * ends * uOpacity, 1.0);\n#include <colorspace_fragment>\n}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
  }
  const beams = [];
  [[-9, 2.6, -3, 9, 1.4, -14, C.pink], [9, 3.2, -5, -8, 0.9, -15, C.mint], [-9, 1.2, -12, 9, 3.4, -8, C.aqua], [0, 5.5, -18, 6, 0.4, -2, C.pink], [-6, 4.8, -16, -1, 0.3, -1, C.mint]]
    .forEach((b, i) => {
      const a = V(b[0], b[1], b[2]), z = V(b[3], b[4], b[5]), len = a.distanceTo(z);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, len, 14, 1, true), beamMat(b[6], len));
      m.position.copy(a).lerp(z, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), z.clone().sub(a).normalize()); m.userData = { i }; arena.add(m); beams.push(m);
    });
  [[-10, -2, C.pink], [10, -3, C.mint], [-11, -11, C.aqua], [11, -13, C.pink], [-8, -19, C.mint], [8, -20, C.aqua], [0, -22, C.violet]].forEach((c) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 14, 1, true), beamMat(c[2], 7, 0.35)); col.position.set(c[0], 3.5, c[1]); arena.add(col);
    const pl = new THREE.PointLight(c[2], 14, 12, 1.6); pl.position.set(c[0] * 0.92, 2.2, c[1]); arena.add(pl);
  });
  const dustGeo = new THREE.BufferGeometry(), dp = []; for (let i = 0; i < 160; i++) dp.push((Math.random() - 0.5) * 30, Math.random() * 7, 4 - Math.random() * 28);
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  arena.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xb9a8ff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false })));
  /* Gaimi with his laser gun, at the corner of the first cover; the beam of light comes out of his gun and hits the target
     mounted on the far wall */
  const SH = 2.4, shooter = new THREE.Mesh(new THREE.PlaneGeometry(SH * 607 / 807, SH), new THREE.MeshBasicMaterial({ map: img('assets/site/gaimi-laser.webp'), transparent: true, alphaTest: 0.04, toneMapped: false, depthWrite: false }));
  shooter.position.set(-1.75, SH / 2, -4.7); shooter.renderOrder = 5; arena.add(shooter);
  const shooterShadow = blob(0.95, 0.4); shooterShadow.position.set(-1.7, 0.02, -4.6); arena.add(shooterShadow);
  const TARGET = V(0, 0, 0);                                            /* set by aimShot(), once the cameras are known */
  const target = new THREE.Group(); target.position.copy(TARGET); arena.add(target);
  [0.9, 0.6, 0.3].forEach((r, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 48), neon([C.pink, C.cream, C.sun][i])); target.add(t); });
  const bull = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), neon(C.pink)); target.add(bull);
  const hitLight = new THREE.PointLight(0x9fe8ff, 0, 5, 2); arena.add(hitLight);   /* the bullseye lights up when the beam lands */
  const targetStand = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1, 12), mat(0x1b1f4b)); targetStand.geometry.translate(0, 0.5, 0); arena.add(targetStand);   /* the target stands on a post */
  const beamGeo = new THREE.CylinderGeometry(0.12, 0.12, 1, 14, 1, true); beamGeo.translate(0, 0.5, 0);
  const shot = new THREE.Mesh(beamGeo, beamMat(0xe9ff7a, 8, 2.2)); arena.add(shot);
  const SHOT_FROM = V(0, 0, 0);

  /* the party: balloons, a gift, a cake, confetti, Gaimi celebrating */
  const PARTY = V(0, 0, -42);
  const party = new THREE.Group(); party.position.copy(PARTY); arena.add(party);
  const pIsle = island(4.2, 0xfff7ea, 0xffb36b); party.add(pIsle);
  const pLight = new THREE.PointLight(0xffc27a, 60, 40, 1.4); pLight.position.set(0, 6, 4); party.add(pLight);
  const pGaimi = billboard('assets/v2/gaimi-celebrate.webp', 3.3); pGaimi.position.set(-0.4, 1.6, 0); party.add(pGaimi);
  const gift = new THREE.Group(); gift.position.set(2.3, 0.55, 0.9); party.add(gift);
  gift.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), mat(C.mint)));
  const rb1 = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.14, 0.22), mat(C.pink)), rb2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.14, 1.14), mat(C.pink)); gift.add(rb1, rb2);
  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.2, 0.07, 48, 8, 2, 3), mat(C.pink)); bow.position.y = 0.68; gift.add(bow);
  toy('gift', (o) => { const t = toyWrap(o, 1.55); t.position.y = -0.55; t.rotation.y = -0.5; gift.children.forEach((m) => { m.visible = false; }); gift.add(t); });   /* lime box, coral bow, pixel hearts */
  const cake = new THREE.Group(); cake.position.set(-2.6, 0, 1.1); party.add(cake);
  [[0.95, 0.5, 0xfff7ea, 0.25], [0.7, 0.45, C.pink, 0.72], [0.45, 0.4, 0xfff7ea, 1.14]].forEach((t) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(t[0], t[0], t[1], 40), mat(t[2])); m.position.y = t[3]; cake.add(m); });
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8), mat(C.aqua)); candle.position.y = 1.5; cake.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), neon(0xffd23f)); flame.position.y = 1.74; flame.scale.y = 1.5; cake.add(flame);
  toy('cake', (o) => { const t = toyWrap(o, 2.1); t.rotation.y = 0.4; cake.children.forEach((m) => { m.visible = false; }); cake.add(t); });   /* three tiers, coral drips, pixel hearts, a candle */
  const balloons = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group(), col = [C.coral, C.sun, C.aqua, C.lime, C.pink, C.violet][i % 6];
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), mat(col, { roughness: 0.25 })); b.scale.y = 1.2; g.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); st.position.y = -1.3; g.add(st);
    const a = (i / 16) * Math.PI * 2, r = 3.2 + (i % 3) * 1.3;
    g.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.6 - 1.5, y: 3 + (i % 5) * 1.25, ph: i * 1.7 };
    party.add(g); balloons.push(g);
    /* the balloon toy, in this balloon's colour: glossy, a lacquer coat, its knot and curly string */
    toy('balloon', (o) => { o.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }); });
      const t = toyWrap(o, 2.5); t.position.y = 0.55 - t.userData.h; t.rotation.y = i * 2.1; b.visible = st.visible = false; g.add(t); });
  }
  const confGeo = new THREE.BufferGeometry(), cp = [], cc = [], cols = [C.coral, C.sun, C.aqua, C.lime, C.pink].map((c) => new THREE.Color(c));
  for (let i = 0; i < 260; i++) { cp.push((Math.random() - 0.5) * 12, Math.random() * 9, (Math.random() - 0.5) * 8); const c = cols[i % 5]; cc.push(c.r, c.g, c.b); }
  confGeo.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); confGeo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  const confetti = new THREE.Points(confGeo, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); party.add(confetti);

  /* the finale: Gaimi catches the ball */
  const END = V(0, 0, -66);
  const endG = new THREE.Group(); endG.position.copy(END); arena.add(endG);
  endG.add(island(2.6, C.mint, 0x1fb892));
  const catcher = billboard('assets/v2/gaimi-catch.webp', GH); catcher.position.set(0, GH / 2 - 0.05, 0); endG.add(catcher);
  const endLight = new THREE.PointLight(0xfff1d6, 50, 30, 1.4); endLight.position.set(1, 6, 5); endG.add(endLight);
  const HANDS = END.clone().add(V((0.73 - 0.5) * GH, (1 - 0.53) * GH - 0.05, 0.3));

  /* ================================================================ THE BALL (one mesh, moved between the scenes) */
  const BR = 0.34;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 40, 28), new THREE.MeshStandardMaterial({ color: C.tang, roughness: 0.22, metalness: 0.02, emissive: 0xff3d00, emissiveIntensity: 0.12 }));
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(BR * 0.995, 0.028, 8, 48), mat(0xffb27a, { roughness: 0.3 })); ball.add(stripe);
  const ballShadow = blob(0.55, 0.32); day.add(ballShadow); ballShadow.visible = false;
  day.add(ball);
  const B = { p: FOOT.clone(), on: true, scale: 1, scene: day };
  /* "the ball is in your hands": half way down, Gaimi steps into the ball's path, catches it while the line is in the middle
     of the screen, grows a little with it, and passes it on down to the pool as the page goes on */
  const DROP_U = 2, HOLD_A = 1.74, HOLD_B = 2.26;
  const POOL_U = 2.74;                                                 /* = T.pool, which is declared further down */
  const pAt = (u) => { const k = range(u, 0.02, POOL_U); return smooth(k) * 0.35 + k * 0.65; };
  const HOLD = new THREE.Vector3();                                    /* filled once the path exists */
  const keeper = new THREE.Group(); keeper.visible = false; let lastHold = -1, lastGrow = -1, heldOn = false;   /* (the 3D keeper is retired: Gaimi now sits on the glass, in the page) */
  const keeperImg = billboard('assets/v2/gaimi-catch.webp', GH * 0.9); keeperImg.position.set(-(0.73 - 0.5) * GH * 0.9, (0.53 - 0.5) * GH * 0.9, -0.25); keeper.add(keeperImg);
  function ballTo(scene){ if (B.scene !== scene) { B.scene.remove(ball); scene.add(ball); B.scene = scene; } }

  /* the two travelling paths (scroll moves the ball along them) */
  const pathA = new THREE.CatmullRomCurve3([FOOT.clone(), V(-2.6, 1.7, -1.5), hoops[0].position.clone(), V(-3.2, -1.0, -7.5), hoops[1].position.clone(), V(-2.3, -2.2, -14), hoops[2].position.clone(), V(-0.4, -2.0, -20.6), V(0, -3.4, -22)], false, 'catmullrom', 0.5);
  /* where his hands are: a free spot on the screen, beside the words on a wide screen and under them on a phone */
  const hNdc = V(0, 0, 0), hDir = V(0, 0, 0);
  const catchImg = document.querySelector('.v3-catch img'), catchFig = document.querySelector('.v3-catch'), hlEl = document.querySelector('.v3-hl'); if (catchImg && catchImg.decode) setTimeout(() => catchImg.decode().catch(() => {}), 1200);   /* decoded early, not on its first frame on screen */
  const _c0 = 0, dropSec = document.getElementById('drop'), kR = V(0, 0, 0), kA = V(0, 0, 0), kB = V(0, 0, 0), kU = V(0, 0, 0), APPR = V(0, 0, 0);
  function holdPoint(out){
    if (catchImg && catchImg.offsetWidth) {
      /* the real place of his hands on the screen, and the depth at which the ball is as big as the ball drawn there */
      const r = catchImg.getBoundingClientRect(), cr = canvas.getBoundingClientRect(), sx = r.left + r.width * 0.73, sy = r.top + r.height * 0.47, want = r.width * 0.2;
      hNdc.set((sx - cr.left) / cr.width * 2 - 1, -((sy - cr.top) / cr.height) * 2 + 1, 0.5).unproject(cam);
      hDir.copy(hNdc).sub(cam.position).normalize();
      out.copy(cam.position).addScaledVector(hDir, 10);
      kR.set(1, 0, 0).applyQuaternion(cam.quaternion);
      kA.copy(out).project(cam); kB.copy(out).addScaledVector(kR, BR * 2).project(cam);
      const got = Math.abs(kB.x - kA.x) / 2 * cr.width;
      return out.copy(cam.position).addScaledVector(hDir, 10 * got / Math.max(4, want));
    }
    const portrait = innerWidth / innerHeight < 0.95;
    hNdc.set(portrait ? 0.16 : -0.66, portrait ? -0.5 : -0.16, 0.5).unproject(cam);
    hDir.copy(hNdc).sub(cam.position).normalize();
    return out.copy(cam.position).addScaledVector(hDir, portrait ? 12.5 : 13);
  }
  const pathB = new THREE.CatmullRomCurve3([V(0.4, -5.0, -22.4), V(1.8, -4.0, -24.4), hoops[3].position.clone(), V(5.4, -5.3, -29.2), hoops[4].position.clone(), V(7.8, -5.6, -34.4), V(8, -6.2, -36)], false, 'catmullrom', 0.5);

  /* ================================================================ POOL PHYSICS (spheres in a round tub) */
  const NB = coarse ? 130 : 175, PR = 0.27, BIG = 0;   /* about as many as fill the tub to its rim, so a push spills a few and the rest stay */                     /* body 0 is the travelling ball when it is in the pool */
  const px = new Float32Array(NB + 1), py = new Float32Array(NB + 1), pz = new Float32Array(NB + 1), vx = new Float32Array(NB + 1), vy = new Float32Array(NB + 1), vz = new Float32Array(NB + 1), pr = new Float32Array(NB + 1), pm = new Float32Array(NB + 1);
  const ballsMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(PR, 18, 12), mat(0xffffff, { roughness: 0.3 }), NB); pool.add(ballsMesh);
  const palette = [C.aqua, C.sun, C.violet, C.mint, C.pink].map((c) => new THREE.Color(c));   /* no orange: there is only one orange ball */
  for (let i = 1; i <= NB; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (TUB - PR);
    px[i] = Math.cos(a) * r; pz[i] = Math.sin(a) * r; py[i] = 0.3 + Math.random() * 2.6; pr[i] = PR; pm[i] = 1;
    ballsMesh.setColorAt(i - 1, palette[i % palette.length]);
  }
  pr[BIG] = 0.44; pm[BIG] = 7; py[BIG] = -50;
  let bigIn = false, poolAwake = 0, poolQuiet = 0, poolSurf = 1, splashed = true;   /* poolSurf: the top of the balls under the drop; splashed: the landing has happened */
  const cell = PR * 2.05, grid3 = new Map(), dummy = new THREE.Object3D(), RIM_R = TUB + 0.25, RIM_Y = 0.42, RIM_T = 0.5;   /* the tub's rim, as drawn */
  function poolStep(dt){
    const n0 = bigIn ? 0 : 1, G = 14;
    for (let i = n0; i <= NB; i++) { vy[i] -= G * dt; px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt; }
    if (bigIn) {
      /* the big ball lands: the splash happens at the real moment of contact, as hard as it hit */
      const bottom = py[BIG] - pr[BIG];
      if (!splashed && bottom <= poolSurf && vy[BIG] < 0) { splashed = true; const hit = clamp(-vy[BIG] / 7, 0.5, 1.6); poolPoke(px[BIG], pz[BIG], hit * (coarse ? 1.45 : 1.15)); vy[BIG] *= 0.4; }
      /* then the balls carry it: it sinks in a little and floats there (a ball pit pushes back like a thick liquid) */
      const depth = poolSurf - bottom; if (depth > 0) vy[BIG] += (depth * 46 - vy[BIG] * 7) * dt;
    }
    for (let it = 0; it < 2; it++) {
      grid3.clear();
      for (let i = n0; i <= NB; i++) { const k = ((px[i] / cell + 64) | 0) + (((py[i] / cell + 64) | 0) << 8) + (((pz[i] / cell + 64) | 0) << 16); let a = grid3.get(k); if (!a) grid3.set(k, a = []); a.push(i); }
      for (let i = n0; i <= NB; i++) {
        const reach = i === BIG ? 2 : 1, cx = (px[i] / cell + 64) | 0, cy = (py[i] / cell + 64) | 0, cz = (pz[i] / cell + 64) | 0;
        for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) for (let dz = -reach; dz <= reach; dz++) {
          const a = grid3.get((cx + dx) + ((cy + dy) << 8) + ((cz + dz) << 16)); if (!a) continue;
          for (let q = 0; q < a.length; q++) {
            const j = a[q]; if (j <= i) continue;
            const ex = px[j] - px[i], ey = py[j] - py[i], ez = pz[j] - pz[i], min = pr[i] + pr[j], d2 = ex * ex + ey * ey + ez * ez;
            if (d2 >= min * min || d2 < 1e-8) continue;
            const d = Math.sqrt(d2), nx = ex / d, ny = ey / d, nz = ez / d, over = min - d, wi = pm[j] / (pm[i] + pm[j]), wj = 1 - wi;
            px[i] -= nx * over * wi; py[i] -= ny * over * wi; pz[i] -= nz * over * wi; px[j] += nx * over * wj; py[j] += ny * over * wj; pz[j] += nz * over * wj;
            const rv = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny + (vz[j] - vz[i]) * nz;
            if (rv < 0) { const imp = -(1.35) * rv; vx[i] -= nx * imp * wi; vy[i] -= ny * imp * wi; vz[i] -= nz * imp * wi; vx[j] += nx * imp * wj; vy[j] += ny * imp * wj; vz[j] += nz * imp * wj; }
          }
        }
      }
      for (let i = n0; i <= NB; i++) {                                 /* the floor, the wall, and the soft round rim the balls roll over */
        const rr = Math.hypot(px[i], pz[i]), lim = TUB - pr[i];
        if (rr < TUB && py[i] < pr[i]) { py[i] = pr[i]; if (vy[i] < 0) vy[i] *= -0.3; vx[i] *= 0.94; vz[i] *= 0.94; }
        if (rr > lim && rr < TUB + 0.2 && py[i] < RIM_Y) { const k = lim / rr; px[i] *= k; pz[i] *= k; const nx = px[i] / lim, nz = pz[i] / lim, vn = vx[i] * nx + vz[i] * nz; if (vn > 0) { vx[i] -= 1.4 * vn * nx; vz[i] -= 1.4 * vn * nz; } }
        /* the rim is a torus: a ball that reaches it is pushed off its surface, so it rolls back in or over the edge and out */
        if (i !== BIG && rr > 1e-4) {
          const cx = px[i] / rr * RIM_R, cz = pz[i] / rr * RIM_R, ex = px[i] - cx, ey = py[i] - RIM_Y, ez = pz[i] - cz, d = Math.hypot(ex, ey, ez), min = RIM_T + pr[i];
          if (d < min && d > 1e-4) { const nx = ex / d, ny = ey / d, nz = ez / d, o = min - d; px[i] += nx * o; py[i] += ny * o; pz[i] += nz * o; const vn = vx[i] * nx + vy[i] * ny + vz[i] * nz; if (vn < 0) { vx[i] -= 1.3 * vn * nx; vy[i] -= 1.3 * vn * ny; vz[i] -= 1.3 * vn * nz; } }
        }
      }
    }
    let e = 0;
    for (let i = n0; i <= NB; i++) {
      vx[i] *= 0.992; vy[i] *= 0.992; vz[i] *= 0.992; e += Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(vz[i]);
      /* a ball that spilled over the edge falls away under the island, then rains back into the tub from above */
      if (i !== BIG && py[i] < -7) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (TUB - PR * 2); px[i] = Math.cos(a) * r; pz[i] = Math.sin(a) * r; py[i] = 3.4 + Math.random() * 1.6; vx[i] = vz[i] = 0; vy[i] = -1.5; e += 3; }
    }
    return e / NB;
  }
  function poolFalling(){ for (let i = 1; i <= NB; i++) if (py[i] < RIM_Y - 0.3 && Math.hypot(px[i], pz[i]) > TUB + 0.1) return true; return false; }
  function poolPaint(){
    for (let i = 1; i <= NB; i++) { dummy.position.set(px[i], py[i], pz[i]); dummy.updateMatrix(); ballsMesh.setMatrixAt(i - 1, dummy.matrix); }
    ballsMesh.instanceMatrix.needsUpdate = true;
  }
  for (let pass = 0; pass < 4; pass++) {                                /* let them settle before anyone looks; any that rolled out go back in */
    for (let s = 0; s < 240; s++) poolStep(1 / 60);
    let out = 0; for (let i = 1; i <= NB; i++) if (Math.hypot(px[i], pz[i]) > TUB - PR * 0.5) { out++; const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (TUB - PR * 2); px[i] = Math.cos(a) * r; pz[i] = Math.sin(a) * r; py[i] = 1.6 + Math.random(); vx[i] = vy[i] = vz[i] = 0; }
    if (!out) break;
  }
  for (let i = 1; i <= NB; i++) { vx[i] = vy[i] = vz[i] = 0; }
  poolPaint();
  function poolPoke(x, z, power){                                       /* something lands or pushes at (x, z) in the pool's own coordinates */
    for (let i = 1; i <= NB; i++) {
      const dx = px[i] - x, dz = pz[i] - z, d = Math.hypot(dx, dz), reach = 1.8;
      if (d > reach) continue; const f = Math.pow(1 - d / reach, 1.25) * power;
      vx[i] += (dx / (d + 0.05)) * 3.4 * f; vz[i] += (dz / (d + 0.05)) * 3.4 * f; vy[i] += (4.6 + Math.random() * 3.6) * f;   /* out and up, the nearest the most: enough that a few go over the rim */
    }
    poolAwake = 240; poolQuiet = 0;
  }
  function poolSweep(x, z, mx, mz){                                    /* a hand moving through the balls: they go with it, and roll up its wake */
    const sp = Math.min(Math.hypot(mx, mz), 2.4); if (sp < 0.02) return;
    const ux = mx / sp, uz = mz / sp;
    for (let i = 1; i <= NB; i++) {
      const dx = px[i] - x, dz = pz[i] - z, d = Math.hypot(dx, dz), reach = 0.95; if (d > reach) continue;
      const f = (1 - d / reach) * sp;
      vx[i] += ux * 5.2 * f + (dx / (d + 0.05)) * 0.9 * f; vz[i] += uz * 5.2 * f + (dz / (d + 0.05)) * 0.9 * f; vy[i] += (1.2 + Math.random() * 1.4) * f;
    }
    poolAwake = Math.max(poolAwake, 160); poolQuiet = 0;
  }

  /* ================================================================ TRAMPOLINE: Elazar's spring mesh, laid out as a round mat */
  const STRUCTURAL = 0.115, ANCHOR = 0.032, DAMPING = 0.895;
  const RINGS = 12, SEGS = 40, MAXDIP = 0.74;   /* a deep give: the mat is felt taking the ball */
  const th = new Float32Array(RINGS * SEGS + 1), tv = new Float32Array(RINGS * SEGS + 1);          /* height and speed of every node; node 0 is the centre */
  const tpos = [0, 0, 0], tuv = [0.5, 0.5], tidx = [];
  for (let r = 1; r <= RINGS; r++) for (let s = 0; s < SEGS; s++) { const a = (s / SEGS) * Math.PI * 2, rad = (r / RINGS) * RIM; tpos.push(Math.cos(a) * rad, 0, Math.sin(a) * rad); tuv.push(0.5 + Math.cos(a) * r / RINGS / 2, 0.5 + Math.sin(a) * r / RINGS / 2); }
  const node = (r, s) => 1 + (r - 1) * SEGS + ((s + SEGS) % SEGS);
  for (let s = 0; s < SEGS; s++) tidx.push(0, node(1, s + 1), node(1, s));
  for (let r = 1; r < RINGS; r++) for (let s = 0; s < SEGS; s++) { const a = node(r, s), b = node(r, s + 1), c = node(r + 1, s), d = node(r + 1, s + 1); tidx.push(a, b, c, b, d, c); }
  const matGeo = new THREE.BufferGeometry(); matGeo.setAttribute('position', new THREE.Float32BufferAttribute(tpos, 3)); matGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2)); matGeo.setIndex(tidx); matGeo.computeVertexNormals();
  const netC = document.createElement('canvas'); netC.width = netC.height = 512; { const g = netC.getContext('2d'); g.fillStyle = '#2a1a78'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(170,196,255,.32)'; g.lineWidth = 1.5; for (let i = 0; i <= 512; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }
  const netTex = new THREE.CanvasTexture(netC); netTex.colorSpace = THREE.SRGBColorSpace;
  const matMesh = new THREE.Mesh(matGeo, new THREE.MeshStandardMaterial({ map: netTex, roughness: 0.7, side: THREE.DoubleSide })); matMesh.position.y = MAT_Y; tramp.add(matMesh);
  const tw = { on: false, d: 0, x: 0, z: 0 }; let trAwake = 0, ringHit = 0, ringV = 0, ringY = 0;
  function trampStep(){
    const R = RIM * 0.62;
    for (let r = 1; r <= RINGS; r++) for (let s = 0; s < SEGS; s++) {
      const i = node(r, s), j = node(r, s + 1), f1 = (th[j] - th[i]) * STRUCTURAL; tv[i] += f1; tv[j] -= f1;
      const k = r === 1 ? 0 : node(r - 1, s), f2 = (th[k] - th[i]) * STRUCTURAL * (r === 1 ? 0.25 : 1); tv[i] += f2; tv[k] -= f2;
    }
    let e = 0;
    for (let i = 0; i < th.length; i++) {
      const ringI = i === 0 ? 0 : ((i - 1) / SEGS | 0) + 1;
      if (ringI === RINGS) { th[i] = 0; tv[i] = 0; continue; }           /* the rim is fixed to the pad */
      tv[i] -= th[i] * ANCHOR;
      if (tw.on) {
        const x = tpos[i * 3] - tw.x, z = tpos[i * 3 + 2] - tw.z, d = Math.hypot(x, z);
        if (d < R) { const f = Math.pow(1 - d / R, 1.6); tv[i] += (tw.d - th[i]) * 0.16 * f; if (d < R * 0.42) { const k = 1 - d / (R * 0.42); th[i] += (tw.d - th[i]) * 0.45 * k; tv[i] *= 1 - 0.5 * k; } }
      }
      tv[i] *= DAMPING; th[i] += tv[i]; e += Math.abs(tv[i]);
    }
    const p = matGeo.attributes.position;
    for (let i = 0; i < th.length; i++) p.setY(i, -th[i]);
    p.needsUpdate = true; matGeo.computeVertexNormals();
    return e;
  }
  function trampRelease(kick){ tw.on = false; for (let i = 0; i < th.length; i++) { const d = Math.hypot(tpos[i * 3] - tw.x, tpos[i * 3 + 2] - tw.z), R = RIM * 0.7; if (d < R) tv[i] -= kick * 0.05 * Math.pow(1 - d / R, 1.4) * Math.min(1, th[i] / 0.3 + 0.25); } trAwake = 200; }
  function trampStill(d){ tw.on = false; const R = RIM * 0.5; for (let i = 0; i < th.length; i++) { const dd = Math.hypot(tpos[i * 3], tpos[i * 3 + 2]); tv[i] = 0; th[i] = dd < R ? d * Math.pow(1 - dd / R, 1.6) : 0; } const p = matGeo.attributes.position; for (let i = 0; i < th.length; i++) p.setY(i, -th[i]); p.needsUpdate = true; matGeo.computeVertexNormals(); }
  const REST = V(TR.x, TR.y + MAT_Y + BR * 0.92, TR.z);                 /* the ball's centre when it just touches the mat */

  /* ================================================================ ARCADE: the model, its glass, the screen as a window onto the arena */
  const GLASS = { top: 1.9675, bottom: 1.228, left: 0.423, right: -0.435 };   /* measured on the model (height 2.72, front facing +X) */
  let model = null, screenMesh = null, screenRT = null, glass = null;   /* glass: centre, normal, up, size, in world space */
  const holder = new THREE.Group(); holder.rotation.y = -Math.PI / 2; holder.scale.setScalar(MS); machine.add(holder);   /* the front now faces +Z, towards the path */
  let screenOn = 0, screenWant = 0;
  new GLTFLoader().load(canvas.getAttribute('data-model'), (gltf) => {
    model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3()), s = 2.72 / size.y;
    model.scale.setScalar(s); model.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
    holder.add(model); day.updateMatrixWorld(true);
    /* the plane the glass lies in, found on the model itself with two rays */
    const ray = new THREE.Raycaster(), drop = (y, z) => { const o = holder.localToWorld(V(5, y, z)), d = holder.localToWorld(V(4, y, z)).sub(o).normalize(); ray.set(o, d); const h = ray.intersectObject(model, true)[0]; return h ? holder.worldToLocal(h.point.clone()).x : 0; };
    const yT = GLASS.top - 0.07, yB = GLASS.bottom + 0.07, xT = drop(yT, 0), xB = drop(yB, 0), slope = (xB - xT) / (yB - yT), cy = (GLASS.top + GLASS.bottom) / 2;
    const tilt = Math.atan(slope), cL = V(xT + (cy - yT) * slope + 0.035, cy, (GLASS.left + GLASS.right) / 2);
    const toW = (v) => holder.localToWorld(v.clone()), dirW = (v) => toW(cL.clone().add(v)).sub(toW(cL)).normalize();
    glass = { c: toW(cL), n: dirW(V(Math.cos(tilt), -Math.sin(tilt), 0)), up: dirW(V(slope, 1, 0).normalize()), left: dirW(V(0, 0, 1)),
              w: (GLASS.left - GLASS.right) * MS, h: (GLASS.top - GLASS.bottom) / Math.cos(tilt) * MS };
    /* the shape of the glass itself: how far the model's surface lies behind the screen's plane, on a grid over the glass */
    const rc = new THREE.Raycaster(), back = glass.n.clone().negate(), right = glass.left.clone().negate();
    CURVE.z = new Float32Array(CURVE.nx * CURVE.ny);
    for (let j = 0; j < CURVE.ny; j++) for (let i = 0; i < CURVE.nx; i++) {
      const P = glass.c.clone().addScaledVector(right, (i / (CURVE.nx - 1) - 0.5) * glass.w).addScaledVector(glass.up, (j / (CURVE.ny - 1) - 0.5) * glass.h);
      rc.set(P.clone().addScaledVector(glass.n, 0.6), back); const hit = rc.intersectObject(model, true)[0];
      CURVE.z[j * CURVE.nx + i] = hit ? clamp(hit.point.clone().sub(P).dot(glass.n) + 0.008, -0.2, 0) : 0;
    }
    screenRT = new THREE.WebGLRenderTarget(64, 64, { colorSpace: THREE.SRGBColorSpace });
    const sMat = new THREE.MeshBasicMaterial({ map: screenRT.texture, toneMapped: false, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    sMat.onBeforeCompile = (sh) => {                                    /* a CRT on the glass: round corners, a soft vignette, a sheen; all of it fades as the camera arrives */
      Object.assign(sh.uniforms, SCREEN_U);
      sh.fragmentShader = 'uniform float uCrt; uniform float uAsp; uniform float uRad;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q = (vMapUv - 0.5) * vec2(uAsp, 1.0), hb = vec2(uAsp, 1.0) * 0.5 - uRad;
        float sd = length(max(abs(q) - hb, 0.0)) - uRad;
        float vig = 1.0 - 0.42 * smoothstep(0.25, 0.95, length((vMapUv - 0.5) * 2.0));
        float sheen = 0.10 * smoothstep(0.55, 0.0, abs((vMapUv.x * 0.55 + vMapUv.y) - 1.18) * 3.2);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vig + sheen, uCrt);
        diffuseColor.a *= mix(1.0, 1.0 - smoothstep(-0.006, 0.006, sd), uCrt);`);
    };
    screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, CURVE.nx - 1, CURVE.ny - 1), sMat);
    day.add(screenMesh);
    /* the screen lights the cabinet around it, in the arena's colours */
    screenGlow = new THREE.PointLight(0x8a6bff, 0, 3.2, 2); screenGlow.position.copy(glass.c).addScaledVector(glass.n, 0.55); day.add(screenGlow);
    fitScreen(); resize(true);
    API.model = true; setTimeout(() => API.warm && API.warm(), 400);
  }, undefined, () => { API.modelFailed = true; });
  /* the whole glass is lit with the next world. On arrival the viewport sees the middle of it: a rectangle of the
     viewport's proportions, as large as fits on the glass (vh high). The screen's own camera (camS) is built so that this
     middle is exactly what the arena camera sees there, so the picture on the glass simply becomes the page. */
  let pic = { w: 1, h: 1, vh: 1 }, screenGlow = null, screenFlat = -1, screenCurve = null;
  const camS = new THREE.PerspectiveCamera(38, 1, 0.05, 400);
  const CURVE = { nx: 21, ny: 15, z: null };                            /* measured once on the model (see above) */
  const SCREEN_U = { uCrt: { value: 1 }, uAsp: { value: 1 }, uRad: { value: 0.12 } };
  function fitScreen(){
    if (!glass) return;
    const w = glass.w * 0.97, h = glass.h * 0.97, vh = Math.min(h, w / aspect);
    pic = { w, h, vh };
    camS.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camB.fov) / 2) * h / vh)); camS.aspect = w / h; camS.updateProjectionMatrix();
    rtFit(true);
    screenMesh.scale.set(w, h, 1); screenMesh.position.copy(glass.c);
    const m = new THREE.Matrix4().makeBasis(glass.left.clone().negate(), glass.up, glass.n); screenMesh.quaternion.setFromRotationMatrix(m);
    SCREEN_U.uAsp.value = w / h;
    /* every vertex of the screen gets the depth of the glass under it (bilinear over the measured grid) */
    const pos = screenMesh.geometry.attributes.position; screenCurve = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const gx = clamp(pos.getX(i) * w / glass.w + 0.5) * (CURVE.nx - 1), gy = clamp(pos.getY(i) * h / glass.h + 0.5) * (CURVE.ny - 1);
      const x0 = Math.min(CURVE.nx - 2, Math.floor(gx)), y0 = Math.min(CURVE.ny - 2, Math.floor(gy)), fx = gx - x0, fy = gy - y0, Z = (x, y) => CURVE.z[y * CURVE.nx + x];
      screenCurve[i] = lerp(lerp(Z(x0, y0), Z(x0 + 1, y0), fx), lerp(Z(x0, y0 + 1), Z(x0 + 1, y0 + 1), fx), fy);
    }
    screenFlat = -1;
  }
  /* on the glass the screen follows the glass; as the camera arrives it flattens into the plane the page continues in */
  function shapeScreen(u){
    if (!screenCurve) return;
    const k = 1 - smooth(range(u, 6.35, 6.85));
    SCREEN_U.uCrt.value = k;
    if (screenGlow) screenGlow.intensity = 9 * k * smooth(screenOn);
    if (Math.abs(k - screenFlat) < 0.002) return;
    screenFlat = k; const pos = screenMesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, screenCurve[i] * k);
    pos.needsUpdate = true;
  }

  /* ================================================================ CAMERA KEYS */
  /* k: the section that is centred. side: where the subject sits on a wide screen (-1 left, 1 right); on a phone it sits low, under the text. */
  const KEYS = [
    { pos: V(0, 2.1, 9.0),          tgt: V(0, 1.75, 0),                    side: -1, drop: 0.07 },   /* 0 hero (on a phone, a little lower: under the benefits pill) */
    { pos: V(0, 5.2, 13.5),         tgt: V(0, 2.0, 0),                     side: 0, low: 1 },   /* 1 what shall we play: the island from further back */
    { pos: V(4.5, 1.6, -5.5),       tgt: V(0.5, -4.6, -21),                side: 0, low: 1 },   /* 2 benefits: on the way down to the pool */
    { pos: V(0.8, -1.2, -11.2),     tgt: V(0, -5.2, -22),                  side: -1 },   /* 3 pool */
    { pos: V(8.6, -5.4, -25.4),     tgt: V(8, -8.3, -36),                  side: 1 },    /* 4 trampoline */
    { pos: MACH.clone().add(V(6.4, 2.6, 8.8)), tgt: MACH.clone().add(V(0, 2.2, 0)), side: -1 },   /* 5 arcade, from the side */
    { pos: MACH.clone().add(V(0, 2.5, 9.6)),   tgt: MACH.clone().add(V(0, 2.3, 0)), side: 0 },    /* 6 arcade, from the front */
    { pos: MACH.clone().add(V(0, 2.5, 4)),     tgt: MACH.clone().add(V(0, 2.5, 0)), side: 0, glass: true }   /* 7 at the glass (set from the model) */
  ];
  const KEYS_B = { 7: { pos: V(0, 2.1, 11), tgt: V(0, 1.7, -4), side: 0 },               /* what the screen shows, and where the page continues */
    8: { pos: V(2.6, 1.9, 4.2),     tgt: V(-1.6, 1.9, -12),                side: -1, pp: 0.62, px: 0.2 },   /* laser (closer on a phone, moved over: Gaimi, his gun and the target fill the stage) */
    9: { pos: V(0.4, 2.6, -31.5),   tgt: V(0, 2.3, -42),                   side: 1 },    /* party */
    10: { pos: V(0, 7.4, -36),      tgt: V(0, 7.2, -44),                   side: 0, low: 1 },   /* real pictures: up among the balloons */
    11: { pos: V(0, 2.1, -57),      tgt: V(0, 1.8, -66),                   side: -1 } };        /* finale: the same picture as the morning, the ball back in his hands */
  const LAST = 11;
  /* Gaimi is a picture, and his gun points straight to the right in it. So he turns to face the laser camera (KEYS_B[8]),
     and the target is put on the line of the barrel as that camera sees it: the beam leaves the gun along the gun. The
     target stands deeper in the arena, on the same row of the picture (lower, by perspective, as it goes deeper). */
  (function aimShot(){
    const k = KEYS_B[8], eye = k.pos, f = k.tgt.clone().sub(eye).normalize(), right = V(-f.z, 0, f.x).normalize();
    shooter.lookAt(eye.x, shooter.position.y, eye.z); shooter.updateMatrixWorld(true);
    SHOT_FROM.copy(shooter.localToWorld(V(0.45 * SH * 607 / 807, (0.5 - 0.477) * SH, 0.03)));     /* the green tip of the gun in the picture */
    const m = SHOT_FROM.clone().sub(eye), dm = m.dot(f), lat = m.dot(right) / dm, h = (SHOT_FROM.y - eye.y) / dm;
    const dt = 13.5, aimLat = lat + 0.2;                                 /* deeper in, and a little further along the barrel */
    TARGET.copy(eye).addScaledVector(f, dt).addScaledVector(right, aimLat * dt); TARGET.y = eye.y + h * dt;
    target.position.copy(TARGET); target.rotation.set(0, Math.atan2(SHOT_FROM.x - TARGET.x, SHOT_FROM.z - TARGET.z), 0);   /* it faces Gaimi */
    hitLight.position.copy(TARGET).lerp(SHOT_FROM, 0.06);
    targetStand.position.set(TARGET.x, 0, TARGET.z); targetStand.scale.y = Math.max(0.1, TARGET.y - 0.6);
    shot.position.copy(SHOT_FROM); shot.quaternion.setFromUnitVectors(V(0, 1, 0), TARGET.clone().sub(SHOT_FROM).normalize());
  })();
  /* the target toy: a round board with a glowing sky-blue bullseye, on a navy post; the bullseye is where the beam lands */
  toy('laser-target', (o) => { const t = toyWrap(o, TARGET.y / 0.67); t.position.y = -TARGET.y; target.children.forEach((m) => { m.visible = false; }); target.add(t); targetStand.visible = false; });
  /* sky (top, bottom), sun, and how much night there is, for every key: one day, from morning to the party and a new morning */
  const SKY = [
    ['#6fcfff', '#ffe6b0', 0xfff1d6, 2.4, 0], ['#56c4ff', '#d8f5ff', 0xffffff, 2.5, 0], ['#38b4ff', '#c2f2e2', 0xffffff, 2.6, 0], ['#2aa8ff', '#a4f0cf', 0xffffff, 2.6, 0],
    ['#ff7b54', '#ffd56a', 0xffc48a, 2.2, 0.1], ['#4a2494', '#ff5f8f', 0xff9ac0, 1.3, 0.75], ['#170d44', '#5b2bd6', 0xb7a0ff, 0.9, 1], ['#0b0726', '#0b0726', 0xb7a0ff, 0.8, 1],   /* 7: one flat colour, the same one the screen is cleared with */
    ['#08051c', '#1c0d42', 0xffffff, 0.9, 1], ['#2a0f5e', '#ff7a59', 0xffc27a, 1.1, 1], ['#3b1a7a', '#ffb36b', 0xffc27a, 1.1, 1], ['#6fcfff', '#ffe6b0', 0xfff1d6, 1.6, 0.2]];
  const ARENA_SKY = 0x0b0726;
  /* the arena carries its own sky (the same colours as the page's): it is drawn opaque both on the glass and on the page,
     so light that adds up (the beams) adds up the same way on both sides of the hand-over */
  const bgC = document.createElement('canvas'); bgC.width = 1; bgC.height = 256; const bgG = bgC.getContext('2d');
  const bgTex = new THREE.CanvasTexture(bgC); bgTex.colorSpace = THREE.SRGBColorSpace; arena.background = bgTex;
  const skyEl = document.getElementById('v3Sky'), cA = new THREE.Color(), cB = new THREE.Color(), c1 = new THREE.Color(), c2 = new THREE.Color();
  function setSky(u){
    const i = Math.min(LAST - 1, Math.floor(u)), t = smooth(u - i), a = SKY[i], b = SKY[i + 1] || a;
    c1.set(a[0]).lerp(cA.set(b[0]), t); c2.set(a[1]).lerp(cB.set(b[1]), t);
    skyEl.style.background = 'linear-gradient(180deg,#' + c1.getHexString() + ' 0%,#' + c2.getHexString() + ' 100%)';
    root.style.setProperty('--v3-top', '#' + c1.getHexString());       /* the scroll edge under the header takes the sky's own colour */
    if (u > 4.3) { const g = bgG.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#' + c1.getHexString()); g.addColorStop(1, '#' + c2.getHexString()); bgG.fillStyle = g; bgG.fillRect(0, 0, 1, 256); bgTex.needsUpdate = true; }
    sun.color.set(a[2]).lerp(cA.set(b[2]), t); sun.intensity = lerp(a[3], b[3], t);
    const night = lerp(a[4], b[4], t);
    hemi.intensity = lerp(1.6, 0.5, night); hemi.color.set(0xffffff).lerp(cA.set(0x9a86ff), night);
    cloudMat.opacity = 0.96 * (1 - night * 0.9); clouds.visible = cloudMat.opacity > 0.03; stars.material.opacity = night * 0.9;
    mLight.intensity = night * 30; mKey.intensity = night * 55; mBack.intensity = night * 30;   /* enough to read the cabinet's black and red, not to wash it grey */
    root.style.setProperty('--v3-night', night.toFixed(3));
    arena.fog.color.copy(c2).lerp(c1, 0.5); day.fog.color.copy(c1).lerp(c2, 0.55);
    day.fog.near = lerp(12, 34, night); day.fog.far = lerp(31, 90, night);   /* by night the haze lifts, so the machine keeps its own black and red */
  }

  const tmpP = V(0, 0, 0), tmpT = V(0, 0, 0), tmpQ = V(0, 0, 0);
  function pose(k, outP, outT){                                         /* a key's camera, pulled back on a narrow screen so the subject still fits */
    const pull = portrait ? clamp(0.74 / aspect, 1, 2.1) * clamp(880 / H, 1, 1.35) : clamp(1.8 / aspect, 1, 1.4);   /* a short phone: a little further back, the words take more of it */
    outT.copy(k.tgt); outP.copy(k.pos).sub(k.tgt).multiplyScalar(k.glass ? 1 : pull * (portrait && k.pp ? k.pp : 1)).add(k.tgt);   /* pp: a phone may come closer than the width rule says */
    return k;
  }
  function keyAt(i){ return i >= 7.0001 ? KEYS_B[Math.min(LAST, Math.ceil(i - 1e-6))] : KEYS[i]; }
  function setCamera(u){
    const inB = u >= 7, c = inB ? camB : cam;
    const i0 = Math.min(LAST - 1, Math.floor(u)), t = smooth(u - i0);
    const a = inB ? KEYS_B[Math.max(7, i0)] : KEYS[i0], b = inB ? KEYS_B[Math.min(LAST, i0 + 1)] : KEYS[Math.min(7, i0 + 1)];
    pose(a, tmpP, tmpT); const sa = a.side, la = a.low || 0;
    pose(b, tmpQ, V(0, 0, 0)); const bt = b.tgt;
    c.position.copy(tmpP).lerp(tmpQ, t); tmpT.lerp(bt, t); c.lookAt(tmpT);
    /* the subject is moved off-centre by shifting the picture, not the camera, so the scene keeps its perspective */
    const side = lerp(sa, b.side, t), low = lerp(la, b.low || 0, t), drop = lerp(a.drop || 0, b.drop || 0, t);
    const sx = portrait ? lerp(a.px || 0, b.px || 0, t) * W : side * lerp(0.25, 0.19, range(W, 1000, 1300)) * W,   /* a narrower screen moves the subject further out, clear of the words */ sy = portrait ? -(0.17 + drop) * H * shiftGate(u) : low * -0.1 * H;
    if (Math.abs(sx) > 0.5 || Math.abs(sy) > 0.5) c.setViewOffset(W, H, -sx, sy, W, H); else c.clearViewOffset();
    return inB;
  }
  function shiftGate(u){ return 1 - smooth(range(u, 6, 7)) + smooth(range(u, 7, 7.6)); }   /* nothing is shifted while passing through the glass */
  function placeGlassKey(){
    if (!glass) return;
    const d = pic.vh / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    KEYS[7].tgt.copy(glass.c); KEYS[7].pos.copy(glass.c).addScaledVector(glass.n, d);
  }

  /* ================================================================ SCROLL → u */
  let anchors = [];
  function measure(){
    anchors = [].map.call(document.querySelectorAll('[data-k]'), (el) => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY, k = parseFloat(el.getAttribute('data-k')), k2 = el.getAttribute('data-k-end');
      if (k2 !== null) { const st = el.querySelector('.v3-pin'), sh = st ? st.offsetHeight : innerHeight; return [{ y: top, k }, { y: top + r.height - sh, k: parseFloat(k2) }]; }
      /* on a phone a station is words on top and a stage under them: its moment (camera, event) lands when the words have
         moved up to the top 40% of the screen and the stage below is clear for the world */
      if (innerWidth <= 820 && el.classList.contains('v3-station')) { const c = el.querySelector('.v3-copy').getBoundingClientRect(); return [{ y: c.bottom + scrollY - innerHeight * 0.4, k }]; }
      return [{ y: top + r.height / 2 - innerHeight / 2, k }];
    }).reduce((a, b) => a.concat(b), []).sort((a, b) => a.y - b.y);
    if (anchors.length) anchors[0].y = Math.min(anchors[0].y, 0);
    /* on a phone Gaimi stands under the hero's words: the further down they end, the lower he goes */
    const hc = document.querySelector('.v3-hero .v3-copy'); if (hc) KEYS[0].drop = 0.13 + clamp((hc.getBoundingClientRect().bottom + scrollY) / innerHeight - 0.66, 0, 0.09);
  }
  function uAt(y){
    if (!anchors.length) return 0;
    if (y <= anchors[0].y) return anchors[0].k;
    for (let i = 1; i < anchors.length; i++) if (y <= anchors[i].y) { const a = anchors[i - 1], b = anchors[i]; return a.k + (b.k - a.k) * ((y - a.y) / Math.max(1, b.y - a.y)); }
    return anchors[anchors.length - 1].k;
  }

  /* ================================================================ THE BALL'S JOURNEY */
  /* stages: 0 travelling to the pool · 1 in the pool · 2 on to the trampoline · 3 on the trampoline · 4 into the machine ·
     5 in the arena (a beam of light) · 6 no ball (party, pictures) · 7 caught */
  const T = { pool: POOL_U, out: 3.46, tramp: 3.86, launch: 4.56, arena: 7, beam: 7.55, none: 8.55, catch: 10.5 };
  function stageAt(u){ return u >= T.catch ? 7 : u >= T.none ? 6 : u >= T.arena ? 5 : u >= T.launch ? 4 : u >= T.tramp ? 3 : u >= T.out ? 2 : u >= T.pool ? 1 : 0; }
  let stage = -1, ev = null, rise = null, kicked = false, kickT = 0, emerge = 0, beamOn = 0, caught = 0;
  const now = () => performance.now() / 1000;
  const FX = [];                                                        /* short-lived effects: {t0, dur, step(k)} */
  function fx(dur, step, done){ FX.push({ t0: now(), dur, step, done }); }

  function enter(to, from){
    const fwd = to === from + 1;
    ev = null; B.scale = 1; ball.scale.setScalar(1);
    if (to !== 1 && !(to === 2 && (fwd || from === 0))) bigIn = false;
    if (to !== 3 && to !== 4) trampStill(0);
    if (to < 4) screenWant = 0; else if (to > 4) screenWant = 1;
    beamOn = to === 5 || to === 6 ? (to === 5 && fwd ? 0 : 1) : 0;
    switch (to) {
      case 0: B.on = true; ballTo(day); break;
      case 1: ballTo(day); B.on = true; dropInPool(fwd || from === 0); break;
      case 2: ballTo(day); B.on = true; if (from === 0) { dropInPool(true); emerge = now() + 0.55; } else emerge = fwd ? now() + 0.12 : 0; break;
      case 3: ballTo(day); B.on = true; if (fwd || from === 1) playTramp(); else { B.p.copy(REST).y += 0.1; trampStill(0.12); } break;
      case 4: ballTo(day); if (from === 3 || from === 2) playMachine(); else { B.on = false; screenWant = 1; } break;
      case 5: ballTo(arena); B.on = false; if (fwd) playBeam(); break;
      case 6: B.on = false; break;
      case 7: ballTo(arena); B.on = true; if (fwd) playCatch(); else B.p.copy(HANDS); break;
    }
  }
  function dropInPool(play){
    /* where the top of the pile is, under the drop */
    poolSurf = PR * 2; for (let i = 1; i <= NB; i++) if (Math.hypot(px[i] - 0.1, pz[i] - 0.2) < 0.9) poolSurf = Math.max(poolSurf, py[i] + pr[i]);
    bigIn = true; px[BIG] = 0.1; pz[BIG] = 0.2; vx[BIG] = 0; vz[BIG] = 0; poolAwake = 300;
    if (play) { py[BIG] = poolSurf + 3; vy[BIG] = -7; splashed = false; }
    else { py[BIG] = poolSurf + pr[BIG] - 0.22; vy[BIG] = 0; splashed = true; }   /* already landed: resting, a little sunk in */
  }
  /* trampoline: gravity all the time; in the mat, a spring with a little loss. Three bounces, each lower, then rest. */
  function playTramp(){
    const GRAV = 24, fall = Math.max(1.6, B.p.y - REST.y), K = 2 * GRAV * (fall + MAXDIP) / (MAXDIP * MAXDIP), Cd = 2 * Math.sqrt(K) * 0.06;
    let y = B.p.y, v = 0, x0 = B.p.x, z0 = B.p.z, t = 0, inMat = false, calm = 0; const tx = Math.sqrt(2 * fall / GRAV);
    ev = (dt) => {
      /* hang time: near the top of each bounce the clock runs slower, so the ball floats there a moment before it drops */
      const hang = y > REST.y + 0.2 ? 0.5 + 0.5 * Math.min(1, Math.abs(v) / 7) : 1, d2 = dt * hang;
      const n = 4, h = d2 / n; for (let i = 0; i < n; i++) { const pen = REST.y - y; let acc = -GRAV; if (pen > 0) acc += K * pen - Cd * v; v += acc * h; y += v * h; }
      t += d2; const kx = smooth(t / tx); B.p.set(lerp(x0, REST.x, kx), y, lerp(z0, REST.z, kx));
      const dip = Math.max(0, REST.y - y);
      if (dip > 0.01) { if (!inMat) ringHit = Math.min(1, Math.abs(v) / 10); inMat = true; tw.on = true; tw.d = dip; tw.x = 0; tw.z = 0; trAwake = 200; } else if (inMat) { inMat = false; trampRelease(Math.min(1.6, Math.abs(v) / 7)); }
      /* squash in the mat, stretch along the way when it flies fast */
      const sq = Math.min(1, dip / MAXDIP), st = dip > 0 ? 0 : Math.min(1, Math.abs(v) / 13);
      ball.scale.set(1 + 0.2 * sq - 0.08 * st, 1 - 0.26 * sq + 0.16 * st, 1 + 0.2 * sq - 0.08 * st);
      calm = (Math.abs(v) < 0.3 && Math.abs(y - (REST.y - GRAV / K)) < 0.03) ? calm + dt : 0;
      if (calm > 0.25) { ball.scale.setScalar(1); trampStill(Math.max(0.08, GRAV / K + 0.05)); B.p.y = REST.y - 0.06; return true; }
    };
  }
  /* the launch: the mat throws the ball in one high arc through two hoops into the machine's screen */
  function playMachine(){
    const from = B.p.clone(), dur = 1.25; let t = 0, hit = false;
    tw.on = true; tw.d = MAXDIP * 0.9; trAwake = 200; setTimeout(() => trampRelease(1.6), 110);
    B.on = true;
    ev = (dt) => {
      t += dt; const k = clamp(t / dur), to = glass ? glass.c : MACH.clone().add(V(0, 2.4, 0.6));
      const mid = from.clone().lerp(to, 0.5); mid.y = Math.max(from.y, to.y) + 3.4;
      const a = from.clone().lerp(mid, k), b = mid.clone().lerp(to, k); B.p.copy(a.lerp(b, k));
      B.scale = 1 + Math.sin(k * Math.PI) * 0.35; ball.scale.setScalar(B.scale);
      if (k >= 1 && !hit) { hit = true; impact(to); screenWant = 1; B.on = false; return true; }
    };
  }
  /* the hit on the glass: a flash, two rings, sparks, and the cabinet takes the knock */
  const ringGeo = new THREE.TorusGeometry(1, 0.045, 8, 56);
  function impact(p){
    const n = glass ? glass.n : V(0, 0, 1), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n);
    [C.lime, C.coral].forEach((col, i) => {
      const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true, depthTest: false })); r.position.copy(p).addScaledVector(n, 0.05); r.quaternion.copy(q); r.renderOrder = 9; day.add(r);
      fx(0.55 + i * 0.12, (k) => { r.scale.setScalar(0.2 + k * 1.9); r.material.opacity = 1 - k; }, () => { day.remove(r); r.material.dispose(); });
    });
    const sg = new THREE.BufferGeometry(), N = 26, pos = new Float32Array(N * 3), dir = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, d = V(Math.cos(a), Math.sin(a), 0.5 + Math.random()).applyQuaternion(q).normalize().multiplyScalar(2 + Math.random() * 2.5); dir.push(d); }
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff1a8, size: 0.16, transparent: true, depthTest: false, toneMapped: false })); sparks.renderOrder = 9; day.add(sparks);
    fx(0.6, (k) => { for (let i = 0; i < N; i++) { pos[i * 3] = p.x + dir[i].x * k; pos[i * 3 + 1] = p.y + dir[i].y * k - k * k * 0.9; pos[i * 3 + 2] = p.z + dir[i].z * k; } sg.attributes.position.needsUpdate = true; sparks.material.opacity = 1 - k * k; }, () => { day.remove(sparks); });
    fx(0.4, (k) => { const s = Math.sin(k * Math.PI * 3) * (1 - k) * 0.035; holder.rotation.z = s; holder.position.x = s * 1.2; }, () => { holder.rotation.z = 0; holder.position.x = 0; });
  }
  function playBeam(){ beamOn = 0; fx(0.5, (k) => { beamOn = smooth(k); }, () => { beamOn = 1; fx(0.5, (k) => { target.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35); }); }); }
  function playCatch(){
    const from = HANDS.clone().add(V(-1.2, 5, 1.5)); let t = 0; B.p.copy(from);
    ev = (dt) => { t += dt; const k = clamp(t / 0.75), e = k * k; B.p.set(lerp(from.x, HANDS.x, k), lerp(from.y, HANDS.y, e), lerp(from.z, HANDS.z, k)); if (k >= 1) { fx(0.45, (q) => { catcher.scale.y = 1 - Math.sin(q * Math.PI) * 0.05; }); return true; } };
  }

  /* ================================================================ FRAME */
  let last = now(), uShown = 0, uTarget = 0, spin = 0, inViewport = true;
  function resize(force){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (!force && w === W && h === H)) return;
    W = w; H = h; aspect = w / h; portrait = aspect < 0.8;
    renderer.setSize(w, h, false);
    const fov = portrait ? 46 : 38;
    [cam, camB].forEach((c) => { c.fov = fov; c.aspect = aspect; c.updateProjectionMatrix(); });
    fitScreen(); placeGlassKey();
  }
  /* the screen's resolution: as sharp as the canvas when the camera is close (so nothing sharpens at the hand-over), half that from afar */
  let rtNear = false;
  function rtFit(force, near = rtNear){
    if (!screenRT || (!force && near === rtNear)) return;
    rtNear = near;
    const k = (near ? 1 : 0.5) * renderer.getPixelRatio(), cap = Math.min(2048, renderer.capabilities.maxTextureSize);
    let h = H * (pic.h / pic.vh) * k, w = h * pic.w / pic.h; const f = Math.min(1, cap / Math.max(w, h)); w *= f; h *= f;
    screenRT.setSize(Math.max(64, Math.round(w)), Math.max(64, Math.round(h)));
  }
  /* a slow device (real frames under ~36 a second for about two seconds, after the first seconds of loading): drop to
     one pixel per pixel, once. The world stays the same, only less sharp. FGWorld.state().dpr shows what it runs at */
  let perfT = 0, perfN = 0, perfSum = 0, perfStart = performance.now(), perfDone = false;
  function guard(){
    const t = performance.now(), d = perfT ? t - perfT : 0; perfT = t;
    if (perfDone || document.hidden || t - perfStart < 3500 || !d || d > 250) return;
    perfSum += d; perfN++;
    if (perfN < 120) return;
    if (perfSum / perfN > 28 && renderer.getPixelRatio() > 1.25) { renderer.setPixelRatio(renderer.getPixelRatio() > 1.6 ? 1.5 : 1.25); resize(true); rtFit(true); perfDone = renderer.getPixelRatio() <= 1.25; }
    perfN = 0; perfSum = 0;
  }
  function frame(){
    requestAnimationFrame(frame);
    if (!document.hidden) { guard(); step(); }
  }
  function step(){
    const t = now(), dt = Math.min(0.034, t - last); last = t;
    resize();
    uTarget = uAt(scrollY);
    uShown += (uTarget - uShown) * (coarse ? 0.5 : 0.16);              /* a wheel moves in steps; a finger is already smooth */
    if (Math.abs(uTarget - uShown) < 0.0004) uShown = uTarget;
    const u = uShown;
    grid.material.opacity = 0.75 * (1 - smooth(range(u, 9.0, 9.45)));   grid.visible = grid.material.opacity > 0.01;   /* the laser floor's lines stay in the laser room: not under the form */

    /* --- the ball's stage (decided by where the page really is, not by the eased camera) */
    let to = stageAt(uTarget);
    if (to < stage && stageAt(uTarget + 0.06) >= stage) to = stage;
    if (to !== stage) { const from = stage; stage = to; enter(to, from); }

    /* --- the ball (it follows the page more closely than the camera does, so it never lags behind its own stage) */
    const ub = u + (uTarget - u) * 0.7;
    if (stage === 0) {
      if (uTarget > 0.02 && !kicked) { kicked = true; kickT = t; } else if (uTarget <= 0.004 && kicked) kicked = false;
      const k = range(ub, 0.02, T.pool);
      pathA.getPoint(pAt(ub), B.p);
      /* the hold: the ball leaves its path for his hands, rests there while the line is centred, and goes back to the path */
      const w = smooth(range(ub, 1.46, HOLD_A)) * (1 - smooth(range(ub, HOLD_B, 2.52)));
      if (w > 0) {
        /* he takes it from the front, not through himself: the ball swings out beside his open hand, above it, and drops in */
        holdPoint(HOLD); HOLD.y += Math.sin(t * 3) * 0.03 * w;
        kR.set(1, 0, 0).applyQuaternion(cam.quaternion); kU.set(0, 1, 0).applyQuaternion(cam.quaternion);
        const d = HOLD.distanceTo(cam.position) / 10, w1 = smooth(range(w, 0, 0.72)), w2 = smooth(range(w, 0.5, 1));
        const tall = innerWidth / innerHeight < 0.95, sx = tall ? 2.6 : 0.4, sy = tall ? 3.2 : 4.4;   /* a phone: from the side (the glass is above him); a desktop: from above (the glass is beside him) */
        APPR.copy(HOLD).addScaledVector(kR, BR * sx * d * 2).addScaledVector(kU, BR * sy * d * 2).lerp(HOLD, w2);
        B.p.lerp(APPR, w1);
      }
      if (k <= 0) { B.p.copy(FOOT); }
      spin = pAt(ub) * 34 * (1 - w * 0.9);
      ballShadow.visible = k < 0.03; ballShadow.position.set(FOOT.x, 0.013, FOOT.z);
    } else if (stage === 1) {
      ballShadow.visible = false; B.p.set(POOL.x + px[BIG], POOL.y + py[BIG], POOL.z + pz[BIG]);
    } else if (stage === 2) {
      const k = range(ub, T.out, T.tramp); pathB.getPoint(k, B.p); spin += dt * 6;
      B.on = t >= emerge;
      if (bigIn && t >= emerge) { bigIn = false; rise = { t0: t, from: V(POOL.x + px[BIG], POOL.y + py[BIG], POOL.z + pz[BIG]) }; }
      if (bigIn) B.p.set(POOL.x + px[BIG], POOL.y + py[BIG], POOL.z + pz[BIG]), B.on = true;
      else if (rise) { const r = (t - rise.t0) / 0.35; if (r >= 1) rise = null; else B.p.lerpVectors(rise.from, B.p, smooth(r)); }   /* out of the pool and up onto the path, never a jump */
    }
    if (dropSec) {
      /* the hold shown on the page: the glass, the lime under "בידיים", Gaimi growing with the ball and swinging as he passes it */
      const w = stage === 0 ? smooth(range(ub, 1.46, HOLD_A)) * (1 - smooth(range(ub, HOLD_B, 2.52))) : 0;
      const grow = stage === 0 ? Math.sin(clamp(range(ub, HOLD_A - 0.08, HOLD_B + 0.08)) * Math.PI) : 0, pass = stage === 0 ? Math.sin(clamp(range(ub, HOLD_B - 0.02, 2.52)) * Math.PI) : 0;
      if (Math.abs(w - lastHold) > 0.004 || Math.abs(grow - lastGrow) > 0.004) { if (hlEl) hlEl.style.setProperty('--hold', w.toFixed(3)); if (catchFig) { catchFig.style.setProperty('--grow', grow.toFixed(3)); catchFig.style.setProperty('--pass', pass.toFixed(3)); } lastHold = w; lastGrow = grow; }   /* on the two small layers only: a variable on the section restyled the blurred glass every frame */
      /* the last stretch is drawn on the page, above Gaimi and the glass, starting exactly where the ball of the world is:
         it can never slip behind his body or the card on its way into his hands (or out of them) */
      const held = w > 0.08 && !!catchFig;
      if (held !== heldOn) { heldOn = held; if (catchFig) catchFig.classList.toggle('is-held', held); }
      if (held) {
        const r = catchImg.getBoundingClientRect(), cr = canvas.getBoundingClientRect(), q = kA.copy(B.p).project(cam);
        const bx = cr.left + (q.x + 1) / 2 * cr.width - (r.left + r.width * 0.73), by = cr.top + (1 - q.y) / 2 * cr.height - (r.top + r.height * 0.47);
        catchFig.style.setProperty('--bx', bx.toFixed(1) + 'px'); catchFig.style.setProperty('--by', by.toFixed(1) + 'px');
      }
    }
    placeHint();
    if (ev) { if (ev(dt)) ev = null; }
    ball.visible = B.on && !heldOn; ball.position.copy(B.p);   /* in his hands the page's ball stands in for it, same size, same place */
    ball.rotation.x = spin; ball.rotation.z = spin * 0.6;
    /* Gaimi kicks when the journey starts */
    const kk = kicked ? clamp((t - kickT) / 0.5) : 0; gaimi.rotation.z = kicked && kk < 1 ? Math.sin(kk * Math.PI * 2) * 0.09 * (1 - kk) : 0;

    /* --- the worlds around Gaimi hang in the air */
    for (const n in worlds) { const w = worlds[n], d = w.userData; d.hop *= 0.9; w.position.y = d.y + Math.sin(t * 0.9 + d.i * 1.3) * 0.12 + d.hop; w.rotation.z = Math.sin(t * 0.7 + d.i) * 0.06; }
    clouds.children.forEach((c) => { c.position.x = c.userData.x + Math.sin(t * 0.05 * c.userData.k * 4 + c.userData.x) * 0.8; });
    hoops.forEach((h, i) => { const d = h.position.distanceTo(B.p), near = B.on ? clamp(1 - d / 1.6) : 0; h.userData.base += (1 + near * 0.28 - h.userData.base) * 0.2; h.scale.setScalar(h.userData.base); h.material.emissiveIntensity = 0.12 + near * 0.9; h.material.opacity = clamp((h.position.distanceTo(cam.position) - 2.2) / 3.5); h.visible = h.material.opacity > 0.02; });

    /* --- physics that is awake */
    if (poolAwake > 0 && u > 1.6 && u < 4.6) { const e = poolStep(dt); poolPaint(); poolQuiet++; poolAwake = (e > 0.02 || poolFalling()) && poolQuiet < 600 ? Math.max(poolAwake - 1, 30) : poolAwake - 1; }
    if (ringHit) { ringV -= ringHit * 0.09; ringHit = 0; } ringV += (-ringY * 0.22 - ringV * 0.16); ringY += ringV; ring.position.y = MAT_Y + ringY; ring.scale.set(1 + ringY * -0.12, 1 + ringY * -0.12, 1);   /* the frame gives a little on each landing */
    if (trAwake > 0 || tw.on) { const e = trampStep(); trAwake = e > 0.02 || tw.on ? Math.max(trAwake - 1, 20) : trAwake - 1; }

    /* --- effects */
    for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i], k = clamp((t - f.t0) / f.dur); f.step(k); if (k >= 1) { if (f.done) f.done(); FX.splice(i, 1); } }

    /* --- the machine's screen, Gaimi's reaction */
    screenOn += (screenWant - screenOn) * 0.12;
    if (screenMesh) { screenMesh.material.opacity = screenOn; shapeScreen(u); }
    const rs = 0.001 + smooth(screenOn) * (1 - smooth(range(u, 5.3, 5.9))); reaction.scale.setScalar(Math.max(0.001, rs));

    /* --- the arena's own life */
    BEAM_T.value = t; beams.forEach((b) => { b.material.uniforms.uOpacity.value = 0.6 + Math.sin(t * 2.2 + b.userData.i * 1.9) * 0.3; });
    shot.material.uniforms.uOpacity.value = beamOn * 2.2; shot.scale.set(1, SHOT_FROM.distanceTo(TARGET) * beamOn, 1);
    bull.scale.setScalar(1 + beamOn * (1 + Math.sin(t * 6) * 0.25)); hitLight.intensity = beamOn * (5 + Math.sin(t * 9) * 2);
    balloons.forEach((b) => { const d = b.userData; b.position.set(d.x + Math.sin(t * 0.5 + d.ph) * 0.25, d.y + Math.sin(t * 0.7 + d.ph) * 0.3, d.z); b.rotation.z = Math.sin(t * 0.6 + d.ph) * 0.12; });
    confetti.rotation.y = t * 0.08; const cpz = confGeo.attributes.position; for (let i = 0; i < cpz.count; i++) { let y = cpz.getY(i) - dt * (0.5 + (i % 5) * 0.12); if (y < 0) y += 9; cpz.setY(i, y); } cpz.needsUpdate = true;
    flame.scale.y = 1.4 + Math.sin(t * 14) * 0.2;

    /* --- sky, camera, render */
    setSky(u);
    placeGlassKey();
    const inB = setCamera(u);
    if (!inB && screenMesh && screenOn > 0.01 && u > 4.3) {              /* the arena, as it will be seen at the moment of arrival, drawn onto the screen */
      rtFit(false, u > 6.3);
      pose(KEYS_B[7], camS.position, tmpT); camS.lookAt(tmpT);
      renderer.setRenderTarget(screenRT); renderer.setClearColor(ARENA_SKY, 1); renderer.clear(); renderer.render(arena, camS);
      renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0);
    }
    /* a render target is never tone-mapped, so the arena is drawn without tone mapping on the page too: the picture on the
       glass and the arena itself are then the same pixels, and nothing changes colour at the hand-over */
    renderer.toneMapping = inB ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    renderer.render(inB ? arena : day, inB ? camB : cam);
    API.u = u; API.stage = stage;
  }

  /* ================================================================ "TOUCH THE BALLS": beside the real pool on the screen */
  const hintEl = document.querySelector('.v3-hint'), hintWord = hintEl && hintEl.querySelector('span'), hintCopy = hintEl && hintEl.closest('section') && hintEl.closest('.v3-copy');
  const HINT_DIRS = [[0.55, 0.85], [0.95, 0.3], [-0.55, 0.85], [0, 1], [0.3, -0.95], [-0.95, 0.3], [-0.5, -0.85]];
  const hp = V(0, 0, 0), hq = V(0, 0, 0), hr = V(0, 0, 0), camR = V(0, 0, 0), camF = V(0, 0, 0);
  let hintW = 0, hintH = 0;
  if (hintEl) hintEl.classList.add('is-live');
  function toScreen(v, out){ out.copy(v).project(cam); return { x: (out.x + 1) / 2 * innerWidth, y: (1 - out.y) / 2 * innerHeight, z: out.z }; }
  let hintI = -1, hintS = null;
  function placeHint(){
    if (!hintEl) return;
    const on = stage <= 2 && uShown > 2.45 && uShown < 3.35;
    hintEl.classList.toggle('is-on', on); if (!on) { hintS = null; return; }
    if (!hintW) { hintW = hintWord.offsetWidth * 1.05; hintH = hintWord.offsetHeight * 1.2; }
    const top = POOL.y + RIM_Y + RIM_T;
    camR.set(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize(); camF.set(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize();
    const c = toScreen(hp.set(POOL.x, top, POOL.z), hq);
    const rx = Math.abs(toScreen(hr.set(POOL.x + camR.x * RIM_R, top, POOL.z + camR.z * RIM_R), hq).x - c.x);
    const ry = Math.abs(toScreen(hr.set(POOL.x - camF.x * RIM_R, top, POOL.z - camF.z * RIM_R), hq).y - c.y);
    /* try a few sides of the tub, and take the first where the words touch no text and stay on the screen */
    const copy = hintCopy && hintCopy.getBoundingClientRect(), L = innerWidth > 820 ? 92 : 70;
    let best = null, bestI = -1;
    const order = hintI >= 0 ? [hintI].concat(HINT_DIRS.map((d, i) => i).filter((i) => i !== hintI)) : HINT_DIRS.map((d, i) => i);   /* the side it is on now comes first: it moves only when it must */
    for (const di of order) {
      const d = HINT_DIRS[di];
      const n = Math.hypot(d[0], d[1]), ox = d[0] / n, oy = d[1] / n;
      const tipX = c.x + ox * rx * 1.02, tipY = c.y + oy * (ry + 14), tailX = tipX + ox * L, tailY = tipY + oy * L;
      const lx = tailX + (ox >= 0.3 ? 4 : ox <= -0.3 ? -hintW - 4 : -hintW / 2), ly = tailY + (oy >= 0.3 ? 0 : oy <= -0.3 ? -hintH : -hintH / 2);
      const fits = lx > 8 && ly > 84 && lx + hintW < innerWidth - 8 && ly + hintH < innerHeight - 90;
      const hits = copy && !(lx + hintW < copy.left - 6 || lx > copy.right + 6 || ly + hintH < copy.top - 6 || ly > copy.bottom + 6);
      const cand = { ox, oy, tipX, tipY, lx, ly };
      if (fits && !hits) { best = cand; bestI = di; break; }
      if (!best) { best = cand; bestI = di; }
    }
    hintI = bestI;
    const want = { ox: best.ox, oy: best.oy, tipX: best.tipX, tipY: best.tipY, lx: clamp(best.lx, 8, innerWidth - hintW - 8), ly: clamp(best.ly, 84, innerHeight - hintH - 90) };
    /* it glides to a new side instead of jumping there: everything eases toward where it should be */
    if (!hintS) hintS = Object.assign({}, want);
    else { const k = 0.09; for (const key in want) hintS[key] += (want[key] - hintS[key]) * k; }
    const { ox, oy, tipX, tipY, lx, ly } = hintS;
    hintEl.style.cssText = '--ax:' + (tipX - 8).toFixed(1) + 'px;--ay:' + (tipY - 22).toFixed(1) + 'px;--aa:' + Math.atan2(oy, ox).toFixed(3) + 'rad;--lx:' + lx.toFixed(1) + 'px;--ly:' + ly.toFixed(1) + 'px';
  }
  addEventListener('resize', () => { hintW = 0; }, { passive: true });

  /* ================================================================ TOUCH: the pool and the mat answer a tap */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(), hitP = V(0, 0, 0);
  let lastSweep = null;
  canvas.addEventListener('pointermove', (e) => {                       /* hovering a mouse, or dragging a finger, through the pool */
    if (uShown < 2.2 || uShown > 3.6) { lastSweep = null; return; }
    const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam); plane.set(V(0, 1, 0), -(POOL.y + 1.0));
    if (!ray.ray.intersectPlane(plane, hitP) || Math.hypot(hitP.x - POOL.x, hitP.z - POOL.z) > TUB) { lastSweep = null; return; }
    const x = hitP.x - POOL.x, z = hitP.z - POOL.z;
    if (lastSweep) poolSweep(x, z, (x - lastSweep.x) * 6, (z - lastSweep.z) * 6);
    lastSweep = { x, z };
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { lastSweep = null; });
  canvas.addEventListener('pointerdown', (e) => {
    if (uShown >= 7) return;
    const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    plane.set(V(0, 1, 0), -(POOL.y + 1.0));
    if (ray.ray.intersectPlane(plane, hitP) && Math.hypot(hitP.x - POOL.x, hitP.z - POOL.z) < TUB + 0.3) { poolPoke(hitP.x - POOL.x, hitP.z - POOL.z, 1); return; }
    plane.set(V(0, 1, 0), -(TR.y + MAT_Y));
    if (ray.ray.intersectPlane(plane, hitP) && Math.hypot(hitP.x - TR.x, hitP.z - TR.z) < RIM) { tw.on = true; tw.d = MAXDIP * 0.7; tw.x = hitP.x - TR.x; tw.z = hitP.z - TR.z; trAwake = 200; setTimeout(() => trampRelease(1), 160); }
  });
  /* the selector tells the world which door was chosen: that world hops */
  API.hop = (name) => { if (worlds[name]) worlds[name].userData.hop = 0.55; };
  API.ballScreen = () => { const q = B.p.clone().project(cam), r = canvas.getBoundingClientRect(); return { x: Math.round((q.x + 1) / 2 * r.width), y: Math.round((1 - q.y) / 2 * r.height), z: +q.z.toFixed(3), vis: ball.visible, s: +ball.scale.x.toFixed(2) }; };
  API.state = () => ({ u: +uShown.toFixed(3), target: +uTarget.toFixed(3), stage, ball: [+B.p.x.toFixed(2), +B.p.y.toFixed(2), +B.p.z.toFixed(2)], on: B.on, model: !!API.model, screen: +screenOn.toFixed(2), dpr: renderer.getPixelRatio(), cam: (uShown >= 7 ? camB : cam).position.toArray().map((v) => +v.toFixed(3)) });
  API.shot = () => ({ beamOn: +beamOn.toFixed(2), from: SHOT_FROM.toArray().map((v) => +v.toFixed(2)), to: TARGET.toArray().map((v) => +v.toFixed(2)), len: +shot.scale.y.toFixed(2) });
  API.pool = () => { let out = 0, top = 0; for (let i = 1; i <= NB; i++) { if (Math.hypot(px[i], pz[i]) > TUB) out++; top = Math.max(top, py[i]); } return { out, top: +top.toFixed(2), awake: poolAwake }; };
  API.poke = (x, z, p) => poolPoke(x, z, p);
  API.measure = measure;
  API.snap = () => { uShown = uAt(scrollY); };
  API.tick = step;                                                      /* one frame on demand (tests, or a tab that gets no animation frames) */

  addEventListener('resize', () => { measure(); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure(); resize(true); setSky(0);
  /* warm-up: compile every material and upload every texture of both worlds once, in a quiet moment after the load, so
     the first visit to the machine, the arena and the party does not stall a frame */
  const warmRT = new THREE.WebGLRenderTarget(256, 160, { colorSpace: THREE.SRGBColorSpace });   /* same output as the screen and the machine's glass, so the same shader variants are built */
  function warm(){
    try {
      const keepVis = []; [day, arena].forEach((sc) => sc.traverse((o) => { if (!o.visible) { keepVis.push(o); o.visible = true; } }));
      const tm = renderer.toneMapping;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.compile(day, cam); renderer.compile(arena, camB);
      renderer.toneMapping = THREE.NoToneMapping; renderer.compile(arena, camB);   /* the arena is drawn on the page without tone mapping */
      renderer.toneMapping = tm;
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(warmRT); renderer.render(day, cam); renderer.render(arena, camB); renderer.setRenderTarget(was);
      keepVis.forEach((o) => { o.visible = false; });
    } catch (e) {}
  }
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  setTimeout(() => idle(warm), 1600);
  API.warm = warm;
  API.ready = true; root.classList.add('v3-live');
  requestAnimationFrame(frame);
}
