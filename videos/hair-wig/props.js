import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, random, fineHairLock, tangledBoriHair, makeSingleRedStrand } from './effects.js';
import { addRealHairFibers } from './tailor.js';

const { sin, cos, PI } = Math;

let blobMap;
export function contact(w, d, opacity = .68) {
  if (!blobMap) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(.52, 'rgba(0,0,0,.52)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    blobMap = new T.CanvasTexture(c);
  }
  const o = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blobMap, transparent: true, depthWrite: false, opacity }));
  o.rotation.x = -PI / 2;
  o.position.y = .005;
  o.renderOrder = 1;
  return o;
}

export function add(g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(geo, m);
  m && (o.castShadow = o.receiveShadow = true);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  g.add(o);
  return o;
}

export function box(g, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, round = 0) {
  const geo = round ? new RoundedBoxGeometry(w, h, d, 3, round) : new T.BoxGeometry(w, h, d);
  const s = m.userData?.s;
  if (s) {
    const { position: p, normal: n, uv } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
      const X = Math.abs(n.getX(i)) > .6, Y = Math.abs(n.getY(i)) > .6;
      uv.setXY(i, ((X ? p.getZ(i) : p.getX(i)) + x) * s, ((Y ? p.getZ(i) : p.getY(i)) + (Y ? z : y)) * s);
    }
  }
  return add(g, geo, m, x, y, z, rx, ry, rz);
}

export function wire(g, pts, r, m, closed = false) {
  return add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), closed), pts.length * 10, r, 7, closed), m);
}

export const std = (color, roughness = .6, metalness = 0, more = {}) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, ...more });

export function labelBoard(title, sub, bg = '#7c1d15', fg = '#fff1c7', border = '#f0ba64') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, 1024, 256);
  x.strokeStyle = border;
  x.lineWidth = 6;
  x.strokeRect(10, 10, 1004, 236);
  x.fillStyle = fg;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = 'bold 90px Poppins, Arial';
  x.fillText(title, 512, sub ? 105 : 128, 920);
  if (sub) {
    x.font = 'bold 40px Poppins, Arial';
    x.fillText(sub, 512, 188, 900);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return std(0xffffff, .75, .05, { map });
}

export function makeGarland(g, x, y, z, w, dropH, rnd) {
  const red = std(0xb82414, .7), org = std(0xff8c12, .65), gold = std(0xffbe2e, .6), leaf = std(0x365b1e, .8);
  const mats = [org, gold, org, red];
  const n = Math.max(8, Math.round(w * 20));
  for (let i = 0; i <= n; i++) {
    const u = i / n, px = x + (u - .5) * w, py = y - dropH * sin(PI * u);
    add(g, new T.SphereGeometry(.03 + .007 * rnd(), 7, 5), mats[i % 4], px, py, z).castShadow = false;
    if (i % 5 === 0) {
      const m = add(g, new T.SphereGeometry(.015, 5, 4), leaf, px, py - .045, z);
      m.scale.set(.6, 2.0, .6);
      m.castShadow = false;
    }
  }
}

export function makeComb(matWood) {
  const g = new T.Group();
  box(g, matWood, 0, 0, 0, .14, .014, .009, 0, 0, 0, .003);
  for (let i = -9; i <= 9; i++) {
    add(g, new T.BoxGeometry(.0028, .036, .005), matWood, i * .0068, -.022, 0);
  }
  return g;
}

// Fine-fiber realistic natural dark human hair bundle.
export function makeHairBundle() {
  const g = new T.Group();
  g.add(fineHairLock({ count: 260, length: .13, spread: .032, curl: .016, droop: .03, seed: 23 }));
  return g;
}

