import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { tailor } from './tailor.js';
import { cascadingHair } from './effects.js';
import { makeWigMesh, makeAviators } from './props.js';

const { sin, cos, PI, max, sqrt } = Math;
const clamp = u => Math.max(0, Math.min(1, u));
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const pos = o => o.getWorldPosition(V());
const loader = new GLTFLoader();
const texLoader = new T.TextureLoader();

let skinMaps;
const glbCache = new Map();

async function getSkins() {
  if (skinMaps) return skinMaps;
  const load = async f => {
    const t = await texLoader.loadAsync('/assets/' + f);
    t.colorSpace = T.SRGBColorSpace;
    t.flipY = false;
    return t;
  };
  const [older, young, vendor] = await Promise.all(['older.png', 'young.png', 'vendor.png'].map(load));
  return (skinMaps = { older, young, vendor });
}

async function loadGLB(file) {
  if (!glbCache.has(file)) glbCache.set(file, loader.loadAsync('/models/' + file));
  return glbCache.get(file);
}

function steer(bone, child, dir) {
  if (!bone || !child) return;
  const now = pos(child).sub(pos(bone)).normalize();
  const turn = new T.Quaternion().setFromUnitVectors(now, dir.clone().normalize());
  const parent = bone.parent.getWorldQuaternion(new T.Quaternion());
  const world = bone.getWorldQuaternion(new T.Quaternion());
  bone.quaternion.copy(parent.invert().multiply(turn).multiply(world));
  bone.updateWorldMatrix(true, true);
}

function addObj(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function wire(parent, pts, r, mat) {
  return addObj(parent, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), pts.length * 10, r, 8, false), mat);
}

