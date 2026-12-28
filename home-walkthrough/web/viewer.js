// Interactive walkthrough of the house built by home-walkthrough/build.py.
// Data comes from tools/export_web.py: house.gltf (+ .bin, tex/), scene.json.
// Blender is Z-up in metres; three.js is Y-up. b2t() converts (x, y, z) -> (x, z, -y).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

{
const $ = id => document.getElementById(id);
const b2t = (x, y, z) => new THREE.Vector3(x, z, -y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const coarse = matchMedia('(pointer:coarse)').matches;

// ---------------------------------------------------------------- finishes on offer
const FLOORS = [['calacatta_viola', 'Calacatta Viola'], ['bianco_carrara', 'Bianco Carrara'], ['taj_mahal', 'Taj Mahal quartzite'],
  ['nero_marquina_floor', 'Nero Marquina'], ['verde_alpi_floor', 'Verde Alpi'], ['terrazzo', 'Terrazzo'],
  ['smoked_oak', 'Smoked oak'], ['teak', 'Teak']];
const PAINTS = [['limewash_warm', 'Warm limewash'], ['limewash_sand', 'Sand limewash'], ['limewash_sage', 'Sage limewash'],
  ['plaster_white', 'Polished plaster'], ['limewash_warm', 'Clay pink', [1.08, 0.82, 0.74]],
  ['limewash_warm', 'Dusk blue', [0.80, 0.88, 1.02]], ['limewash_warm', 'Charcoal', [0.42, 0.41, 0.40]],
  ['limewash_warm', 'Ochre', [1.1, 0.9, 0.6]]];
const FEATURES = [['calacatta_viola_wall', 'Calacatta Viola'], ['taj_mahal', 'Taj Mahal'], ['verde_alpi', 'Verde Alpi'],
  ['nero_marquina', 'Nero Marquina'], ['honey_onyx', 'Backlit honey onyx'], ['macassar_flute', 'Fluted macassar'],
  ['walnut_panel', 'Fluted walnut'], ['smoked_oak_flute', 'Fluted smoked oak'], ['limewash_warm', 'Plain limewash']];
const FABRICS = [['boucle_oyster', 'Oyster boucle'], ['velvet_emerald', 'Emerald velvet'], ['velvet_burgundy', 'Burgundy velvet'],
  ['velvet_rust', 'Rust velvet'], ['velvet_rose', 'Rose velvet'], ['velvet_sage', 'Sage velvet'],
  ['linen_ivory', 'Ivory linen'], ['linen_taupe', 'Taupe linen'], ['leather_cognac', 'Cognac leather']];
const ROOMLABEL = { living: 'Living room', dining: 'Dining', kitchen: 'Kitchen', bedroom_l: 'Principal suite',
  bedroom_r: 'Guest suite', bath_l: 'Verde Alpi bath', bath_r: 'Nero Marquina bath', laundry: 'Laundry' };
function surfaces(slots) {
  const out = [];
  const add = (slot, label, opts) => { if (slots[slot]) out.push({ slot, label, opts }); };
  add('sofa', 'Sofa', FABRICS); add('lounge_chair', 'Lounge chair', FABRICS); add('banquette', 'Dining banquette', FABRICS);
  add('headboard_bedroom_l', 'Principal headboard', FABRICS); add('leather', 'Dining chairs and armchair', FABRICS);
  for (const r of Object.keys(ROOMLABEL)) add('floor_' + r, ROOMLABEL[r] + ' floor', FLOORS);
  for (const r of Object.keys(ROOMLABEL)) add('feature_' + r, ROOMLABEL[r] + ' feature wall', FEATURES);
  for (const r of Object.keys(ROOMLABEL)) add('onyx_' + r, ROOMLABEL[r] + ' onyx wall', FEATURES);
  for (const r of Object.keys(ROOMLABEL)) add('walls_' + r, ROOMLABEL[r] + ' walls', PAINTS);
  return out;
}

// ---------------------------------------------------------------- renderer and scene
const canvas = $('view');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('ptxt').textContent = 'This browser could not start 3D graphics (WebGL). Try a recent Chrome, Safari or Firefox.';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 3000);
camera.rotation.order = 'YXZ';

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const sky = new Sky();
sky.scale.setScalar(1500);
scene.add(sky);
const su = sky.material.uniforms;
su.turbidity.value = 3.5; su.rayleigh.value = 1.2; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.8;

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(coarse ? 2048 : 4096, coarse ? 2048 : 4096);
const sc = sun.shadow.camera;
sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 80;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const center = b2t(6.25, 4.7, 0);
sun.target.position.copy(center);
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x8a7a66, 0.5);
scene.add(hemi);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.5, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.47;
orbit.minDistance = 3; orbit.maxDistance = 45;
orbit.target.copy(center);

