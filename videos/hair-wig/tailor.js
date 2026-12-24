import * as T from 'three';

const clamp = x => Math.min(1, Math.max(x, 0));
const V = (...p) => new T.Vector3(...p);
const { sin, cos, abs, exp, PI } = Math;

const palettes = {
  maa: [152, 24, 42],
  papa: [96, 134, 174],
  papa_wedding: [236, 208, 146],
  bartan_wali: [28, 162, 142],
  dealer: [212, 164, 92],
  worker_a: [98, 112, 124],
  worker_b: [86, 98, 106],
  guest1: [218, 134, 34],
  guest2: [44, 88, 106],
};

let linen;
const fabricCache = new Map();

export function tailor(root, id, preview = false) {
  const rgb = palettes[id];
  if (!rgb) return;
  let seed = 71;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  if (!linen) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = preview ? 256 : 512;
    const c = cv.getContext('2d'), w = cv.width, px = c.createImageData(w, w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      px.data.fill(136 + 56 * (rand() - .5) + 16 * sin(x * PI / 2) * cos(y * PI / 3), i, i + 3);
      px.data[i + 3] = 255;
    }
    c.putImageData(px, 0, 0);
    linen = new T.CanvasTexture(cv);
    linen.wrapS = linen.wrapT = T.RepeatWrapping;
    linen.repeat.set(4, 4);
  }
  let center = V(0, 1.4, 0);
  root.traverse(o => {
    if (o.isMesh && /high-poly/.test(o.material?.name)) {
      center = new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).getCenter(V());
    }
  });
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material = o.material.clone(), name = m.name;
    if (/(_Shirt|casualsuit|silk|checks)/.test(name) || ((id === 'maa' || id === 'bartan_wali') && name.endsWith('_Pant'))) {
      const isWoman = id === 'maa' || id === 'bartan_wali';
      const g = (preview && !isWoman) ? o.geometry : (o.geometry = o.geometry.clone());
      const p = g.attributes.position, n = g.attributes.normal;
      const [r, gc, b] = rgb;
      m.color.setRGB(r / 255, gc / 255, b / 255, T.SRGBColorSpace);
      m.map = null;
      m.roughness = .88;
      // Tuck lower trouser/calf geometry strictly inside the draped saree skirt on female characters
      if (isWoman) {
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          if (y < .70) {
            const t = clamp((.70 - y) / .20);
            p.setXYZ(i, x * (1 - .44 * t), y, z * (1 - .48 * t));
          }
        }
        g.computeVertexNormals();
      }
      if (!preview) {
        m.bumpMap = linen;
        m.bumpScale = .0006;
        const cols = [];
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          const shade = .90 + .10 * rand() + .06 * cos(110 * y + sin(x * 28) * 2);
          cols.push(shade, shade, shade);
          const crease = .00075 * sin(y * 80 + 4 * x) * clamp((center.y - y - .095) * 22);
          p.setXYZ(i, x + n.getX(i) * crease, y + n.getY(i) * crease, z + n.getZ(i) * crease);
        }
        m.vertexColors = true;
        g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
        g.computeVertexNormals();
      }
      const uv = [];
      for (let i = 0; i < p.count; i++) uv.push(.5 + p.getX(i), .95 + (p.getY(i) - center.y));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      m.color.setHex(0xffffff);
      const fkey = id + (preview ? '_lo' : '_hi');
      let fmap = fabricCache.get(fkey);
      if (!fmap) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = preview ? 512 : 1024;
        const ctx = cv.getContext('2d');
        if (preview) ctx.scale(.5, .5);
        ctx.fillStyle = `rgb(${r},${gc},${b})`;
        ctx.fillRect(0, 0, 1024, 1024);
        if (id === 'maa' || id === 'bartan_wali') {
          const gold = id === 'maa' ? '#f4c556' : '#f8ab34';
          const border = id === 'maa' ? '#580b18' : '#10544c';
          // Blouse sleeve trim & rich embroidered pallu diagonal border
          ctx.fillStyle = border;
          ctx.fillRect(0, 740, 1024, 300);
          ctx.fillStyle = gold;
          ctx.fillRect(0, 736, 1024, 14);
          ctx.save();
          ctx.translate(520, 180);
          ctx.rotate(-.46);
          ctx.fillStyle = border;
          ctx.fillRect(-75, -250, 150, 1400);
          for (const x of [-66, -54, 48, 60]) {
            ctx.fillStyle = gold;
            ctx.fillRect(x, -250, 6, 1400);
          }
          for (let y = -200; y < 1100; y += 34) {
            for (const x of [-24, 18]) {
              ctx.fillStyle = gold;
              ctx.beginPath();
              ctx.ellipse(x, y, 5, 11, .7, 0, 7);
              ctx.fill();
            }
          }
          ctx.restore();
        } else if (id === 'papa') {
          for (let i = 0; i < 1024; i += 44) {
            ctx.fillStyle = '#ffffff70';
            ctx.fillRect(i, 0, 6, 1024);
            ctx.fillRect(0, i, 1024, 6);
            ctx.fillStyle = '#18324c55';
            ctx.fillRect(i + 12, 0, 3, 1024);
            ctx.fillRect(0, i + 12, 1024, 3);
          }
        } else if (id === 'dealer') {
          // Traditional merchant cream-mustard bandi / Nehru vest contrast
          ctx.fillStyle = '#6c3416';
          ctx.fillRect(340, 180, 344, 520);
          ctx.fillStyle = '#d49a3a';
          ctx.fillRect(496, 180, 32, 520);
          for (let y = 220; y < 620; y += 64) {
            ctx.fillStyle = '#fff1be';
            ctx.beginPath();
            ctx.arc(512, y, 8, 0, 7);
            ctx.fill();
          }
        } else if (id === 'papa_wedding' || id === 'guest1' || id === 'guest2') {
          ctx.fillStyle = id === 'papa_wedding' ? '#b88424' : '#f5cf6e';
          ctx.fillRect(486, 160, 52, 480);
          for (let y = 185; y < 600; y += 54) {
            ctx.fillStyle = '#6c1814';
            ctx.beginPath();
            ctx.arc(512, y, 7, 0, 7);
            ctx.fill();
          }
          for (let y = 170; y < 950; y += 64) for (let x = 80; x < 950; x += 64) {
            ctx.fillStyle = '#ffffff22';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 7);
            ctx.fill();
          }
        } else if (id.startsWith('worker')) {
          for (const y of [320, 500]) {
            ctx.fillStyle = '#1d5664';
            ctx.fillRect(0, y, 1024, 42);
            ctx.fillStyle = '#9aa8b0';
            ctx.fillRect(0, y + 10, 1024, 22);
          }
        }
        fmap = new T.CanvasTexture(cv);
        fmap.colorSpace = T.SRGBColorSpace;
        fabricCache.set(fkey, fmap);
      }
      m.map = fmap;
    }
    if (name.endsWith('_Pant') && id !== 'maa' && id !== 'bartan_wali') {
      m.color.setHex(id === 'papa_wedding' ? 0xf2ead6 : id === 'dealer' ? 0xe7dec8 : 0x2d3238);
      m.roughness = .88;
    }
    if (name.endsWith('_Skin') && !preview) {
      const g = o.geometry = o.geometry.clone(), p = g.attributes.position;
      m.color.setRGB(1.06, 1.18, 1.28);
      m.roughness = .54;
      m.bumpMap = linen;
      m.bumpScale = .0001;
      const cols = [];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i) - center.y, z = p.getZ(i) - center.z, h = abs(x);
        const cheek = exp(-(((h - .042) / .022) ** 2 + ((y + .033) / .02) ** 2)) * clamp((z + .025) * 45);
        const jaw = clamp((-y - .033) * 19) * clamp((y + .147) * 24) * clamp((z + .094) * 24) * clamp((.098 - h) * 60);
        const w = { maa: -.05, papa: .11, papa_wedding: .11, bartan_wali: -.02, guest1: .04, guest2: -.04 }[id] ?? 0;
        p.setXYZ(i, x * (1 + w * jaw), p.getY(i), p.getZ(i) + .0015 * cheek);
        const tint = .92 + .12 * rand();
        cols.push(tint, tint - .07 * cheek, tint - .06 * cheek);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      m.vertexColors = true;
      g.computeVertexNormals();
    }
  });
}