// Procedural 8-target proportional facial expression rig auto-calibrated to each model's exact lip crease.
function buildMorphs(meshRoot, headBone, eyeLocal) {
  const boxRaw = new T.Box3(), tmpV = V();
  let skinMesh = null;
  meshRoot.traverse(n => {
    if (!n.isMesh) return;
    if (/high-poly/.test(n.material?.name)) {
      const vp = n.geometry.attributes.position;
      for (let i = 0; i < vp.count; i++) boxRaw.expandByPoint(tmpV.fromBufferAttribute(vp, i));
    }
    if (!skinMesh && /Skin|body/i.test(n.material?.name)) skinMesh = n;
  });
  const eyeRaw = boxRaw.isEmpty() ? V(0, 1.5, .12) : boxRaw.getCenter(V());
  const eyeSpan = boxRaw.isEmpty() ? .090 : (boxRaw.max.x - boxRaw.min.x);
  const s = Math.max(.75, Math.min(1.15, eyeSpan / .090));

  // Auto-detect exact anatomical lip seam Y & Z directly below nose per character mesh
  let lipY = eyeRaw.y - .070 * s, lipZ = eyeRaw.z + .019 * s;
  if (skinMesh) {
    const vp = skinMesh.geometry.attributes.position;
    const bins = new Map();
    for (let i = 0; i < vp.count; i++) {
      const vx = vp.getX(i), vy = vp.getY(i), vz = vp.getZ(i);
      if (Math.abs(vx - eyeRaw.x) < .02 * s && vy < eyeRaw.y - .052 * s && vy > eyeRaw.y - .092 * s && vz > eyeRaw.z) {
        const key = Math.round(vy * 1000);
        const cur = bins.get(key) || { c: 0, mz: -9 };
        cur.c++;
        if (vz > cur.mz) cur.mz = vz;
        bins.set(key, cur);
      }
    }
    let bestC = 0;
    for (const [k, v] of bins) if (v.c > bestC) { bestC = v.c; lipY = k / 1000; lipZ = v.mz; }
  }
  const mouthC = V(eyeRaw.x, lipY, lipZ);

  const morphMeshes = [];
  meshRoot.traverse(n => {
    if (!n.isMesh || !/(Skin|high-poly|eyebrow|moustache|beard|lips|body)/i.test(n.material?.name)) return;
    if (!n.visible) return;
    const g = n.geometry = n.geometry.clone();
    const p = g.attributes.position;
    const attrs = Array.from({ length: 8 }, () => new Float32Array(p.count * 3));
    const isEye = /high-poly/.test(n.material.name);
    const isBrow = /eyebrow/.test(n.material.name);
    const isMoustache = /moustache/i.test(n.material.name);
    const isBeard = /beard/i.test(n.material.name);
    const v = V();

    // Only darken deep folded oral pouch vertices (>5mm inside lip crease) so chin/lips NEVER darken when closed
    let colAttr = g.attributes.color;
    if (!colAttr && !isEye && !isBrow && !isMoustache && !isBeard) {
      const cols = new Float32Array(p.count * 3).fill(1);
      colAttr = new T.Float32BufferAttribute(cols, 3);
      g.setAttribute('color', colAttr);
      n.material.vertexColors = true;
    }

    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const ex = (v.x - eyeRaw.x) / s, ey = (v.y - eyeRaw.y) / s, ez = (v.z - eyeRaw.z) / s;
      const mx = (v.x - mouthC.x) / s, my = (v.y - mouthC.y) / s, mz = (v.z - mouthC.z) / s;
      const eh = Math.abs(ex), mh = Math.abs(mx);

      if (colAttr && !isEye && !isBrow && !isMoustache && !isBeard) {
        if (mh < .009 && Math.abs(my) < .0022 && mz < -.0054) {
          colAttr.setXYZ(i, colAttr.getX(i) * .26, colAttr.getY(i) * .11, colAttr.getZ(i) * .11);
        }
      }

      // 0: Smooth natural Eyelid Closure & Squint (strictly front lid rim so zero eyeball clipping)
      const eyeRegion = clamp((.024 - Math.abs(eh - .032)) / .011) * clamp((.018 - Math.abs(ey)) / .010) * clamp((ez - .004) / .010);
      if (isEye) attrs[0][3 * i + 2] = -.0025 * s;
      else if (!isBrow && !isMoustache && !isBeard) attrs[0][3 * i + 1] = eyeRegion * (ey > .0008 ? -.0095 : .0035) * s;

      // 1: Natural Open Jaw (smooth round chin drop without sharp chin cliff or corner streaks)
      const ovalX = clamp((.032 - mh * (1 + Math.max(0, -my) * 2.2)) / .015);
      const lipDrop = clamp((-.0005 - my) / .006) * clamp((my + .046) / .022);
      const chinDrop = clamp((-.012 - my) / .018) * clamp((my + .095) / .034);
      const lowerJaw = ovalX * clamp((mz + .055) / .040) * (.76 * lipDrop + .42 * chinDrop);
      const upperReveal = clamp((my + .001) / .004) * clamp((.009 - my) / .005) * clamp((.020 - mh) / .010) * clamp((mz + .018) / .024);
      if (isMoustache) {
        attrs[1][3 * i + 1] = .0022 * s;
      } else {
        attrs[1][3 * i + 1] = (-lowerJaw * .018 + upperReveal * .0034) * s;
        attrs[1][3 * i + 2] = (-lowerJaw * .004 + upperReveal * .001) * s;
      }

      // 2: Brow raise (clear surprise / joy)
      const browZone = clamp(1 - Math.abs(ey - .022) / .024) * clamp((.068 - eh) / .022) * clamp((ez + .02) / .03);
      if (isBrow) attrs[2][3 * i + 1] = .018 * s;
      else if (!isEye && !isMoustache && !isBeard) attrs[2][3 * i + 1] = browZone * .012 * s;

      // 3: Brow furrow (knit frown / sharp concentration)
      if (isBrow) {
        attrs[3][3 * i] = -Math.sign(ex) * .007 * s;
        attrs[3][3 * i + 1] = -.012 * s;
      } else if (!isEye && !isMoustache && !isBeard) {
        attrs[3][3 * i] = -Math.sign(ex) * browZone * .004 * s;
        attrs[3][3 * i + 1] = -browZone * .009 * s;
      }

      // 4: Outer-corner Smile & Happy Duchenne Cheek Lift (clean closed smirk at jaw=0; beaming open laugh at jaw=1)
      const corner = clamp((mh - .017) / .012) * clamp((.044 - mh) / .015) * clamp((.011 - Math.abs(my)) / .008) * clamp((mz + .018) / .026);
      const cheek = clamp((.028 - Math.abs(mh - .044)) / .016) * clamp((.026 - Math.abs(my + .004)) / .016) * clamp((mz + .022) / .028);
      const lowerSquint = clamp((.022 - Math.abs(eh - .032)) / .010) * clamp((-ey - .001) / .010) * clamp((ey + .018) / .010) * clamp((ez + .015) / .02);
      if (isMoustache) {
        const edge = clamp((mh - .008) / .022);
        attrs[4][3 * i] = Math.sign(mx) * edge * .003 * s;
        attrs[4][3 * i + 1] = (.002 + .003 * edge) * s;
      } else if (!isBrow) {
        attrs[4][3 * i] = Math.sign(mx) * (corner * .0042 + cheek * .0025) * s;
        attrs[4][3 * i + 1] = (corner * .0058 + cheek * .0055 + lowerSquint * .0065) * s;
        attrs[4][3 * i + 2] = cheek * .0032 * s;
      }

      // 5: Expressive Grimace / Frown
      const frown = clamp((mh - .014) / .014) * clamp((.040 - mh) / .016) * clamp((.013 - Math.abs(my)) / .009) * clamp((mz + .02) / .028);
      attrs[5][3 * i] = Math.sign(mx) * frown * .003 * s;
      attrs[5][3 * i + 1] = -frown * .005 * s;

      // 6 & 7: Gaze X & Gaze Y
      if (isEye) {
        attrs[6][3 * i] = .0065 * s;
        attrs[7][3 * i + 1] = .0055 * s;
      }
    }
    g.morphTargetsRelative = true;
    g.morphAttributes.position = attrs.map(a => new T.BufferAttribute(a, 3));
    n.updateMorphTargets();
    morphMeshes.push(n);
  });

  return (blink = 0, jaw = 0, brow = 0, smile = 0, gaze = [0, 0], grimace = 0) => {
    const raise = Math.max(0, brow), furrow = Math.max(0, -brow);
    const vals = [clamp(blink), clamp(jaw), raise, furrow, clamp(smile), clamp(grimace), gaze[0] ?? 0, gaze[1] ?? 0];
    for (const m of morphMeshes) for (let i = 0; i < vals.length; i++) m.morphTargetInfluences[i] = vals[i];
  };
}

