import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { products, pics, som } from './products.js';
import { initShop, order, sizeButtons } from './shop.js';
import shoeData from './shoe.glb';
import wDiff from './img/walnut_diff.webp';
import wNor from './img/walnut_nor_gl.webp';
import wRough from './img/walnut_rough.webp';

const $ = (s, r = document) => r.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const stage = $('.stage'), pin = $('.pin'), canvas = $('#gl'), hero = $('.hero'), word = $('.word'), hud = $('.hud'), now = $('.now');

/* ---------- mahsulot oynasi ---------- */
const pd = $('#pd');
let current = null, size = null;
function openProduct(id) {
  const p = products[id];
  current = p; size = null;
  $('.pic img').src = pics[id];
  $('.pic img').alt = `${p.name}, ${p.color.toLowerCase()}`;
  $('h2', pd).textContent = p.name;
  $('.col', pd).textContent = p.color;
  $('.price', pd).textContent = som(p.price);
  $('.txt', pd).textContent = p.text;
  $('.note', pd).textContent = '';
  sizeButtons($('.sizes', pd), p.sizes, (s) => { size = s; $('.note', pd).textContent = ''; });
  pd.showModal();
}
$('.x', pd).onclick = () => pd.close();
pd.addEventListener('click', (e) => { if (e.target === pd) pd.close(); });
$('.order', pd).onclick = () => {
  const note = $('.note', pd);
  if (!size) { note.textContent = "Avval o‘lchamni tanlang."; return; }
  order(`Salom! ${current.name} (${current.color.toLowerCase()}), ${size} o‘lcham, ${som(current.price)}. Bormi?`, note);
};

initShop(openProduct);

/* ---------- skroll ---------- */
const MARK = { open: 0.27, rail: 0.36, shelf: 0.86 };
const scrollRange = () => stage.offsetHeight - pin.offsetHeight;
document.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', (e) => {
  e.preventDefault();
  scrollTo({ top: stage.offsetTop + scrollRange() * MARK[el.dataset.go], behavior: calm ? 'auto' : 'smooth' });
}));

// Sahnadan keyin fon ochiq, menyu ostiga rang qo‘yiladi
const nav = $('.nav'), bar = () => nav.classList.toggle('solid', scrollY > stage.offsetTop + stage.offsetHeight - 70);
addEventListener('scroll', bar, { passive: true }); bar();

/* ---------- 3D ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { /* pastda */ }
if (!renderer) { document.body.classList.add('nogl', 'ready'); } else start().catch((e) => { console.error(e); document.body.classList.add('nogl', 'ready'); });

