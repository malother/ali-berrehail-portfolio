/* =========================================================
   "Digital Roman Empire" — scroll-driven 3D scene.
   A holographic temple at the end of a colonnade avenue,
   with a trade-network globe rising above it.
   Everything is generated geometry: no images, no models.
   ========================================================= */

const canvas = document.getElementById("scene");
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

let running = true;

async function init() {
  if (!canvas || !hasWebGL()) return; // CSS fallback background stays visible
  const THREE = await import("../vendor/three.module.min.js");

  const isSmall = () => window.innerWidth < 760;
  const lowPower = isSmall() || (navigator.hardwareConcurrency || 8) <= 4;

  /* ---------- Renderer, scene, camera ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: false, powerPreference: lowPower ? "low-power" : "high-performance", precision: lowPower ? "mediump" : "highp" });
  } catch (e) { return; } // keep the CSS fallback
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.6));
  // If the phone's GPU drops the context, hide the canvas and show the CSS background again.
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; root.classList.remove("scene-ready"); }, false);
  renderer.setClearColor(0x050a16, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050a16, 0.02);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 220);

  /* ---------- Light ---------- */
  scene.add(new THREE.HemisphereLight(0x9fb2e6, 0x0a1430, 1.0));
  const sun = new THREE.DirectionalLight(0xffe2a8, 1.9);
  sun.position.set(-14, 22, 18);
  scene.add(sun);
  const coreLight = new THREE.PointLight(0xd4af6a, 40, 30, 1.6);
  coreLight.position.set(0, 4.5, 0);
  scene.add(coreLight);

  /* ---------- Materials ---------- */
  const GOLD = 0xd4af6a;
  const stone = new THREE.MeshStandardMaterial({ color: 0x2a3d78, metalness: 0.3, roughness: 0.55 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x17244a, metalness: 0.25, roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.28, emissive: 0x3b2a08, emissiveIntensity: 0.6 });
  const edgeMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.8, fog: true });
  const edgeSoft = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.38, fog: true });

  const edgeCache = new Map();
  function withEdges(geo, mat, lineMat = edgeMat, threshold = 20) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    let eg = edgeCache.get(geo);
    if (!eg) { eg = new THREE.EdgesGeometry(geo, threshold); edgeCache.set(geo, eg); }
    g.add(new THREE.LineSegments(eg, lineMat));
    return g;
  }

  /* ---------- Column factory (shared geometry) ---------- */
  const COL_H = 6;
  const geo = {
    plinth: new THREE.BoxGeometry(1.15, 0.28, 1.15),
    torus: new THREE.CylinderGeometry(0.52, 0.56, 0.18, 24),
    shaft: new THREE.CylinderGeometry(0.38, 0.44, COL_H - 0.9, 20, 1),
    echinus: new THREE.CylinderGeometry(0.58, 0.4, 0.22, 24),
    abacus: new THREE.BoxGeometry(1.2, 0.2, 1.2),
  };
  function makeColumn() {
    const c = new THREE.Group();
    const parts = [
      [geo.plinth, 0.14, stone], [geo.torus, 0.37, stone],
      [geo.shaft, 0.46 + (COL_H - 0.9) / 2, stone],
      [geo.echinus, COL_H - 0.33, stone], [geo.abacus, COL_H - 0.12, stone],
    ];
    for (const [g, y, m] of parts) {
      const p = withEdges(g, m, g === geo.shaft ? edgeSoft : edgeMat, g === geo.shaft ? 1 : 20);
      p.position.y = y;
      c.add(p);
    }
    return c;
  }

  /* ---------- Temple ---------- */
  const temple = new THREE.Group();
  scene.add(temple);
  const steps = [[15, 8.8], [14.2, 8], [13.4, 7.2]];
  let y = 0;
  steps.forEach(([w, d]) => {
    const s = withEdges(new THREE.BoxGeometry(w, 0.36, d), stoneDark);
    s.position.y = y + 0.18; y += 0.36; temple.add(s);
  });
  const base = y;
  const templeCols = [];
  const xs = [-5.4, -3.24, -1.08, 1.08, 3.24, 5.4];
  for (const z of [2.8, -2.8]) for (const x of xs) { const c = makeColumn(); c.position.set(x, base, z); temple.add(c); templeCols.push(c); }
  for (const z of [0.93, -0.93]) for (const x of [-5.4, 5.4]) { const c = makeColumn(); c.position.set(x, base, z); temple.add(c); templeCols.push(c); }
  const entab = withEdges(new THREE.BoxGeometry(12.9, 0.95, 7.0), stoneDark);
  entab.position.y = base + COL_H + 0.475; temple.add(entab);
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(12.95, 0.08, 7.05), goldMat);
  frieze.position.y = base + COL_H + 0.62; temple.add(frieze);
  const tri = new THREE.Shape();
  tri.moveTo(-6.6, 0); tri.lineTo(6.6, 0); tri.lineTo(0, 2.3); tri.lineTo(-6.6, 0);
  const pedGeo = new THREE.ExtrudeGeometry(tri, { depth: 7.0, bevelEnabled: false });
  pedGeo.translate(0, 0, -3.5);
  const pediment = withEdges(pedGeo, stoneDark);
  pediment.position.y = base + COL_H + 0.95; temple.add(pediment);

  // the "digital core" glowing inside the cella
  const core = new THREE.Group();
  const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), goldMat);
  const coreWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.7, 0)), new THREE.LineBasicMaterial({ color: 0xf1d9a3, transparent: true, opacity: 0.5 }));
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.025, 8, 80), goldMat);
  coreRing.rotation.x = Math.PI / 2;
  core.add(coreGem, coreWire, coreRing);
  core.position.y = base + 3.2;
  temple.add(core);

  /* ---------- Colonnade avenue ---------- */
  const avenue = new THREE.Group();
  scene.add(avenue);
  const avenueCols = [];
  const stepZ = lowPower ? 9 : 6;
  for (let z = 10; z <= 50; z += stepZ) {
    for (const x of [-6.5, 6.5]) {
      const c = makeColumn(); c.position.set(x, 0, z); c.userData.z = z;
      avenue.add(c); avenueCols.push(c);
    }
  }
  // gold processional lines on the floor
  const pathGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3, 0.01, 70), new THREE.Vector3(-3, 0.01, 4.5),
    new THREE.Vector3(3, 0.01, 70), new THREE.Vector3(3, 0.01, 4.5),
  ]);
  avenue.add(new THREE.LineSegments(pathGeo, new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.6 })));

  /* ---------- Floor grid ---------- */
  const grid = new THREE.GridHelper(240, 120, GOLD, GOLD);
  grid.material.transparent = true; grid.material.opacity = 0.09; grid.material.fog = true;
  scene.add(grid);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x060c1c, metalness: 0.6, roughness: 0.5 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01;
  scene.add(floor);

  /* ---------- Trade-network globe ---------- */
  const globe = new THREE.Group();
  globe.position.set(0, 17, 0);
  scene.add(globe);
  const R = 4.2;
  const sphere = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R, 2)), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.22 }));
  globe.add(sphere);
  const laurel = new THREE.Mesh(new THREE.TorusGeometry(R * 1.35, 0.03, 8, 120), goldMat);
  laurel.rotation.x = Math.PI / 2.2; globe.add(laurel);
  const laurel2 = new THREE.Mesh(new THREE.TorusGeometry(R * 1.6, 0.015, 6, 120), goldMat);
  laurel2.rotation.set(Math.PI / 1.8, 0.4, 0); globe.add(laurel2);

  const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const onSphere = () => {
    const u = rand() * 2 - 1, t = rand() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    return new THREE.Vector3(r * Math.cos(t), u, r * Math.sin(t)).multiplyScalar(R);
  };
  const hubs = Array.from({ length: 14 }, onSphere);
  const hubGeo = new THREE.SphereGeometry(0.12, 10, 10);
  hubs.forEach((h) => { const m = new THREE.Mesh(hubGeo, goldMat); m.position.copy(h); globe.add(m); });
  const arcs = [];
  const arcMat = new THREE.LineBasicMaterial({ color: 0xf1d9a3, transparent: true, opacity: 0.85 });
  for (let i = 0; i < hubs.length; i++) {
    const a = hubs[i], b = hubs[(i * 5 + 3) % hubs.length];
    const mid = a.clone().add(b).normalize().multiplyScalar(R * 1.45);
    const pts = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(48);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(g, arcMat);
    line.userData = { n: pts.length, offset: rand() };
    globe.add(line); arcs.push(line);
  }

  /* ---------- Rising data particles ---------- */
  const COUNT = lowPower ? 260 : 700;
  const pPos = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pPos[i * 3] = (rand() - 0.5) * 70;
    pPos[i * 3 + 1] = rand() * 30;
    pPos[i * 3 + 2] = (rand() - 0.5) * 90 + 15;
    speeds[i] = 0.4 + rand() * 1.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xf1d9a3, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false }));
  scene.add(particles);

  /* ---------- Camera path driven by scroll ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const camPath = new THREE.CatmullRomCurve3([
    V(0, 3.2, 60), V(0, 2.6, 32), V(3.5, 4.2, 15), V(20, 9, 13),
    V(13, 14, -18), V(-13, 21, -6), V(0, 27, 32),
  ], false, "centripetal");
  const lookPath = new THREE.CatmullRomCurve3([
    V(0, 4.5, 0), V(0, 5, 0), V(0, 5.2, 0), V(0, 5.5, 0),
    V(0, 8, 0), V(0, 15, 0), V(0, 13, 0),
  ], false, "centripetal");

  let target = 0, current = 0;
  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  };
  readScroll();
  current = target;

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 62 : 50;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", () => { resize(); readScroll(); if (reduceMotion) frame(performance.now()); });
  window.addEventListener("scroll", readScroll, { passive: true });

  /* ---------- Intro: columns rise from the ground ---------- */
  const start = performance.now();
  const allCols = [...avenueCols, ...templeCols];
  allCols.forEach((c, i) => { c.userData.baseY = c.position.y; c.userData.delay = c.userData.z ? (50 - c.userData.z) * 16 : 500 + i * 30; });

  const camPos = new THREE.Vector3(), lookAt = new THREE.Vector3();
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running && !reduceMotion) requestAnimationFrame(loop);
  });

  function frame(now) {
    const t = (now - start) / 1000;
    current += (target - current) * (reduceMotion ? 1 : 0.06);
    const p = current;

    // camera along the imperial route
    camPath.getPoint(p, camPos);
    lookPath.getPoint(p, lookAt);
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    camPos.x += pointer.sx * 2.2; camPos.y -= pointer.sy * 1.2;
    camera.position.copy(camPos);
    camera.lookAt(lookAt);

    // on wide screens keep the temple to the right of the hero text, then centre it
    const w = window.innerWidth, h = window.innerHeight;
    const shift = w > 900 ? (1 - smooth(0.02, 0.2, p)) * -0.2 : 0;
    if (shift !== 0) camera.setViewOffset(w, h, shift * w, 0, w, h); else camera.clearViewOffset();

    // intro rise
    for (const c of allCols) {
      const k = reduceMotion ? 1 : smooth(0, 1, (now - start - c.userData.delay) / 1100);
      c.position.y = c.userData.baseY - (1 - k) * (COL_H + 1);
    }

    // scroll-linked transforms
    temple.rotation.y = (p - 0.3) * 0.25;
    core.rotation.y = t * (0.5 + p * 2);
    coreWire.rotation.x = t * 0.3;
    coreGem.scale.setScalar(1 + Math.sin(t * 2) * 0.06);
    coreLight.intensity = 30 + Math.sin(t * 2) * 8 + p * 30;

    const g = smooth(0.42, 0.78, p);
    globe.scale.setScalar(0.35 + g * 0.85);
    globe.position.y = 12 + g * 5;
    globe.rotation.y = t * 0.12 + p * 3;
    laurel.rotation.z = t * 0.2;
    laurel2.rotation.z = -t * 0.14;
    sphere.material.opacity = 0.08 + g * 0.22;
    arcs.forEach((a) => {
      const k = ((t * 0.35 + a.userData.offset) % 1.4) / 1.4;
      a.geometry.setDrawRange(0, Math.max(2, Math.floor(a.userData.n * Math.min(1, k * 1.6))));
    });
    arcMat.opacity = 0.2 + g * 0.7;


    // rising particles
    if (!reduceMotion) {
      const pos = pGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3 + 1] += speeds[i] * 0.016;
        if (pos[i * 3 + 1] > 30) pos[i * 3 + 1] = 0;
      }
      pGeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) return;
    frame(now);
    requestAnimationFrame(loop);
  }

  frame(performance.now());
  root.classList.add("scene-ready");
  if (reduceMotion) {
    window.addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });
  } else {
    requestAnimationFrame(loop);
  }
}

// Load the 3D layer after the content is interactive, so text paints first.
const kick = () => init().catch((err) => console.warn("3D scene disabled:", err));
if ("requestIdleCallback" in window) requestIdleCallback(kick, { timeout: 1200 });
else setTimeout(kick, 200);
