/* Garden portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* The things that stand in the garden. Each one gets its colour and pictures from content.js and returns
   { group, move(t, lively), night(n) }. t is seconds, lively goes from 0 to 1 when someone points at it, n is 0 by day and 1 at night.
   To add your own, write another function here and use its name as the `shape` in content.js. */
window.SCULPTURES = (() => {
  const T = THREE, group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
  const shade = (c, l, s = 0) => new T.Color(c).offsetHSL(0, s, l);
  const lacquer = (color, more) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: .8, clearcoatRoughness: .18, ...more });
  const matt = (color, more) => new T.MeshStandardMaterial({ color, roughness: .75, ...more });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const metal = () => new T.MeshStandardMaterial({ color: '#E8C27A', roughness: .25, metalness: 1 });
  const pebble = (r, flat, seed) => { // a stone, worn smooth
    const g = new T.IcosahedronGeometry(r, 12), p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); v.multiplyScalar(1 + .07 * Math.sin(n.x * 3.1 + seed) + .06 * Math.sin(n.z * 3.7 + seed * 2.3) + .03 * Math.sin(n.y * 6 + seed)); v.y *= flat; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  };

  return {
    // Rings that turn inside each other
    rings({ colour }) {
      const all = [1.45, 1.13, .82, .52].map((r, i) => mesh(new T.TorusGeometry(r, .085 - i * .008, 20, 110), i % 2 ? metal() : lacquer(shade(colour, i * .05))));
      const core = mesh(new T.SphereGeometry(.24, 40, 28), lacquer('#FFF1DC'));
      all.forEach((ring, i) => { const b = mesh(new T.SphereGeometry(.15, 28, 20), lacquer(i % 2 ? colour : '#1E2A6B'), 1.45 - i * .32); ring.add(b); });
      const top = group(...all, core); top.position.y = 1.85;
      const g = group(top, mesh(new T.CylinderGeometry(.05, .09, .42, 20), metal(), 0, .21)); let turn = 0, last = 0;
      return { group: g, move(t, lively) { turn += Math.min(.1, Math.max(0, t - last)) * (.45 + lively * 1.5); last = t; all.forEach((r, i) => r.rotation.set(turn * (.7 + i * .23) + i, turn * (.5 - i * .27), 0)); core.scale.setScalar(1 + .06 * Math.sin(t * 2));} };
    },
    // A wall of tiles that turn over in waves
    tiles({ colour }) {
      const n = 6, gap = .46, front = lacquer(colour), back = lacquer('#F6CF6A'), side = matt('#F8F2E2'), box = new T.BoxGeometry(.42, .42, .07), all = [];
      const wall = new T.Group(); wall.position.y = 1.62;
      for (let i = 0; i < n * n; i++) {
        const x = i % n, y = Math.floor(i / n), tile = mesh(box, [side, side, side, side, front, back], (x - 2.5) * gap, (y - 2.5) * gap);
        // A quarter circle in the corner where four tiles meet, on both faces
        const right = x % 2 === 0, up = y % 2 === 0, leaf = new T.Mesh(new T.CircleGeometry(.34, 30, right ? (up ? Math.PI : Math.PI / 2) : up ? Math.PI * 1.5 : 0, Math.PI / 2), side);
        leaf.position.set(right ? .21 : -.21, up ? .21 : -.21, .037);
        const other = new T.Group(), leaf2 = new T.Mesh(leaf.geometry, front); leaf2.position.copy(leaf.position); other.rotation.y = Math.PI; other.add(leaf2);
        tile.add(leaf, other); tile.userData = x + y; wall.add(tile); all.push(tile);
      }
      wall.rotation.y = -.35;
      return { group: group(wall, mesh(new T.BoxGeometry(2.9, .1, .5), matt('#3A2A28'), 0, .14)), move(t, lively) { for (const o of all) { const w = (t * (.32 + lively * .25) - o.userData * .055) % 2, k = Math.min(1, Math.max(0, w < 1 ? w * 2.6 : (w - 1) * 2.6)); o.rotation.y = (w < 1 ? 0 : Math.PI) + Math.PI * k * k * (3 - 2 * k); } } };
    },
    // A small bus on its round
    bus({ colour }) {
      const glow = new T.MeshStandardMaterial({ color: '#FFE3A3', emissive: '#FFB648', emissiveIntensity: .5, roughness: .3 }), road = mesh(new T.RingGeometry(1, 1.62, 90).rotateX(-Math.PI / 2), matt('#2A2D4F'), 0, .19);
      const dashes = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, d = mesh(new T.BoxGeometry(.2, .012, .035), matt('#FFF1DC'), Math.sin(a) * 1.31, .2, Math.cos(a) * 1.31); d.rotation.y = a; return d; });
      const body = group(mesh(new T.RoundedBoxGeometry(1.15, .56, .5, 5, .12), lacquer(colour), 0, .46), mesh(new T.RoundedBoxGeometry(1.17, .2, .515, 4, .05), glow, 0, .53), mesh(new T.RoundedBoxGeometry(.95, .08, .4, 3, .03), lacquer('#FFF1DC'), 0, .77));
      const wheel = new T.CylinderGeometry(.125, .125, .09, 24).rotateX(Math.PI / 2), wheels = [[-.34, .23], [.34, .23], [-.34, -.23], [.34, -.23]].map(([x, z]) => mesh(wheel, matt('#15172B'), x, .17, z)); body.add(...wheels);
      for (const z of [-.15, .15]) body.add(mesh(new T.SphereGeometry(.05, 14, 10), glow, .57, .33, z));
      const pole = group(mesh(new T.CylinderGeometry(.03, .03, 1.7, 12), metal(), 0, .95), mesh(new T.CylinderGeometry(.3, .3, .07, 40).rotateX(Math.PI / 2), lacquer('#F2B01E'), 0, 1.95), mesh(new T.CylinderGeometry(.15, .15, .09, 30).rotateX(Math.PI / 2), lacquer('#FFF7E6'), 0, 1.95));
      let a = 0, last = 0; const g = group(road, ...dashes, body, pole); g.scale.setScalar(1.15);
      return { group: g, move(t, lively) { a += Math.min(.1, Math.max(0, t - last)) * (.5 + lively); last = t; body.position.set(Math.sin(a) * 1.31, .06 + .008 * Math.sin(t * 17), Math.cos(a) * 1.31); body.rotation.y = a; pole.children[1].rotation.y = pole.children[2].rotation.y = Math.sin(t * .8) * .25; }, night(n) { glow.emissiveIntensity = .5 + n * 1.5; } };
    },
    // A flower that opens
    flower({ colour }) {
      const curve = new T.CatmullRomCurve3([[0, 0, 0], [.12, .7, .05], [-.06, 1.4, 0], [.05, 2.05, .1]].map(p => new T.Vector3(...p))), green = matt('#3F7D4E', { side: T.DoubleSide });
      const petalShape = new T.SphereGeometry(.5, 26, 18); petalShape.scale(.42, 1, .13); petalShape.translate(0, .52, 0);
      const head = new T.Group(); head.position.set(.05, 2.05, .1); const petals = [];
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { const p = mesh(petalShape, lacquer(shade(colour, ring * .09), { clearcoat: .3 })), h = group(p); h.rotation.y = (i + ring * .5) / 9 * 6.283; p.scale.setScalar(1 - ring * .28); h.userData = ring; petals.push(p); head.add(h); }
      head.add(mesh(new T.SphereGeometry(.24, 30, 20), matt('#4A2413'), 0, .1));
      const leafShape = new T.SphereGeometry(.5, 24, 14); leafShape.scale(.3, 1, .05); leafShape.translate(0, .5, 0); const leaves = [[.55, 1.1, 1], [.95, -1.2, .85], [.3, 2.6, .8]].map(([y, a, s]) => { const l = mesh(leafShape, green, 0, y), h = group(l); h.rotation.y = a; l.rotation.z = 1; l.scale.setScalar(s); return h; });
      const plant = group(mesh(new T.TubeGeometry(curve, 40, .065, 14), green), head, ...leaves); plant.scale.setScalar(1.12); plant.position.y = .1;
      return { group: group(plant), move(t, lively) { const open = .95 + .16 * Math.sin(t * .7) + lively * .25; petals.forEach((p, i) => p.rotation.x = open - (i > 8 ? .42 : 0) + .04 * Math.sin(t * 1.7 + i)); plant.rotation.set(.05 * Math.sin(t * .9), t * .12, .06 * Math.sin(t * .7 + 1)); head.rotation.x = .35; } };
    },
    // A folding screen that shows up to four of your pictures
    screen({ colour, files, loadPicture }) {
      const n = Math.max(1, Math.min(4, files.length || 3)), w = n === 1 ? 2.6 : Math.min(1.25, 3.4 / n), h = n === 1 ? 1.75 : 1.95, wood = lacquer(shade(colour, -.08)), hinges = []; let at = new T.Group(); const g = at;
      for (let i = 0; i < n; i++) {
        const face = matt(['#F2B01E', '#E9A15B', '#7FC4B4', '#D9B8D4'][i], { roughness: .6 }), panel = group(mesh(new T.RoundedBoxGeometry(w, h, .09, 3, .03), wood, w / 2, 0), mesh(new T.PlaneGeometry(w - .14, h - .14), face, w / 2, 0, .05));
        if (files[i]) loadPicture(files[i], (w - .14) / (h - .14), map => { face.map = map; face.color.set('#fff'); face.needsUpdate = true; });
        const hinge = group(panel); if (i) hinge.position.x = w; hinges.push(hinge); at.add(hinge); at = hinge;
      }
      hinges[0].position.y = h / 2 + .14; const all = group(g);
      return { group: all, move(t, lively) { const f = n === 1 ? 0 : .5 + .09 * Math.sin(t * .6) - lively * .25; hinges.forEach((o, i) => o.rotation.y = n === 1 ? .16 * Math.sin(t * .5) : i ? (i % 2 ? 2 * f : -2 * f) : -f); g.position.x = -Math.cos(f) * w * n / 2; } };
    },
    // Stones, balanced
    stones({ colour }) {
      const all = [[.92, .5, '#8E93A8'], [.68, .56, colour], [.53, .6, '#E9DCCB'], [.36, .66, '#C9603F'], [.23, .8, '#F2B01E']], out = []; let y = .1;
      all.forEach(([r, f, c], i) => { const s = mesh(pebble(r, f, i * 1.9), matt(c, { roughness: .55 }), 0, y + r * f * .93); y += r * f * 1.86; s.userData = s.position.y; out.push(s); });
      return { group: group(...out), move(t, lively) { out.forEach((s, i) => { const lift = i > 1 ? (i - 1) * (.03 + lively * .14) * (1 + Math.sin(t * 1.3 + i)) : 0; s.position.set(Math.sin(t * .8 + i) * .018 * i, s.userData + lift, Math.cos(t * .7 + i) * .018 * i); s.rotation.y = t * .1 * (i % 2 ? 1 : -1) * (1 + lively); }); } };
    },
    // A paper lantern
    lantern({ colour }) {
      const pts = Array.from({ length: 61 }, (_, i) => { const k = i / 60; return new T.Vector2(.3 + .42 * Math.sin(k * Math.PI) ** .7 + .018 * Math.cos(k * 6.283 * 11), (k - .5) * 1.35); });
      const paper = new T.MeshStandardMaterial({ color: shade(colour, .1), emissive: colour, emissiveIntensity: .35, roughness: .8, side: T.DoubleSide }), dark = matt('#2B1C22');
      const lamp = group(mesh(new T.LatheGeometry(pts, 60), paper, 0, -.95), mesh(new T.CylinderGeometry(.33, .33, .09, 40), dark, 0, -.25), mesh(new T.CylinderGeometry(.33, .33, .09, 40), dark, 0, -1.65), mesh(new T.CylinderGeometry(.012, .012, .25, 8), dark, 0, -.1), mesh(new T.CylinderGeometry(.035, .008, .5, 12), lacquer('#F2B01E'), 0, -1.93)); lamp.position.set(.62, 2.72, 0);
      const light = new T.PointLight('#FF9A5C', 0, 11, 1.6); light.position.y = -.95; lamp.add(light);
      const arm = new T.CatmullRomCurve3([[-.62, 0, 0], [-.66, 1.4, 0], [-.58, 2.45, 0], [-.1, 2.95, 0], [.62, 2.72, 0]].map(p => new T.Vector3(...p))), g = group(mesh(new T.TubeGeometry(arm, 60, .055, 14), dark), lamp);
      return { group: g, move(t, lively) { lamp.rotation.set(.07 * Math.sin(t * 1.1), t * .1, (.09 + lively * .14) * Math.sin(t * (1.4))); }, night(n) { paper.emissiveIntensity = .35 + n * 1.5; light.intensity = n * 26; } };
    },
    // One long ribbon with no end
    ribbon({ colour }) {
      const k = mesh(new T.TorusKnotGeometry(.86, .22, 260, 28, 2, 3), lacquer(colour, { iridescence: .6 }), 0, 1.75);
      return { group: group(k), move(t, lively) { k.rotation.set(.3 * Math.sin(t * .4), t * (.3 + lively * .5), 0); k.position.y = 1.75 + .07 * Math.sin(t); } };
    },
    pebble,
  };
})();
