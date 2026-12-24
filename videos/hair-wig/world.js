import * as T from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import {
  V, random, fineHairLock, makeSingleRedStrand, smoke, celebrationPetals, sparkleMotes,
} from './effects.js';
import {
  contact, add, box, wire, std, labelBoard, makeGarland,
  makeComb, makeHairBundle, makeSteelDabba, makeTokri, makeGiftBox,
  makeWigMesh, makeAviators, makeRealisticCargoTruck, makeCargoBayInterior,
  makeScale, makeBoriAndTangle, makeShampooAndSorting, makeLaceKnottingRig,
} from './props.js';
import { makeActor } from './characters.js';

const { sin, cos, PI } = Math;

export async function makeWorld(renderer) {
  const scene = new T.Scene();
  const L = new T.TextureLoader();
  const preview = !location.search.includes('export') && !location.search.includes('scale=1.5');
  const hdr = await new HDRLoader().loadAsync('/assets/sunset.hdr');
  hdr.mapping = T.EquirectangularReflectionMapping;
  const env = new T.PMREMGenerator(renderer).fromEquirectangular(hdr).texture;
  scene.environment = env;

  const surf = {};
  await Promise.all([
    ['blue', 'blue_plaster_weathered', .55],
    ['clay', 'clay_plaster', .5],
    ['brick', 'brick_wall_001', .55],
    ['cobble', 'cobblestone_floor_03', .42],
    ['wood', 'oak_wood_planks', 1.1],
    ['redwall', 'red_plaster_weathered', .55],
  ].map(async ([k, n, s]) => {
    const [map, normalMap, arm] = await Promise.all(['Diffuse', 'nor_gl', 'arm'].map(x => L.loadAsync(`/assets/${n}${x}.jpg`)));
    map.colorSpace = T.SRGBColorSpace;
    for (const t of [map, normalMap, arm]) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 2;
    }
    surf[k] = (color = 0xffffff, more = {}) =>
      new T.MeshStandardMaterial({ map, normalMap, roughnessMap: arm, aoMap: arm, aoMapIntensity: .7, color, userData: { s }, ...more });
  }));

  const G = () => { const g = new T.Group(); scene.add(g); return g; };
  const rnd = random(108);
  const brass = std(0xc89443, .28, .9), steel = std(0xcfd6db, .16, .92);

  // ---------- 1. Indian Home Veranda & Courtyard ----------
  const house = G();
  box(house, surf.cobble(0xcab69b), 0, -.05, .8, 12, .1, 10);
  box(house, surf.clay(0xf1dec2), -2.2, 1.45, -1.9, 4.1, 2.9, .24);
  box(house, surf.clay(0xf1dec2), 2.2, 1.45, -1.9, 4.1, 2.9, .24);
  box(house, surf.clay(0xf1dec2), 0, .55, -1.9, .4, 1.15, .24);
  box(house, surf.clay(0xf1dec2), 0, 2.20, -1.9, .4, 1.48, .24);
  box(house, surf.brick(0xbd836a), -.11, 1.32, -1.85, .17, .46, .15, 0, 0, 0, .01);
  box(house, surf.brick(0xbd836a), .11, 1.32, -1.85, .17, .46, .15, 0, 0, 0, .01);
  box(house, std(0x160e0b, .95), 0, 1.32, -1.88, .055, .44, .12);

  // Carved wooden doorway & hinged door
  const doorPivot = new T.Group();
  doorPivot.position.set(1.08, 0, -1.78);
  box(doorPivot, surf.wood(0x5f381e), .46, 1.02, 0, .92, 2.04, .08, 0, 0, 0, .01);
  for (let i = -2; i <= 2; i++) box(doorPivot, surf.wood(0x472713), .46 + i * .16, 1.02, .042, .03, 1.85, .02);
  add(doorPivot, new T.SphereGeometry(.032, 12, 10), brass, .82, 1.0, .06);
  house.add(doorPivot);
  box(house, surf.wood(0x4b2a16), 1.54, 2.1, -1.78, 1.08, .12, .14);
  box(house, std(0x1a1412, .9), 1.54, 1.04, -2.02, 1.0, 2.08, .04);

  // Green slatted wooden window, dressing shelf, oil bottle, sindoor dibbi & ornate mirror
  box(house, surf.wood(0x285c54), -1.55, 1.48, -1.78, .96, 1.06, .08);
  for (let i = -3; i <= 3; i++) box(house, surf.wood(0x36756b), -1.55 + i * .12, 1.48, -1.74, .03, .92, .03);
  box(house, surf.wood(0x6d3f22), -.72, 1.02, -1.68, .54, .04, .22);
  add(house, new T.CylinderGeometry(.024, .024, .10, 14), std(0x1b5c96, .35, .15), -.86, 1.09, -1.66);
  add(house, new T.CylinderGeometry(.010, .012, .02, 12), std(0xf2efe6, .4), -.86, 1.15, -1.66);
  add(house, new T.CylinderGeometry(.028, .026, .022, 16), std(0xaa161e, .45, .25), -.58, 1.05, -1.65);
  add(house, new T.SphereGeometry(.014, 10, 8), brass, -.58, 1.065, -1.65);
  add(house, new T.CylinderGeometry(.22, .22, .02, 28), brass, -.72, 1.56, -1.77, PI / 2);
  add(house, new T.CylinderGeometry(.195, .195, .024, 28), std(0xd8e5ef, .05, .95, { envMapIntensity: 1.8 }), -.72, 1.56, -1.765, PI / 2);
  // Veranda terracotta marigold pot by far left pillar
  add(house, new T.CylinderGeometry(.15, .10, .24, 18), std(0x9c4628, .85), -2.25, .12, .22);
  makeGarland(house, -2.25, .26, .22, .22, .04, rnd);

  // Veranda pillars, roof beam & ceiling fan
  box(house, surf.clay(0xe5cfa8), -2.55, 1.45, .5, .28, 2.9, .28);
  box(house, surf.clay(0xe5cfa8), 2.55, 1.45, .5, .28, 2.9, .28);
  box(house, surf.wood(0x5b351d), 0, 2.75, .5, 6.2, .18, .22);
  const fan = new T.Group();
  fan.position.set(0, 2.68, -.35);
  add(fan, new T.CylinderGeometry(.016, .016, .35, 12), std(0x322c26, .4, .6), 0, -.17, 0);
  add(fan, new T.CylinderGeometry(.09, .09, .06, 20), brass, 0, -.36, 0);
  for (let i = 0; i < 3; i++) {
    const bl = box(fan, std(0x633c23, .45, .2), 0, -.36, 0, .52, .012, .09);
    bl.rotation.y = i * 2 * PI / 3;
    bl.position.set(.28 * cos(bl.rotation.y), -.36, -.28 * sin(bl.rotation.y));
  }
  house.add(fan);

  const weddingDecor = G();
  makeGarland(weddingDecor, 1.54, 2.04, -1.68, 1.12, .22, rnd);
  makeGarland(weddingDecor, -.7, 2.66, .62, 3.2, .45, rnd);
  makeGarland(weddingDecor, 1.5, 2.66, .62, 2.4, .38, rnd);
  for (let i = -8; i <= 8; i++) {
    const bx = i * .34, by = 2.64 - .28 * cos(i * .3);
    add(weddingDecor, new T.SphereGeometry(.022, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(3.6, 2.2, .65), toneMapped: false }), bx, by, .64).castShadow = false;
  }

  // ---------- 2. Indian Gali Street & Mandi Bazaar ----------
  const street = G();
  box(street, surf.cobble(0x9b8e80), 0, -.05, 1.8, 24, .1, 12);
  const signs = [
    labelBoard('SHARMA BARTAN', 'Steel • Brass • @pura_scene', '#791c15'),
    labelBoard('THOK BAAL MANDI', 'Kilo Ke Bhaav • Wholesale', '#14443c'),
    labelBoard('GUPTA GENERAL', 'Samaan • @pura_scene', '#233b62'),
  ];
  for (let i = -2; i <= 2; i++) {
    const x = i * 4.2, m = [surf.blue(0xd6d1b6), surf.clay(0xf3d7ae), surf.brick(0xdfab8a), surf.redwall(0xf0cba8)][Math.abs(i) % 4];
    box(street, m, x, 2.6, -4.4, 4.0, 5.2, 2.4);
    box(street, surf.wood(0x643d23), x, 2.55, -3.12, 3.7, .74, .12);
    const sgn = new T.Mesh(new T.PlaneGeometry(3.4, .66), signs[Math.abs(i) % 3]);
    sgn.position.set(x, 2.55, -3.05);
    street.add(sgn);
    box(street, surf.wood(0x52311b), x, 3.05, -2.7, 3.9, .1, .95);
    for (let j = 0; j < 20; j++) box(street, std(i % 2 ? 0x265d58 : 0x5d392b, .65, .3), x, .15 + j * .09, -3.18, 3.0, .07, .06);
    makeGarland(street, x, 2.2, -2.9, 3.2, .2, rnd);
  }
  for (let i = 0; i < 4; i++) wire(street, [[-9, 4.8 + i * .06, -1.8], [-3, 4.4 + i * .1, -1.7], [3, 4.5 + i * .12, -1.75], [9, 4.9, -1.8]], .008, std(0x222226, .8));

  // Mandi wholesale counter with brass pan balance, brass weight blocks, chai glass & sacks
  const bazaar = G();
  box(bazaar, surf.wood(0x784a2a), 0, .74, -.4, 2.2, .06, .9);
  for (const x of [-1.0, 1.0]) for (const z of [-.38, .38]) box(bazaar, surf.wood(0x55331b), x, .37, z, .07, .74, .07);
  const scaleProp = makeScale();
  scaleProp.position.set(-.14, .77, -.32);
  bazaar.add(scaleProp);
  const boriBg = makeBoriAndTangle(rnd);
  boriBg.position.set(-1.15, 0, -.6);
  boriBg.scale.setScalar(.92);
  bazaar.add(boriBg);
  // Brass standard kilo weights, mandi chai glass & red Bahi-Khata ledger book on counter
  add(bazaar, new T.CylinderGeometry(.034, .038, .05, 6), brass, .36, .795, -.28);
  add(bazaar, new T.CylinderGeometry(.024, .027, .036, 6), brass, .45, .788, -.26);
  add(bazaar, new T.CylinderGeometry(.03, .022, .075, 16), new T.MeshPhysicalMaterial({ color: 0xffe4b8, transmission: .45, transparent: true, opacity: .82 }), .62, .81, -.22);
  box(bazaar, std(0x8c1919, .8), .62, .78, -.55, .22, .024, .16, 0, -.25, 0, .003);
  box(bazaar, std(0xf5ecd8, .85), .62, .781, -.55, .20, .018, .14, 0, -.25);
  const cashBundle = G();
  for (let i = 0; i < 6; i++) box(cashBundle, std(0x5ca664, .7), i * .004, i * .004, 0, .14, .003, .068, 0, i * .05);

  // ---------- 3. Macro Setups ----------
  const boriMacro = G();
  box(boriMacro, surf.cobble(0x887d72), 0, -.05, 0, 10, .1, 10);
  const boriHero = makeBoriAndTangle(rnd, true);
  boriHero.scale.setScalar(1.35);
  boriMacro.add(boriHero);
  for (const [bx, bz, ry] of [[-1.05, -.85, .5], [1.10, -.75, 1.2], [-.95, 1.05, 2.1], [1.05, .95, -.4]]) {
    const nb = makeBoriAndTangle(rnd, false);
    nb.position.set(bx, 0, bz);
    nb.rotation.y = ry;
    boriMacro.add(nb);
  }

  const workshop = G();
  box(workshop, surf.clay(0x9a8f82), 0, -.05, 0, 12, .1, 10);
  box(workshop, surf.clay(0xcfc7b8), 0, 1.5, -2.0, 9, 3.2, .2);
  const benchSet = makeShampooAndSorting(rnd);
  workshop.add(benchSet);
  const steamWash = smoke(26, (u, a, b) => V(-.68 + .12 * a + .04 * u, .96 + .62 * u, .12 * b), { size: .26, grow: 2.2, opacity: .24, speed: .28, color: 0xf0f6fa });
  workshop.add(steamWash);

  const laceStage = G();
  box(laceStage, surf.clay(0x888178), 0, -.05, 0, 8, .1, 8);
  box(laceStage, surf.wood(0x6e4324), 0, .68, -.05, 1.6, .06, .88);
  const laceRig = makeLaceKnottingRig();
  laceRig.position.set(0, .71, -.12);
  laceStage.add(laceRig);

  // Open rear truck cargo bay interior for realistic loading shot
  const cargoBay = G();
  cargoBay.add(makeCargoBayInterior());

  // Evening Indian City Boulevard with lit shopfronts, multi-story skyline, street trees, gantry & realistic Cargo Truck
  const highway = G();
  box(highway, std(0x23272c, .84), 0, -.04, .6, 70, .08, 10.5);
  box(highway, surf.cobble(0x4a433d), 0, -.02, 8.8, 70, .12, 6.2);
  box(highway, surf.cobble(0x524942), 0, -.02, -4.6, 70, .12, 3.2);
  for (let i = -16; i <= 16; i++) box(highway, std(0xf2eff0, .4), i * 1.9, .003, .6, .95, .006, .11);
  box(highway, std(0x888278, .85), 0, .24, -1.95, 70, .48, .26); // center jersey divider
  // Lit commercial Indian city market & apartment facades lining far curb (z = -4.2..-7.5)
  const bColors = [surf.clay(0xd8b48b), surf.brick(0xb8765b), surf.blue(0x7c97a8), surf.clay(0xcfc4ae), surf.redwall(0xc28a74)];
  const shopTitles = [
    ['SHARMA MEDICAL', '24 HRS', '#114d3d', '#ffeaa7'],
    ['DELHI CHAI', 'HOT SNACKS', '#7c2416', '#fff2d0'],
    ['BHARAT TEXTILES', 'SAREES • SUITS', '#233860', '#ffd875'],
    ['ROYAL MOTORS', 'SPARES', '#343a40', '#ffb833'],
    ['CITY BAKERS', 'FRESH CAKE', '#68203c', '#ffe4ec'],
  ];
  for (let i = 0; i < 11; i++) {
    const bx = -15 + i * 3.1, bh = 4.6 + (i % 3) * 1.4, bd = 2.4 + (i % 2) * .6;
    const bMat = bColors[i % bColors.length];
    box(highway, bMat, bx, bh / 2, -4.8 - bd / 2, 2.85, bh, bd);
    box(highway, std(0x2d3238, .6), bx, bh + .12, -4.8 - bd / 2, 2.95, .18, bd + .1);
    const [st, sub, bgc, fgc] = shopTitles[i % shopTitles.length];
    const sb = new T.Mesh(new T.PlaneGeometry(2.3, .55), labelBoard(st, sub, bgc, fgc));
    sb.position.set(bx, 1.95, -4.78);
    highway.add(sb);
    box(highway, new T.MeshBasicMaterial({ color: new T.Color(1.8, 1.35, .75), toneMapped: false }), bx, .95, -4.79, 2.1, 1.45, .04);
    for (let f = 1; f < 3; f++) {
      for (const wx of [-.65, .65]) {
        const lit = (i + f + (wx > 0 ? 1 : 0)) % 3 !== 0;
        box(highway, lit ? new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.25, .65), toneMapped: false }) : std(0x1e2630, .3), bx + wx, 2.15 + f * 1.35, -4.78, .55, .72, .05);
      }
    }
    // City street trees & tall golden LED streetlamps
    if (i % 2 === 0) {
      add(highway, new T.CylinderGeometry(.10, .14, 1.6, 8), surf.wood(0x4b3322), bx + 1.45, .8, -3.4);
      add(highway, new T.SphereGeometry(.75, 10, 8), std(0x2b4a26, .9), bx + 1.45, 2.0, -3.4).castShadow = false;
    }
  }
  // Distant skyline silhouette towers against evening twilight sky
  for (let i = -8; i <= 8; i++) {
    const h = 9 + Math.abs(i * 3 % 7) * 1.5;
    box(highway, std(0x182234, .9), i * 3.8, h / 2, -13.5, 3.2, h, 2.4);
  }
  // Highway overhead directional gantry ('DELHI • JAIPUR • AGRA') + curved streetlamps
  for (const x of [-6, 0, 6]) {
    box(highway, std(0x3a4046, .5, .7), x, 2.4, -2.1, .09, 4.8, .09);
    box(highway, std(0x3a4046, .5, .7), x, 4.75, -1.25, .07, .07, 1.7);
    add(highway, new T.SphereGeometry(.10, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(3.8, 2.2, .8), toneMapped: false }), x, 4.65, -.42).castShadow = false;
  }
  const gantry = new T.Mesh(new T.PlaneGeometry(3.6, .62), labelBoard('DELHI  •  JAIPUR', 'NH-48 CITY BYPASS', '#145a3a', '#ffffff', '#ffffff'));
  gantry.position.set(1.8, 4.35, -1.9);
  highway.add(gantry);

  // Photoreal Indian Logistics Cargo Truck (replaces blocky toy truck)
  const truck = makeRealisticCargoTruck();
  highway.add(truck);
  const truckDust = smoke(28, (u, a, b) => V(-3.2 - 1.6 * u, .22 + .35 * u + .08 * a, .55 + .45 * b), { size: .38, grow: 2.2, opacity: .24, speed: .45, color: 0xbcb09e });
  highway.add(truckDust);

  // Background passing sedan silhouette on far lane for lively city traffic scale
  const farCar = G();
  box(farCar, std(0x7c1d24, .22, .65), 0, .55, 0, 3.4, .65, 1.48, 0, 0, 0, .12);
  box(farCar, std(0x7c1d24, .22, .65), -.2, 1.04, 0, 1.7, .48, 1.32, 0, 0, 0, .12);
  for (const wx of [-1.05, 1.05]) for (const wz of [-.68, .68]) add(farCar, new T.CylinderGeometry(.28, .28, .18, 16), std(0x16181a, .9), wx, .28, wz, PI / 2);
  add(farCar, new T.BoxGeometry(.04, .10, .28), new T.MeshBasicMaterial({ color: new T.Color(3.5, .25, .15), toneMapped: false }), 1.71, .56, -.52);
  add(farCar, new T.BoxGeometry(.04, .10, .28), new T.MeshBasicMaterial({ color: new T.Color(3.5, .25, .15), toneMapped: false }), 1.71, .56, .52);
  highway.add(farCar);

  // Separate crisp courtyard threshold (doorstep delivery Shot 13)
  const doorstep = G();
  box(doorstep, surf.cobble(0x9a8d7e), 0, -.05, 0, 8, .1, 8);
  box(doorstep, surf.clay(0xe8d0aa), 0, 1.45, -1.9, 6, 2.9, .24);
  box(doorstep, surf.wood(0x5d371e), 0, 1.02, -1.75, .98, 2.04, .08);
  add(doorstep, new T.SphereGeometry(.032, 12, 10), brass, .36, 1.0, -1.68);
  box(doorstep, surf.cobble(0xb5a693), 0, .04, -1.28, 1.45, .08, .92);
  makeGarland(doorstep, 0, 2.04, -1.66, 1.15, .22, rnd);

  // Dressing room teak vanity corner & frosted mirror (hands-only unboxing & rear head dressing 15-16)
  const dressingRoom = G();
  box(dressingRoom, surf.cobble(0x8a7968), 0, -.05, 0, 8, .1, 8);
  box(dressingRoom, surf.clay(0xdfc8a2), 0, 1.48, -2.0, 6.5, 3.0, .24);
  box(dressingRoom, surf.wood(0x4b2a16), 0, 1.56, -1.85, .94, 1.46, .06);
  box(dressingRoom, std(0x4a3b2e, .38, .48), 0, 1.56, -1.81, .80, 1.32, .03);
  box(dressingRoom, surf.wood(0x4f2c17), 0, .71, -.52, 2.2, .06, .95, 0, 0, 0, .01);
  for (const x of [-.95, .95]) for (const z of [-.92, -.12]) box(dressingRoom, surf.wood(0x3a2010), x, .35, z, .07, .70, .07);
  box(dressingRoom, std(0x6e1018, .92, .02), .04, .744, -.42, .85, .008, .54);
  add(dressingRoom, new T.CylinderGeometry(.065, .085, .03, 20), brass, -.56, .755, -.76);
  add(dressingRoom, new T.CylinderGeometry(.014, .018, .26, 12), brass, -.56, .89, -.76);
  add(dressingRoom, new T.CylinderGeometry(.09, .14, .16, 20), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.7, .9), toneMapped: false }), -.56, 1.05, -.76);
  add(dressingRoom, new T.CylinderGeometry(.022, .026, .06, 12), brass, -.34, .77, -.42);
  add(dressingRoom, new T.SphereGeometry(.014, 10, 8), new T.MeshPhysicalMaterial({ color: 0xffe394, roughness: .1, clearcoat: 1 }), -.34, .81, -.42);

  // ---------- 4. Standalone Hero Props & Atmospheric Particle Effects ----------
  const combProp = makeComb(surf.wood(0x7c4624));
  const hairProp = makeHairBundle();
  const redStrandProp = makeSingleRedStrand(.16);
  const steelDabba = makeSteelDabba(.095, .145);
  const tokri = makeTokri();
  const giftBox = makeGiftBox(false);
  const wigProp = makeWigMesh(true);
  const glassProp = makeAviators();
  const brokenHairs = G();
  const brokenList = [
    fineHairLock({ count: 5, length: .09, spread: .004, curl: .01, colors: [0x140f0c], droop: .015, seed: 3 }),
    makeSingleRedStrand(.095),
  ];
  brokenList.forEach(h => brokenHairs.add(h));

  const petals = celebrationPetals(75, 53);
  const sparkles = sparkleMotes(48, 1.4, 91);
  scene.add(combProp, hairProp, redStrandProp, steelDabba, tokri, giftBox, wigProp, glassProp, petals, sparkles);

  // ---------- 5. Real Rigged .glb Indian Characters (Zero basic shapes!) ----------
  const maa = await makeActor({ role: 'maa', model: 'sheela.glb', height: 1.62, preview });
  const papa = await makeActor({ role: 'papa', model: 'raju.glb', height: 1.74, bald: true, preview });
  const papaW = await makeActor({ role: 'papa_wedding', model: 'raju.glb', height: 1.74, bald: true, preview });
  const bartanWali = await makeActor({ role: 'bartan_wali', model: 'sheela.glb', height: 1.59, preview });
  const dealer = await makeActor({ role: 'dealer', model: 'worker_a.glb', height: 1.72, preview });
  const workerA = await makeActor({ role: 'worker_a', model: 'worker_a.glb', height: 1.73, preview });
  const workerB = await makeActor({ role: 'worker_b', model: 'worker_b.glb', height: 1.71, preview });
  const guest1 = await makeActor({ role: 'guest1', model: 'sunil.glb', height: 1.72, preview });
  const guest2 = await makeActor({ role: 'guest2', model: 'imran.glb', height: 1.74, preview });
  scene.add(maa, papa, papaW, bartanWali, dealer, workerA, workerB, guest1, guest2);

  scene.traverse(o => {
    const m = o.material;
    if (m?.isMeshStandardMaterial && (m.metalness > .3 || m.roughness < .35) && !m.userData?.s) m.envMap = env;
  });

  // ---------- 6. Lighting ----------
  const hemi = new T.HemisphereLight(0xfff4df, 0x9b795c, 1.35);
  const key = new T.DirectionalLight(0xffe5bd, 2.35);
  key.position.set(-2.5, 4.5, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(preview ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .2, far: 16 });
  key.shadow.bias = -.0002;
  key.shadow.normalBias = .001;
  const fill = new T.DirectionalLight(0xbfd4ff, .95);
  fill.position.set(3.2, 2.8, 2.0);
  const warmPt = new T.PointLight(0xffcb78, 0, 8, 1.4);
  warmPt.position.set(0, 2.2, -.4);
  scene.add(hemi, key, fill, warmPt);

  const allGroups = {
    house, weddingDecor, street, bazaar, boriMacro, workshop, laceStage, cargoBay, highway, doorstep, dressingRoom,
    combProp, hairProp, redStrandProp, steelDabba, tokri, giftBox, wigProp, glassProp, cashBundle, brokenHairs,
    petals, sparkles, maa, papa, papaW, bartanWali, dealer, workerA, workerB, guest1, guest2,
  };

  function apply(s, time = 0) {
    for (const g of Object.values(allGroups)) g.visible = false;
    for (const k of s.show.split(' ')) {
      if (!allGroups[k]) throw Error('Unknown group ' + k);
      allGroups[k].visible = true;
    }

    const bg = s.bg ?? (s.show.includes('highway') ? 0x1a2642 : s.show.includes('cargoBay') ? 0x1b1f24 : s.show.includes('laceStage') ? 0x181c22 : 0xffe4bc);
    scene.background = new T.Color(bg);
    scene.fog = s.show.includes('highway') ? new T.FogExp2(0x1a2642, .019) : s.show.includes('street') ? new T.FogExp2(0xffdcad, .024) : null;

    const l = { env: .48, hemi: 1.4, key: 2.35, fill: .95, warm: 0, ...s.light };
    scene.environmentIntensity = l.env;
    hemi.intensity = l.hemi;
    key.intensity = l.key;
    fill.intensity = l.fill;
    warmPt.intensity = l.warm;
    if (s.warmAt) warmPt.position.set(...s.warmAt);

    fan.rotation.y = time * 4.2;
    doorPivot.rotation.y = s.doorOpen ?? 0;

    if (s.combAt) { combProp.position.set(...s.combAt); combProp.rotation.set(...(s.combRot ?? [0, 0, 0])); }
    if (s.hairAt) {
      hairProp.position.set(...s.hairAt);
      hairProp.rotation.set(...(s.hairRot ?? [0, 0, 0]));
      hairProp.scale.setScalar(s.hairScale ?? 1);
    }
    if (s.redHairAt) {
      redStrandProp.position.set(...s.redHairAt);
      redStrandProp.rotation.set(...(s.redHairRot ?? [0, 0, 0]));
      redStrandProp.scale.setScalar(s.redHairScale ?? 1);
    }
    if (s.dabbaAt) { steelDabba.position.set(...s.dabbaAt); steelDabba.scale.setScalar(s.dabbaScale ?? 1); steelDabba.rotation.y = time * .4; }
    if (s.tokriAt) { tokri.position.set(...s.tokriAt); tokri.rotation.set(...(s.tokriRot ?? [0, 0, 0])); }
    if (s.boxAt) { giftBox.position.set(...s.boxAt); giftBox.rotation.set(...(s.boxRot ?? [0, 0, 0])); giftBox.scale.setScalar(s.boxScale ?? 1); }
    giftBox.userData.setOpen?.(s.boxOpen ?? 0);
    if (s.wigAt) { wigProp.position.set(...s.wigAt); wigProp.rotation.set(...(s.wigRot ?? [0, 0, 0])); wigProp.scale.setScalar(s.wigScale ?? 1); }
    if (s.glassAt) { glassProp.position.set(...s.glassAt); glassProp.rotation.set(...(s.glassRot ?? [0, 0, 0])); glassProp.scale.setScalar(s.glassScale ?? 1); }
    if (s.cashAt) { cashBundle.position.set(...s.cashAt); cashBundle.rotation.set(0, s.cashYaw ?? 0, 0); }
    if (scaleProp.userData.beam) scaleProp.userData.beam.rotation.z = s.scaleTilt ?? .14;

    if (workshop.visible && benchSet.userData.updateWorkshop) {
      benchSet.userData.updateWorkshop(time, s.dropShort ?? 0);
      steamWash.update(time, 1);
    }
    if (laceStage.visible && laceRig.userData.updateKnotting) laceRig.userData.updateKnotting(s.laceProgress ?? .5, time);
    if (highway.visible) {
      const tx = s.truckX ?? 0;
      truck.position.set(tx, .02 * Math.abs(sin(tx * 4.5)), .55);
      truck.rotation.y = 0;
      truck.userData.spin?.(tx, .44);
      farCar.position.set(-(tx * .9) + 3.5, 0, -1.1);
      truckDust.position.x = tx;
      truckDust.update(time, 1);
    }
    if (petals.visible) petals.update(time, 1);
    if (sparkles.visible) {
      const [sx, sy, sz] = s.sparkleAt ?? [0, .6, 0];
      sparkles.update(time, sx, sy, sz);
    }

    for (const [keyName, actor] of Object.entries({ maa, papa, papaW, bartanWali, dealer, workerA, workerB, guest1, guest2 })) {
      if (actor.visible) actor.pose(s[keyName] ?? {}, time);
    }
    if (s.combInHand) {
      const actor = allGroups[s.combInHand];
      if (actor?.visible) {
        const hp = actor.handPos('Right');
        combProp.position.copy(hp).add(V(s.combOff?.[0] ?? .01, s.combOff?.[1] ?? .02, s.combOff?.[2] ?? .01));
      }
    }
    if (s.hairInHand && maa.visible) {
      const side = s.hairInHand === 'Left' ? 'Left' : 'Right';
      const hp = maa.handPos(side);
      hairProp.position.copy(hp).add(V(s.hairOff?.[0] ?? 0, s.hairOff?.[1] ?? .02, s.hairOff?.[2] ?? .02));
    }
    if (s.redHairInHand && maa.visible) {
      const hp = maa.handPos('Right');
      redStrandProp.position.copy(hp).add(V(s.redHairOff?.[0] ?? 0, s.redHairOff?.[1] ?? 0, s.redHairOff?.[2] ?? .02));
    }
    if (s.tokriOnHead && bartanWali.visible) {
      const hp = bartanWali.headPos();
      tokri.position.set(hp.x, hp.y + .24, hp.z);
    }
    if (brokenHairs.visible && s.brokenDrop != null) {
      brokenList.forEach((h, idx) => {
        const drop = s.brokenDrop;
        h.visible = drop > .02;
        h.position.set(.04 + (idx - .5) * .06 + .018 * sin(time * 5 + idx), 1.46 - drop * .58, -.22 + .02 * cos(time * 4 + idx));
        h.rotation.set(.2 * drop, time * 1.4 + idx, PI / 2 + .25 * sin(time * 3 + idx));
      });
    }
  }

  return { scene, apply };
}