export function makeSteelDabba(r = .088, h = .135) {
  const g = new T.Group();
  const chrome = std(0xeef3f7, .06, .98, { envMapIntensity: 1.8 });
  const pts = [
    [0, 0], [r * .9, 0], [r, .012], [r, h * .82], [r * 1.04, h * .84],
    [r * 1.04, h * .98], [r * .98, h], [r * .25, h * 1.04], [r * .22, h * 1.14], [0, h * 1.15],
  ].map(([x, y]) => new T.Vector2(x, y));
  add(g, new T.LatheGeometry(pts, 36), chrome);
  add(g, new T.TorusGeometry(r * 1.02, .004, 8, 36), chrome, 0, h * .83, 0, PI / 2);
  add(g, new T.SphereGeometry(.016, 12, 10), chrome, 0, h * 1.16, 0);
  return g;
}

export function makeTokri() {
  const g = new T.Group();
  const cane = std(0xb38246, .88, .05);
  const pts = [[0, -.012], [.16, -.008], [.22, .08], [.25, .16], [.24, .16], [.20, .09], [0, .02]].map(([x, y]) => new T.Vector2(x, y));
  add(g, new T.LatheGeometry(pts, 32), cane);
  add(g, new T.CylinderGeometry(.145, .145, .016, 24), cane, 0, -.004, 0);
  add(g, new T.TorusGeometry(.245, .014, 8, 32), std(0x885c2d, .9), 0, .16, 0, PI / 2);
  const d1 = makeSteelDabba(.072, .11); d1.position.set(-.07, .03, .02); d1.rotation.z = .12;
  const d2 = makeSteelDabba(.065, .095); d2.position.set(.075, .03, -.03); d2.rotation.z = -.1;
  const chrome = std(0xeef3f7, .06, .98, { envMapIntensity: 1.75 });
  const plate = add(g, new T.CylinderGeometry(.13, .10, .018, 28), chrome, .01, .16, .04, .28, 0, -.15);
  g.add(d1, d2, plate);
  return g;
}

// Detailed multi-layered bevel luxury gift box with silk bow, brass clasp, & velvet trim.
export function makeGiftBox(opened = false) {
  const g = new T.Group();
  const blackMat = std(0x16191e, .32, .16);
  const velvetMat = std(0x6e1018, .92, .02);
  const goldMat = std(0xf2be4b, .20, .90, { envMapIntensity: 1.65 });
  const silkBow = std(0xe6b244, .34, .45);

  box(g, blackMat, 0, .06, 0, .30, .12, .23, 0, 0, 0, .012);
  // Plush crimson velvet tray & brass bezel elevated cleanly above lid seam (no z-fighting)
  box(g, velvetMat, 0, .126, 0, .276, .006, .206);
  box(g, goldMat, 0, .123, 0, .288, .004, .218);
  box(g, goldMat, 0, .116, 0, .304, .010, .234, 0, 0, 0, .004);
  box(g, goldMat, 0, .06, 0, .306, .018, .028, 0, 0, 0, .003);
  box(g, goldMat, 0, .06, 0, .028, .018, .236, 0, 0, 0, .003);
  // Brass front clasp & plate
  box(g, goldMat, 0, .105, .118, .038, .028, .012, 0, 0, 0, .004);
  const plate = new T.Mesh(new T.PlaneGeometry(.21, .088), labelBoard('ROYAL HAIR', 'PREMIUM WIGS', '#15171b', '#f8cf68', '#d9a438'));
  plate.position.set(0, .058, .117);
  g.add(plate);

  // Lid with velvety rim & double satin bow loops
  const lid = new T.Group();
  lid.position.set(0, .126, -.115);
  box(lid, blackMat, 0, .018, .115, .312, .036, .242, 0, 0, 0, .012);
  box(lid, velvetMat, 0, .003, .115, .28, .006, .21);
  box(lid, silkBow, 0, .037, .115, .316, .007, .028);
  box(lid, silkBow, 0, .037, .115, .028, .007, .246);
  for (const s of [-1, 1]) {
    const loop = add(lid, new T.TorusGeometry(.034, .009, 10, 22), silkBow, s * .034, .052, .115, .2, 0, s * .35);
    loop.scale.set(1.2, .75, .7);
  }
  add(lid, new T.SphereGeometry(.016, 12, 10), silkBow, 0, .050, .115);
  if (opened) lid.rotation.x = -.75;
  g.add(lid);
  g.userData.lid = lid;
  g.userData.setOpen = k => { lid.rotation.x = -Math.max(0, Math.min(1.25, k)) * 1.28; };
  return g;
}

