// Realistic fine-fiber 3D hair locks, steam puffs, sun motes, and celebration petals.
import * as T from 'three';

const { sin, cos, PI } = Math;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export function random(seed = 7) {
  let s = seed;
  return () => ((s = s * 16807 % 2147483647) / 2147483647);
}

// Ultra-fine multi-segment hair lock with optional subtle glossy henna-auburn accent strands.
export function fineHairLock({
  count = 220, length = .14, spread = .03, curl = .012,
  colors = [0x120d0a, 0x221712, 0x19120e], redIndex = -1,
  redCount = 1, redColor = 0xb82810, droop = .035, seed = 17,
} = {}) {
  const rnd = random(seed);
  const segs = 10;
  const pos = [], col = [];
  const baseC = colors.map(c => new T.Color(c));
  const redC = new T.Color(redColor);

  for (let i = 0; i < count; i++) {
    const isHenna = redIndex >= 0 && i >= redIndex && i < redIndex + redCount;
    const base = isHenna ? redC : baseC[i % baseC.length];
    const oy = (rnd() - .5) * spread * (isHenna ? .15 : .7);
    const oz = (rnd() - .5) * spread * (isHenna ? .15 : .9);
    const ph = rnd() * 6.28;
    const len = length * (isHenna ? 1.05 : (.78 + .42 * rnd()));
    const cAmp = curl * (isHenna ? .7 : (.5 + rnd()));

    let px, py, pz;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = (u - .5) * len;
      const y = oy + (isHenna ? .008 : 0) + sin(u * PI * 1.8 + ph) * cAmp - droop * u * u;
      const z = oz + cos(u * PI * 1.4 + ph) * cAmp * 1.2 + sin(u * PI) * .01;
      if (s > 0) {
        const gloss = isHenna ? (1.1 + .3 * sin(u * PI)) : (.86 + .38 * sin(u * PI));
        pos.push(px, py, pz, x, y, z);
        col.push(base.r * gloss, base.g * gloss, base.b * gloss, base.r * gloss, base.g * gloss, base.b * gloss);
      }
      px = x; py = y; pz = z;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const mat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .94 });
  return new T.LineSegments(geo, mat);
}

// Single gleaming natural mehndi-auburn hair strand for close-ups (fine natural curve, not stiff wire).
export function makeSingleRedStrand(length = .16) {
  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    pts.push(V((u - .5) * length, .009 * sin(u * PI * 2.5), .007 * cos(u * PI * 2.1)));
  }
  const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, .0014, 7, false);
  const mat = new T.MeshStandardMaterial({ color: 0xa8250f, emissive: 0x220602, roughness: .32, metalness: .12 });
  const m = new T.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Long cascading hair for Maa's combing shot (sweeps forward over her right shoulder cleanly).
export function cascadingHair(seed = 41) {
  const rnd = random(seed);
  const pos = [], col = [];
  const shades = [new T.Color(0x100c0a), new T.Color(0x1a130f), new T.Color(0x261b14)];
  const count = 560, segs = 12;

  for (let i = 0; i < count; i++) {
    const base = shades[i % shades.length];
    const spread = (rnd() - .5) * .045;
    const len = .30 + rnd() * .16;
    const wave = .012 + rnd() * .014;
    const ph = rnd() * 6.28;
    let px, py, pz;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = -.055 - .055 * sin(u * PI * .7) + spread + sin(u * 9 + ph) * wave * u;
      const y = -u * len;
      const z = -.02 + .12 * u + cos(u * 7 + ph) * wave * u;
      if (s > 0) {
        const g = .9 + .42 * sin(u * PI);
        pos.push(px, py, pz, x, y, z);
        col.push(base.r * g, base.g * g, base.b * g, base.r * g, base.g * g, base.b * g);
      }
      px = x; py = y; pz = z;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true }));
}