async function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const tl = new THREE.TextureLoader();
  const tex = async (src, srgb = true) => { const t = await tl.loadAsync(src); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; return t; };
  const ids = ['bomberSand', 'bomberTerra', 'bomberOlive', 'bomberNavy', 'denimIndigo', 'denimBlack', 'tee', 'shirtBlue', 'shirtWine', 'boots'];
  const [gltf, wd, wn, wr, ...clothes] = await Promise.all([
    new GLTFLoader().parseAsync(shoeData.buffer.slice(shoeData.byteOffset, shoeData.byteOffset + shoeData.byteLength), ''),
    tex(wDiff), tex(wNor, false), tex(wRough, false), ...ids.map((i) => tex(pics[i])),
    document.fonts.load('500 80px Bodoni'),
  ]);
  const cloth = Object.fromEntries(ids.map((id, i) => [id, clothes[i]]));

  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 30);

  /* --- shkaf --- */
  const room = new THREE.Scene();
  room.background = new THREE.Color('#0c0705');
  room.environment = env; room.environmentIntensity = 0.1;
  const W = 5.2, D = 0.7, RAIL = 2.02, SHELF = 0.56, TOP = 2.3, H = 2.78;
  const woodMats = {};
  // Tekstura taxta o‘lchamiga qarab takrorlanadi, tola taxta bo‘ylab yotadi
  const wood = (u, v, rot, tone) => {
    const key = [u, v, rot, tone].map((n) => (+n).toFixed(2)).join();
    if (woodMats[key]) return woodMats[key];
    const set = (t) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rot ? v : u, rot ? u : v); c.rotation = rot ? Math.PI / 2 : 0; c.offset.set(u * 0.37 % 1, v * 0.61 % 1); return c; };
    return woodMats[key] = new THREE.MeshStandardMaterial({ map: set(wd), normalMap: set(wn), roughnessMap: set(wr), color: new THREE.Color(1.25 * tone, 0.86 * tone, 0.6 * tone), roughness: 0.85 });
  };
  const board = (w, h, d, x, y, z, tone = 1) => {
    const vertical = h > w;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood(Math.max(w, d) / 1.1, Math.max(h, d) / 1.1, vertical, tone));
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; room.add(m); return m;
  };
  for (let i = 0; i < 8; i++) board(W / 8 - 0.004, H, 0.02, -W / 2 + W / 8 * (i + 0.5), H / 2, -D / 2, 0.62);
  board(W + 0.08, 0.05, D, 0, H, 0); board(W, 0.035, D - 0.02, 0, TOP, 0); board(W, 0.045, D, 0, SHELF, 0);
  board(W + 0.08, 0.06, D, 0, 0.05, 0);
  for (const x of [-W / 2, W / 2]) board(0.05, H, D, x, H / 2, 0);
  board(0.045, TOP - SHELF, D - 0.03, 0, (TOP + SHELF) / 2, 0);
  const brass = new THREE.MeshStandardMaterial({ color: '#c79a55', metalness: 1, roughness: 0.28, envMapIntensity: 6 });
  for (let i = 0; i < 4; i++) {
    const x = -W / 2 + W / 4 * (i + 0.5);
    for (const y of [0.195, 0.42]) {
      board(W / 4 - 0.018, 0.21, 0.03, x, y, D / 2 - 0.005, 0.92);
      const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.2, 4, 10), brass);
      h.rotation.z = Math.PI / 2; h.position.set(x, y + 0.045, D / 2 + 0.03); h.castShadow = true; room.add(h);
    }
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ color: '#1a0f09', roughness: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 2; floor.receiveShadow = true; room.add(floor);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, W / 2 - 0.05, 20), brass);
    r.rotation.z = Math.PI / 2; r.position.set(s * W / 4, RAIL, 0); r.castShadow = true; room.add(r);
  }

  /* yoritgichlar */
  const led = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
  const lamps = [];
  const strip = (y, z, w, x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.008, 0.014), led); m.position.set(x, y, z); room.add(m); };
  for (const s of [-1, 1]) {
    strip(TOP - 0.022, D / 2 - 0.05, W / 2 - 0.1, s * W / 4);
    const spot = new THREE.SpotLight('#ffe2bd', 1, 5, 1.15, 0.9, 1.4);
    spot.position.set(s * W / 4, TOP + 0.25, 1.15); spot.target.position.set(s * W / 4, 0.95, -0.1);
    spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.012; spot.shadow.radius = 5;
    spot.shadow.camera.near = 0.3; spot.shadow.camera.far = 4;
    spot.userData.p = 7.5; room.add(spot, spot.target); lamps.push(spot);
    for (const o of [-0.62, 0.62]) {
      const up = new THREE.PointLight('#ffb970', 1, 1.8, 1.7); up.position.set(s * W / 4 + o, TOP - 0.09, 0.27); up.userData.p = 0.5; room.add(up); lamps.push(up);
      const low = new THREE.PointLight('#ffb970', 1, 1.2, 1.7); low.position.set(s * W / 4 + o, SHELF + 0.42, 0.42); low.userData.p = 0.3; room.add(low); lamps.push(low);
    }
  }

  /* kiyimlar */
  const pickable = [], garments = [];
  const hang = (id, x, width, turn, drop = 0) => {
    const t = cloth[id], asp = t.image.height / t.image.width, h = width * asp;
    const g = new THREE.PlaneGeometry(width, h, 28, 28), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / width * 2, v = p.getY(i) / h + 0.5;
      p.setZ(i, 0.1 * (1 - u * u) * smooth(1.02, 0.75, v) + 0.012 * Math.sin(u * 9 + x * 7) * (1 - v));
    }
    g.translate(0, -h / 2, 0); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.position.y = -0.045 - drop;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0025, 8, 24, Math.PI * 1.35), brass); hook.rotation.z = -0.5;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05 + drop, 8), brass); neck.position.y = -0.045 - drop / 2;
    const pivot = new THREE.Group(); pivot.position.set(x, RAIL + 0.004, 0.02); pivot.add(m, hook, neck); room.add(pivot);
    pivot.userData = { id, turn, x, sway: 0, out: 0 }; m.userData.owner = pivot;
    garments.push(pivot); pickable.push(m);
  };
  // Chapdan o‘ngga. turn: kiyim ilgakda qanchaga burilib turadi
  hang('bomberSand', -2.2, 0.72, 0.62); hang('bomberTerra', -1.72, 0.72, 0.5); hang('bomberOlive', -1.24, 0.72, 0.42); hang('bomberNavy', -0.72, 0.72, 0.3);
  hang('denimIndigo', 0.55, 0.8, -0.3); hang('denimBlack', 1.05, 0.8, -0.42); hang('tee', 1.5, 0.56, -0.45); hang('shirtBlue', 1.9, 0.76, -0.5); hang('shirtWine', 2.26, 0.76, -0.62);

  /* yuqori tokcha: qutilar va taxlangan mato */
  const label = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const k = c.getContext('2d');
    k.fillStyle = '#e9dcc4'; k.fillRect(0, 0, 512, 256); k.fillStyle = '#2a1a10'; k.font = '500 120px Bodoni, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('OHOR', 256, 136);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  })();
  const box = (x, w, h, col) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.4, 3, 0.006), new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 }));
    m.position.set(x, TOP + 0.018 + h / 2, 0.03); m.castShadow = m.receiveShadow = true;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), label); l.position.set(0, 0, 0.2015); m.add(l); room.add(m);
  };
  box(-2.1, 0.5, 0.24, '#2d4a40'); box(-1.52, 0.5, 0.17, '#6d2a22'); box(1.55, 0.5, 0.17, '#27364d'); box(2.12, 0.5, 0.25, '#2d4a40');
  const stack = (x, cols) => cols.forEach((c, i) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(0.44 - (i % 2) * 0.02, 0.05, 0.36, 5, 0.024), new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
    m.position.set(x + (i % 3 - 1) * 0.006, TOP + 0.043 + i * 0.049, 0.05); m.castShadow = m.receiveShadow = true; room.add(m);
  });
  stack(-0.85, ['#c4ae88', '#3b4a63', '#8d4a30', '#d8ccb6']); stack(-0.32, ['#2b2b2d', '#6f7a5b', '#c4ae88']);
  stack(0.34, ['#8d4a30', '#d8ccb6', '#2b3b52', '#6f7a5b']); stack(0.88, ['#d8ccb6', '#5b2630', '#2b2b2d']);

  /* pastki tokcha: poyabzal */
  const shoeRoot = gltf.scene; shoeRoot.updateMatrixWorld(true);
  let shoeMesh; shoeRoot.traverse((o) => { if (o.isMesh) shoeMesh = o; });
  const defs = gltf.parser.json.extensions.KHR_materials_variants.variants.map((v) => v.name);
  const variants = {};
  for (const m of gltf.parser.json.meshes[0].primitives[0].extensions.KHR_materials_variants.mappings)
    for (const v of m.variants) variants[defs[v]] = await gltf.parser.getDependency('material', m.material);
  const geo = shoeMesh.geometry.clone().applyMatrix4(shoeMesh.matrixWorld); geo.computeBoundingBox(); geo.center(); geo.computeBoundingBox();
  const half = -geo.boundingBox.min.y, shelfY = SHELF + 0.0225 + half;
  const blob = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d');
    const r = k.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = r; k.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const contact = (x, w, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, SHELF + 0.0245, z); room.add(m); return m; };
  const NAMES = { midnight: 'sneakerMidnight', beach: 'sneakerBeach', street: 'sneakerStreet' };
  const put = (tone, x, rot, z = 0.08) => {
    const m = new THREE.Mesh(geo, variants[tone]); m.position.set(x, shelfY, z); m.rotation.y = rot; m.castShadow = m.receiveShadow = true;
    room.add(m); contact(x, 0.38, z); m.userData.owner = { userData: { id: NAMES[tone] } }; pickable.push(m);
  };
  const LAND = new THREE.Vector3(0.42, shelfY, 0.14), LAND_ROT = 0.5;
  put('beach', -0.95, 0.5); put('street', -0.42, 0.45); put('midnight', -1.95, 0.55); put('street', 2.2, 0.6);
  const landShadow = contact(LAND.x, 0.4, LAND.z);
  const bootAt = (x, w) => {
    const t = cloth.boots, h = w * t.image.height / t.image.width;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.45, roughness: 0.7, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }));
    m.position.set(x, SHELF + 0.012 + h / 2, 0.1); m.castShadow = true; m.userData.owner = { userData: { id: 'boots' } }; room.add(m); contact(x, w * 1.05, 0.12); pickable.push(m);
  };
  bootAt(1.15, 0.37); bootAt(-1.45, 0.37); bootAt(1.72, 0.37);

  /* --- osilgan krossovka: alohida sahna, shkaf ustidan chiziladi --- */
  const front = new THREE.Scene(); front.environment = env;
  const key = new THREE.DirectionalLight('#fff1dc', 2.6), rim = new THREE.DirectionalLight('#ffd0a0', 2.2);
  front.add(key, key.target, rim, rim.target);
  const shoe = new THREE.Mesh(geo, variants.midnight.clone()); front.add(shoe);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#efe2c8', transparent: true })); front.add(string);
  const tag = (() => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 512; const k = c.getContext('2d');
    k.fillStyle = '#f1e6d0'; k.beginPath(); k.moveTo(60, 0); k.lineTo(260, 0); k.lineTo(320, 70); k.lineTo(320, 512); k.lineTo(0, 512); k.lineTo(0, 70); k.fill();
    k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(160, 52, 17, 0, 7); k.fill(); k.globalCompositeOperation = 'source-over';
    k.fillStyle = '#20150e'; k.textAlign = 'center'; k.font = '500 92px Bodoni, serif'; k.fillText('OHOR', 160, 230); k.fillRect(40, 290, 240, 2);
    k.font = '600 50px Hanken, sans-serif'; k.fillText('760 000', 160, 380); k.font = '400 38px Hanken, sans-serif'; k.fillText("so‘m", 160, 432);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.08).translate(0, -0.032, 0), new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, roughness: 0.9 })); front.add(m); return m;
  })();

  document.querySelectorAll('.tones button').forEach((b) => b.addEventListener('click', () => {
    document.body.dataset.tone = b.dataset.tone;
    document.querySelectorAll('.tones button').forEach((o) => o.setAttribute('aria-pressed', o === b));
    shoe.material = variants[b.dataset.tone].clone(); shoe.userData.owner.userData.id = NAMES[b.dataset.tone]; spinKick = calm ? 0 : 7;
  }));

  /* --- kamera yo‘li --- */
  let vw = 1, vh = 1, portrait = false, keys = [];
  const resize = () => {
    vw = pin.clientWidth; vh = pin.clientHeight; portrait = vw / vh < 0.9;
    renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.fov = portrait ? 44 : 32; camera.updateProjectionMatrix();
    const far = portrait ? 3.7 : clamp(1.45 * 5.0 / (Math.tan(camera.fov * Math.PI / 360) * 2 * camera.aspect), 4.4, 6.4);
    const near = portrait ? 1.75 : 2.15, low = portrait ? 1.35 : 1.3, e = portrait ? 2.0 : 1.8;
    // [t, x, y, z, nishon x, nishon y]
    keys = [[0, 0.2, 1.3, far + 0.5, 0.2, 1.3], [0.16, 0.2, 1.3, far + 0.4, 0.2, 1.3], [0.3, 0, 1.32, far, 0, 1.32],
      [0.4, -e, 1.6, near, -e, 1.55], [0.7, e, 1.6, near, e, 1.55], [0.79, 1.5, 0.95, low, 1.35, 0.72], [0.93, -1.35, 0.92, low, -1.2, 0.72], [1, -0.6, 1.0, low + 0.5, -0.5, 0.85]];
  };
  new ResizeObserver(resize).observe(pin); resize();
  const look = new THREE.Vector3();
  const path = (t) => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], linear = i === 3 || i === 5;
    const raw = clamp((t - a[0]) / (b[0] - a[0])), k = linear ? mix(raw, raw * raw * (3 - 2 * raw), 0.4) : raw * raw * (3 - 2 * raw);
    camera.position.set(mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k));
    look.set(mix(a[4], b[4], k), mix(a[5], b[5], k), 0);
  };

  /* --- sichqoncha --- */
  const ptr = new THREE.Vector2(0, 0), ease = new THREE.Vector2(), ray = new THREE.Raycaster();
  let focus = null, hover = null, inside = false, spin = -0.55, spinKick = 0, drag = null, moved = 0, t = 0, last = performance.now(), lastX = 0;
  const target = () => clamp((scrollY - stage.offsetTop) / scrollRange());
  t = target();
  const pick = () => { ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(t > 0.27 ? [...pickable, landed] : [shoe], false)
    .find((x) => { const img = x.object.material.alphaTest && x.object.material.map.image; return !img || solid(x.object.material.map, x.uv); }); return h ? h.object : null; };
  const masks = new Map();
  const solid = (map, uv) => {
    let m = masks.get(map);
    if (!m) { const c = document.createElement('canvas'); c.width = c.height = 96; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(map.image, 0, 0, 96, 96); m = k.getImageData(0, 0, 96, 96).data; masks.set(map, m); }
    return m[(Math.min(95, (1 - uv.y) * 96 | 0) * 96 + Math.min(95, uv.x * 96 | 0)) * 4 + 3] > 100;
  };
  const landed = shoe; shoe.userData.owner = { userData: { id: NAMES[document.body.dataset.tone] } };
  const setPtr = (e) => { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  canvas.addEventListener('pointermove', (e) => { inside = e.pointerType === 'mouse'; setPtr(e); if (drag !== null) { spin += (e.clientX - drag) * 0.009; moved += Math.abs(e.clientX - drag); drag = e.clientX; } });
  canvas.addEventListener('pointerleave', () => { inside = false; });
  canvas.addEventListener('pointerdown', (e) => { moved = 0; if (t < 0.08) { drag = e.clientX; } });
  addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('click', (e) => { if (moved > 6) return; setPtr(e); const o = pick(); if (o && (t < 0.08 || t > 0.27)) openProduct(o.userData.owner.userData.id); });

  /* --- pastdagi yozuv --- */
  const stops = [...garments.map((g) => ({ id: g.userData.id, x: g.userData.x })).sort((a, b) => a.x - b.x),
    { id: 'boots', x: 1.72 }, { id: 'boots', x: 1.15 }, { id: 'landed', x: 0.42 }, { id: 'sneakerStreet', x: -0.42 }, { id: 'sneakerBeach', x: -0.95 }, { id: 'boots', x: -1.45 }];
  const railN = garments.length, total = stops.length; let shown = '';
  $('.tot').textContent = String(total).padStart(2, '0');
  const caption = (k) => {
    const id = hover ? hover.userData.owner.userData.id   : stops[k].id === 'landed' ? shoe.userData.owner.userData.id : stops[k].id, sig = id + k; if (sig === shown) return; shown = sig;
    const p = products[id]; $('small', now).textContent = p.color; $('strong', now).textContent = p.name; $('span', now).textContent = som(p.price); now.dataset.id = id;
    $('.track b').textContent = String(k + 1).padStart(2, '0'); $('.track u').style.transform = `scaleX(${(k + 1) / total})`;
  };
  now.onclick = () => openProduct(now.dataset.id);

  const A = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), off = new THREE.Vector3();
  let running = true;
  new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(pin);

  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
    if (!running || document.hidden || pd.open) return;
    t = calm ? target() : mix(t, target(), 1 - Math.exp(-dt * 7));
    ease.lerp(ptr, 1 - Math.exp(-dt * 4));
    const s = ms / 1000;

    path(t);
    const par = calm ? 0 : smooth(0.2, 0.32, t);
    camera.position.x += ease.x * 0.07 * par; camera.position.y += ease.y * 0.035 * par;
    camera.lookAt(look); camera.updateMatrixWorld();

    /* chiroq va eshik */
    const open = smooth(0.07, 0.23, t), light = 0.22 * smooth(0.06, 0.1, t) + 0.78 * smooth(0.11, 0.28, t);
    for (const l of lamps) l.intensity = l.userData.p * light;
    room.environmentIntensity = 0.03 + 0.13 * light; led.color.set('#ffd9a0').multiplyScalar(0.25 + 1.1 * light);

    /* kiyim harakati */
    const vx = clamp((camera.position.x - lastX) / Math.max(dt, 0.001), -3, 3); lastX = camera.position.x;
    const canHover = inside && t > 0.27; hover = canHover ? pick() : null; canvas.style.cursor = hover ? 'pointer' : t < 0.08 ? 'grab' : '';
    const g = hover && hover.userData.owner;
    for (const p of garments) {
      const u = p.userData; u.sway = mix(u.sway, calm ? 0 : -vx * 0.05, 1 - Math.exp(-dt * 5)); u.out = mix(u.out, p === g ? 1 : !g && p === focus ? 0.4 : 0, 1 - Math.exp(-dt * 8));
      p.rotation.set(0, mix(u.turn, 0.06 * Math.sign(u.turn), u.out) + (calm ? 0 : Math.sin(s * 0.7 + u.x * 3) * 0.018), u.sway); p.position.z = 0.02 + u.out * 0.3;
    }

    /* krossovka: ipdan tokchaga */
    const fly = smooth(0.1, 0.27, t), str = 1 - smooth(0.05, 0.1, t);
    if (!calm && drag === null) spin += dt * (0.32 + spinKick) * (1 - fly); spinKick *= Math.exp(-dt * 2.6);
    const dist = portrait ? 1.0 : 0.88, hh = Math.tan(camera.fov * Math.PI / 360) * dist, hw = hh * camera.aspect;
    off.set(portrait ? 0 : hw * 0.27, portrait ? hh * 0.27 : hh * 0.05, -dist); off.y += calm ? 0 : Math.sin(s * 0.9) * 0.003;
    A.copy(off).applyMatrix4(camera.matrixWorld);
    shoe.position.lerpVectors(A, LAND, fly); shoe.position.y += Math.sin(fly * Math.PI) * 0.12;
    const full = Math.PI * 2, near = LAND_ROT + Math.round((spin - LAND_ROT) / full) * full;
    q1.copy(camera.quaternion).multiply(q2.setFromEuler(eu.set(0.16 + (calm ? 0 : ease.y * -0.08), 0, -0.2)));
    shoe.quaternion.copy(q1).slerp(q2.identity(), fly).multiply(q2.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, mix(spin, near, fly)));
    const sc = portrait ? mix(Math.min(1, hw * 2 * 0.82 / 0.3), 1, fly) : 1; shoe.scale.setScalar(sc); shoe.updateMatrixWorld();
    A.set(-0.118, 0.052, 0).applyMatrix4(shoe.matrixWorld);
    string.visible = tag.visible = str > 0.01; string.position.copy(A); string.quaternion.copy(camera.quaternion); string.material.opacity = tag.material.opacity = str;
    tag.position.copy(A).addScaledVector(off.set(0, 1, 0).applyQuaternion(camera.quaternion), 0.075); tag.position.addScaledVector(camera.getWorldDirection(off), -0.02);
    tag.quaternion.copy(camera.quaternion).multiply(q2.setFromEuler(eu.set(0, calm ? 0.2 : Math.sin(s * 0.8) * 0.5, calm ? 0.08 : 0.08 + Math.sin(s * 1.1) * 0.05)));
    key.position.copy(shoe.position).add(off.set(-0.8, 1.4, 1.4)); key.target.position.copy(shoe.position); rim.position.copy(shoe.position).add(off.set(1.4, 0.7, -0.9)); rim.target.position.copy(shoe.position);
    key.intensity = mix(2.6, 0.75, fly); rim.intensity = mix(2.4, 0.1, fly); front.environmentIntensity = mix(0.75, 0.13, fly); key.color.set('#fff1dc').lerp(led.color, 0);
    landShadow.material.opacity = smooth(0.2, 0.27, t);

    /* chizish: avval shkaf (ochilayotgan tirqish ichida), keyin krossovka */
    renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear();
    if (open > 0.001) {
      const cx = portrait ? 0.5 : 0.5 + 0.135 * (1 - open), w = Math.max(3, vw * open), x0 = clamp(cx * vw - w / 2, 0, vw), hgt = vh * smooth(0.0, 0.25, open);
      renderer.setScissorTest(true); renderer.setScissor(x0, (vh - hgt) / 2, Math.min(w + (cx * vw - w / 2 < 0 ? cx * vw - w / 2 : 0) + 1, vw - x0), hgt);
      renderer.render(room, camera); renderer.setScissorTest(false);
    }
    renderer.clearDepth(); renderer.render(front, camera);

    /* matnlar */
    const out = smooth(0.02, 0.1, t);
    hero.style.opacity = 1 - out; hero.style.transform = `translateY(${-out * 60}px)`; hero.inert = out > 0.5; hero.style.visibility = out > 0.99 ? 'hidden' : '';
    word.style.transform = `translate(${-ease.x * 10}px,${-ease.y * 6}px) scale(${1 + smooth(0, 0.22, t) * 0.35})`;
    const h = smooth(0.29, 0.34, t); hud.style.opacity = h; hud.inert = h < 0.5; hud.style.visibility = h < 0.01 ? 'hidden' : '';
    if (h <= 0) focus = null; else {
      const lookX = look.x; let k = 0, best = 9;
      const from = t < 0.745 ? 0 : railN, to = t < 0.745 ? railN : total;
      for (let i = from; i < to; i++) { const d = Math.abs(stops[i].x - lookX * (t < 0.745 ? (portrait ? 1.06 : 1.2) : portrait ? 1 : 1.12)); if (d < best) { best = d; k = i; } }
      caption(k); focus = t < 0.745 && t > 0.34 ? garments.find((q) => q.userData.x === stops[k].x) : null;
    }
  }
  renderer.compile(room, camera);
  requestAnimationFrame((ms) => { last = ms; frame(ms); document.body.classList.add('ready'); });
}