// Shared 8,500-strand matte-silk 360-degree Hero Wig mesh with opaque dark inner cap + optional single henna highlight lock.
export function makeWigMesh(withHenna = true) {
  const g = new T.Group();
  const underMat = std(0x0d0908, .96, .01);
  const crown = add(g, new T.SphereGeometry(.090, 28, 18, 0, PI * 2, 0, PI * .50), underMat);
  crown.scale.set(.92, .77, 1.06);
  const fibers = addRealHairFibers(null, crown, V(0, -.024, .082), 8500, withHenna);
  g.add(fibers);
  if (withHenna) {
    // Subtle unmistakable single mehndi-auburn hair lock integrated neatly into front-right temple bang
    const strand = makeSingleRedStrand(.09);
    strand.position.set(.024, .054, .078);
    strand.rotation.set(.36, .45, -.42);
    g.add(strand);
  }
  return g;
}

// Shared gold-framed dark aviator sunglasses mesh (table prop & Hero Papa).
export function makeAviators() {
  const g = new T.Group();
  const darkLens = new T.MeshPhysicalMaterial({ color: 0x0b0d10, roughness: .05, metalness: .32, clearcoat: 1, clearcoatRoughness: .03 });
  const frame = std(0xd4ad5a, .22, .92);
  for (const s of [-1, 1]) {
    const lens = add(g, new T.CylinderGeometry(.024, .021, .006, 20), darkLens, s * .034, -.002, .028, PI / 2);
    lens.scale.set(1.18, 1, .84);
    const rim = add(g, new T.TorusGeometry(.024, .0024, 8, 28), frame, s * .034, -.002, .029);
    rim.scale.set(1.18, .84, 1);
    wire(g, [[s * .061, .002, .026], [s * .076, .004, -.04], [s * .074, -.015, -.095]], .0022, frame);
  }
  add(g, new T.BoxGeometry(.022, .004, .004), frame, 0, .006, .029);
  add(g, new T.BoxGeometry(.056, .0035, .0035), frame, 0, .016, .029);
  return g;
}