const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.45);

// ---------------------------------------------------------------- state
const state = { mode: 'doll', tod: 16.5, lights: null, finish: {}, pos: null, yaw: 0, pitch: 0 };
let D;                              // scene.json
const slotMeshes = {};              // slot -> [mesh]
const slotDefault = {};             // slot -> material from the glTF
const emissive = [];                // materials that glow when the lights are on
const roomLights = [];              // {light, base}
const doors = [];                   // {id, pivot, closed, open, cur, target, meshes, seg}
let walkGrid, heightGrid;

// ---------------------------------------------------------------- loading with progress
const bar = $('prog').firstElementChild, ptxt = $('ptxt');
const mb = n => (n / 1048576).toFixed(1);
async function fetchBytes(url, onp) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  const reader = r.body.getReader();
  const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length; onp(got, total);
  }
  return new Blob(parts);
}
const texCache = new Map();
async function bitmap(url) {
  if (!texCache.has(url)) texCache.set(url, fetch(url).then(r => r.blob()).then(async b => {
    const bmp = await createImageBitmap(b);
    const c = document.createElement('canvas'); c.width = c.height = 96;   // swatch thumbnail as a data: URL
    c.getContext('2d').drawImage(bmp, 0, 0, bmp.width / 2, bmp.height / 2, 0, 0, 96, 96);
    return { url: c.toDataURL('image/jpeg', 0.8), bmp };
  }));
  return texCache.get(url);
}
async function texture(url, srgb, rep) {
  const { bmp } = await bitmap(url);
  const t = new THREE.Texture(bmp);
  t.flipY = false;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.repeat.set(rep, rep);
  t.needsUpdate = true;
  return t;
}

// The geometry buffer ships as gzip + base64 inside house_bin.json (the host serves .bin files only as
// downloads), so it is unpacked here and handed to GLTFLoader as an in-memory GLB.
async function unpackBuffer(blob) {
  const packed = JSON.parse(await blob.text());
  const z = Uint8Array.from(atob(packed.gzip_b64), c => c.charCodeAt(0));
  return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function makeGlb(json, bin) {
  const pad = (n) => (4 - (n % 4)) % 4;
  let jb = new TextEncoder().encode(JSON.stringify(json));
  const jl = jb.length + pad(jb.length), bl = bin.byteLength + pad(bin.byteLength);
  const out = new ArrayBuffer(12 + 8 + jl + 8 + bl), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.byteLength, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true);
  u8.set(jb, 20); u8.fill(0x20, 20 + jb.length, 20 + jl);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true);
  u8.set(new Uint8Array(bin), 28 + jl);
  return out;
}
async function load() {
  D = await (await fetch('scene.json')).json();
  let got = 0, total = 0, items = [0, 1];
  const show = () => {
    const f = total ? got / total : 0;
    bar.style.width = (100 * (0.7 * f + 0.3 * items[0] / items[1])).toFixed(1) + '%';
    ptxt.textContent = `Model ${mb(got)}${total ? ' of ' + mb(total) : ''} MB, textures ${items[0]} of ${items[1]}`;
  };
  const [json, packed] = await Promise.all([fetch('house_gltf.json').then(r => r.json()),
    fetchBytes('house_bin.json', (g, t) => { got = g; total = t; show(); })]);
  const bin = await unpackBuffer(packed);
  delete json.buffers[0].uri;
  const manager = new THREE.LoadingManager();
  manager.onProgress = (u, a, b) => { items = [a, b]; show(); };
  const gltf = await new GLTFLoader(manager).parseAsync(makeGlb(json, bin), './');
  setup(gltf.scene);
}

// ---------------------------------------------------------------- scene setup
function kelvin(k) {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return new THREE.Color(clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255).convertSRGBToLinear();
}

