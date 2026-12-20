import {market} from './market.js';
import {workshop} from './workshop.js';

// 14-shot plan: WIDE -> MEDIUM -> CLOSE; never two close-ups in a row.
const SHOTS={
 // 1. WIDE: market corner lunch rush
 rushWide:      [[-1.8,1.95,4.8],[0,1.2,.4],54,-.18,.92],
 // 2. MEDIUM: Sunil bites & drops samosa
 sunilBite:     [[-.25,1.58,2.6],[-.35,1.35,1.15],46,.14,.88],
 samosaDrop:    [[.05,1.25,2.95],[-.35,.75,1.05],46,-.16,.84],
 // 3. CLOSE-MEDIUM: Chintu sniffs samosa & marks cart wheel
 chintuSniff:   [[-.55,.65,2.1],[-.4,.28,.8],44,.15,.86],
 cartMark:      [[-.75,.72,2.35],[-.85,.38,.55],46,-.18,.88],
 // 4. WIDE: Evening sunset time-lapse & Raju pours black oil
 sunsetPour:    [[2.1,2.05,4.9],[.4,1.2,.4],54,.20,.90],
 // 5. MEDIUM: Ape van arrives, Imran checks & pays Raju
 vanArrive:     [[-2.2,1.65,5.2],[0,1.1,1.6],52,-.16,.88],
 imranPay:      [[.15,1.58,3.1],[.15,1.25,1.2],46,.14,.88],
 // 6. WIDE TRACKING: Van in traffic
 vanTraffic:    [[1.0,1.75,6.4],[3.5,1.0,3.2],54,-.20,.92,[8.5,1.0,3.2]],
 // 7. WIDE then CLOSE: Plant establishing -> filter pour
 plantWide:     [[-1.2,2.25,5.8],[.2,1.2,0],56,.18,.92],
 meshFilter:    [[-1.0,1.65,2.4],[-1.4,1.1,0],46,-.16,.86],
 // 8. MEDIUM then MACRO: Reactor & breaking molecule chains
 reactorMed:    [[.3,1.55,2.8],[0,1.15,0],46,.22,.88],
 moleculeMacro: [[.1,1.35,2.2],[0,1.25,1.25],42,.18,.82],
 // 9. MEDIUM: Wall clock time-lapse + settling sight tube
 clockSettle:   [[.6,1.85,3.2],[.8,1.55,-.6],48,-.16,.88],
 // 10. MEDIUM then CLOSE: Glycerin drains -> Supervisor holds golden fuel jar
 glycerinDrain: [[.8,1.25,2.4],[.55,.75,.5],46,.18,.86],
 goldenJar:     [[1.85,1.65,2.4],[2.05,1.42,1.15],42,-.14,.84],
 // 11. MEDIUM: Wash tank & lab test
 washLab:       [[2.2,1.65,2.8],[2.45,1.1,.75],46,.16,.88],
 // 12. WIDE: Bus depot & BLEND B20 pump
 depotBlend:    [[7.8,2.35,7.2],[11.2,1.35,1.0],56,.20,.92],
 // 13. WIDE TRACKING: Bus & truck at dusk
 busTruckDusk:  [[-2.8,1.85,7.8],[-.5,1.35,4.2],54,-.18,.92,[4.5,1.35,4.2]],
 // 14. WIDE then MEDIUM: Bus at stall, Chintu marks tyre, Raju freeze + poll
 busAtStall:    [[-1.6,1.95,5.8],[.5,1.25,1.8],54,.18,.92],
 chintuBusMark: [[2.5,.95,5.2],[.85,.55,2.4],48,-.14,.88],
 rajuPollFreeze:[[-.2,1.62,2.8],[-.1,1.38,1.15],44,.10,.78],
};

export async function init(location,low){
 const w=location==='street'?await market(low):await workshop(low);
 return {
  scene:w.scene,
  pose(f){
   w.play(f.key,f.cut,f.u,f.v,f.at);
   const lens=SHOTS[f.cut]||SHOTS.rushWide;
   let points=[];
   if(['sunilBite','rajuPollFreeze','imranPay'].includes(f.cut)){
    points=[[-.65,1.1,1.15],[.55,1.78,1.2]];
   }else if(['goldenJar'].includes(f.cut)){
    points=[[1.75,1.1,1.15],[2.35,1.82,1.15]];
   }
   return {lens,points};
  }
 };
}

export function heading(f){
 return f.headline||'';
}