// Photoreal multi-component Indian Eicher/Tata Logistics Cargo Truck (replaces blocky toy truck).
export function makeRealisticCargoTruck() {
  const g = new T.Group();
  const bodyPaint = new T.MeshPhysicalMaterial({ color: 0xcfd7dc, roughness: .28, metalness: .22, clearcoat: .7, clearcoatRoughness: .16 });
  const liveryBlue = std(0x185060, .38, .28);
  const containerSteel = std(0xbec8ce, .38, .62, { envMapIntensity: 1.3 });
  const chassisDark = std(0x1b1e22, .62, .45);
  const bumperDark = std(0x282d33, .46, .35);
  const tireMat = std(0x16181a, .90, .02);
  const alloyMat = std(0xc4cdd4, .22, .90, { envMapIntensity: 1.5 });
  const chrome = std(0xd8e0e6, .12, .95, { envMapIntensity: 1.6 });
  const glass = new T.MeshPhysicalMaterial({ color: 0x0b151f, roughness: .06, metalness: .12, clearcoat: 1, opacity: .94 });
  const cabInterior = std(0x191d22, .9);
  const headGlow = new T.MeshBasicMaterial({ color: new T.Color(4.0, 3.5, 2.4), toneMapped: false });
  const amberGlow = new T.MeshBasicMaterial({ color: new T.Color(3.4, 1.7, .18), toneMapped: false });
  const tailGlow = new T.MeshBasicMaterial({ color: new T.Color(3.6, .22, .12), toneMapped: false });
  const beamMat = new T.MeshBasicMaterial({ color: 0xffefbe, transparent: true, opacity: .16, depthWrite: false, blending: T.AdditiveBlending });

  // Heavy I-beam steel chassis rails & rear bumper guard
  for (const s of [-1, 1]) box(g, chassisDark, -.2, .52, s * .42, 6.2, .16, .10);
  box(g, bumperDark, -3.15, .52, 0, .14, .18, 2.15, 0, 0, 0, .02);
  box(g, std(0xa82018, .4), -3.225, .52, 0, .02, .05, 1.98);

  // Sculpted Cab Nose & Crew Cabin (x = 1.15..3.05) with side door windows, handles & livery stripe
  box(g, bodyPaint, 2.15, 1.56, 0, 1.72, 1.58, 2.08, 0, 0, 0, .10);
  box(g, liveryBlue, 2.12, 1.16, 0, 1.68, .22, 2.10, 0, 0, 0, .02);
  box(g, cabInterior, 2.18, 1.74, 0, 1.38, .85, 1.82);
  for (const s of [-1, 1]) {
    // Tinted side cab door windows, rubber seal trim, door seam & chrome handle
    box(g, chassisDark, 2.24, 1.84, s * 1.04, 1.08, .64, .03, 0, 0, 0, .02);
    box(g, glass, 2.26, 1.85, s * 1.05, 1.00, .56, .025, 0, 0, 0, .02);
    box(g, chassisDark, 1.70, 1.24, s * 1.045, .025, 1.2, .02);
    box(g, chrome, 1.84, 1.32, s * 1.06, .16, .04, .03);
    add(g, new T.BoxGeometry(.09, .05, .03), amberGlow, 2.68, 1.08, s * 1.055);
  }
  // Sloped windshield surround & recessed tinted glass + twin wiper blades
  box(g, bodyPaint, 2.82, 1.12, 0, .58, .72, 2.06, 0, 0, -.12, .08);
  box(g, chassisDark, 2.88, 1.82, 0, .12, .68, 1.88, 0, 0, .16, .02);
  box(g, glass, 2.91, 1.82, 0, .06, .62, 1.80, 0, 0, .16);
  for (const z of [-.42, .42]) box(g, chassisDark, 2.96, 1.62, z, .025, .025, .44, .35, .1, 0);
  // Chrome horizontal slatted radiator grille + Indian emblem disc
  box(g, chassisDark, 3.09, 1.12, 0, .06, .42, 1.36, 0, 0, 0, .02);
  for (let i = -2; i <= 2; i++) box(g, chrome, 3.12, 1.12 + i * .072, 0, .03, .024, 1.30);
  add(g, new T.CylinderGeometry(.065, .065, .03, 18), chrome, 3.13, 1.38, 0, 0, 0, PI / 2);
  // Stepped steel front bumper, tow hooks, projector headlamps + volumetric light cones
  box(g, bumperDark, 3.12, .62, 0, .34, .24, 2.12, 0, 0, 0, .04);
  for (const s of [-1, 1]) {
    box(g, chassisDark, 3.15, .64, s * .76, .08, .12, .28, 0, 0, 0, .02);
    add(g, new T.CylinderGeometry(.055, .055, .05, 14), headGlow, 3.16, .64, s * .76, 0, 0, PI / 2);
    add(g, new T.SphereGeometry(.034, 10, 8), amberGlow, 3.15, .64, s * .94);
    const beam = add(g, new T.ConeGeometry(.95, 4.8, 16, 1, true), beamMat, 5.45, .36, s * .76, 0, 0, PI / 2 + .06);
    beam.castShadow = beam.receiveShadow = false;
    wire(g, [[2.62, 2.04, s * 1.02], [2.82, 2.08, s * 1.28], [2.82, 1.62, s * 1.28], [2.62, 1.64, s * 1.02]], .012, chrome);
    box(g, chassisDark, 2.83, 1.85, s * 1.30, .06, .34, .14, 0, 0, 0, .01);
    box(g, chrome, 2.05, .68, s * 1.03, .52, .05, .14);
    add(g, new T.SphereGeometry(.035, 8, 6), amberGlow, 2.75, 2.40, s * .55);
  }
  box(g, liveryBlue, 1.95, 2.48, 0, 1.25, .28, 1.88, 0, 0, -.18, .06);
  const fPlate = new T.Mesh(new T.PlaneGeometry(.46, .11), labelBoard('UP 14 BT 4092', '', '#ffb81c', '#181410', '#181410'));
  fPlate.position.set(3.295, .61, 0);
  fPlate.rotation.y = PI / 2;
  g.add(fPlate);

  // Corrugated Insulated Logistics Container Box (x = -3.05..+1.10, crisp steel ribs & perimeter trims)
  box(g, containerSteel, -.98, 1.76, 0, 4.18, 1.98, 2.22, 0, 0, 0, .04);
  for (let i = -9; i <= 9; i++) {
    box(g, bodyPaint, -.98 + i * .205, 1.76, 0, .045, 1.84, 2.24);
  }
  box(g, chassisDark, -.98, .78, 0, 4.22, .10, 2.26, 0, 0, 0, .02);
  box(g, chrome, -.98, 2.74, 0, 4.22, .07, 2.26, 0, 0, 0, .02);
  for (const s of [-1, 1]) {
    const sb = new T.Mesh(new T.PlaneGeometry(2.6, .58), labelBoard('ALL INDIA PERMIT', 'Pura Logistics • @pura_scene', '#113c35', '#ffe8a8'));
    sb.position.set(-.98, 1.74, s * 1.132);
    sb.rotation.y = s < 0 ? PI : 0;
    g.add(sb);
    // Side diesel tank, wheel mudguards & mudflaps
    add(g, new T.CylinderGeometry(.22, .22, .85, 16), chrome, .55, .66, s * .94, PI / 2, 0, PI / 2);
    add(g, new T.BoxGeometry(.03, .10, .24), tailGlow, -3.10, .74, s * .84);
    add(g, new T.SphereGeometry(.03, 8, 6), amberGlow, -.98, .82, s * 1.13);
    add(g, new T.SphereGeometry(.03, 8, 6), amberGlow, -2.8, .82, s * 1.13);
  }

  // 6 Heavy-Duty Rotating Wheels with multi-spoke alloy hubs & recessed axles
  const wheels = [];
  for (const [wx, wScale] of [[2.22, 1.0], [-1.35, 1.0], [-2.38, 1.0]]) {
    for (const s of [-1, 1]) {
      const wg = new T.Group();
      wg.position.set(wx, .44, s * .98);
      // Mudguard fender arch & rubber mudflap
      add(g, new T.CylinderGeometry(.53, .53, .30, 18, 1, true, 0, PI), chassisDark, wx, .46, s * .98, 0, PI / 2, PI / 2);
      if (wx < 0) box(g, chassisDark, wx - .46, .34, s * .98, .03, .32, .28);
      // Rubber tire + recessed drum + 6-lug dished steel hub
      add(wg, new T.CylinderGeometry(.44 * wScale, .44 * wScale, .28, 28), tireMat, 0, 0, 0, PI / 2);
      add(wg, new T.TorusGeometry(.36 * wScale, .078 * wScale, 10, 28), tireMat, 0, 0, s * .06);
      add(wg, new T.CylinderGeometry(.24, .24, .30, 20), alloyMat, 0, 0, 0, PI / 2);
      add(wg, new T.CylinderGeometry(.09, .10, .34, 14), chassisDark, 0, 0, 0, PI / 2);
      for (let k = 0; k < 6; k++) {
        const a = k * PI / 3;
        add(wg, new T.CylinderGeometry(.016, .016, .33, 6), chrome, .15 * cos(a), .15 * sin(a), 0, PI / 2);
      }
      g.add(wg);
      wheels.push(wg);
    }
  }
  g.userData.wheels = wheels;
  g.userData.spin = (x, r = .44) => {
    wheels.forEach(w => { w.rotation.z = -x / r; });
  };
  return g;
}

