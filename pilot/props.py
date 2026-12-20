"""Independent practical props for the railway pilot. Time is normalized per cut."""
from pathlib import Path
import sys,bpy as b,math
from math import pi,sin,cos
from mathutils import Vector,Quaternion
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parent))
import studio as S
from studio import box,rod,ball,mesh,light,line
S.size=36
ink='0a131a';gold='ffc051';matte='28343e';white='eee9db';rim='81939e'
def material(c,metal,rough):
 p=S.mats[c].node_tree.nodes.get('Principled BSDF')
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 return p
def reset():
 global cam,s
 S.setup();s=S.s;s.cycles.samples=3;s.cycles.max_bounces=2;s.render.use_persistent_data=True
 s.world.color=(.18,.21,.29)
 b.ops.object.camera_add();cam=s.camera=b.context.object
 cam.data.dof.use_dof=False
def view(pos,to,f,tilt):
 cam.location=pos;cam.rotation_euler=((Vector(to)-Vector(pos)).to_track_quat('-Z','Y')@Quaternion((0,0,1),tilt)).to_euler()
 cam.data.lens=f
def print_text(pos,st,h,c):
 S.label(pos,st,h,c);o=b.context.object;o.data.extrude=.00012
def disk(x,y,z,r,depth,col):
 b.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=depth,location=(x,y,z),rotation=(pi/2,0,0))
 return S.finish(b.context.object,col,min(r*.04,depth*.22))
def frame(tag,j):
 file=base/'frames'/('%s%03d.png'%(tag,j))
 if file.exists():return
 s.render.filepath=str(file);b.ops.render.render(write_still=True)
def wheel():
 reset()
 box((0,1,1),(20,.4,3),ink)
 box((0,.2,1.2),(20,1,.42),'393632',.026)
 for z,r,c in [(.012,.14,'75412d'),(.067,.066,'592f20'),(.125,.096,'9e9e96')]:
  box((0,0,z),(16,r,.059),c,.009)
 sleepers=[]
 for j in range(-6,7):
  sleepers.append(box((j*.55,0,-.083),(.24,2.48,.13),'82746c',.016))
  for k in [-1,1]:sleepers.append(box((j*.55,k*.121,-.008),(.128,.08,.045),'392722',.009))
 for dx in [-1.38,0,1.38]:
  for y,r,d,c in [(0,.45,.162,'7e8585'),(.067,.464,.038,'676163'),(-.073,.426,.056,'393b3d'),(-.105,.384,.034,'635c55'),(-.124,.335,.022,'3e3833'),(-.143,.186,.07,'625951'),(-.205,.126,.15,'25272a'),(-.293,.087,.057,'77746d')]:
   disk(dx,y,.607,r,d,c)
 moving=[]
 for j in range(8):
  a=j*pi/4
  moving.append((disk(0,-.151,.607,.036,.013,'1b1d21'),a,.267))
  moving.append((disk(0,-.166,.607,.014,.017,'808487'),a,.154))
 for x in [-.524,.524]:
  rod((x,-.22,.49),(x,-.22,1.06),.068,'353b3c')
  line([(x+.105*cos(j*.49),-.22+.105*sin(j*.49),.51+.0047*j) for j in range(96)],.026,'4b4745')
 box((0,-.266,1.003),(5,.185,.198),'333537',.024)
 box((0,-.309,.627),(.36,.152,.235),'373a3a',.028)
 for i in [-1,1]:
  rod((i*.14,-.35,.714),(i*.355,-.34,1),.049,'313639')
  for j in [-1,1]:disk(i*.135,-.392,.623+j*.066,.021,.018,rim)
 disk(0,-.397,.622,.083,.046,'706962')
 for j in range(5):disk(.052*cos(j*1.257),-.432,.622+.052*sin(j*1.257),.014,.022,'252525')
 for c in ['7e8585','9e9e96','635c55','706962',rim]:material(c,.75,.28)
 light((-2,-1.8,1.65),(0,0,.41),129);light((1.8,-1.3,.98),(0,0,.31),87);b.context.object.data.color=(1,.62,.32)
 initial=[o.location.x for o in sleepers]
 for j in range(26):
  t=j/25
  for x,o in zip(initial,sleepers):o.location.x=x+((t*4.12)%.55)
  for o,a,r in moving:
   q=a+t*9.5;o.location.x=r*cos(q);o.location.z=.607+r*sin(q)
  view((-.93+1.29*t,-1.79+.61*t,.32+.19*t),(.035,0,.606-.26*t),41+2*t,.025*sin(6*t))
  frame('wheel',j)
def device():
 reset()
 box((0,.1,0),(4,.16,3),'182430',.01)
 for x in [-.39,.39]:box((x,.004,0),(.009,.021,2),ink,.002)
 box((0,0,0),(.59,.102,.284),ink,.018)
 box((0,-.056,0),(.574,.02,.272),'77828b',.009)
 box((0,-.069,0),(.551,.01,.248),'20292d',.004)
 for i in [-1,1]:
  for k in [-1,1]:
   x=i*.252;z=k*.104
   disk(x,-.077,z,.008,.008,rim);box((x,-.082,z),(.011,.001,.002),ink,0,(0,.7*i,0))
  for y,r,d,c in [(-.082,.067,.019,ink),(-.093,.058,.017,rim),(-.105,.05,.021,ink)]:disk(.176*i,y,.011,r,d,c)
 for j in range(-4,5):
  for k in range(-4,5):
   if j*j+k*k<20:disk(.011*j,-.077,.015+.011*k,.0038,.005,'080b0c')
 bulb=ball((.176,-.113,.011),(.044,.026,.044),'ed901a')
 ball((-.176,-.119,.011),(.04,.018,.04),'274847')
 print_text((0,-.08,-.082),'V C D',.041,white)
 print_text((.176,-.08,-.082),'WARNING',.015,white)
 print_text((-.176,-.08,-.082),'RESET',.015,white)
 print_text((0,-.08,.094),'VIGILANCE CONTROL DEVICE',.017,white)
 for x in [-.196,0,.196]:
  box((x,-.019,-.254),(.146,.054,.093),ink,.008)
  box((x,-.061,-.25),(.087,.061,.066),'405261',.008)
  box((x,-.094,-.241),(.048,.004,.008),'bdcdc7')
 material(rim,.76,.26);material('77828b',.76,.36);p=material('ed901a',.19,.19)
 p.inputs['Emission Color'].default_value=(1,.32,.018,1)
 light((-.34,-.6,.56),(0,0,0),8);light((.51,-.28,.23),(.172,0,0),2)
 b.ops.object.light_add(type='POINT',location=(.17,-.19,.018))
 lamp=b.context.object;lamp.data.color=(1,.3,.012);lamp.data.shadow_soft_size=.038
 for j in range(28):
  t=j/27;u=t*t*(3-2*t);on=1 if (j in range(6,12) or j>=19) else 0
  p.inputs['Emission Strength'].default_value=.12+on*5;lamp.data.energy=on*.74
  view((-.29+.52*t,-1.48+.984*u,.23-.17*t),(.173*u,-.077,.006),49,.053*(1-2*t))
  frame('vcd',j)
for key in sys.argv[sys.argv.index('--')+1:]:globals()[key]()