function setup(root) {
  scene.add(root);
  const doorById = {};
  for (const d of D.doors) {
    const pivot = root.getObjectByName(d.pivot);
    if (!pivot) continue;
    const door = { ...d, pivotObj: pivot, cur: d.open, target: d.open, meshes: [] };
    pivot.traverse(o => { if (o.isMesh) { o.userData.door = door; door.meshes.push(o); } });
    doors.push(door); doorById[d.id] = door;
  }
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material, n = m.name || '';
    const info = D.materials[n] || {};
    const glassy = info.kind === 'glass' || info.kind === 'sheer';
    o.castShadow = !glassy && info.kind !== 'emit';
    o.receiveShadow = !glassy;
    if (glassy) { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; if (info.kind === 'glass') { m.roughness = 0.02; m.metalness = 0; } }
    else m.side = THREE.DoubleSide;
    if (info.kind === 'emit' || n.startsWith('slot__onyx') || n === 'honey_onyx') {
      if (!m.userData.base) { m.userData.base = m.emissiveIntensity * (info.kind === 'emit' ? 1 : 0.45); emissive.push(m); }
    }
    if (n === 'mirror') { m.roughness = 0.02; m.envMapIntensity = 1.2; }
    if (n.startsWith('slot__')) {
      const s = n.slice(6);
      (slotMeshes[s] ||= []).push(o);
      slotDefault[s] = m;
    }
  });
  // one or two point lights per room, at the weighted centre of its real fixtures
  const byRoom = {};
  for (const l of D.lights) (byRoom[l.room] ||= []).push(l);
  for (const [room, ls] of Object.entries(byRoom)) {
    const groups = [ls];
    if (ls.length > 5) {
      const xs = ls.map(l => l.pos[0]), ys = ls.map(l => l.pos[1]);
      const ax = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys) ? 0 : 1;
      const mid = ls.map(l => l.pos[ax]).sort((a, b) => a - b)[ls.length >> 1];
      groups.splice(0, 1, ls.filter(l => l.pos[ax] < mid), ls.filter(l => l.pos[ax] >= mid));
    }
    for (const g of groups) {
      if (!g.length) continue;
      let w = 0, x = 0, y = 0, z = 0; const col = new THREE.Color(0, 0, 0);
      for (const l of g) { w += l.watts; x += l.pos[0] * l.watts; y += l.pos[1] * l.watts; z += l.pos[2] * l.watts; col.add(kelvin(l.kelvin).multiplyScalar(l.watts)); }
      const zz = Math.min(z / w, 2.35);
      const light = new THREE.PointLight(col.multiplyScalar(1 / w), 0, room === 'porch' ? 6 : 7.5, 1.6);
      light.position.copy(b2t(x / w, y / w, zz));
      scene.add(light);
      roomLights.push({ light, base: w * 0.05 });
    }
  }
  walkGrid = decodeBits(D.walk);
  heightGrid = decodeBytes(D.height);
  buildRooms(); buildFinishes(); buildMap();
  const v = D.views[0];
  setPose(v.cam, v.look);
  setMode('doll', true);
  const hot = window.claude?.hot;
  const boot = data => { restore(data || {}); $('load').classList.add('hide'); };
  hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
  hot?.snapshot?.(() => ({ ...state, doors: doors.map(d => [d.id, d.target]) }));
  renderer.setAnimationLoop(frame);
}

function decodeBits(g) {
  const raw = Uint8Array.from(atob(g.cells), c => c.charCodeAt(0));
  return { ...g, data: raw, get(i, j) { if (i < 0 || j < 0 || i >= g.nx || j >= g.ny) return 1; const k = j * g.nx + i; return (raw[k >> 3] >> (7 - (k & 7))) & 1; } };
}
function decodeBytes(g) {
  const raw = Uint8Array.from(atob(g.cells), c => c.charCodeAt(0));
  return { ...g, get(i, j) { i = clamp(i, 0, g.nx - 1); j = clamp(j, 0, g.ny - 1); return raw[j * g.nx + i] / 100 - 1; } };
}
const floorZ = (x, y) => heightGrid.get(Math.floor((x - heightGrid.x0) / heightGrid.res), Math.floor((y - heightGrid.y0) / heightGrid.res));
const blockedGrid = (x, y) => walkGrid.get(Math.floor((x - walkGrid.x0) / walkGrid.res), Math.floor((y - walkGrid.y0) / walkGrid.res));

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function doorSeg(d) {
  const a = d.cur * Math.PI / 180;
  return [d.hinge[0], d.hinge[1], d.hinge[0] + d.width * Math.cos(a), d.hinge[1] + d.width * Math.sin(a)];
}
function blocked(x, y) {
  if (blockedGrid(x, y)) {
    // the grid has every door leaf in its open position; free those cells once the leaf has swung away
    const nearOpenLeaf = doors.some(d => {
      if (Math.abs(d.cur - d.open) < 1) return false;
      const a = d.open * Math.PI / 180;
      return segDist(x, y, d.hinge[0], d.hinge[1], d.hinge[0] + d.width * Math.cos(a), d.hinge[1] + d.width * Math.sin(a)) < 0.2;
    });
    if (!nearOpenLeaf) return true;
  }
  return doors.some(d => Math.abs(d.cur - d.open) > 1 && segDist(x, y, ...doorSeg(d)) < 0.2);
}