// Dense tangled spherical sack nest of 2,200 fine human hair fibers + Maa's one hidden mehndi strand.
export function tangledBoriHair(radius = .34, seed = 88, withHeroRed = false) {
  const g = new T.Group();
  const rnd = random(seed);
  const pos = [], col = [];
  const shades = [new T.Color(0x100c0a), new T.Color(0x1d1612), new T.Color(0x281e17), new T.Color(0x312822)];
  const count = 2200, segs = 9;

  for (let i = 0; i < count; i++) {
    const base = shades[i % shades.length];
    const r0 = radius * (.12 + .85 * Math.sqrt(rnd()));
    const a0 = rnd() * 6.28;
    const cx = r0 * cos(a0);
    const cy = (rnd() - .35) * .18;
    const cz = r0 * sin(a0);
    const dirA = rnd() * 6.28;
    const len = .12 + .18 * rnd();
    const turn = (rnd() - .5) * 3.8;

    let px, py, pz;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const a = dirA + turn * u;
      const x = Math.max(-radius, Math.min(radius, cx + cos(a) * len * u));
      const y = cy + sin(u * PI * 2.1 + i) * .045;
      const z = Math.max(-radius, Math.min(radius, cz + sin(a) * len * u));
      if (s > 0) {
        const g0 = .85 + .45 * sin(u * PI);
        pos.push(px, py, pz, x, y, z);
        col.push(base.r * g0, base.g * g0, base.b * g0, base.r * g0, base.g * g0, base.b * g0);
      }
      px = x; py = y; pz = z;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.add(new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true })));
  if (withHeroRed) {
    const rPts = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, a = -.9 + u * 2.4 + .45 * sin(u * PI * 4), r = radius * (.18 + .38 * sin(u * PI) + .08 * cos(u * PI * 5));
      rPts.push(V(r * cos(a) * .74, .035 + .045 * sin(u * PI * 3), r * sin(a) * .74));
    }
    const rGeo = new T.TubeGeometry(new T.CatmullRomCurve3(rPts), 40, .0016, 6, false);
    const rMat = new T.MeshStandardMaterial({ color: 0xae2610, emissive: 0x2a0602, roughness: .30, metalness: .14 });
    g.add(new T.Mesh(rGeo, rMat));
  }
  return g;
}

let puffMap;
function puff() {
  if (puffMap) return puffMap;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'), rnd = random(5);
  for (let i = 0; i < 42; i++) {
    const a = rnd() * 6.28, d = rnd() * 30, r = 15 + rnd() * 20;
    const X = 64 + d * cos(a), Y = 64 + d * sin(a);
    const g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, 'rgba(255,255,255,.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  return (puffMap = new T.CanvasTexture(c));
}

export function smoke(n, path, { size = .45, grow = 1.4, color = 0xdbe5ec, opacity = .26, speed = .18, seed = 3, fade = .14 } = {}) {
  const g = new T.Group(), rnd = random(seed), list = [];
  for (let i = 0; i < n; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: puff(), color, transparent: true, opacity: 0, depthWrite: false, rotation: rnd() * 6.28 }));
    s.renderOrder = 7;
    g.add(s);
    list.push([s, i / n + rnd() * .03, rnd() * 2 - 1, rnd() * 2 - 1]);
  }
  g.update = (t, k = 1) => list.forEach(([s, o, a, b]) => {
    const u = (o + t * speed) % 1;
    s.position.copy(path(u, a, b));
    s.scale.setScalar(size * (.5 + grow * u));
    s.material.opacity = k * opacity * Math.min(1, u / fade) * (1 - u) ** .85;
  });
  g.update(0);
  return g;
}

export function celebrationPetals(count = 70, seed = 53) {
  const g = new T.Group(), rnd = random(seed), items = [];
  const mats = [
    new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.35, .15), side: T.DoubleSide }),
    new T.MeshBasicMaterial({ color: new T.Color(2.2, .75, .12), side: T.DoubleSide }),
    new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.0, .45), side: T.DoubleSide }),
  ];
  const geo = new T.PlaneGeometry(.024, .016);
  for (let i = 0; i < count; i++) {
    const m = new T.Mesh(geo, mats[i % mats.length]);
    g.add(m);
    items.push([m, (rnd() - .5) * 2.8, rnd(), (rnd() - .5) * 1.8 - .5, .3 + rnd() * .4, rnd() * 6.28]);
  }
  g.update = (t, k = 1) => items.forEach(([m, x, y0, z, sp, ph]) => {
    const u = (y0 + t * sp * .45) % 1;
    m.visible = k > .02;
    m.position.set(x + .12 * sin(t * 2.4 + ph), 2.5 - u * 2.3, z + .1 * cos(t * 2 + ph));
    m.rotation.set(t * 3 + ph, t * 4.2 + ph, ph);
  });
  return g;
}

export function sparkleMotes(count = 45, spread = 1.6, seed = 91) {
  const g = new T.Group(), rnd = random(seed), items = [];
  const geo = new T.SphereGeometry(.0026, 6, 4);
  const mat = new T.MeshBasicMaterial({ color: new T.Color(1.75, 1.35, .65), toneMapped: false });
  for (let i = 0; i < count; i++) {
    const m = new T.Mesh(geo, mat);
    g.add(m);
    items.push([m, (rnd() - .5) * spread, rnd() * 1.4 + .15, (rnd() - .5) * spread, rnd() * 6.28]);
  }
  g.update = (t, cx = 0, cy = 0, cz = 0) => items.forEach(([m, x, y, z, ph]) => {
    m.position.set(cx + x + .04 * sin(t * 1.4 + ph), cy + y + .05 * cos(t * 1.8 + ph), cz + z);
    m.scale.setScalar(.5 + .4 * sin(t * 4 + ph));
  });
  return g;
}
