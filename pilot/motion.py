import bpy as b,sys,math,os
from mathutils import Vector,Quaternion,Matrix
from math import sin,cos,pi
from pathlib import Path
base=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:]
kind=args[0]
b.ops.wm.open_mainfile(filepath=str(base.parent/'renders'/('vikram.blend' if kind=='cab' else 'track.blend')),load_ui=False)
s=b.context.scene;cam=s.camera
s.render.resolution_x=324;s.render.resolution_y=576;s.render.resolution_percentage=100
s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=12
s.render.fps=30;s.cycles.samples=2;s.cycles.max_bounces=1;s.cycles.transparent_max_bounces=6;s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False;s.cycles.use_light_tree=False
s.render.use_motion_blur=False
cam.data.dof.use_dof=False
def smooth(t):return t*t*(3-2*t)
def clip(t):return min(1,max(0,t))
def lerp(a,z,t):return Vector(a).lerp(Vector(z),t)
def camera(p,t,lens,roll=0):
 cam.location=p;cam.rotation_euler=((Vector(t)-Vector(p)).to_track_quat('-Z','Y')@Quaternion((0,0,1),roll)).to_euler()
 cam.data.lens=lens
def render(tag,i):
 path=base/'frames'/('%s%03d.png'%(tag,i))
 if path.exists():return
 s.render.filepath=str(path)
 b.ops.render.render(write_still=True)
def sequence(tag,count,fn):
 for i in range(count):
  t=i/(count-1)
  fn(t)
  render(tag,i)
if kind=='cab':
 rig=b.data.objects['Human.rig'];body=b.data.objects['Human'];keys=body.data.shape_keys.key_blocks
 print('KEYS',list(keys.keys())[-15:],flush=True)
 def bone(k):return rig.pose.bones['mixamorig:'+k]
 initial={k:bone(k).matrix.copy() for k in ['Head','Neck','RightHand','LeftHand']}
 neck=initial['Neck'];head=initial['Head'];rel=neck.inverted()@head
 def angle(m,q):
  a=q.to_matrix().to_4x4()@m;a.translation=m.translation;return a
 def act(t,nod,blink):
  n=angle(neck,Quaternion((1,0,0),-.17*(1-nod)+.017*sin(t*5)))
  bone('Neck').matrix=n;b.context.view_layer.update()
  h=n@rel
  q=Quaternion((1,0,0),-.105)@Quaternion((0,1,0),-.597)
  q=q.slerp(Quaternion(),clip(nod))
  bone('Head').matrix=angle(h,Quaternion((0,0,1),.075*sin(t*4)-.08)@Quaternion((1,0,0),.024*sin(t*8))@q)
  keys['Sleeping'].value=clip(blink)
  for side in ['LeftHand','RightHand']:
   bone(side).matrix=angle(initial[side],Quaternion((1,0,0),.065*sin(6*t)-.19*nod))
  b.context.view_layer.update()
 def awake(t):
  act(t,0,clip(1-abs(t-.51)*12))
  camera(lerp((-1.18,-1.41,1.57),(-.44,-1.06,1.528),1-(1-t)**1.8),(-.018,-.078,1.405+.068*t),43+5*t,.04*(1-t))
 def sleep(t):
  u=smooth(clip((t-.32)/.55));nod=u+.048*sin((t-.87)*23)*clip((t-.85)*10)
  act(t,nod,clip(t*3.1-.38)+.52*clip(1-abs(t-.11)*11))
  camera(lerp((.09,-1.28,1.552),(-.35,-.832,1.723),t),(.015+.074*u,-.094,1.507-.075*u),52+4*t,.045*sin(t*3))
 def hand(t):
  act(t,1,1)
  finger=bone('RightHandIndex1')
  finger.rotation_mode='QUATERNION'
  if not hasattr(hand,'rot'):hand.rot=finger.rotation_quaternion.copy()
  finger.rotation_quaternion=hand.rot@Quaternion((1,0,0),.45*smooth(t))
  camera(lerp((-.71,-.86,1.21),(-.422,-.912,1.05),t),(-.263,-.386,.89-.044*t),49+9*t,-.1+.13*t)
 def slump(t):
  act(t,.91+.085*t,1)
  camera(lerp((-.62,-.75,1.7),(-1.19,-1.16,1.84),t),(.065,-.124,1.46-.24*t),46,-.056+.11*t)
 for tag,count,fn in [('awake',19,awake),('sleep',32,sleep),('hand',17,hand),('slump',18,slump)]:
  sequence(tag,count,fn)
if kind=='rail':
 sys.path.insert(0,str(base.parent))
 import studio as S
 S.s=s;S.mats={}
 s.cycles.samples=1;s.render.resolution_x=288;s.render.resolution_y=512
 cars=[]
 for o in list(s.objects):
  if o.type not in ['MESH','CURVE','FONT']:continue
  cen=o.matrix_world@(sum([Vector(v) for v in o.bound_box],Vector())/8)
  if abs(cen.x)<1.85 and 5.42<cen.y<48.3 and .285<cen.z<5.77 and o.dimensions.y<15 and not (cen.z>5.69 and abs(cen.x)<.03 and o.dimensions.z>.37):
   cars.append(o)
  elif len(getattr(o.data,'vertices',[]))>13000 and abs(cen.x)>4 and cen.y>18:o.hide_render=True
 print('cars',len(cars),flush=True)
 def plus(o):cars.append(o)
 for y in [8,9,17,18,22,23,31,32]:
  for sign in [1,-1]:
   x=sign*1.214
   plus(S.rod((x,y,.716),(x+sign*.069,y,.716),.32,'585053'))
   plus(S.rod((x+sign*.07,y,.716),(x+sign*.14,y,.716),.131,'a49a88'))
 for j in range(9):
  yy=21.4+j*1.41
  plus(S.box((1.659,yy,3.11),(.036,1.08,1.03),'141e2d',.015))
  plus(S.box((1.684,yy,3.11),(.027,.98,.903),'426080',.011))
  plus(S.box((1.702,yy,3.28),(.023,1,.037),'bed4d3'))
  plus(S.box((1.703,yy-.27,3.12),(.026,.024,.91),'b7b5aa'))
 plus(S.box((1.642,27,1.41),(.03,13.87,1.09),'133f81'))
 plus(S.box((1.645,27,2.31),(.03,13.87,.36),'193b73'))
 plus(S.box((1.644,27,3.902),(.036,13.86,.335),'193b73'))
 for x in [-.84,.84]:
  plus(S.rod((x,7.7,.65),(x,18.2,.65),.1,'242633'))
 saved=[(o,o.location.y) for o in cars]
 def shift(dy):
  for o,y in saved:o.location.y=y+dy
 def fly(t):
  shift(10.7-24.1*t)
  camera((2.84-.37*t,-6.68,.57+.26*t),(.7+1.2*t,6.9-9.2*t,2.39-.51*t),31-8*t,.021*sin(5*t))
 def glide(t):
  shift(-21.5-9*t)
  camera((3.26+.81*t,-3.36-2.1*t,2.16+.92*t),(1.53,-1.52-2.56*t,2.82+.18*t),25+5*t,-.055+.067*t)
 sequence('fly',21,fly)
 sequence('glide',22,glide)