// Full ankle-length pleated Indian saree drape with elliptical anatomical waist taper (zero hoop gap or leg poke).
function buildSareeSkirt(role, hipBone, hipLocalY) {
  const g = new T.Group();
  const bodyColor = role === 'maa' ? 0x8f1626 : 0x168d7d;
  const zariColor = role === 'maa' ? 0xeeb943 : 0xf2a832;
  const borderColor = role === 'maa' ? 0x520b16 : 0x0e4e46;

  const h = hipLocalY - .03;
  const geo = new T.CylinderGeometry(.116, .248, h, 44, 14, true);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const u = (y + h / 2) / h; // 0 hem -> 1 waist
    const ang = Math.atan2(x, z);
    const frontPleat = z > 0 && Math.abs(x) < .09 ? .011 * sin(x * 150) * (1 - .45 * u) : .004 * sin(ang * 14);
    const sx = .98 + .04 * u;
    const sz = .92 - .18 * u;
    p.setXYZ(i, x * sx + frontPleat * sin(ang), y, z * sz + frontPleat * cos(ang));
  }
  geo.computeVertexNormals();
  const skirtMat = new T.MeshStandardMaterial({ color: bodyColor, roughness: .82, metalness: .04, side: T.DoubleSide });
  addObj(g, geo, skirtMat, 0, -h / 2 + .035, .016);

  // Inner fabric hip closure & tight elliptical kamarbandh waist belt (eliminates hollow shelf from above)
  addObj(g, new T.CylinderGeometry(.114, .114, .012, 32), skirtMat, 0, .026, .016).scale.set(1.02, 1, .74);
  const hemGeo = new T.CylinderGeometry(.241, .249, .085, 44, 1, true);
  addObj(g, hemGeo, new T.MeshStandardMaterial({ color: borderColor, roughness: .72, side: T.DoubleSide }), 0, -h + .078, .016).scale.set(.98, 1, .92);
  addObj(g, new T.TorusGeometry(.244, .0045, 8, 44), new T.MeshStandardMaterial({ color: zariColor, metalness: .72, roughness: .28 }), 0, -h + .120, .016, PI / 2).scale.set(.98, .92, 1);
  addObj(g, new T.TorusGeometry(.116, .0045, 8, 36), new T.MeshStandardMaterial({ color: zariColor, metalness: .65, roughness: .32 }), 0, .028, .016, PI / 2).scale.set(1.02, .74, 1);

  hipBone.add(g);
  return g;
}