// Open rear interior cargo bay of logistics truck for realistic Shot 22 loading scene.
export function makeCargoBayInterior() {
  const g = new T.Group();
  const floorWood = std(0x6b4b32, .85, .04);
  const galvWall = std(0x7e8a92, .45, .62);
  const carton = std(0xa87c4f, .86, .03);
  const tape = std(0xd8b878, .55, .05);
  box(g, floorWood, 0, .74, 0, 2.2, .06, 2.8);
  box(g, galvWall, -1.06, 1.65, 0, .06, 1.85, 2.8);
  box(g, galvWall, 1.06, 1.65, 0, .06, 1.85, 2.8);
  box(g, galvWall, 0, 1.65, -1.36, 2.15, 1.85, .06);
  box(g, galvWall, 0, 2.55, 0, 2.15, .06, 2.8);
  for (let z = -1.2; z <= 1.2; z += .30) {
    box(g, std(0x555e64, .4, .7), -1.02, 1.65, z, .03, 1.78, .05);
    box(g, std(0x555e64, .4, .7), 1.02, 1.65, z, .03, 1.78, .05);
  }
  // Stacked brown logistics shipping cartons + heavy wooden pallet on floor
  box(g, std(0x88623d, .9), 0, .82, -.45, 1.15, .09, 1.15);
  for (const [cx, cy, cz, w, h, d] of [
    [-.62, 1.02, -.72, .56, .48, .52], [-.62, 1.48, -.78, .52, .42, .48],
    [.58, 1.02, -.68, .58, .48, .54], [0, .98, -.88, .52, .42, .44],
  ]) {
    box(g, carton, cx, cy, cz, w, h, d, 0, 0, 0, .01);
    box(g, tape, cx, cy + h * .5 + .003, cz, w * .98, .005, .05);
  }
  // Overhead cargo bay LED bar
  box(g, new T.MeshBasicMaterial({ color: new T.Color(2.8, 2.6, 2.2), toneMapped: false }), 0, 2.50, -.2, .65, .03, .12);
  return g;
}

