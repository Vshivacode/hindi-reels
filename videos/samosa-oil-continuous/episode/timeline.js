import {roadZ} from './rig.js';

export const duration = 49.802948;

// Exact WAV narration captions synced to samosa-oil-audio.wav
export const captions = [
 [0.00, 'Dost ki plate se'],
 [1.08, 'Garma garam samosa'],
 [2.32, 'Neeche gir gaya!'],
 [3.06, 'Par Chintu Bhai'],
 [4.02, 'Ne soongha...'],
 [4.86, 'Aur seedha'],
 [5.83, 'Thele par marking!'],
 [7.30, 'Par usse bhi'],
 [8.13, 'Ajeeb baat shaam ko'],
 [9.44, 'Ek aadmi'],
 [10.08, 'Aaya...'],
 [10.95, 'Isi jale hue'],
 [11.91, 'Kaale tel ke badle'],
 [12.89, 'Dukandaar ko'],
 [13.72, 'Paise dekar'],
 [14.46, 'Ise le gaya!'],
 [15.36, 'Authorised agencies'],
 [16.97, 'Khaas factory mein'],
 [18.35, 'Sabse pehle'],
 [19.04, 'Jale tukde chhaane'],
 [20.89, 'Paani alag'],
 [22.18, 'Reactor tank mein'],
 [23.58, 'Catalyst aur alcohol'],
 [25.02, 'Milte hi...'],
 [25.78, 'Molecules badalte hain'],
 [27.64, 'Kuch ghanton mein'],
 [28.66, 'Glycerin neeche'],
 [29.93, 'Nikaal diya'],
 [30.94, 'Upar bacha...'],
 [32.34, 'Ekdum saaf'],
 [33.40, 'Chamakta golden liquid'],
 [35.02, 'Wash'],
 [35.65, 'Aur test'],
 [36.45, 'Diesel mein milaaya'],
 [38.42, 'Biodiesel blend'],
 [40.24, 'Badi bus'],
 [41.22, 'Aur truck bhi!'],
 [42.92, 'Toh Chintu Bhai...'],
 [43.80, 'Sahi ya galat?'],
 [45.35, 'Comment mein batao!'],
 [46.24, 'Roz samosa khaane wale'],
 [47.76, 'Doston ko share karo'],
 [48.81, 'Aur follow karo!'],
].map(([start, text], i, arr) => ({
 start,
 end: arr[i + 1]?.[0] ?? duration,
 text,
 i,
}));

export const captionAt = t => captions.find(c => c.end > t) ?? captions.at(-1);

// Global lighting keyframes (Noon -> Golden Hour -> Bright Interior -> Late Afternoon -> Evening Market)
export const lightKeys = {
 sunColor: [
  [0.00, 0xfff1d6],
  [5.80, 0xfff0d4],
  [8.40, 0xffaa5e],
  [12.00, 0xff8f4e],
  [15.36, 0xffe8c4],
  [18.50, 0xe8f4ff],
  [36.45, 0xffe4b6],
  [44.65, 0xffa65c],
  [49.80, 0xff9a52],
 ],
 skyColor: [
  [0.00, 0x9bd3f2],
  [5.80, 0xa8d8f5],
  [8.40, 0xffb67a],
  [12.00, 0x5c5b82],
  [15.36, 0xaad4ec],
  [18.50, 0x4b626f],
  [36.45, 0xb8dcf0],
  [44.65, 0xffb275],
  [49.80, 0x625a7e],
 ],
 sunInt: [
  [0.00, 2.75],
  [6.00, 2.70],
  [9.50, 2.10],
  [14.50, 1.85],
  [15.36, 2.55],
  [18.50, 2.30],
  [36.45, 2.60],
  [44.65, 2.05],
  [49.80, 1.95],
 ],
 sunElevation: [
  [0.00, 56],
  [6.00, 52],
  [9.20, 16],
  [14.50, 10],
  [15.36, 38],
  [18.50, 44],
  [36.45, 28],
  [44.65, 14],
  [49.80, 10],
 ],
 fillInt: [
  [0.00, 1.05],
  [11.00, 0.90],
  [15.36, 1.00],
  [18.50, 1.25],
  [36.45, 1.05],
  [44.65, 0.95],
  [49.80, 0.95],
 ],
};

// Stitched World Locations along X = 0 .. 270
export const ZONES = [
 { name: 'Market Corner', x0: -10, x1: 28, zCenter: 2.0, col: '#f6b94e' },
 { name: 'Gali & Main Road', x0: 28, x1: 88, zCenter: 4.5, col: '#7ec4cf' },
 { name: 'Factory Gate & Plant', x0: 88, x1: 134, zCenter: 2.0, col: '#69a2b0' },
 { name: 'Blend & Fuel Depot', x0: 134, x1: 172, zCenter: 3.0, col: '#e3963e' },
 { name: 'Highway', x0: 172, x1: 238, zCenter: 4.4, col: '#6d8290' },
 { name: 'Return Market', x0: 238, x1: 270, zCenter: 2.0, col: '#d97a54' },
];