// ---------------------------------------------------------------- doors
function toggleDoor(d) {
  d.target = Math.abs(d.target - d.open) < 1 ? d.closed : d.open;
  toast(`${d.label.replace('->', 'to')}: ${Math.abs(d.target - d.open) < 1 ? 'open' : 'closed'}`);
}
function nearestDoor(x, y) {
  let best = null, bd = 1.7;
  for (const d of doors) {
    const a = d.closed * Math.PI / 180;
    const mx = d.hinge[0] + d.width / 2 * Math.cos(a), my = d.hinge[1] + d.width / 2 * Math.sin(a);
    const dd = Math.hypot(x - mx, y - my);
    if (dd < bd) { bd = dd; best = d; }
  }
  return best;
}

// ---------------------------------------------------------------- lighting and time of day
function setTime(h, user) {
  state.tod = h;
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  $('todv').value = `${hh}:${String(mm).padStart(2, '0')}`;
  if (user) $('tod').value = h;
  const el = 62 * Math.sin(Math.PI * (h - 6) / 13.6);            // degrees above the horizon
  const az = (80 + (h - 6) * 15.5) * Math.PI / 180;                // from north, clockwise
  const e = el * Math.PI / 180;
  const dir = b2t(Math.sin(az) * Math.cos(e), Math.cos(az) * Math.cos(e), Math.sin(e));
  su.sunPosition.value.copy(dir);
  sun.position.copy(center).addScaledVector(dir, 40);
  const day = smooth(-4, 14, el);
  sun.intensity = 3.2 * smooth(-1, 10, el);
  sun.color.copy(kelvin(lerp(2200, 5600, smooth(0, 35, el))));
  hemi.intensity = 0.04 + 0.3 * day;
  scene.environmentIntensity = 0.12 + 0.3 * day;
  renderer.toneMappingExposure = lerp(1.05, 0.95, day);
  su.rayleigh.value = lerp(3, 1.2, day);
  if (state.lights === null) applyLights(el < 9);
}
function applyLights(on) {
  for (const r of roomLights) r.light.intensity = on ? r.base : 0;
  for (const m of emissive) m.emissiveIntensity = on ? m.userData.base : 0;
  $('lights').setAttribute('aria-pressed', on);
  lightsOn = on;
}
let lightsOn = false;