export function makeScale() {
  const g = new T.Group();
  const brass = std(0xd8a23e, .24, .92, { envMapIntensity: 1.6 });
  const dark = std(0x28201b, .65, .4);
  add(g, new T.CylinderGeometry(.095, .115, .025, 24), dark, 0, .012, 0);
  add(g, new T.CylinderGeometry(.016, .02, .44, 16), brass, 0, .23, 0);
  const beam = new T.Group();
  beam.position.set(0, .44, 0);
  add(beam, new T.BoxGeometry(.48, .018, .018), brass);
  for (const s of [-1, 1]) {
    const pan = new T.Group();
    pan.position.set(s * .22, 0, 0);
    for (let k = 0; k < 3; k++) {
      const a = k * 2 * PI / 3;
      wire(pan, [[0, 0, 0], [.072 * cos(a), -.21, .072 * sin(a)]], .002, brass);
    }
    add(pan, new T.CylinderGeometry(.092, .058, .022, 24), brass, 0, -.215, 0);
    if (s > 0) {
      // Brass 1 KG standard weight inside right pan
      add(pan, new T.CylinderGeometry(.032, .036, .042, 6), brass, 0, -.185, 0);
    }
    beam.add(pan);
  }
  g.add(beam);
  g.userData.beam = beam;
  return g;
}