// Vehicle spline paths [t, x, y, z] (bay at x=8.5, z=4.4 is >6m clear of stall at x=0,z=0.2)
export const VAN_PATH = [
 [0.00, 26.0, 0, roadZ(26.0)],
 [10.10, 25.0, 0, roadZ(25.0)],
 [11.20, 15.0, 0, 4.45],
 [12.30, 8.6, 0, 4.40],   // brakes cleanly in marked bay 6m from stall
 [14.70, 8.6, 0, 4.40],   // stays parked for Imran inspection & drum load
 [15.36, 14.0, 0, 4.45],  // pulls out into gali
 [15.85, 28.0, 0, roadZ(28.0)],
 [16.35, 44.0, 0, roadZ(44.0)],
 [16.85, 60.0, 0, roadZ(60.0)],
 [17.40, 74.0, 0, roadZ(74.0)],
 [17.85, 83.0, 0, roadZ(83.0)],
 [18.30, 91.5, 0, roadZ(91.5)], // reaches Bio-Fuel Plant Gate at x=92
 [19.10, 99.5, 0, 3.20],  // drives through gate into yard
 [24.00, 99.5, 0, 3.20],
];

// Bus B20 (depot lane z=4.7 is 3.3m clear of pump island z=1.4; market lane z=5.45 keeps sidewalk z=1.2..4.0 100% open!)
export const BUS_PATH = [
 [0.00, 157.5, 0, 4.70],
 [39.95, 157.5, 0, 4.70], // fuels & boards at depot
 [40.65, 166.0, 0, 4.60],
 [41.25, 182.0, 0, roadZ(182.0) + 0.8],
 [41.85, 196.0, 0, roadZ(196.0) + 0.8],
 [42.45, 210.0, 0, roadZ(210.0) + 0.8],
 [43.05, 224.0, 0, roadZ(224.0) + 0.8],
 [44.20, 239.0, 0, 5.20],
 [44.95, 251.8, 0, 5.40], // smooth deceleration curve before park
 [45.35, 254.0, 0, 5.45], // zero-overshoot park on outer lane keeping sidewalk z<4.0 wide open
 [45.65, 254.0, 0, 5.45],
 [49.80, 254.0, 0, 5.45],
];

// Biodiesel Tanker Truck (stays staggered +3m beside Bus on parallel lane -1.7m off road center for 0% overlap!)
export const TRUCK_PATH = [
 [0.00, 143.0, 0, 4.40],
 [38.20, 143.0, 0, 4.40],
 [39.30, 152.0, 0, 2.50],
 [40.40, 169.0, 0, 2.40],
 [41.25, 185.0, 0, roadZ(185.0) - 1.7],
 [41.85, 199.0, 0, roadZ(199.0) - 1.7],
 [42.45, 213.0, 0, roadZ(213.0) - 1.7],
 [43.05, 227.0, 0, roadZ(227.0) - 1.7],
 [44.40, 240.0, 0, 2.50],
 [49.80, 243.5, 0, 2.50],
];