// ---------------------------------------------------------------- finishes
async function makeFinish(slot, key, tint) {
  const info = D.materials[key];
  const base = D.materials[D.slots[slot]];
  const rep = base.tile / info.tile;
  const m = new THREE.MeshPhysicalMaterial({ name: 'slot__' + slot, side: THREE.DoubleSide,
    roughness: info.rough ?? 0.5, metalness: info.metal ?? 0, clearcoat: info.coat || 0, clearcoatRoughness: 0.08,
    sheen: info.sheen || 0, sheenRoughness: 0.45 });
  const c = new THREE.Color(...(info.maps?.color ? [1, 1, 1] : info.color));
  if (tint) c.multiply(new THREE.Color(...tint));
  m.color.copy(c);
  if (info.sheen) m.sheenColor.copy(c).multiplyScalar(0.6);
  const jobs = [];
  if (info.maps?.color) jobs.push(texture(info.maps.color, true, rep).then(t => { m.map = t; if (info.sheen) m.sheenColorMap = t; }));
  if (info.maps?.normal) jobs.push(texture(info.maps.normal, false, rep).then(t => { m.normalMap = t; }));
  if (info.maps?.emit) {
    jobs.push(texture(info.maps.emit, true, rep).then(t => { m.emissiveMap = t; }));
    m.emissive.set(1, 1, 1); m.userData.base = (info.emit_strength || 1) * 0.45; m.emissiveIntensity = lightsOn ? m.userData.base : 0;
  }
  await Promise.all(jobs);
  return m;
}
async function setFinish(slot, idx) {
  const surf = SURF.find(s => s.slot === slot);
  const [key, , tint] = surf.opts[idx];
  const isDefault = key === D.slots[slot] && !tint;
  const m = isDefault ? slotDefault[slot] : await makeFinish(slot, key, tint);
  const old = slotMeshes[slot][0].material;
  for (const o of slotMeshes[slot]) o.material = m;
  const i = emissive.indexOf(old);
  if (i >= 0 && old !== slotDefault[slot]) emissive.splice(i, 1);
  if (m.emissiveMap && !emissive.includes(m)) emissive.push(m);
  if (old !== m && old !== slotDefault[slot]) old.dispose();
  if (isDefault) delete state.finish[slot]; else state.finish[slot] = idx;
}
let SURF = [];
function buildFinishes() {
  SURF = surfaces(D.slots);
  $('surf').innerHTML = SURF.map((s, i) => `<option value="${i}">${s.label}</option>`).join('');
  $('surf').onchange = drawSwatches;
  $('reset').onclick = async () => { for (const s of Object.keys(state.finish)) await setFinish(s, defaultIdx(SURF.find(x => x.slot === s))); drawSwatches(); };
  drawSwatches();
}
const defaultIdx = s => Math.max(0, s.opts.findIndex(o => o[0] === D.slots[s.slot] && !o[2]));
function drawSwatches() {
  const s = SURF[+$('surf').value];
  const cur = state.finish[s.slot] ?? defaultIdx(s);
  const box = $('sw');
  box.innerHTML = '';
  s.opts.forEach(([key, label, tint], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', i === cur);
    const sw = document.createElement('i');
    const span = document.createElement('span'); span.textContent = label;
    b.append(sw, span);
    const info = D.materials[key];
    if (info?.maps?.color) bitmap(info.maps.color).then(({ url }) => { sw.style.backgroundImage = `url(${url})`; });
    else if (info) sw.style.background = '#' + new THREE.Color(...info.color).convertLinearToSRGB().getHexString();
    if (tint) sw.style.backgroundBlendMode = 'multiply', sw.style.backgroundColor = '#' + new THREE.Color(...tint.map(v => Math.min(1, v))).getHexString();
    b.onclick = async () => { await setFinish(s.slot, i); drawSwatches(); };
    box.append(b);
  });
}

// ---------------------------------------------------------------- rooms, views and the tour
function buildRooms() {
  const nav = $('rooms');
  const items = [...D.views.map((v, i) => ({ label: v.name, i })), { label: 'Guest suite', room: 'bedroom_r' }, { label: 'Laundry', room: 'laundry' }];
  nav.innerHTML = '';
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = it.label;
    b.onclick = () => { stopTour(); goView(it); };
    nav.append(b);
  }
}
function roomView(room) {
  const r = D.rooms.find(x => x.id === room).rect;
  const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
  if (room === 'bedroom_r') return { cam: [9.3, 6.3, 1.55], look: [11.6, 8.6, 1.4] };
  if (room === 'laundry') return { cam: [10.95, 2.3, 1.55], look: [11.6, 0.6, 1.2] };
  return { cam: [cx, cy, 1.55], look: [cx + 1, cy, 1.55] };
}
function goView(it) {
  const v = it.room ? roomView(it.room) : D.views[it.i];
  if (state.mode === 'walk') flyTo(v.cam, v.look);
  else {
    const t = b2t(v.cam[0] * 0.5 + v.look[0] * 0.5, v.cam[1] * 0.5 + v.look[1] * 0.5, 0.8);
    flyOrbit(t, 9);
  }
}
let fly = null;
function flyTo(cam, look, dur = 1.1) {
  const yaw1 = Math.atan2(-(look[0] - cam[0]), (look[1] - cam[1])) ;
  fly = { t: 0, dur, x0: state.pos[0], y0: state.pos[1], x1: cam[0], y1: cam[1], yaw0: state.yaw, yaw1: nearAngle(state.yaw, yaw1),
    p0: state.pitch, p1: Math.atan2(look[2] - cam[2], Math.hypot(look[0] - cam[0], look[1] - cam[1])) };
}
const nearAngle = (a, b) => a + ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
let orbitFly = null;
function flyOrbit(target, dist) {
  const dir = camera.position.clone().sub(orbit.target).normalize();
  orbitFly = { t: 0, from: orbit.target.clone(), to: target, p0: camera.position.clone(), p1: target.clone().addScaledVector(dir, dist) };
}
function setPose(cam, look) {
  state.pos = [cam[0], cam[1]];
  state.yaw = Math.atan2(-(look[0] - cam[0]), (look[1] - cam[1]));
  state.pitch = 0;
}
let tour = null;
function startTour() {
  setMode('walk');
  tour = { i: 0, t: 0 };
  $('tour').setAttribute('aria-pressed', true);
}
function stopTour() { if (tour) { tour = null; $('tour').setAttribute('aria-pressed', false); } }
function stepTour(dt) {
  const v = D.views[tour.i];
  tour.t += dt / 7;
  const k = smooth(0, 1, tour.t);
  const p = [0, 1, 2].map(i => lerp(v.cam[i], v.cam2[i], k)), l = [0, 1, 2].map(i => lerp(v.look[i], v.look2[i], k));
  state.pos = [p[0], p[1]];
  state.yaw = Math.atan2(-(l[0] - p[0]), (l[1] - p[1]));
  state.pitch = Math.atan2(l[2] - p[2], Math.hypot(l[0] - p[0], l[1] - p[1])) * 0.5;
  if (tour.t >= 1) { tour.i = (tour.i + 1) % D.views.length; tour.t = 0; }
}

