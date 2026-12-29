/* Garden portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* The sand. Its grooves are a height picture on the graphics card: rings around everything that stands in the sand,
   straight lines between them. A second picture holds what the visitor has raked, which slowly fades back. */
window.makeSand = (renderer, size) => {
  const half = { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping };
  const smooth = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8 };
  const base = new THREE.WebGLRenderTarget(size, size, { ...half, ...smooth });
  let mine = new THREE.WebGLRenderTarget(size, size, half), spare = new THREE.WebGLRenderTarget(size, size, half);
  const span = new THREE.Vector2(44, 36), centre = new THREE.Vector2(0, -1);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.Scene();
  quad.frustumCulled = false; flat.add(quad);
  const pass = (uniforms, body) => new THREE.ShaderMaterial({
    uniforms: { span: { value: span }, centre: { value: centre }, ...uniforms }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 at; uniform vec2 span, centre; ${body}`,
  });
  const draw = (material, to) => { const was = renderer.getRenderTarget(); quad.material = material; renderer.setRenderTarget(to); renderer.render(flat, camera); renderer.setRenderTarget(was); };

  const grooves = pass({ field: { value: null }, front: { value: -99 }, reach: { value: 2.5 } }, `
    uniform sampler2D field; uniform float front, reach;
    void main(){
      vec2 p = (at - .5) * span + centre; float d = texture2D(field, at).r;
      float lines = p.y + .22 * sin(p.x * .32) , phase = d < reach ? d - .06 : lines;
      float h = .5 - .5 * cos(phase * 6.28318 / .43);
      h = pow(h, .8);
      h *= smoothstep(.0, .09, abs(d - reach));                                   // the ridge where rings meet lines
      vec2 edge = span * .5 - abs(p - centre); h *= smoothstep(.15, .5, min(edge.x, edge.y));
      float raked = smoothstep(0., 1., front - p.x + .35 * sin(p.y * 2.3));
      gl_FragColor = vec4(mix(.42, h, raked), 0., 0., 1.);
    }`);
  const stroke = pass({ old: { value: null }, from: { value: new THREE.Vector2() }, to: { value: new THREE.Vector2() }, along: { value: new THREE.Vector2(1, 0) }, on: { value: 0 }, fade: { value: 0 } }, `
    uniform sampler2D old; uniform vec2 from, to, along; uniform float on, fade;
    void main(){
      vec2 p = (at - .5) * span + centre, was = texture2D(old, at).rg; was.g = max(0., was.g - fade);
      vec2 side = vec2(-along.y, along.x), q = p - from; float far = length(to - from), a = dot(q, along), s = dot(q, side);
      float inside = smoothstep(.86, .74, abs(s)) * smoothstep(-.16, .0, a) * smoothstep(far + .1, far, a) * on;
      float h = .5 + .5 * cos(s * 6.28318 / .3); h = mix(h, 1.15, smoothstep(.7, .8, abs(s)));
      gl_FragColor = vec4(mix(was.r, h, inside), max(was.g, inside), 0., 1.);
    }`);

  // How far every point is from the nearest thing in the sand
  const FW = 512, FH = 416, data = new Float32Array(FW * FH), field = new THREE.DataTexture(data, FW, FH, THREE.RedFormat, THREE.FloatType);
  field.minFilter = field.magFilter = THREE.LinearFilter;
  if (!renderer.extensions.has('OES_texture_float_linear')) { field.type = THREE.HalfFloatType; field.image.data = new Uint16Array(FW * FH); }
  grooves.uniforms.field.value = field;
  function arrange(shapes, s, c) {                      // shapes: { x, z, r } or { x, z, w, d }
    span.copy(s); centre.copy(c);
    for (let j = 0, i = 0; j < FH; j++) for (let k = 0; k < FW; k++, i++) {
      const x = ((k + .5) / FW - .5) * s.x + c.x, z = ((j + .5) / FH - .5) * s.y + c.y; let best = 50;
      for (const o of shapes) {
        const ax = Math.abs(x - o.x) - (o.w || 0), az = Math.abs(z - o.z) - (o.d || 0);
        const d = o.r ? Math.hypot(x - o.x, z - o.z) - o.r : Math.hypot(Math.max(ax, 0), Math.max(az, 0)) + Math.min(Math.max(ax, az), 0);
        if (d < best) best = d;
      }
      data[i] = best;
    }
    if (field.type === THREE.HalfFloatType) for (let i = 0; i < data.length; i++) field.image.data[i] = THREE.DataUtils.toHalfFloat(data[i]);
    field.needsUpdate = true; mesh.scale.set(s.x, 1, s.y); mesh.position.set(c.x, 0, c.y); draw(grooves, base); left = 0;
    draw(stroke, spare); uniforms.mine.value = mine.texture;
  }

  const uniforms = { base: { value: base.texture }, mine: { value: mine.texture }, field: { value: field }, span: { value: span }, centre: { value: centre }, toSun: { value: new THREE.Vector2(1, 0) }, lamps: { value: 0 } };
  const material = new THREE.MeshStandardMaterial({ color: '#E6CFC6', roughness: .93, envMapIntensity: .75 });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = (modelMatrix * vec4(position, 1.)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vXZ; uniform sampler2D base, mine, field; uniform vec2 span, centre, toSun; uniform float lamps;
      float height(vec2 at){ vec2 m = texture2D(mine, at).rg; return mix(texture2D(base, at).r, m.r, smoothstep(0., .5, m.g)); }
      float grain(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 at = (vXZ - centre) / span + .5; float h = height(at), e = 1. / ${size.toFixed(1)};
        float near = 1. - smoothstep(9., 30., length(vViewPosition));
        float shade = clamp((height(at + toSun * .13 / span) - h) * 1.1, 0., 1.);              // each ridge shades the groove behind it
        vec2 g = floor(vXZ * 95.); float r = grain(g);
        diffuseColor.rgb *= mix(.8, 1.06, h) * (1. - .3 * shade) * (1. + (r - .5) * .17 * near);
        diffuseColor.rgb *= mix(.55, 1., smoothstep(-.1, .55, texture2D(field, at).r));`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += lamps * vec3(1., .42, .12) * .5 * exp(-max(0., texture2D(field, at).r) * 1.9) * (.45 + .75 * h);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 slope = vec2(height(at + vec2(e, 0.)) - height(at - vec2(e, 0.)), height(at + vec2(0., e)) - height(at - vec2(0., e))) / (2. * e * span) * .085;
        slope += (vec2(grain(g + 7.), grain(g + 31.)) - .5) * .28 * near;
        normal = normalize((viewMatrix * vec4(-slope.x, 1., -slope.y, 0.)).xyz);`);
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material);
  mesh.receiveShadow = true;

  let left = 0;
  return {
    mesh, material, uniforms, arrange,
    reveal(x) { grooves.uniforms.front.value = x; draw(grooves, base); },
    // Rake from a to b (world x and z), pulled in the direction `along`
    rake(a, b, along) {
      const u = stroke.uniforms; u.from.value.copy(a); u.to.value.copy(b); u.along.value.copy(along); u.on.value = 1; u.fade.value = 0; swap(); u.on.value = 0; left = 40;
    },
    // What the visitor raked smooths over after a while
    heal(dt) { if (left <= 0) return; left -= dt; stroke.uniforms.fade.value = dt / 30; swap(); },
  };
  function swap() { stroke.uniforms.old.value = mine.texture; draw(stroke, spare); [mine, spare] = [spare, mine]; uniforms.mine.value = mine.texture; }
};