// 5 Continuous Camera Sequences (4 cuts total, 4 moves >= 8.0s)
export const sequences = [
 {
  id: 'seq1_market',
  name: 'Market: Noon to Evening & Van',
  t0: 0.00,
  t1: 15.36,
  handheld: 0.005,
  // Continuous camera spline from macro samosa drop -> low behind Chintu marking -> orbit Raju -> golden hour crane -> van bay arrival -> zoom into cargo!
  cam: [
   [0.00,  0.15, 1.48, 2.28], // macro samosa slipping off Sunil's plate
   [1.20,  0.22, 1.15, 2.22], // tilt down with falling samosa
   [2.20,  0.12, 0.44, 1.98], // cobbles drop + pullback to Chintu sniff
   [3.40,  0.55, 0.42, 2.25], // Chintu sniffing & eye dart toward Sunil/stall
   [4.75,  0.10, 0.50, 2.15], // track Chintu trotting left toward stall wheel
   [5.85, -0.24, 0.48, 2.12], // 3/4 rear beside Chintu lifting wheel-side leg & marking tire
   [6.90, -0.24, 0.50, 2.12],
   [7.35,  1.25, 1.55, 3.65], // swing up/right to Raju waving jhara & crowd reacting
   [8.40,  2.80, 3.10, 6.60], // crane up wide over busy market during sunset time-lapse
   [9.80,  2.20, 1.75, 4.90], // descend to stall as Raju pours black oil into drum
   [11.30, 5.20, 1.65, 8.20], // pan/glide right as van pulls into bay x=8.6
   [12.70, 5.40, 1.45, 5.85], // close two-shot Imran & Raju inspecting oil + paying notes
   [14.30, 6.20, 1.32, 4.65], // track drum toward van cargo opening
   [15.36, 7.25, 1.08, 4.42], // zoom-through handoff into van opening
  ],
  look: [
   [0.00,  0.40, 1.24, 1.66],
   [1.20,  0.34, 0.55, 1.36],
   [2.20, -0.15, 0.24, 1.18],
   [3.40, -0.18, 0.46, 1.12],
   [4.75, -0.82, 0.34, 0.90],
   [5.85, -1.08, 0.30, 0.85],
   [6.90, -1.08, 0.30, 0.85],
   [7.35, -0.10, 1.28, 0.50],
   [8.40,  1.80, 1.30, 1.40],
   [9.80,  0.65, 1.12, 0.85],
   [11.30, 8.40, 1.00, 4.40],
   [12.70, 6.95, 1.22, 3.30],
   [14.30, 7.80, 1.05, 4.10],
   [15.36, 9.20, 0.95, 4.40],
  ],
  fov: [
   [0.00, 38], [2.40, 45], [5.85, 48], [8.40, 48], [12.70, 42], [15.36, 52],
  ],
 },
 {
  id: 'seq2_road_plant',
  name: 'Road, Gate & Factory Intake',
  t0: 15.36,
  t1: 23.58,
  handheld: 0.006,
  // Continuous follow from road traffic -> crane to gate -> glide through gate into receiving strainer -> filter pipe -> reactor window!
  cam: [
   [15.36, 11.0, 1.55, 8.20],
   [16.35, 41.5, 1.65, roadZ(41.5) + 4.4], // side tracking alongside van in gali traffic
   [17.40, 71.0, 2.45, roadZ(71.0) + 4.6], // crane up showing road curving into BIO-FUEL PLANT Gate
   [18.30, 87.5, 2.15, roadZ(87.5) + 2.8], // glide behind van through open gate
   [19.20, 99.0, 1.75, 4.10], // enter bright open-front Plant Hall
   [20.20, 103.3, 1.56, 4.15], // Worker B tipping UCO drum onto mesh filter & strainer
   [21.40, 106.0, 1.48, 3.45], // pan along filter pipe to Dewatering tank
   [22.40, 109.2, 1.50, 3.55], // Worker A turns Catalyst/Methanol dosing valve beside Reactor
   [23.28, 109.4, 1.50, 3.25], // hold cleanly on Reactor + Valve through 23.28s
   [23.58, 109.5, 1.48, -0.25], // push straight into reactor inspection window
  ],
  look: [
   [15.36, 15.0, 0.95, roadZ(15.0)],
   [16.35, 45.0, 1.00, roadZ(45.0)],
   [17.40, 75.5, 1.25, roadZ(75.5)],
   [18.30, 92.5, 1.35, 3.60],
   [19.20, 102.8, 1.15, 0.80],
   [20.20, 103.1, 1.05, 0.75],
   [21.40, 106.5, 1.15, 0.55],
   [22.40, 109.4, 1.28, 0.80],
   [23.28, 109.5, 1.30, 0.75],
   [23.58, 109.5, 1.48, -1.45],
  ],
  fov: [
   [15.36, 46], [17.50, 48], [20.20, 46], [23.28, 46], [23.58, 48],
  ],
 },
 {
  id: 'seq3_refine',
  name: 'Bright Molecules to Golden Fuel',
  t0: 23.58,
  t1: 36.45,
  handheld: 0.003,
  // Continuous push through bright teal-blue molecular world -> pull back out of reactor into plant -> clock/settle -> drain -> golden top -> Verma's golden jar -> B100 quality tank!
  cam: [
   [23.58, 109.5, 1.48, -0.25], // inside luminous teal molecule chamber
   [26.35, 109.5, 1.48, -0.58], // hold dead-center on breaking molecular chains
   [27.70, 114.8, 1.65,  4.45], // pull out past fast Wall Clock & wide Settler 03
   [28.60, 116.4, 1.38,  4.05], // Settling Column + golden/dark separation centered!
   [29.90, 116.9, 1.10,  3.65], // drain pipe from bottom into dark GLYCERIN pot
   [31.10, 116.8, 1.40,  3.35], // golden biodiesel layer rising on top ("GOLDEN FUEL ON TOP")
   [32.40, 122.8, 1.48,  3.65], // Mr. Verma holding golden B100 sample jar at lab bench
   [34.50, 123.1, 1.45,  3.45], // UCO vs B100 lab jars comparison
   [35.95, 126.2, 1.42,  3.55], // B100 QUALITY PASS tank & flow sight glass
   [36.45, 126.8, 1.42,  3.40],
  ],
  look: [
   [23.58, 109.5, 1.48, -1.45],
   [26.35, 109.5, 1.48, -1.45],
   [27.70, 115.6, 1.38,  0.20],
   [28.60, 116.5, 1.15,  0.60],
   [29.90, 117.0, 0.85,  0.60],
   [31.10, 116.6, 1.32,  0.60],
   [32.40, 123.0, 1.25,  0.85],
   [34.50, 123.0, 1.22,  0.88],
   [35.95, 126.7, 1.20,  0.65],
   [36.45, 127.0, 1.25,  0.65],
  ],
  fov: [
   [23.58, 48], [26.35, 44], [28.60, 46], [31.10, 45], [33.40, 45], [36.45, 46],
  ],
 },
 {
  id: 'seq4_blend_highway',
  name: 'Blend B20, Depot & Highway',
  t0: 36.45,
  t1: 44.65,
  handheld: 0.006,
  // Blend manifold -> Tanker & Fuel Depot pump/boarding -> Continuous clear-view wide tracking beside moving Bus B20 + Truck on Highway -> swoop into market!
  cam: [
   [36.45, 138.8, 1.48,  6.20], // B100 + Diesel merging inside transparent B20 tube + sign
   [38.05, 143.5, 1.95, 11.80], // full frame BLEND B20 tanker at loading rack
   [39.60, 157.5, 2.10, 13.80], // wide Depot gantry + pump + full Bus B20 + conductor
   [40.65, 168.0, 2.25, 14.50], // Bus & Truck pulling onto highway
   [41.25, 183.5, 2.35, roadZ(183.5) + 15.5], // parallel highway tracking of Bus + Truck
   [42.75, 218.5, 2.45, roadZ(218.5) + 15.5], // staggered Bus + Biodiesel Tanker Truck both dead-center!
   [44.10, 241.5, 3.10, 10.80], // swoop over flyover into Return Market
   [44.65, 249.5, 1.75,  2.95], // arrive cleanly on Return Market sidewalk corridor
  ],
  look: [
   [36.45, 138.8, 1.35,  1.40],
   [38.05, 143.5, 1.30,  3.80],
   [39.60, 157.5, 1.40,  3.80],
   [40.65, 168.0, 1.35,  3.80],
   [41.25, 183.5, 1.40, roadZ(183.5)],
   [42.75, 218.5, 1.45, roadZ(218.5)],
   [44.10, 246.5, 1.35,  4.20],
   [44.65, 252.8, 1.35,  3.00],
  ],
  fov: [
   [36.45, 48], [38.05, 50], [39.60, 52], [41.25, 55], [42.75, 55], [44.65, 48],
  ],
 },
 {
  id: 'seq5_verdict',
  name: 'Evening Market & Chintu Verdict',
  t0: 44.65,
  t1: duration,
  handheld: 0.004,
  // Sidewalk corridor z=2.95..3.82 (100% clear of Bus at z=5.45 / wall 4.11!): Bus arrives -> behind-sidewalk Chintu marks Bus tire -> Raju & Sunil + Chintu verdict!
  cam: [
   [44.65, 249.5, 1.75, 2.95], // wide market arrival: Bus B20 braking on road right, Raju & crowd left
   [45.45, 250.45, 0.44, 3.65], // side angle straight down gap between Chintu (252.10, 3.82) & Bus tire (252.16, 4.28)!
   [46.85, 250.45, 0.44, 3.65], // hold cleanly showing raised wheel-side leg + golden arc + puddle!
   [47.55, 252.10, 1.48, 3.65], // Bus honks, glide smoothly back along open sidewalk facing Raju & Sunil
   [48.45, 252.34, 1.50, 3.82], // crisp medium two-shot Raju & Sunil + Chintu at stall under @pura_scene!
   [49.80, 252.34, 1.50, 3.75], // steady hold last 1.35s (zero bus collision!)
  ],
  look: [
   [44.65, 252.8, 1.35, 3.00],
   [45.45, 252.08, 0.24, 4.02],
   [46.85, 252.08, 0.24, 4.02],
   [47.55, 252.34, 1.38, 1.35],
   [48.45, 252.34, 1.38, 1.35],
   [49.80, 252.34, 1.38, 1.35],
  ],
  fov: [
   [44.65, 48], [45.50, 48], [47.55, 50], [48.45, 54], [49.80, 54],
  ],
 },
];

export const sequenceAt = t => sequences.find(s => s.end > t) ?? sequences.at(-1);
for (const s of sequences) s.end = s.t1;