// ---------------------------------------------------------------- modes
function setMode(m, quiet) {
  state.mode = m;
  $('mWalk').setAttribute('aria-pressed', m === 'walk');
  $('mDoll').setAttribute('aria-pressed', m === 'doll');
  orbit.enabled = m === 'doll';
  renderer.clippingPlanes = m === 'doll' ? [cut] : [];
  camera.fov = m === 'walk' ? 70 : 45;
  camera.updateProjectionMatrix();
  $('cross').classList.toggle('hide', m !== 'walk');
  $('joy').classList.toggle('on', m === 'walk');
  if (m === 'doll') {
    stopTour();
    camera.position.copy(b2t(15.5, -9.5, 15)); orbit.target.copy(center); orbit.update();
  } else {
    if (!quiet && !hintSeen) { $('hint').classList.remove('hide'); }
  }
}
let hintSeen = false;
$('hintok').onclick = () => { $('hint').classList.add('hide'); hintSeen = true; canvas.focus(); };
$('mWalk').onclick = () => setMode('walk');
$('mDoll').onclick = () => setMode('doll');
$('tod').oninput = e => setTime(+e.target.value);
$('lights').onclick = () => { state.lights = !lightsOn; applyLights(state.lights); };
$('tour').onclick = () => tour ? stopTour() : startTour();

function restore(d) {
  if (d.tod != null) $('tod').value = d.tod;
  setTime(+$('tod').value);
  if (d.lights != null) { state.lights = d.lights; applyLights(d.lights); }
  if (d.finish) for (const [s, i] of Object.entries(d.finish)) if (slotMeshes[s]) setFinish(s, i);
  if (d.doors) for (const [id, t] of d.doors) { const x = doors.find(q => q.id === id); if (x) x.target = x.cur = t; }
  if (d.mode === 'walk' && d.pos) { state.pos = d.pos; state.yaw = d.yaw; state.pitch = d.pitch; hintSeen = true; setMode('walk', true); }
}

// ---------------------------------------------------------------- input
const keys = new Set();
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('select,input')) return;
  keys.add(e.code);
  if (e.code === 'KeyE' && state.mode === 'walk') { const d = nearestDoor(...state.pos); if (d) toggleDoor(d); }
  if (/^(Key[WASD]|Arrow)/.test(e.code)) { stopTour(); if (state.mode === 'walk') e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

let drag = null;
const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', e => {
  drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
  if (state.mode === 'walk') canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.moved += Math.abs(dx) + Math.abs(dy);
  drag.x = e.clientX; drag.y = e.clientY;
  if (state.mode === 'walk') {
    stopTour();
    const s = coarse ? 0.006 : 0.0042;
    state.yaw += dx * s; state.pitch = clamp(state.pitch - dy * s, -1.2, 1.2);
  }
});
canvas.addEventListener('pointerup', e => {
  if (drag && drag.moved < 6) clickAt(e.clientX, e.clientY);
  drag = null;
});
function clickAt(x, y) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const hits = ray.intersectObjects(doors.flatMap(d => d.meshes), false);
  if (hits.length && hits[0].distance < (state.mode === 'walk' ? 4 : 60)) toggleDoor(hits[0].object.userData.door);
}

