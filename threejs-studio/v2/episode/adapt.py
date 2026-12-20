"""Freeze the V2 location and add independent narration and acting clocks."""
from pathlib import Path
v=Path(__file__).resolve().parent.parent
scene=(v/'scene.js').read_text(encoding='utf-8-sig')
a=scene.index('const scene=');z=scene.index('scene.background=')
scene=scene[:a]+"""export async function market(low){
const scene=new T.Scene();
"""+scene[z:scene.index('const shots=')]
scene=scene.replace("low?768:still?2048:1024","low?768:2048").replace("import {actors} from './cast.js';","")
scene="import {actors} from './cast.js';\n"+scene+"""
return {scene,cast,play:(t,clock,voice)=>{act(t,clock,voice);environment(clock)}}
}
"""
Path('market.js').write_text(scene,encoding='utf8')
s=(v/'cast.js').read_text(encoding='utf8').replace('function act(t){','function act(t,clock,voice){\n  {const t=clock;').replace('  const lift=', '  }\n  const lift=')
s=s.replace('tilt=sin(2.4*t),breath=sin(t*2.64)','tilt=sin(2.4*clock),breath=sin(clock*2.64)')
s=s.replace('reply*(.39+.34*sin(22*t)+.19*sin(11*t))','voice.seller').replace('ask*(.34+.4*sin(21*t)+.16*sin(42*t))-.61*(1-ask)','voice.buyer-.48')
s=s.replace('buyer.position.set(-.40+.13*lean,.16,1.51-.12*lean)','buyer.position.set(-.40+.13*lean,.16,1.51-.12*lean)')
Path('cast.js').write_text(s,encoding='utf8')

