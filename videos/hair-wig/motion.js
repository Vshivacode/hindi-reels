// Continuous 3D camera choreography and lively actor/prop acting synced to 33 audio beats.
const { sin, cos, PI, min, max } = Math;
const clamp = x => min(1, max(0, x));
const ease = (x, a, b) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
const orbitCam = (s, camA, camB, u) => { s.cam = mix(camA, camB, ease(u, 0, 1)); };

const M = {
  '01'(s, t, u) {
    orbitCam(s, [[.24, 1.38, .34], [-.38, 1.32, -1.08], 39], [[.14, 1.38, .24], [-.38, 1.34, -1.08], 38], u);
    const stroke = .5 - .5 * cos(u * PI * 2.5);
    s.maa.R = [-.22, 1.44 - .24 * stroke, .24 + .04 * stroke];
    s.maa.L = [.16, 1.16 + .04 * u, .36];
  },
  '02'(s, t, u) {
    orbitCam(s, [[.06, 1.28, .08], [-.34, 1.32, -1.06], 36], [[.10, 1.28, -.02], [-.34, 1.33, -1.06], 35], u);
    s.maa.L = mix([.16, 1.12, .34], [.14, 1.18, .36], ease(u, .1, .7));
  },
  '03'(s, t, u) {
    orbitCam(s, [[.58, 1.40, -.68], [-.04, 1.28, -1.72], 37], [[.42, 1.36, -.92], [0, 1.32, -1.78], 35], u);
    const push = ease(u, .08, .85);
    s.maa.R = mix([-.08, 1.24, .34], [.06, 1.32, .46], push);
    s.hairAt = mix([-.10, 1.26, -1.56], [0, 1.32, -1.78], push);
    s.labelK = ease(u, .42, .75);
  },
  '04'(s, t, u) {
    orbitCam(s, [[-.04, 1.20, .24], [.22, 1.36, -1.22], 39], [[0, 1.22, .08], [.24, 1.38, -1.24], 37], u);
    s.papa.laugh = 1;
    s.papa.head = [-.08 + .06 * sin(t * 9), -.12 - .05 * sin(t * 5)];
    s.papa.R = [-.22 + .06 * sin(t * 6), 1.40 + .06 * cos(t * 6), .38];
  },
  '05'(s, t, u) {
    orbitCam(s, [[-.02, 1.38, .64], [0, 1.34, -1.24], 43], [[.06, 1.38, .50], [.02, 1.34, -1.26], 41], u);
    s.papa.R = mix([-.08, 1.28, .30], [.02, 1.34, .34], .5 + .5 * sin(t * 6.5));
    s.papa.L = [.18, 1.04 + .04 * sin(t * 5), .24];
    s.maa.head = [.04, -.16 - .08 * ease(u, .25, .85)];
    s.maa.tilt = -.12 * ease(u, .3, .8);
  },
  '06'(s, t, u) {
    orbitCam(s, [[-.04, 1.28, -.08], [-.30, 1.33, -1.24], 35], [[-.10, 1.28, -.16], [-.30, 1.34, -1.24], 34], u);
    s.maa.head = [-.03 - .03 * u, .14 + .06 * ease(u, .2, .9)];
  },
  '07'(s, t, u) {
    orbitCam(s, [[.36, 1.40, -.82], [-.04, 1.32, -1.72], 35], [[.20, 1.34, -1.16], [0, 1.33, -1.76], 31], u);
    const place = ease(u, .22, .78);
    s.maa.R = mix([-.08, 1.28, .36], [.06, 1.32, .45], place);
    s.redHairRot = [.2 + .3 * place, .4 - .3 * place, -.3 + .2 * place];
    s.labelK = ease(u, .48, .78);
  },
  '08'(s, t, u) {
    orbitCam(s, [[-1.45, 1.16, 2.25], [-.40, 1.36, -.55], 45], [[-1.10, 1.18, 1.85], [-.25, 1.38, -.55], 44], u);
    s.bartanWali.x = mix(-.95, -.28, ease(u, 0, .95));
    s.bartanWali.phase = t * 6.0;
  },
  '09'(s, t, u) {
    // Tight loud call-out with cupped calling hand beside open shouting mouth while R holds basket
    orbitCam(s, [[-.52, 1.24, 1.12], [-.24, 1.38, -.45], 40], [[-.40, 1.26, .98], [-.24, 1.40, -.45], 38], u);
    s.bartanWali.R = [-.22, 1.62, 0];
    s.bartanWali.L = mix([.20, 1.30, .20], [.15, 1.36, .20], ease(u, .08, .55));
    s.bigK = ease(u, .08, .45);
  },
  '10'(s, t, u) {
    orbitCam(s, [[-.14, 1.38, 2.08], [-.06, 1.22, -.58], 44], [[.12, 1.38, 1.98], [.02, 1.24, -.60], 43], u);
    const ex = ease(u, .12, .72);
    s.dabbaAt = mix([-.28, 1.12, -.55], [-.02, 1.14, -.55], ex);
    s.hairAt = mix([-.46, 1.06, -.44], [-.80, .18, -.42], ex);
    s.maa.R = mix([-.14, 1.14, .42], [-.10, 1.16, .42], ex);
    s.bartanWali.R = mix([-.14, 1.14, .44], [-.18, 1.18, .42], .5 + .5 * sin(t * 4));
    s.labelK = ease(u, .42, .68);
  },
  '11'(s, t, u) {
    orbitCam(s, [[.44, 1.44, .18], [.82, 1.45, -1.35], 36], [[.48, 1.46, .02], [.82, 1.46, -1.35], 34], u);
    const freeze = ease(u, .12, .65);
    s.papa.brow = .98;
    s.papa.jaw = mix(.82, .45, freeze);
    s.papa.smile = mix(.88, 0, freeze);
    s.papa.grimace = mix(0, .38, freeze);
    s.papa.head = [mix(-.04, .05, freeze), -.16];
  },
  '12'(s, t, u) {
    orbitCam(s, [[-.14, 1.48, 1.34], [.02, 1.20, -.78], 40], [[.05, 1.48, 1.26], [.06, 1.22, -.85], 39], u);
    const drop = ease(u, .25, .80);
    s.hairAt = mix([-.50, 1.02, -.04], [-.36, .84, -.32], drop);
    s.bartanWali.R = [-.14 + .04 * sin(t * 5), 1.04 + .04 * cos(t * 5), .44];
    s.dealer.head = [.08, -.20 + .05 * sin(t * 3)];
    s.scaleTilt = -.04 - .22 * drop + .03 * sin(t * 7) * (1 - u);
  },
  '13'(s, t, u) {
    orbitCam(s, [[.15, 1.26, .74], [-.08, .92, -.30], 35], [[-.02, 1.22, .64], [-.08, .88, -.28], 33], u);
    s.scaleTilt = -.24 + .03 * sin(t * 6) * (1 - u);
    s.cashAt = mix([.18, .79, -.45], [-.08, .79, -.18], ease(u, .15, .75));
    s.labelK = ease(u, .20, .55);
  },
  '14'(s, t, u) {
    orbitCam(s, [[.04, 2.38, .28], [0, .72, 0], 44], [[.12, 1.98, .48], [0, .82, 0], 40], u);
    s.labelK = ease(u, .35, .65);
  },
  '15'(s, t, u) {
    orbitCam(s, [[.22, 1.36, .56], [0, .98, 0], 33], [[-.18, 1.26, .46], [.04, .98, .04], 30], u);
  },
  '16'(s, t, u) {
    orbitCam(s, [[-1.65, 1.62, 2.58], [-.06, 1.24, -.25], 45], [[-.45, 1.56, 2.42], [0, 1.24, -.25], 44], u);
    const sw = sin(t * 3.8);
    s.workerA.L = [.18 + .07 * sw, .94, .46];
    s.workerA.R = [-.18 - .07 * sw, .94, .46];
    s.workerB.R = [-.16, .92 + .05 * cos(t * 3.5), .44];
    s.labelK = ease(u, .25, .55);
  },
  '17'(s, t, u) {
    orbitCam(s, [[.32, 1.38, 1.56], [.54, 1.14, -.28], 38], [[.72, 1.42, 1.64], [.54, 1.14, -.26], 38], u);
    const sw = sin(t * 4.5);
    s.workerB.L = [.18 + .04 * sw, .94, .46];
    s.workerB.R = [-.18 - .04 * sw, .94, .46];
  },
  '18'(s, t, u) {
    orbitCam(s, [[1.15, 1.52, 1.98], [.48, 1.22, -.28], 43], [[.35, 1.48, 1.90], [.48, 1.22, -.26], 42], u);
    s.dropShort = ease(u, .12, .88);
    s.workerB.R = [-.18 + .04 * sin(t * 4.2), .94, .46];
    s.labelK = ease(u, .38, .68);
  },
  '19'(s, t, u) {
    orbitCam(s, [[.58, 1.48, 1.58], [-.10, 1.22, -.32], 41], [[-.28, 1.46, 1.48], [-.08, 1.22, -.32], 40], u);
    s.laceProgress = ease(u, .05, .45);
    s.workerA.R = [-.10 + .025 * sin(t * 3.5), .94 - .025 * Math.abs(sin(t * 7)), .60];
  },
  '20'(s, t, u) {
    orbitCam(s, [[.32, 1.20, .68], [0, .90, -.10], 32], [[-.22, 1.16, .62], [.02, .90, -.10], 30], u);
    s.laceProgress = ease(u, .05, .95) * .55 + .45;
    s.workerA.R = [-.10 + .025 * sin(t * 3.8), .94 - .025 * Math.abs(sin(t * 8)), .60];
    s.flash = max(0, sin(t * 8) - .93) * 1.1;
    s.labelK = ease(u, .25, .58);
  },
  '21'(s, t, u) {
    // Luxury lid snapping cleanly shut on 'Dabba band hua'
    s.boxOpen = mix(.95, 0, ease(u, .08, .72));
    s.flash = max(0, 1 - Math.abs(u - .74) * 10) * .16;
    orbitCam(s, [[.16, 1.28, .24], [0, .84, -.42], 37], [[-.10, 1.24, .18], [0, .82, -.42], 35], u);
  },
  '22'(s, t, u) {
    // Sliding sealed box inside detailed logistics truck bay cleanly leaving label readable
    const slide = ease(u, .10, .85);
    s.boxAt = [.08, mix(.94, .865, slide), mix(.36, -.16, slide)];
    s.workerA.L = [.24, mix(1.12, 1.05, slide), mix(.64, .84, slide)];
    s.workerA.R = [-.10, mix(1.12, 1.05, slide), mix(.58, .78, slide)];
    orbitCam(s, [[.62, 1.48, 1.82], [-.02, 1.02, -.35], 43], [[.42, 1.42, 1.68], [-.02, .98, -.35], 42], u);
    s.labelK = ease(u, .25, .55);
  },
  '23'(s, t, u) {
    // Front 3/4 avenue chase showing contoured truck cab, grille, headlights & evening city shops
    const tx = mix(-2.0, 1.2, ease(u, 0, 1));
    s.truckX = tx;
    orbitCam(s, [[tx + 6.4, 2.05, 8.2], [tx + 1.0, 1.35, .4], 46], [[tx + 5.8, 2.00, 7.6], [tx + 1.0, 1.34, .4], 45], u);
  },
  '24'(s, t, u) {
    orbitCam(s, [[.32, .88, .28], [0, .06, -1.28], 39], [[.12, .80, 0], [0, .04, -1.28], 36], u);
    s.boxAt = [0, .08, -1.28];
    s.labelK = ease(u, .25, .55);
  },
  '25'(s, t, u) {
    const glide = ease(u, .08, .88);
    const bx = mix(.72, 1.00, glide), by = mix(1.12, 1.15, glide), bz = mix(-.74, -1.02, glide);
    const px = bx - .18, pz = bz + .52;
    s.papa.x = px; s.papa.y = -.30; s.papa.z = pz; s.papa.yaw = Math.PI - .34;
    s.papa.L = [.075, by + .30, .54]; s.papa.R = [-.075, by + .30, .54];
    s.boxAt = [bx, by, bz];
    s.boxRot = [.08, -.32 + .06 * glide, .02 * sin(t * 4)];
    s.doorOpen = mix(.96, .06, ease(u, .32, .94));
    orbitCam(s, [[px - .06, 1.28, pz - .12], [1.24, 1.22, -1.78], 52], [[px - .04, 1.26, pz - .14], [1.32, 1.20, -1.78], 50], u);
  },
  '26'(s, t, u) {
    // 0..0.46 box unbox & wig pick; 0.46..1.0 rear back-of-head wig + aviators fit inside room beat
    if (u < .48) {
      const openK = ease(u, .04, .24), liftK = ease(u, .22, .46);
      s.boxOpen = openK;
      const wy = mix(.86, 1.10, liftK);
      s.wigAt = [0, wy, -.42 + .02 * liftK];
      s.wigScale = mix(.74, .82, liftK);
      s.wigRot = [.04 + .06 * liftK, mix(-.20, .14, liftK), 0];
      s.papaW.L = mix([.145, 1.14, .62], [.115, wy + .32, .62], ease(u, .18, .35));
      s.papaW.R = mix([-.12, 1.20, .52], [-.115, wy + .32, .62], ease(u, .18, .35));
      orbitCam(s, [[-.10, 1.44, .08], [0, .86, -.42], 42], [[0, 1.42, .02], [0, .92, -.42], 40], u / .48);
    } else {
      const v = (u - .48) / .52;
      const placeK = ease(v, .05, .48), slideK = ease(v, .48, .92);
      s.boxAt = [0, -5, 0]; s.wigAt = [0, -5, 0]; s.glassAt = [0, -5, 0];
      s.papaW.x = 0; s.papaW.y = 0; s.papaW.z = -1.18; s.papaW.yaw = Math.PI;
      s.papaW.wig = true;
      s.papaW.wigLift = mix(.13, 0, placeK);
      s.papaW.glasses = v > .46;
      s.papaW.glassDrop = mix(.04, 0, slideK);
      s.papaW.glassBack = mix(-.09, 0, slideK);
      s.papaW.head = [mix(.02, .05, placeK), 0];
      s.papaW.L = [.14, 1.72 + s.papaW.wigLift, -.01];
      s.papaW.R = [-.14, 1.72 + s.papaW.wigLift, -.01];
      orbitCam(s, [[.14, 1.84, -.24], [0, 1.72, -1.18], 33], [[-.14, 1.80, -.26], [0, 1.70, -1.18], 33], v);
    }
  },
  '27'(s, t, u) {
    // Back/shoulder silhouette turning into doorway — keeps Hero face hidden until 53.58s burst
    const crack = ease(u, .05, .95);
    s.doorOpen = mix(.50, 1.10, crack);
    s.papaW.z = mix(-1.62, -1.36, crack);
    s.papaW.yaw = mix(1.05, .32, crack);
    s.papaW.walk = 1;
    s.papaW.phase = t * 4.5;
    orbitCam(s, [[.72, 1.34, -.65], [1.46, 1.36, -1.62], 38], [[.68, 1.34, -.45], [1.40, 1.38, -1.48], 38], u);
  },
  '28'(s, t, u) {
    // EXACT 53.58s reveal on 'HERO bankar!': Burst open -> hair collar flex -> aviators tap -> broad chest proud
    const open = ease(u, .02, .25), stride = ease(u, .05, .48), flex = ease(u, .48, .82);
    s.doorOpen = mix(.68, 1.48, open);
    s.flash = max(0, 1 - Math.abs(u - .12) * 8) * .20;
    s.papaW.x = mix(1.34, .78, stride);
    s.papaW.z = mix(-1.48, -.68, stride);
    s.papaW.walk = stride < .96 ? 1 : 0;
    s.papaW.phase = t * 5.6;
    if (u < .48) {
      s.papaW.L = [.16, 1.46, .24];
      s.papaW.R = [-.16, 1.46, .24];
    } else if (u < .72) {
      const tap = ease(u, .48, .66);
      s.papaW.R = mix([-.16, 1.46, .24], [-.12, 1.62, .16], tap);
      s.papaW.L = mix([.16, 1.46, .24], [.28, 1.08, .14], tap);
    } else {
      s.papaW.L = [.30, 1.04, .14];
      s.papaW.R = [-.30, 1.04, .14];
    }
    s.papaW.head = [mix(-.06, -.09, flex), .06];
    orbitCam(s, [[.72, 1.08, 1.28], [.95, 1.48, -.85], 42], [[.52, 1.08, 1.04], [s.papaW.x, 1.46, s.papaW.z], 41], u);
    s.bigK = ease(u, .14, .40);
  },
  '29'(s, t, u) {
    orbitCam(s, [[.48, 1.38, 1.02], [-.14, 1.34, -1.28], 44], [[.40, 1.38, .90], [-.14, 1.34, -1.28], 43], u);
    s.guest1.L = [.20, 1.26 + .04 * sin(t * 4), .28];
  },
  '30'(s, t, u) {
    orbitCam(s, [[.42, 1.46, .66], [-.12, 1.42, -.55], 35], [[.22, 1.46, .62], [-.08, 1.44, -.55], 34], u);
    const step = ease(u, .06, .88);
    s.maa.x = mix(-.52, -.28, step);
    s.maa.phase = t * 4.5;
    s.maa.walk = step < .95 ? 1 : 0;
  },
  '31'(s, t, u) {
    orbitCam(s, [[.04, 1.46, 1.34], [-.02, 1.42, -.54], 39], [[.04, 1.46, 1.18], [-.02, 1.44, -.54], 38], u);
    const slap = ease(u, .05, .35);
    s.maa.R = mix([.05, 1.28, .28], [.08, 1.54, .34], slap);
    s.papaW.head = [mix(.02, -.04, slap), .25];
    s.bigK = ease(u, .10, .42);
  },
  '32'(s, t, u) {
    orbitCam(s, [[.02, 1.46, 1.36], [-.02, 1.44, -.54], 39], [[.04, 1.48, 1.22], [0, 1.46, -.54], 38], u);
    const point = ease(u, .08, .40);
    s.maa.R = mix([.08, 1.52, .34], [.15, 1.62, .36], point);
    s.labelK = ease(u, .22, .52);
  },
  '33'(s, t, u) {
    orbitCam(s, [[.14, 1.48, 1.40], [.04, 1.36, -.46], 38], [[.10, 1.40, 1.46], [.04, 1.28, -.44], 38], u);
    const stroke = sin(t * 3.8);
    s.papaW.R = [-.20 + .05 * stroke, 1.56 - .05 * Math.abs(stroke), .22];
    s.brokenDrop = ease(u, .48, .96);
  },
};

export function animate(shot, t) {
  const s = structuredClone(shot);
  const u = clamp(t / shot.sec);
  M[s.id](s, t, u);
  return s;
}