// touch joystick
const joy = $('joy'), knob = joy.firstElementChild;
let joyV = [0, 0], joyId = null;
joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); stopTour(); });
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
const joyEnd = () => { joyId = null; joyV = [0, 0]; knob.style.transform = ''; };
joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
function joyMove(e) {
  const r = joy.getBoundingClientRect();
  let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  joyV = [dx, -dy];
  knob.style.transform = `translate(${dx * 35}px,${dy * 35}px)`;
}

// ---------------------------------------------------------------- minimap
const MAP = { x0: -1, y0: -3.5, w: 14.5, h: 13.5 };
const mapc = $('mapc'), mctx = mapc.getContext('2d');
let mapBase;
const m2c = (x, y) => [(x - MAP.x0) / MAP.w * mapc.width, mapc.height - (y - MAP.y0) / MAP.h * mapc.height];
const c2m = (cx, cy) => [MAP.x0 + cx / mapc.width * MAP.w, MAP.y0 + (mapc.height - cy) / mapc.height * MAP.h];
function buildMap() {
  const c = document.createElement('canvas'); c.width = mapc.width; c.height = mapc.height;
  const g = c.getContext('2d');
  g.fillStyle = '#2b3a2a'; g.fillRect(0, 0, c.width, c.height);
  for (const r of D.rooms) { const [a, b] = m2c(r.rect[0], r.rect[3]), [cx, cy] = m2c(r.rect[2], r.rect[1]); g.fillStyle = '#efe9e1'; g.fillRect(a, b, cx - a, cy - b); }
  g.fillStyle = 'rgba(30,26,26,.85)';
  const img = g.getImageData(0, 0, c.width, c.height);
  for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) {
    const [x, y] = c2m(px + 0.5, py + 0.5);
    if (blockedGrid(x, y) && x > 0 && x < 12.6 && y > 0 && y < 9.5) { const k = (py * c.width + px) * 4; img.data[k] = 60; img.data[k + 1] = 52; img.data[k + 2] = 50; }
  }
  g.putImageData(img, 0, 0);
  g.font = '600 15px Jost, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#7a2333';
  for (const r of D.rooms) {
    const [x, y] = m2c((r.rect[0] + r.rect[2]) / 2, (r.rect[1] + r.rect[3]) / 2);
    const short = { 'Principal suite': 'Principal', 'Guest suite': 'Guest', 'Verde Alpi bath': 'Bath', 'Nero Marquina bath': 'Bath', 'Living room': 'Living' }[r.label] || r.label;
    g.fillText(short, x, y + 5);
  }
  mapBase = c;
}
function drawMap() {
  mctx.drawImage(mapBase, 0, 0);
  let x, y, yaw;
  if (state.mode === 'walk') { [x, y] = state.pos; yaw = state.yaw; }
  else { x = camera.position.x; y = -camera.position.z; const d = orbit.target.clone().sub(camera.position); yaw = Math.atan2(d.x, -d.z) * -1; }
  const [cx, cy] = m2c(x, y);
  const fx = -Math.sin(yaw), fy = Math.cos(yaw);
  mctx.fillStyle = 'rgba(122,35,51,.25)';
  mctx.beginPath(); mctx.moveTo(cx, cy);
  for (const s of [-0.6, 0.6]) { const a = Math.atan2(fy, fx) + s; mctx.lineTo(cx + Math.cos(a) * 46, cy - Math.sin(a) * 46); }
  mctx.fill();
  mctx.fillStyle = '#7a2333'; mctx.beginPath(); mctx.arc(cx, cy, 7, 0, 7); mctx.fill();
  mctx.strokeStyle = '#fff'; mctx.lineWidth = 2; mctx.stroke();
}
mapc.addEventListener('click', e => {
  const r = mapc.getBoundingClientRect();
  const [x, y] = c2m((e.clientX - r.left) / r.width * mapc.width, (e.clientY - r.top) / r.height * mapc.height);
  stopTour();
  if (state.mode === 'walk') { if (!blocked(x, y)) flyTo([x, y, 1.55], [x - Math.sin(state.yaw), y + Math.cos(state.yaw), 1.55]); else toast('That spot is taken by a wall or furniture'); }
  else flyOrbit(b2t(x, y, 0.8), 9);
});