export function makeBoriAndTangle(rnd, withHeroRed = false) {
  const g = new T.Group();
  const burlap = std(0x8e6b43, .95, .02);
  const pts = [[0, 0], [.32, 0], [.42, .22], [.40, .52], [.34, .74], [.39, .82], [.28, .80], [.26, .48], [0, .44]].map(([x, y]) => new T.Vector2(x, y));
  add(g, new T.LatheGeometry(pts, 32), burlap);
  add(g, new T.TorusGeometry(.345, .014, 8, 28), std(0x583c22, .9), 0, .71, 0, PI / 2);

  // Realistic cloud of 2,200 fine curly hair strands + optional Maa's one hidden mehndi strand
  const nest = tangledBoriHair(.34, 88, withHeroRed);
  nest.position.set(0, .72, 0);
  g.add(nest);
  return g;
}

export function makeShampooAndSorting(rnd) {
  const g = new T.Group();
  const oak = std(0x7c4e2c, .76, .04);
  const steel = std(0xcbd3d8, .18, .92, { envMapIntensity: 1.5 });
  box(g, oak, 0, .75, 0, 2.5, .06, .95);
  for (const x of [-1.15, 1.15]) for (const z of [-.4, .4]) box(g, oak, x, .37, z, .07, .74, .07);

  // Stainless steel Shampoo Wash Basin (x = -0.68)
  const tub = new T.Group();
  tub.position.set(-.68, .78, 0);
  const pts = [[0, 0], [.30, 0], [.36, .22], [.38, .24], [.34, .24], [.32, .20], [.27, .02], [0, .02]].map(([x, y]) => new T.Vector2(x, y));
  add(tub, new T.LatheGeometry(pts, 32), steel);
  const soapyWater = new T.MeshPhysicalMaterial({ color: 0x9ce2ef, transmission: .45, opacity: .82, transparent: true, roughness: .08, clearcoat: .9 });
  add(tub, new T.CylinderGeometry(.325, .29, .14, 32), soapyWater, 0, .09, 0);

  const bubbleMat = new T.MeshPhysicalMaterial({ color: 0xf4fcff, roughness: .05, clearcoat: 1, transparent: true, opacity: .88 });
  const bubbles = [];
  for (let i = 0; i < 42; i++) {
    const a = rnd() * 6.28, rad = rnd() * .27, s = .012 + rnd() * .024;
    const b = add(tub, new T.SphereGeometry(s, 10, 8), bubbleMat, rad * cos(a), .165 + rnd() * .02, rad * sin(a));
    bubbles.push({ b, y: b.position.y, ph: i * .9 });
  }
  const wetBundle = fineHairLock({ count: 320, length: .38, spread: .09, curl: .022, droop: .015, seed: 77 });
  wetBundle.position.set(0, .155, 0);
  tub.add(wetBundle);
  g.add(tub);

  // Brass Carding Hackle & Length Sorting Pad (x = +0.58)
  const pad = new T.Group();
  pad.position.set(.58, .79, 0);
  box(pad, std(0xf2ead6, .9), 0, .01, 0, .96, .02, .72);
  box(pad, std(0xc89a45, .3, .85), -.34, .03, 0, .06, .04, .38);
  for (let i = -5; i <= 5; i++) add(pad, new T.CylinderGeometry(.0025, .001, .06, 8), steel, -.34, .07, i * .03);

  const shortStrands = [];
  for (let i = -7; i <= 7; i++) {
    const z = i * .034;
    if (i % 3 === 0) {
      const m = fineHairLock({ count: 24, length: .26, spread: .012, curl: .006, colors: [0x3b322c, 0x4f453d], droop: 0, seed: 10 + i });
      m.position.set(-.18, .034, z);
      pad.add(m);
      shortStrands.push(m);
    } else {
      const longLock = fineHairLock({ count: 26, length: .64, spread: .012, curl: .005, droop: 0, seed: 30 + i });
      longLock.position.set(.02, .035, z);
      pad.add(longLock);
    }
  }
  // Maa's unmistakable long mehndi-red strand surviving cleanly on the sorting pad
  const padRedStrand = makeSingleRedStrand(.52);
  padRedStrand.position.set(.04, .042, 0);
  pad.add(padRedStrand);
  g.add(pad);
  g.userData.updateWorkshop = (t, dropShort = 0) => {
    bubbles.forEach(({ b, y, ph }) => { b.position.y = y + .008 * sin(t * 4 + ph); });
    shortStrands.forEach((m, k) => {
      const s = Math.max(0, Math.min(1, dropShort * 1.4 - k * .12));
      m.position.x = -.18 + .25 * s;
      m.position.y = .034 - .05 * s * s;
      m.position.z += .001 * s;
      m.visible = s < .95;
    });
  };
  return g;
}