export async function makeActor(spec) {
  const { role, model, skinKey, height = 1.72, bald = false, preview = false } = spec;
  const skins = await getSkins();
  const gl = await loadGLB(model);
  const root = new T.Group(), meshRoot = clone(gl.scene);
  root.add(meshRoot);
  tailor(meshRoot, role, preview);

  const b = {};
  meshRoot.traverse(o => {
    if (o.isBone) b[o.name.replace(/^mixamorig:?/, '')] = o;
  });

  const hairMeshes = [];
  let eyeMesh = null;
  meshRoot.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    const m = o.material, n = m.name;
    if (/high-poly/.test(n)) {
      eyeMesh = o;
      m.color.setHex(0xc8baa4);
      m.roughness = .22;
    }
    if (/^Human\.(body|ears|fingernails|lips|toenails)/.test(n)) {
      m.map = skins[skinKey || 'vendor'];
      m.roughness = .60;
      m.color.setHex(0xc2926a);
    }
    if (/Skin/.test(n)) {
      m.roughness = .56;
      m.color.multiplyScalar(1.16);
    }
    if (/(short0|ponytail|eyebrow|beard|moustache)/.test(n)) {
      m.alphaTest = .35;
      m.transparent = false;
      m.side = T.DoubleSide;
      m.color.setHex(0x1b1310);
    }
    if (bald && /short0/.test(n)) {
      o.visible = false;
      m.visible = false;
      hairMeshes.push(o);
    }
    if (/_Hat|_Visor|Cap/.test(n) || n === '382118') o.visible = false;
    if (role === 'maa' && /ponytail/.test(n)) m.color.setHex(0x140d0b);
  });

  meshRoot.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(meshRoot, true);
  const sc = height / Math.max(.2, box.max.y - box.min.y);
  meshRoot.scale.multiplyScalar(sc);
  meshRoot.position.y = -box.min.y * sc;
  root.updateMatrixWorld(true);

  const rest = {};
  for (const [k, o] of Object.entries(b)) rest[k] = o.quaternion.clone();
  const hipHome = b.Hips.position.clone(), hipY = pos(b.Hips).y;

  const headWorld = pos(b.Head);
  let eyeWorld = headWorld.clone().add(V(0, .06, .1));
  if (eyeMesh) eyeWorld = new T.Box3().setFromObject(eyeMesh, true).getCenter(V());
  const headInv = b.Head.matrixWorld.clone().invert();
  const eyeLocal = eyeWorld.clone().applyMatrix4(headInv);

  // Build proportional facial morphs & upper teeth directly from raw vertex anatomy
  const setExpr = buildMorphs(meshRoot, b.Head, eyeLocal);

  // Cultural accessories mounted onto bones
  let wigGroup = null, glassGroup = null, openHairGroup = null;
  if (role === 'maa' || role === 'bartan_wali') {
    if (b.Hips) buildSareeSkirt(role, b.Hips, hipY);
    const bindiMat = new T.MeshStandardMaterial({ color: role === 'maa' ? 0xa80e14 : 0xc82518, roughness: .38 });
    addObj(b.Head, new T.SphereGeometry(.0055, 10, 8), bindiMat, 0, eyeLocal.y + .024, eyeLocal.z + .022).scale.set(1, 1.1, .35);
    const goldMat = new T.MeshStandardMaterial({ color: 0xffb830, metalness: .88, roughness: .22 });
    // Nose pin & gold jhumkas
    addObj(b.Head, new T.SphereGeometry(.0024, 6, 6), goldMat, -.011, eyeLocal.y - .022, eyeLocal.z + .035);
    for (const s of [-1, 1]) {
      addObj(b.Head, new T.SphereGeometry(.01, 10, 8), goldMat, s * .076, eyeLocal.y - .048, eyeLocal.z - .064).scale.set(.9, 1.75, .9);
    }
    const bangleMat = new T.MeshStandardMaterial({ color: role === 'maa' ? 0xaa161f : 0x168074, roughness: .28, metalness: .3 });
    for (const side of ['Right', 'Left']) {
      const wrist = b[side + 'Hand'];
      if (wrist) for (let k = 0; k < 5; k++) {
        addObj(wrist, new T.TorusGeometry(.032, .0025, 8, 22), k % 2 ? goldMat : bangleMat, 0, -.024 - k * .0065, 0, PI / 2);
      }
    }
    if (b.Spine2) {
      const palluColor = role === 'maa' ? 0x8e1824 : 0x168d7d;
      const sariMat = new T.MeshStandardMaterial({ color: palluColor, roughness: .82 });
      const zariMat = new T.MeshStandardMaterial({ color: 0xeeb943, metalness: .65, roughness: .32 });
      for (let j = -2; j <= 2; j++) {
        const u = j * .011;
        wire(b.Spine2, [
          [.05 + u, -.12, .105],
          [.07 + u, .05, .105],
          [.08 + u, .135, .02],
          [.06 + u, .07, -.075],
          [.02 + u, -.10, -.095],
        ], .0055, Math.abs(j) === 2 ? zariMat : sariMat);
      }
    }
  }
  if (role === 'maa') {
    openHairGroup = cascadingHair(41);
    openHairGroup.position.set(0, eyeLocal.y + .065, eyeLocal.z - .04);
    openHairGroup.visible = false;
    b.Head.add(openHairGroup);
  }
  if (role === 'papa' || role === 'papa_wedding') {
    wigGroup = makeWigMesh(true);
    wigGroup.position.set(0, eyeLocal.y + .024, eyeLocal.z - .082);
    wigGroup.visible = false;
    b.Head.add(wigGroup);
    glassGroup = makeAviators();
    glassGroup.position.set(0, eyeLocal.y, eyeLocal.z);
    glassGroup.visible = false;
    b.Head.add(glassGroup);
  }
  if (role === 'dealer') {
    const frame = new T.MeshStandardMaterial({ color: 0xc29238, metalness: .85, roughness: .28 });
    for (const s of [-1, 1]) {
      const rim = addObj(b.Head, new T.TorusGeometry(.019, .0018, 8, 22), frame, s * .031, eyeLocal.y, eyeLocal.z + .026);
      rim.scale.set(1.1, .82, 1);
    }
    addObj(b.Head, new T.BoxGeometry(.016, .003, .003), frame, 0, eyeLocal.y + .004, eyeLocal.z + .026);
    addObj(b.Head, new T.SphereGeometry(.0045, 8, 8), new T.MeshStandardMaterial({ color: 0xd03818 }), 0, eyeLocal.y + .028, eyeLocal.z + .022).scale.set(.9, 2.0, .4);
  }

  const local = v => v.clone().applyQuaternion(root.quaternion);
  const world = a => root.localToWorld(V(...a));

  function limb(side, arm, goal, hint) {
    const [A, B, C] = arm ? ['Arm', 'ForeArm', 'Hand'] : ['UpLeg', 'Leg', 'Foot'];
    const a = b[side + A], m = b[side + B], h = b[side + C];
    if (!a || !m || !h) return;
    const pa = pos(a), l = pa.distanceTo(pos(m)), r = pos(m).distanceTo(pos(h));
    const d = goal.clone().sub(pa), dist = Math.min(l + r - .004, Math.max(.04, d.length())), axis = d.normalize();
    const along = (l * l - r * r + dist * dist) / (2 * dist);
    const mid = pa.clone().addScaledVector(axis, along).addScaledVector(local(hint).projectOnPlane(axis).normalize(), sqrt(max(0, l * l - along * along)));
    steer(a, m, mid.sub(pa));
    steer(m, h, goal.clone().sub(pos(m)));
  }

  root.pose = (p = {}, t = 0) => {
    root.visible = true;
    root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
    root.rotation.y = p.yaw ?? 0;
    for (const [k, o] of Object.entries(b)) o.quaternion.copy(rest[k]);
    b.Hips.position.copy(hipHome);
    root.updateMatrixWorld(true);

    const walk = p.walk ?? 0;
    const bob = walk ? .018 * Math.abs(sin(p.phase ?? t * 7)) : 0;
    const drop = (p.sit ? hipY - (p.sit + .09) : 0) - bob;
    const hp = pos(b.Hips);
    hp.y -= drop;
    b.Hips.position.copy(b.Hips.parent.worldToLocal(hp));
    b.Hips.updateWorldMatrix(true, true);

    const laughBounce = (p.laugh ?? 0) * .026 * sin(t * 9.5);
    const breath = .012 * sin(t * 2.2);
    const lean = (p.lean ?? .04) - (p.hero ? .12 : 0) + laughBounce + breath;
    for (const [k, w] of [['Spine', .4], ['Spine1', .35], ['Spine2', .25]]) {
      if (!b[k]) continue;
      const q = new T.Quaternion().setFromAxisAngle(local(V(1, 0, 0)), lean * w)
        .multiply(new T.Quaternion().setFromAxisAngle(local(V(0, 1, 0)), (p.twist ?? 0) * w))
        .multiply(new T.Quaternion().setFromAxisAngle(local(V(0, 0, 1)), (p.tilt ?? 0) * w));
      const o = b[k], W = o.getWorldQuaternion(new T.Quaternion()), P = o.parent.getWorldQuaternion(new T.Quaternion());
      o.quaternion.copy(P.invert().multiply(q).multiply(W));
      o.updateWorldMatrix(true, true);
    }

    if (b.Head) {
      const [px, py] = p.head ?? [0, 0];
      const talkBob = p.talk ? .034 * sin(t * 5.6) : 0;
      const talkYaw = p.talk ? .036 * cos(t * 3.7) : 0;
      const tilt = px - laughBounce * 2.0 + talkBob;
      const q = new T.Quaternion().setFromAxisAngle(local(V(1, 0, 0)), tilt).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), py + talkYaw));
      const W = b.Head.getWorldQuaternion(new T.Quaternion()), P = b.Head.parent.getWorldQuaternion(new T.Quaternion());
      b.Head.quaternion.copy(P.invert().multiply(q).multiply(W));
      b.Head.updateWorldMatrix(true, true);
    }

    if (walk && !p.sit) {
      const ph = p.phase ?? t * 7;
      const inSkirt = role === 'maa' || role === 'bartan_wali';
      const amp = inSkirt ? .16 : .34;
      const stepZ = inSkirt ? .12 : .26;
      for (const [s, k] of [['Left', 1], ['Right', -1]]) {
        const a = amp * sin(ph + (k > 0 ? 0 : PI));
        limb(s, false, world([k * (inSkirt ? .085 : .13), .08 + Math.max(0, .07 * sin(ph + (k > 0 ? 0 : PI))), stepZ * sin(a)]), V(k * .08, .5, 1));
      }
    } else if (p.sit) {
      for (const [s, k] of [['Left', 1], ['Right', -1]]) {
        limb(s, false, world([k * .17, .1, .43]), V(k * .25, 1, .6));
      }
    } else if (role === 'maa' || role === 'bartan_wali') {
      // Keep ankles comfortably aligned straight under saree drape when standing (zero calf protrusion)
      for (const [s, k] of [['Left', 1], ['Right', -1]]) {
        limb(s, false, world([k * .078, .075, .015]), V(k * .05, .5, .9));
      }
    }

    const neck = root.worldToLocal(pos(b.Neck));
    const swing = walk ? .24 * sin(p.phase ?? t * 7) : 0;
    for (const [s, k, g] of [['Left', 1, p.L], ['Right', -1, p.R]]) {
      const goal = g ?? [k * .24, neck.y - .56, .08 + k * swing];
      limb(s, true, world(goal), p[s + 'Hint'] ? V(...p[s + 'Hint']) : V(k * .75, -.85, -.35));
      if (p.palm && b[s + 'Hand'] && b[s + 'HandMiddle1']) {
        steer(b[s + 'Hand'], b[s + 'HandMiddle1'], local(V(...p.palm)));
      }
      for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) {
        const isPoint = p.point && (p.point === true || p.point === s);
        const fCurl = isPoint ? (f === 'Index' ? .05 : .65) : (p.openHand ? .08 : (p.curl ?? .18));
        for (const j of [1, 2]) {
          const o = b[s + 'Hand' + f + j];
          if (o) o.rotateX(fCurl * (j === 2 ? 1.2 : 1));
        }
      }
    }

    // Apply natural animated facial expressions (hearty open laugh, talk, smooth cosine blink envelope, squint, gaze)
    const laughAmt = p.laugh ?? 0;
    const talkJaw = p.talk ? (.36 + .28 * Math.abs(sin(t * 14.2)) * (.62 + .38 * cos(t * 5.8))) : 0;
    const laughJaw = laughAmt ? (.74 + .24 * Math.abs(sin(t * 9.5))) * laughAmt : 0;
    const blinkOffset = { maa: 1.55, papa: 1.15, bartan_wali: .85, guest1: 1.6 }[role] ?? .2;
    const cyc = (t + blinkOffset) % 2.35;
    const naturalBlink = cyc < .22 ? (.5 - .5 * cos(cyc / .22 * 2 * PI)) : 0;
    setExpr(
      p.blink ?? Math.max(naturalBlink, laughAmt * .45, p.squint ?? 0),
      p.jaw ?? Math.max(talkJaw, laughJaw),
      p.brow ?? (laughAmt * .68 + (p.talk ? .18 * Math.abs(sin(t * 5)) : 0)),
      p.smile ?? (laughAmt ? 1.0 : 0),
      p.gaze ?? [0, 0],
      p.grimace ?? 0,
    );

    if (wigGroup) {
      wigGroup.visible = !!p.wig;
      wigGroup.position.set(0, eyeLocal.y + .024 + (p.wigLift ?? 0), eyeLocal.z - .082);
    }
    if (glassGroup) {
      glassGroup.visible = !!p.glasses;
      glassGroup.position.set(0, eyeLocal.y + (p.glassDrop ?? 0), eyeLocal.z + (p.glassBack ?? 0));
    }
    if (openHairGroup) openHairGroup.visible = !!p.openHair;
    hairMeshes.forEach(o => { o.visible = false; o.material.visible = false; });
    root.updateMatrixWorld(true);
  };

  root.headPos = () => pos(b.Head);
  root.handPos = side => pos(b[side + 'HandMiddle1'] || b[side + 'Hand']);
  return root;
}