// ---------------------------------------------------------------- HUD
let toastT;
function toast(s) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 1600); }
function whereAmI(x, y) {
  const r = D.rooms.find(r => x >= r.rect[0] - 0.06 && x <= r.rect[2] + 0.06 && y >= r.rect[1] - 0.06 && y <= r.rect[3] + 0.06);
  if (r) return r.label;
  if (x > 6.5 && x < 10.5 && y > -1.5 && y < 2.7) return 'Porch';
  return 'Garden';
}

// ---------------------------------------------------------------- frame loop
let last = performance.now(), eyeZ = null, whereTxt = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const d of doors) {
    if (Math.abs(d.cur - d.target) > 0.01) {
      d.cur += clamp(d.target - d.cur, -160 * dt, 160 * dt);
      d.pivotObj.rotation.set(0, d.cur * Math.PI / 180, 0);
    }
  }
  if (state.mode === 'walk') {
    if (tour) stepTour(dt);
    else if (fly) {
      fly.t += dt / fly.dur; const k = smooth(0, 1, fly.t);
      state.pos = [lerp(fly.x0, fly.x1, k), lerp(fly.y0, fly.y1, k)];
      state.yaw = lerp(fly.yaw0, fly.yaw1, k); state.pitch = lerp(fly.p0, fly.p1 * 0.5, k);
      if (fly.t >= 1) fly = null;
    } else {
      let f = 0, s = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('KeyA')) s -= 1;
      if (keys.has('KeyD')) s += 1;
      if (keys.has('ArrowLeft')) state.yaw += 1.8 * dt;
      if (keys.has('ArrowRight')) state.yaw -= 1.8 * dt;
      f += joyV[1]; s += joyV[0];
      if (f || s) {
        const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.2 : 1.5) * dt;
        const fx = -Math.sin(state.yaw), fy = Math.cos(state.yaw), rx = fy, ry = -fx;
        const l = Math.max(1, Math.hypot(f, s));
        const dx = (fx * f + rx * s) / l * sp, dy = (fy * f + ry * s) / l * sp;
        const [x, y] = state.pos;
        const stuck = blocked(x, y);
        const ok = (a, b) => stuck || !blocked(a, b);
        if (ok(x + dx, y + dy)) state.pos = [x + dx, y + dy];
        else if (ok(x + dx, y)) state.pos = [x + dx, y];
        else if (ok(x, y + dy)) state.pos = [x, y + dy];
        state.pos[0] = clamp(state.pos[0], -3.8, 16.3); state.pos[1] = clamp(state.pos[1], -4.8, 12.8);
      }
    }
    const target = floorZ(...state.pos) + D.eye;
    eyeZ = eyeZ == null ? target : lerp(eyeZ, target, Math.min(1, dt * 8));
    camera.position.copy(b2t(state.pos[0], state.pos[1], eyeZ));
    camera.rotation.set(state.pitch, state.yaw, 0);
  } else {
    if (orbitFly) {
      orbitFly.t += dt / 1.0; const k = smooth(0, 1, orbitFly.t);
      orbit.target.lerpVectors(orbitFly.from, orbitFly.to, k);
      camera.position.lerpVectors(orbitFly.p0, orbitFly.p1, k);
      if (orbitFly.t >= 1) orbitFly = null;
    }
    orbit.update();
  }
  const w = state.mode === 'walk' ? whereAmI(...state.pos) : 'Dollhouse view, drag to orbit, scroll to zoom';
  if (w !== whereTxt) { $('where').textContent = w; whereTxt = w; }
  composer.render();
  drawMap();
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// mobile: tapping the panel heading folds the finishes panel
$('fin').querySelector('h2').addEventListener('click', e => { if (e.target.id !== 'reset' && innerWidth <= 760) $('fin').classList.toggle('collapsed'); });
if (innerWidth <= 760) $('fin').classList.add('collapsed');

window.houseViewer = { state, setMode, setTime, setFinish, goView, doors, toggleDoor, applyLights, renderer };
load().catch(err => { console.error(err); ptxt.textContent = 'The house could not load: ' + err.message; });
}