export function makeLaceKnottingRig() {
  const g = new T.Group();
  const blockMat = std(0xc99c6d, .72, .05);
  const laceMat = std(0xdecab2, .65, .05, { transparent: true, opacity: .88 });
  const steel = std(0xeef4f8, .10, .96, { envMapIntensity: 1.8 });
  const brass = std(0xcf9b42, .28, .88);

  add(g, new T.CylinderGeometry(.14, .16, .16, 28), blockMat, 0, .08, 0);
  add(g, new T.SphereGeometry(.145, 28, 18, 0, PI * 2, 0, PI * .52), blockMat, 0, .155, 0);

  const grid = new T.Group();
  grid.position.set(0, .16, 0);
  const R = .152;
  for (let i = -5; i <= 5; i++) {
    const ptsA = [], ptsB = [], u0 = i * .16;
    for (let j = -5; j <= 5; j++) {
      const v0 = j * .16;
      ptsA.push([R * sin(u0), R * cos(u0) * cos(v0), R * cos(u0) * sin(v0)]);
      ptsB.push([R * sin(v0), R * cos(v0) * cos(u0), R * cos(v0) * sin(u0)]);
    }
    wire(grid, ptsA, .0014, laceMat);
    wire(grid, ptsB, .0014, laceMat);
  }
  g.add(grid);

  // Fine glossy ventilated hair wisps popping onto each hexagonal hole
  const knots = [];
  for (let ix = -3; ix <= 3; ix++) for (let iz = -3; iz <= 3; iz++) {
    const ax = ix * .17, az = iz * .17;
    const x = R * sin(ax), y = R * cos(ax) * cos(az), z = R * cos(ax) * sin(az);
    const tuft = fineHairLock({
      count: 28, length: .11, spread: .012, curl: .009,
      colors: [0x140f0c, 0x241913], droop: .02, seed: 200 + ix * 9 + iz,
    });
    tuft.position.set(x, y, z);
    tuft.rotation.set(az * .6, .4, PI / 2 - ax * .5);
    grid.add(tuft);
    knots.push({ m: tuft, order: (iz + 3) * 7 + (ix + 3) });
  }

  const needle = new T.Group();
  add(needle, new T.CylinderGeometry(.008, .011, .16, 16), brass, 0, .14, 0);
  add(needle, new T.CylinderGeometry(.0016, .003, .11, 12), steel, 0, .01, 0);
  wire(needle, [[0, -.045, 0], [.005, -.052, 0], [.002, -.046, 0]], .0014, steel);
  const hookedRed = makeSingleRedStrand(.13);
  hookedRed.position.set(-.012, -.095, .012);
  hookedRed.rotation.set(.3, .5, 1.15);
  needle.add(hookedRed);
  needle.rotation.set(.42, 0, -.28);
  g.add(needle);

  g.userData.updateKnotting = (u, t) => {
    const wave = u * knots.length;
    knots.forEach(({ m, order }) => { m.visible = order <= wave + 5; });
    const dip = .028 * Math.abs(sin(t * 9));
    needle.position.set(.02 + .02 * sin(t * 2), .34 - dip, .04 + .02 * cos(t * 2));
  };
  return g;
}