// Grow thousands of realistic 3D tapered natural hair strands across the full 360-degree skull crown.
export function addRealHairFibers(headBone, scalpMesh, headCenterLocal, count = 8500, includeHennaAccent = false) {
  let seed = 313;
  const rand = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  const pos = [], col = [];
  const shades = [new T.Color(0x0f0b09), new T.Color(0x1b1410), new T.Color(0x271d16)];
  const hennaShade = new T.Color(0xb82911);

  // Sample realistic crown points across full 360-degree skull dome (natural black/espresso hair)
  for (let i = 0; i < count; i++) {
    const isHenna = includeHennaAccent && i < 16;
    const base = isHenna ? hennaShade : shades[i % shades.length];
    const u = isHenna ? (.08 + .16 * (i / 16)) : rand();
    const phi = isHenna ? (.32 + (i / 16 - .5) * .06) : (rand() - .5) * 2 * PI;
    const theta = .01 + Math.sqrt(u) * (PI * .53);
    const r = isHenna ? .096 : .094;
    const sx = sin(theta) * sin(phi) * r * .95;
    const sy = headCenterLocal.y + .024 + cos(theta) * r * .84;
    const sz = headCenterLocal.z - .082 + sin(theta) * cos(phi) * r * 1.12;
    const out = V(sx, sy - (headCenterLocal.y + .024), sz - (headCenterLocal.z - .082)).normalize();
    const len = isHenna ? .054 : (.034 + .038 * rand());
    // Softly brushed side-sweep across forehead so top hairline stays dense with no exposed scalp split
    const isBack = sz < (headCenterLocal.z - .095);
    const dir = V(isBack ? sx * .55 : (sx > -.045 ? .58 : .22), isBack ? -.58 : .18, isBack ? -.78 : -.42).projectOnPlane(out).normalize();
    let px = sx, py = sy, pz = sz;
    for (let k = 1; k <= 3; k++) {
      const f = k / 3;
      const nx = sx + dir.x * len * f + out.x * .014 * sin(PI * f);
      const ny = sy + dir.y * len * f + out.y * .014 * sin(PI * f);
      const nz = sz + dir.z * len * f + out.z * .014 * sin(PI * f);
      const g = isHenna ? (1.15 + .25 * sin(PI * f)) : (.85 + .35 * sin(PI * f));
      pos.push(px, py, pz, nx, ny, nz);
      col.push(base.r * g, base.g * g, base.b * g, base.r * g, base.g * g, base.b * g);
      px = nx; py = ny; pz = nz;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true }));
  lines.frustumCulled = false;
  return lines;
}
