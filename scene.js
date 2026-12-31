/* Garden portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* The world: light, water, hills, the tree, the letters, the camera and what the pointer does.
   garden.js tells it where to go. */
window.makeGarden = ({ canvas, name, items, still, onPick, onRake, onSlow, quality }) => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2 && !renderer.getContext()) throw new Error('no WebGL 2');
  const touch = matchMedia('(pointer: coarse)').matches;
  let level = quality ?? (touch ? 1 : 2);                 // 2 everything, 1 lighter, 0 lightest
  renderer.toneMapping = T.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .1, 400), random = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261229);
  scene.fog = new T.Fog('#fff', 42, 130);

  // ---- Moods: each colour set by day, and by night ----------------------------------------
  const MOODS = {
    dawn: { day: { top: '#5B8FE0', low: '#FFC4CB', glow: '#FFB36B', sand: '#E9E1EC', letters: '#2433A0', leaf: '#E2472B', leaf2: '#F79A45', hill: '#8F8CC4', water: '#7FA6CF' }, night: { top: '#0A1138', low: '#3A4C9C', glow: '#7F92E0', sand: '#8791CB', letters: '#26348C', leaf: '#B53C36', leaf2: '#C9663E', hill: '#1C2766', water: '#16205A' } },
    moss: { day: { top: '#6DB6A6', low: '#F8E9A6', glow: '#FFDA72', sand: '#E2DDBE', letters: '#1C5240', leaf: '#F0A52C', leaf2: '#F8D257', hill: '#5F9C8C', water: '#7DBBA9' }, night: { top: '#06201F', low: '#2B6A60', glow: '#6FC3A8', sand: '#7FA595', letters: '#1C5A49', leaf: '#A9782A', leaf2: '#C79C3E', hill: '#12413D', water: '#0E3433' } },
    rose: { day: { top: '#A986CC', low: '#FFC3B8', glow: '#FF9E9E', sand: '#EFCFD2', letters: '#7A1547', leaf: '#F7B8C9', leaf2: '#FFF1EE', hill: '#A078AE', water: '#B595C8' }, night: { top: '#1B0A2E', low: '#6B3A72', glow: '#D87FB0', sand: '#A585B0', letters: '#7E1C50', leaf: '#C27F9C', leaf2: '#D9B4C4', hill: '#3A1C4E', water: '#2C1542' } },
  };
  const now = {}, want = {}; let night = 0, wantNight = 0, moodLeft = 0, envIn = 0;
  for (const k in MOODS.dawn.day) { now[k] = new T.Color(MOODS.dawn.day[k]); want[k] = now[k].clone(); }

  // ---- Sky, water and hills -----------------------------------------------------------------
  const sunAt = V(-.66, .4, -.46).normalize(), sunSeen = V(-.27, .088, -1).normalize();   // the light comes from higher than the sun looks, so shadows stay short enough to read
  const skyMaterial = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { top: { value: now.top }, low: { value: now.low }, glow: { value: now.glow }, sun: { value: sunSeen }, night: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position.z = gl_Position.w * .9999; }',
    fragmentShader: `varying vec3 d; uniform vec3 top, low, glow, sun; uniform float night, time;
      float r3(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(d); float up = max(n.y, 0.), s = max(dot(n, sun), 0.);
        vec3 c = mix(low, top, pow(smoothstep(0., .42, up), .8));
        c += glow * (pow(s, 5.) * .34 + pow(s, 48.) * .5) * (1. - night * .55);
        c += mix(vec3(6., 4.6, 3.2), vec3(1.5, 1.6, 1.9), night) * smoothstep(mix(.9985, .9994, night), mix(.9988, .9996, night), s);
        float band = sin(n.x * 5. + n.y * 26. + sin(n.x * 9. + time * .03) * 1.4) * .5 + .5; c += low * band * .1 * smoothstep(.02, .16, up) * smoothstep(.55, .2, up);
        vec3 cell = floor(n * 170.); float star = r3(cell); vec3 f = fract(n * 170.) - .5;
        c += night * step(.9965, star) * smoothstep(.4, .0, length(f)) * smoothstep(.05, .35, up) * (.6 + .4 * sin(time * 2. + star * 9000.)) * 1.4;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new T.Mesh(new T.SphereGeometry(150, 48, 32), skyMaterial); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  const envScene = new T.Scene(), envSky = new T.Mesh(new T.SphereGeometry(50, 48, 32), skyMaterial); envScene.add(envSky);
  const envFloor = new T.Mesh(new T.CircleGeometry(49, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial()); envFloor.position.y = -3; envScene.add(envFloor);
  const pmrem = new T.PMREMGenerator(renderer); let env = null;
  function light() { envFloor.material.color.copy(now.sand).multiplyScalar(.8 - night * .4); const next = pmrem.fromScene(envScene, .02); scene.environment = next.texture; env?.dispose(); env = next; }

  const water = new T.Mesh(new T.CircleGeometry(140, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .16, metalness: .35 })); water.position.y = -.75;
  const clock = { value: 0 };
  water.material.onBeforeCompile = s => {
    s.uniforms.time = clock;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; uniform float time;').replace('#include <normal_fragment_maps>', `
      float far = 1. / (1. + length(vViewPosition) * .05); vec2 w = vec2(0.);
      w += vec2(.8, .6) * cos(dot(vXZ, vec2(.8, .6)) * 1.7 + time * 1.1) + vec2(-.5, .86) * cos(dot(vXZ, vec2(-.5, .86)) * 2.9 + time * 1.5) * .7 + vec2(.1, 1.) * cos(dot(vXZ, vec2(.1, 1.)) * 4.7 - time * 1.9) * .5;
      normal = normalize((viewMatrix * vec4(-w.x * .045 * far, 1., -w.y * .045 * far, 0.)).xyz);`);
  };
  scene.add(water);
  const hills = [0, 1, 2].map(k => {
    const n = 220, p = [], ix = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.1 - 2.4 * i / n) + .6, r = 62 + k * 20, h = (k + 1.1) * (3.4 + 2.3 * Math.sin(a * 5 + k * 2) + 1.4 * Math.sin(a * 11 + k) + .7 * Math.sin(a * 23 + k * 4)) * .42; p.push(Math.cos(a) * r, -1, -Math.sin(a) * r, Math.cos(a) * r, Math.max(.2, h), -Math.sin(a) * r); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false })); scene.add(m); return m;
  });

  const sun = new T.DirectionalLight('#FFE0BC', 3.4), fill = new T.HemisphereLight('#CFE0FF', '#E8B89C', .7), front = new T.DirectionalLight('#FFF', .55);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(level ? 2048 : 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); front.position.set(4, 7, 16); scene.add(sun, sun.target, fill, front);

  // ---- Sand and its frame --------------------------------------------------------------------
  const sand = makeSand(renderer, level ? 2048 : 1024); sand.uniforms.toSun.value.set(sunAt.x, sunAt.z).normalize(); scene.add(sand.mesh);
  const wood = new T.MeshPhysicalMaterial({ color: '#3B1F1E', roughness: .4, clearcoat: .5 }), frame = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), wood); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });

  // ---- The tree -------------------------------------------------------------------------------
  const tree = new T.Group(), bark = new T.MeshStandardMaterial({ color: '#4A2F33', roughness: .9 }), tips = [];
  (function branch(from, dir, len, r, depth) {
    const mid = from.clone().addScaledVector(dir, len * .5).add(V((random() - .5) * len * .3, 0, (random() - .5) * len * .3)), to = from.clone().addScaledVector(dir, len);
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([from, mid, to]), 10, r, 9), bark), p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 10) / 10, c = new T.CatmullRomCurve3([from, mid, to]).getPoint(ring), k = 1 - ring * .34; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); }
    m.geometry.computeVertexNormals(); m.castShadow = true; tree.add(m);
    if (depth >= 2) tips.push(to); if (depth === 4) return;
    const n = depth ? 2 + (random() > .55) : 4; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + random() * 1.4, out = .75 + random() * .35; branch(to, dir.clone().multiplyScalar(.75).add(V(Math.cos(a) * out, .16 + random() * .3, Math.sin(a) * out)).normalize(), len * (.62 + random() * .14), r * .64, depth + 1); }
  })(V(), V(.16, 1, .06).normalize(), 2.5, .4, 0);
  const wind = s => { s.uniforms.time = clock; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 q = instanceMatrix[3].xyz; float a = sin(time * 1.6 + q.x * 1.3 + q.z) * .5; transformed.xy += vec2(a, cos(time * 2.1 + q.y * 2.)) * .05; transformed.z += a * position.y; }'); };
  const leafShape = new T.BufferGeometry(); leafShape.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -.1, .13, .03, 0, .3, 0, .1, .13, .03], 3)); leafShape.setAttribute('normal', new T.Float32BufferAttribute([0, .6, .8, -.4, .6, .7, 0, .6, .8, .4, .6, .7], 3)); leafShape.setIndex([0, 2, 1, 0, 3, 2]);
  const leaves = new T.InstancedMesh(leafShape, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .7 }), level ? 7000 : 3000), leafMix = []; leaves.material.onBeforeCompile = wind; leaves.castShadow = true;
  { const o = new T.Object3D(); for (let i = 0; i < leaves.count; i++) { const c = tips[i % tips.length], u = random() * 2 - 1, a = random() * 6.283, r = Math.cbrt(random()) * 1.02, s = Math.sqrt(1 - u * u); o.position.set(c.x + r * s * Math.cos(a) * 1.15, c.y + r * u * .62 + .1, c.z + r * s * Math.sin(a) * 1.15); o.rotation.set(random() * 6.3, random() * 6.3, random() * 6.3); o.scale.setScalar(.75 + random() * .75); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); leafMix.push(random()); leaves.setColorAt(i, now.leaf); } }
  const moss = new T.MeshStandardMaterial({ color: '#5C8248', roughness: 1 }), island = new T.Mesh(new T.SphereGeometry(2.3, 48, 20, 0, 6.3, 0, 1.57), moss); island.scale.set(1, .2, .82); island.receiveShadow = true;
  const rocks = [[1.9, .3, .62, 1], [2.5, .9, .36, 5], [-2, .7, .5, 8]].map(([x, z, r, s]) => { const m = new T.Mesh(SCULPTURES.pebble(r, .72, s), new T.MeshStandardMaterial({ color: '#7C7F95', roughness: .8 })); m.position.set(x, r * .4, z); m.castShadow = m.receiveShadow = true; return m; });
  tree.add(leaves, island, ...rocks); scene.add(tree);

  // Leaves on the wind, and fireflies after dark
  const drift = new T.InstancedMesh(leafShape, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .7 }), 110), seeds = new Float32Array(110 * 4).map(() => random()); drift.frustumCulled = false; drift.geometry = leafShape.clone(); drift.geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4));
  for (let i = 0; i < 110; i++) drift.setMatrixAt(i, new T.Matrix4());
  drift.material.onBeforeCompile = s => { s.uniforms.time = clock; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float time; attribute vec4 seed;
    mat3 spin(vec3 a){ vec3 c = cos(a), s = sin(a); return mat3(c.y*c.z, s.x*s.y*c.z-c.x*s.z, c.x*s.y*c.z+s.x*s.z, c.y*s.z, s.x*s.y*s.z+c.x*c.z, c.x*s.y*s.z-s.x*c.z, -s.y, s.x*c.y, c.x*c.y); }`)
    .replace('#include <begin_vertex>', `float life = fract(seed.x + time * (.018 + seed.y * .014)); vec3 transformed = spin(vec3(time * (1. + seed.z), time * .8 + seed.w * 6., seed.y * 6.)) * position * smoothstep(0., .05, life) * smoothstep(1., .97, life);
      transformed += vec3(mix(17., -21., life) + sin(time + seed.z * 20.) * .6, mix(6.5 + seed.y * 3., .05, pow(life, .8)) + sin(time * 1.4 + seed.w * 9.) * .3, (seed.w - .5) * 20. - 8. + life * 4.);\n      transformed = mix(transformed, vec3(0., -9., 0.), step(distance(transformed, cameraPosition), 5.));`); };
  scene.add(drift);
  const flies = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: clock, night: { value: 0 }, dpr: { value: 1 } },
    vertexShader: 'uniform float time, dpr; attribute vec4 seed; varying float on; void main(){ vec3 p = vec3((seed.x - .5) * 34., .4 + seed.y * 3.4, (seed.z - .5) * 28. - 2.); p += vec3(sin(time * .4 + seed.w * 40.), sin(time * .7 + seed.x * 30.) * .4, cos(time * .35 + seed.y * 50.)) * 1.3; on = pow(.5 + .5 * sin(time * (1. + seed.w) + seed.z * 60.), 3.); vec4 v = modelViewMatrix * vec4(p, 1.); gl_PointSize = dpr * 120. / -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform float night; varying float on; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1.6, 1.25, .5) * on * night * smoothstep(.5, 0., r) * smoothstep(.5, .0, r), 1.); }' }));
  flies.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(270), 3)); flies.geometry.setAttribute('seed', new T.Float32BufferAttribute(new Float32Array(360).map(() => random()), 4)); flies.frustumCulled = false; scene.add(flies);

  // ---- The name ---------------------------------------------------------------------------------
  const font = new T.Font(LETTERS), rows = name.map(r => r.trim().toLocaleUpperCase()).filter(Boolean), letters = [], nameGroup = new T.Group(); scene.add(nameGroup);
  const paint = new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .9, clearcoatRoughness: .15, emissive: '#FF9A3C', emissiveIntensity: 0 }), stature = { value: 1 };
  // After dark the letters are lit from the sand upwards
  paint.onBeforeCompile = s => { s.uniforms.stature = stature; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp; uniform float stature;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= pow(clamp(1. - vUp / stature, 0., 1.), 2.2);'); };
  const wide = c => (LETTERS.glyphs[c] || LETTERS.glyphs['?']).ha / LETTERS.resolution + .035, rowWidth = r => [...r].reduce((w, c) => w + wide(c), 0);
  let nameWidth = 1, letterSize = 1;
  function setName(tall) {
    for (const l of letters) l.mesh.geometry.dispose(); letters.length = 0; nameGroup.clear();
    const longest = Math.max(...rows.map(rowWidth), 1); letterSize = Math.min((tall ? 8.8 : 14) / longest, 3.4); nameWidth = longest * letterSize; stature.value = letterSize * .8;
    rows.forEach((row, i) => { let x = -(tall ? nameWidth : rowWidth(row) * letterSize) / 2 + (tall ? 0 : (i - (rows.length - 1) / 2) * letterSize * 1.3); const z = (i - (rows.length - 1) / 2) * letterSize * (tall ? 1.6 : 2.35);
      for (const c of row) { const w = wide(c) * letterSize; if (c.trim()) { const g = new T.TextGeometry(c, { font, size: letterSize, depth: letterSize * .24, curveSegments: 10, bevelEnabled: true, bevelThickness: letterSize * .025, bevelSize: letterSize * .014, bevelSegments: 4 }); g.translate(-w / 2, 0, -letterSize * .12); const m = new T.Mesh(g, paint); m.position.set(x + w / 2, 0, z); m.castShadow = m.receiveShadow = true; nameGroup.add(m); letters.push({ mesh: m, w, z, y: 0, v: 0, tilt: 0, spin: 0, up: 1 }); } x += w; } });
  }
  const hop = (at, power = 1) => letters.forEach((l, i) => setTimeout(() => { l.v += 5.2 * power; l.spin += (i % 2 ? 1 : -1) * 1.5 * power; }, Math.abs(i - at) * 55));

  // ---- The sculptures -----------------------------------------------------------------------------
  const loader = new T.TextureLoader();
  function loadPicture(file, ratio, done) {
    if (location.protocol === 'file:' && !file.startsWith('data:')) return;   // browsers don't let 3D scenes read pictures from a folder
    loader.load(file, map => {
      const img = map.image, w = 1024, c = Object.assign(document.createElement('canvas'), { width: w, height: Math.round(w / ratio) }), iw = img.naturalWidth || 900, ih = img.naturalHeight || 600, s = Math.max(c.width / iw, c.height / ih);
      c.getContext('2d').drawImage(img, (c.width - iw * s) / 2, (c.height - ih * s) / 2, iw * s, ih * s); map.dispose();
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; done(t);
    }, undefined, () => console.warn('The picture ' + file + ' could not be loaded.'));
  }
  const plinth = new T.MeshStandardMaterial({ color: '#C9BFC4', roughness: .85 });
  const things = items.map((item, i) => {
    const make = Object.hasOwn(SCULPTURES, item.shape) && item.shape !== 'pebble' ? SCULPTURES[item.shape] : SCULPTURES.ribbon;
    const s = make({ colour: item.colour || '#E2472B', files: item.pictures?.length ? item.pictures.map(p => p.file) : item.picture ? [item.picture] : [], loadPicture });
    const base = new T.Mesh(new T.CylinderGeometry(1.82, 1.9, .16, 72), plinth); base.position.y = .06; base.castShadow = base.receiveShadow = true; s.group.position.y += .1;
    const all = new T.Group(); all.add(base, s.group); scene.add(all); all.traverse(o => o.userData.pick = i);
    return { ...s, all, lively: 0, grow: 1, speed: 0, at: V() };
  });

  // ---- Where everything goes: wide for computers, deep for phones ------------------------------------
  let tall = null, home = { eye: V(), look: V(), fov: 36 }, w = 1, h = 1;
  function layout() {
    const isTall = w / h < .85;
    if (isTall !== tall) {
      tall = isTall; setName(tall); const n = things.length, span = tall ? new T.Vector2(20, 22 + Math.ceil(n / 2) * 4.9) : new T.Vector2(44, 36), centre = new T.Vector2(0, tall ? 12 - (22 + Math.ceil(n / 2) * 4.9) / 2 : -1);
      things.forEach((s, i) => {
        if (tall) s.at.set(i % 2 ? 2.9 : -2.9, 0, -5.2 - 4.9 * Math.floor(i / 2) - (i % 2) * 1.6);
        else { const a = (n === 1 ? 35 : 212 - i * 244 / (n - 1)) * Math.PI / 180; s.at.set(Math.cos(a) * 11.2, 0, -1.2 - Math.sin(a) * 8.8); }
        s.all.position.copy(s.at); s.all.rotation.y = tall ? 0 : Math.atan2(-s.at.x, 16) * .55;
      });
      tree.position.set(tall ? (n % 2 ? 3.4 : -3) : 6.4, .05, tall ? -6.8 - Math.ceil(n / 2) * 4.9 + (n % 2 ? 2.6 : 0) : -14.2);
      const shapes = [...things.map(s => ({ x: s.at.x, z: s.at.z, r: 1.95 })), ...letters.map(l => ({ x: l.mesh.position.x, z: l.z, w: l.w * .47, d: letterSize * .2 })), { x: tree.position.x, z: tree.position.z, r: 2.35 }, { x: tree.position.x + 2.3, z: tree.position.z + .6, r: .6 }];
      sand.arrange(shapes, span, centre);
      const [a, b, c, d] = frame, t = .5; for (const m of [a, b]) m.scale.set(span.x + t * 2, .9, t); for (const m of [c, d]) m.scale.set(t, .9, span.y);
      a.position.set(centre.x, -.27, centre.y - span.y / 2 - t / 2); b.position.set(centre.x, -.27, centre.y + span.y / 2 + t / 2); c.position.set(centre.x - span.x / 2 - t / 2, -.27, centre.y); d.position.set(centre.x + span.x / 2 + t / 2, -.27, centre.y);
      sun.position.copy(sunAt).multiplyScalar(36).add(V(0, 3, 0)); sun.target.position.set(0, 0, tall ? -6 : -1); sun.position.z += tall ? -5 : 0;
    }
    const fov = tall ? 40 : 34, across = 2 * Math.tan(fov * Math.PI / 360) * w / h, far = nameWidth / across / (tall ? .82 : .51), up = tall ? .6 : .34;
    home = { fov, look: V(0, tall ? 0 : 2.5, tall ? -2.6 : -1.7), eye: V(0, up, Math.sqrt(1 - up * up)).multiplyScalar(Math.max(far, tall ? 26 : 21)) }; home.eye.add(V(0, 0, -1));
  }
  function stop(i) {
    if (i < 0) return { ...home, sx: 0, sy: tall ? -.03 : 0 };
    const p = things[i].at, side = Math.sign(p.x) || 1;
    return tall ? { fov: 54, eye: V(-p.x * .7, 4.3, p.z + 7), look: V(p.x, 1.5, p.z), sx: 0, sy: .24 } : { fov: 34, eye: V(p.x - side * 4.6, 3, p.z + 7.7), look: V(p.x, 1.75, p.z), sx: -.19, sy: 0 };
  }

  // ---- Camera ---------------------------------------------------------------------------------------------
  const cam = { eye: V(), look: V(), fov: 36, sx: 0, sy: 0, ve: V(), vl: V(), vf: 0, vx: 0, vy: 0 }, nod = { x: 0, y: 0, tx: 0, ty: 0 }; let here = -1, lift = 0, trip = 1;
  // A spring that arrives without overshooting, and can change its mind on the way
  const ease = (x, v, to, dt, k) => { const d = x - to, e = Math.exp(-k * dt), j = (v + k * d) * dt; return [to + (d + j) * e, (v - k * j) * e]; };
  function moveCamera(dt) {
    const to = stop(here), k = entering > 0 ? 1.55 : 2.7;
    for (const a of ['x', 'y', 'z']) { [cam.eye[a], cam.ve[a]] = ease(cam.eye[a], cam.ve[a], to.eye[a], dt, k); [cam.look[a], cam.vl[a]] = ease(cam.look[a], cam.vl[a], to.look[a], dt, k * 1.15); }
    [cam.fov, cam.vf] = ease(cam.fov, cam.vf, to.fov, dt, k); [cam.sx, cam.vx] = ease(cam.sx, cam.vx, to.sx, dt, k); [cam.sy, cam.vy] = ease(cam.sy, cam.vy, to.sy, dt, k);
    const left = Math.min(1, Math.hypot(cam.eye.x - to.eye.x, cam.eye.z - to.eye.z) / trip); lift = Math.sin(left * Math.PI) * Math.min(3.4, trip * .16) * (entering > 0 ? 0 : 1);
    nod.x += (nod.tx - nod.x) * (1 - Math.exp(-dt * 3)); nod.y += (nod.ty - nod.y) * (1 - Math.exp(-dt * 3)); place(dt);
  }
  function place() {
    const t = clock.value, sway = still() ? 0 : 1, reach = here < 0 ? 1 : .45;
    camera.position.set(cam.eye.x + (nod.x * 1.7 + Math.sin(t * .21) * .35) * reach * sway, cam.eye.y + lift + (nod.y * .7 + Math.sin(t * .29) * .14) * reach * sway, cam.eye.z);
    camera.fov = cam.fov; camera.setViewOffset(w, h, cam.sx * w, cam.sy * h, w, h); camera.lookAt(cam.look); camera.updateMatrixWorld();
  }
  function jump() { const s = stop(here); cam.eye.copy(s.eye); cam.look.copy(s.look); Object.assign(cam, { fov: s.fov, sx: s.sx, sy: s.sy, vf: 0, vx: 0, vy: 0 }); cam.ve.set(0, 0, 0); cam.vl.set(0, 0, 0); lift = 0; }
  function go(i) { here = i; const s = stop(i); trip = Math.max(1, Math.hypot(cam.eye.x - s.eye.x, cam.eye.z - s.eye.z)); if (still()) { jump(); once(); } }

  // ---- The rake and the pointer -------------------------------------------------------------------------------
  const rake = new T.Group(), rakeWood = new T.MeshPhysicalMaterial({ color: '#B4672F', roughness: .45, clearcoat: .4 });
  { const add = (g, x, y, z, rx = 0) => { const m = new T.Mesh(g, rakeWood); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; rake.add(m); }; add(new T.RoundedBoxGeometry(1.72, .16, .16, 3, .05), 0, .3, 0); for (let i = 0; i < 6; i++) add(new T.CylinderGeometry(.045, .02, .3, 10), -.75 + i * .3, .13, 0); add(new T.CylinderGeometry(.05, .05, 4.4, 14), 0, 1.75, 1.6, .83); }
  rake.visible = false; scene.add(rake);
  const ray = new T.Raycaster(), ground = new T.Plane(V(0, 1, 0), 0), mouse = new T.Vector2(), hold = { on: false, moved: false, x: 0, y: 0, last: null, along: new T.Vector2(0, 1), high: 1 }; let over = -2, wake = 0;
  const aim = e => { const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(mouse, camera); };
  const onSand = () => { const p = ray.ray.intersectPlane(ground, V()); if (!p) return null; const s = sand.uniforms.span.value, c = sand.uniforms.centre.value; return Math.abs(p.x - c.x) < s.x / 2 && Math.abs(p.z - c.y) < s.y / 2 ? new T.Vector2(p.x, p.z) : null; };
  function under() { const hit = ray.intersectObjects([...things.map(s => s.all), nameGroup], true)[0]; if (!hit) return -1; const i = letters.findIndex(l => l.mesh === hit.object); return i >= 0 ? 1000 + i : hit.object.userData.pick; }
  canvas.addEventListener('pointerdown', e => { if (e.button) return; aim(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* already gone */ } Object.assign(hold, { on: true, moved: false, x: e.clientX, y: e.clientY, last: onSand() }); });
  canvas.addEventListener('pointermove', e => {
    aim(e); if (e.pointerType === 'mouse') { nod.tx = mouse.x; nod.ty = mouse.y; }
    if (!hold.on) { if (e.pointerType === 'mouse') { over = under(); canvas.style.cursor = over >= 0 ? 'pointer' : 'crosshair'; } return; }
    if (!hold.moved && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < (e.pointerType === 'touch' ? 12 : 7)) return;
    const p = onSand(); if (!p) { hold.last = null; return; } if (!hold.moved) { hold.moved = true; onRake?.(); canvas.style.cursor = 'grabbing'; }
    if (!hold.last) { hold.last = p; return; }
    const d = p.clone().sub(hold.last), far = d.length(); if (far < .1) return;
    d.divideScalar(far); if (hold.high < .9) hold.along.lerp(d, .45).normalize(); else hold.along.copy(d); if (hold.along.lengthSq() < .5) hold.along.copy(d);
    sand.rake(hold.last, p, hold.along); hold.last = p; wake = .2; if (still()) once();
  });
  const letGo = e => { if (!hold.on) return; hold.on = false; canvas.style.cursor = ''; if (e.type === 'pointerup' && !hold.moved) { aim(e); const i = under(); if (i >= 1000) hop(i - 1000); else if (i >= 0) onPick(i); } };
  canvas.addEventListener('pointerup', letGo); canvas.addEventListener('pointercancel', letGo); canvas.addEventListener('pointerleave', () => { if (!hold.on) { over = -2; nod.tx = nod.ty = 0; } });

  // ---- Colour, light and size --------------------------------------------------------------------------------------
  function apply() {
    sand.material.color.copy(now.sand); paint.color.copy(now.letters); water.material.color.copy(now.water); scene.fog.color.copy(now.low).lerp(now.hill, .25);
    hills.forEach((m, i) => m.material.color.copy(now.hill).lerp(now.low, .12 + i * .3)); const c = new T.Color(); leafMix.forEach((m, i) => leaves.setColorAt(i, c.copy(now.leaf).lerp(now.leaf2, m * m))); leaves.instanceColor.needsUpdate = true; drift.material.color.copy(now.leaf).lerp(now.leaf2, .35);
    const mix = T.MathUtils.lerp; sun.color.set('#FFD9AE').lerp(c.set('#A9BBFF'), night); sun.intensity = mix(4.4, 1.7, night); fill.color.copy(now.top).lerp(c.set('#FFFFFF'), .45); fill.groundColor.copy(now.sand); fill.intensity = mix(.45, .5, night); front.intensity = mix(.75, .3, night); scene.environmentIntensity = mix(.6, .75, night);
    paint.emissiveIntensity = night * 1.5; sand.uniforms.lamps.value = night; if (bloom) bloom.strength = .1 + night * .34; skyMaterial.uniforms.night.value = flies.material.uniforms.night.value = night; renderer.toneMappingExposure = mix(.95, 1.02, night); moss.color.set('#5C8248').multiplyScalar(1 - night * .4); for (const s of things) s.night?.(night);
  }
  function mood(colours, dark, quick) {
    const m = (MOODS[colours] || MOODS.dawn)[dark ? 'night' : 'day']; for (const k in want) want[k].set(m[k]); wantNight = dark ? 1 : 0;
    if (quick || still()) { for (const k in now) now[k].copy(want[k]); night = wantNight; moodLeft = 0; apply(); light(); once(); } else { moodLeft = 2.2; envIn = 0; }
  }
  let composer = null, bloom = null;
  function size() {
    w = innerWidth; h = innerHeight; const dpr = Math.min(devicePixelRatio || 1, [1, 1.4, 2][level]); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; flies.material.uniforms.dpr.value = dpr; layout();
    composer?.dispose(); composer = null;
    if (level) { composer = new T.EffectComposer(renderer, new T.WebGLRenderTarget(w * dpr, h * dpr, { type: T.HalfFloatType, samples: 4 })); composer.setPixelRatio(dpr); composer.setSize(w, h); composer.addPass(new T.RenderPass(scene, camera)); bloom = new T.UnrealBloomPass(new T.Vector2(w / 2, h / 2), .1 + night * .34, .7, 1); composer.addPass(bloom); composer.addPass(new T.OutputPass()); }
  }
  addEventListener('resize', () => { size(); if (entering <= 0) jump(); once(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stopLoop(); onSlow?.('lost'); });

  // ---- Every frame -----------------------------------------------------------------------------------------------------
  let entering = 0, frameId = 0, before = 0, frames = 0, spent = 0, slow = 0, paused = false;
  const out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
  function enter() {
    if (still() || here >= 0) { sand.reveal(99); jump(); return; }
    entering = 4.2; jump(); cam.eye.set(0, tall ? 34 : 25, tall ? 9 : 7); cam.look.set(0, 0, -2); cam.sy = 0; sand.reveal(-40); for (const l of letters) l.up = 0; for (const s of things) { s.grow = 0; s.speed = 0; }
  }
  function step(dt) {
    clock.value += dt; const t = clock.value; skyMaterial.uniforms.time.value = t;
    if (entering > 0) {
      const at = 4.2 - (entering -= dt), wide = tall ? 11 : 23; sand.reveal(entering <= 0 ? 99 : -wide - 1 + (wide * 2 + 3) * Math.min(1, at / 2.6) ** 1.3);
      letters.forEach((l, i) => { const k = out((at - .9 - i * .07) / .9); if (l.up < 1 && k >= 1) l.v += .9; l.up = k; });
      things.forEach((s, i) => { if (at > .8 + i * .16) { s.speed += (150 * (1 - s.grow) - 15 * s.speed) * Math.min(dt, .02); s.grow += s.speed * Math.min(dt, .02); } });
      if (entering <= 0) { for (const l of letters) l.up = 1; for (const s of things) s.grow = 1; }
    }
    for (const l of letters) { l.v -= 21 * dt; l.y += l.v * dt; if (l.y < 0) { l.y = 0; l.v = Math.abs(l.v) > .8 ? -l.v * .34 : 0; } l.spin += (-90 * l.tilt - 9 * l.spin) * Math.min(dt, .02); l.tilt += l.spin * Math.min(dt, .02); l.mesh.position.y = l.y - (1 - l.up) * letterSize * .95; l.mesh.rotation.z = l.tilt * .35; }
    things.forEach((s, i) => { s.lively += ((over === i || here === i ? 1 : 0) * (over === i ? 1 : .35) - s.lively) * (1 - Math.exp(-dt * 5)); s.move(t + i * 1.7, s.lively); s.all.scale.setScalar(Math.max(.001, s.grow)); });
    if (moodLeft > 0) { moodLeft -= dt; const k = 1 - Math.exp(-dt * 3.2); for (const c in now) now[c].lerp(want[c], moodLeft <= 0 ? 1 : k); night += (wantNight - night) * (moodLeft <= 0 ? 1 : k); apply(); if ((envIn -= dt) <= 0 || moodLeft <= 0) { light(); envIn = .3; } }
    const down = hold.on && hold.moved && hold.last; hold.high += ((down ? 0 : 1) - hold.high) * (1 - Math.exp(-dt * 12)); rake.visible = hold.high < .97;
    if (hold.last) { rake.position.set(hold.last.x, hold.high * 1.6, hold.last.y); const a = Math.atan2(hold.along.x, hold.along.y); let d = a - rake.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); rake.rotation.y += d * (1 - Math.exp(-dt * 14)); }
    sand.heal(dt); moveCamera(dt);
  }
  const draw = () => composer ? composer.render() : renderer.render(scene, camera);
  function loop(time) {
    frameId = requestAnimationFrame(loop); const real = (time - before) / 1000; before = time; const dt = Math.min(real, .05); step(dt); draw();
    if (quality === undefined && real < .5) { frames++; spent += real; if (spent > 1.5) { const fps = frames / spent; frames = spent = 0; slow = fps < 40 ? slow + 1 : 0; if (slow >= 2) { slow = 0; if (level) { level--; size(); } else if (fps < 12) onSlow?.('slow'); } } }
  }
  const once = () => { if (frameId || paused || !started) return; requestAnimationFrame(() => { if (!frameId) { place(); things.forEach((s, i) => s.move(1.4 + i * 1.7, 0)); draw(); } }); };
  let started = false; const stopLoop = () => { cancelAnimationFrame(frameId); frameId = 0; };
  function run() { stopLoop(); if (paused || document.hidden || !started) return; if (still()) { entering = 0; sand.reveal(99); for (const l of letters) Object.assign(l, { up: 1, y: 0, v: 0, tilt: 0, spin: 0 }), l.mesh.position.y = 0, l.mesh.rotation.z = 0; for (const s of things) { s.grow = 1; s.all.scale.setScalar(1); } rake.visible = false; jump(); once(); } else { before = performance.now(); frames = spent = 0; frameId = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', run);

  size(); jump();
  return {
    go, mood, hop, run,
    start(i) { here = i; started = true; enter(); run(); },
    pause(v) { paused = v; run(); },
    over(i) { over = i; },
    // Where a label for item i belongs on the screen, or null
    spot(i) { const p = things[i].at.clone(); if (tall) { p.y = -.1; p.z += 1.9; } else p.y = 4.1; p.project(camera); return p.z < 1 ? [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h] : null; },
    test: { step(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); draw(); }, stop: stopLoop, get here() { return here; }, get level() { return level; }, things, sand, cam, renderer },
  };
};
