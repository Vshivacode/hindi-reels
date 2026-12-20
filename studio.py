import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import landscape
import bpy as b, math, sys, os, random
from math import sin,cos,pi
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
black='171823'; steel='8795a2'; white='f8f4df'; navy='162957'; gold='ffad19'
def rgb(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def setup():
 global mats,s
 b.ops.wm.read_factory_settings(use_empty=True)
 s=b.context.scene;mats={}
 s.render.engine='CYCLES';s.cycles.samples=int(os.getenv('SPP',5));s.cycles.max_bounces=3;s.cycles.use_denoising=True
 s.render.resolution_x=9*size;s.render.resolution_y=16*size;s.render.resolution_percentage=100
 s.world=b.data.worlds.new('Daylight');s.world.color=(.51,.65,.88)
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
 random.seed(42)
def finish(o,c,be=0):
 if c not in mats:
  m=b.data.materials.new(c);m.diffuse_color=rgb(c);m.use_nodes=True
  p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=rgb(c)
  if c==steel:p.inputs['Metallic'].default_value=.72
  if c=='ffdc76':p.inputs['Emission Color'].default_value=rgb(c);p.inputs['Emission Strength'].default_value=3
  mats[c]=m
 o.data.materials.append(mats[c])
 if be:
  mod=o.modifiers.new('Round','BEVEL');mod.width=be;mod.segments=3
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def mesh(v,f,c,be=0,smooth=False):
 m=b.data.meshes.new('Geometry');m.from_pydata(v,[],f);m.update()
 o=b.data.objects.new('Part',m);s.collection.objects.link(o)
 if smooth:m.polygons.foreach_set('use_smooth',[True]*len(f))
 return finish(o,c,be)
def box(p,d,c,be=0,rot=(0,0,0)):
 o=mesh([(x*d[0]/2,y*d[1]/2,z*d[2]/2) for z in (-1,1) for y in (-1,1) for x in (-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)],c,be)
 o.location=p;o.rotation_euler=rot;return o
def ball(p,d,c,rot=(0,0,0)):
 b.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,location=p)
 o=b.context.object;o.scale=d;o.rotation_euler=rot
 for f in o.data.polygons:f.use_smooth=True
 return finish(o,c)
def rod(a,h,r,c,r2=None):
 v=Vector(h)-Vector(a)
 b.ops.mesh.primitive_cone_add(vertices=20,radius1=r,radius2=r if r2 is None else r2,depth=v.length,location=Vector(a)+v/2)
 o=b.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
 return finish(o,c,min(r*.15,.013))
def line(pts,r,c):
 d=b.data.curves.new('Seam','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=3
 sp=d.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for p,v in zip(sp.bezier_points,pts):p.co=v;p.handle_left_type=p.handle_right_type='AUTO'
 o=b.data.objects.new('Edge',d);s.collection.objects.link(o);return finish(o,c)
def loft(rows,c):
 n=36;v=[];f=[]
 for i,(z,w,dep,y) in enumerate(rows):
  for j in range(n):
   t=j*2*pi/n;v.append((w*sin(t),y-dep*cos(t),z))
   if i:
    a=(i-1)*n+j;k=(i-1)*n+(j+1)%n;f.append((a,k,k+n,a+n))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 o=mesh(v,f,c,smooth=True);o.modifiers.new('Sculpt','SUBSURF').render_levels=2
def group(name):
 o=b.data.objects.new(name,None);s.collection.objects.link(o);return o
def attach(parent,start):
 for o in list(s.objects)[start:]:
  if not o.parent:o.parent=parent
def grid(fn,n,m,c):
 pts=[fn(i/n,j/m) for j in range(m+1) for i in range(n+1)]
 fs=[(a,a+1,a+n+2,a+n+1) for j in range(m) for a in range(j*(n+1),j*(n+1)+n)]
 return mesh(pts,fs,c,smooth=True)
def shading(name):
 for c,m in mats.items():
  if c=='ffdc76':continue
  tr=m.node_tree;new=tr.nodes.new;link=tr.links.new;p=tr.nodes.get('Principled BSDF')
  skin=c in ('bd7953','df9768','b26152','a45a43')
  fabric=c in ('ffb40c','438adb','689ed9','30313a','424654','699ede','162957')
  hair=c in ('181311','0f0c0a','251b15','38291f','16120e')
  if skin:
   p.inputs['Subsurface Weight'].default_value=.14;p.inputs['Subsurface Scale'].default_value=.002
  if fabric:p.inputs['Sheen Weight'].default_value=.17
  p.inputs['Roughness'].default_value=.46 if skin else .38 if hair else .8 if fabric else .23 if c in (steel,'28354a','364457','3d5263') else .57
  tex=new('ShaderNodeTexCoord')
  def noise(scale):
   n=new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=3
   link(tex.outputs['Object'],n.inputs['Vector']);return n.outputs['Fac']
  bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.23 if skin else .42
  bump.inputs['Distance'].default_value=.00016 if skin else .00045 if fabric else .002
  link(noise(720 if skin else 520 if fabric else 83),bump.inputs['Height']);link(bump.outputs['Normal'],p.inputs['Normal'])
  ramp=new('ShaderNodeValToRGB')
  for k,f in zip(ramp.color_ramp.elements,[.81,1.08] if skin or fabric else [.44,1.23]):
   k.color=tuple(x*f for x in rgb(c)[:3])+(1,)
  link(noise(68 if skin else 185 if fabric else 4),ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
 cam=s.camera.data;dof=cam.dof;dof.use_dof=True
 dof.focus_distance={'aarav':1.86,'vikram':1.94,'platform':6.15,'track':13.6}[name]
 dof.aperture_fstop=3.8 if name=='aarav' else 5.6 if name=='vikram' else 4
 if name in ('aarav','vikram'):
  s.world.color=(.17,.21,.27) if name=='aarav' else (.021,.032,.049)
  for ob in s.objects:
   if ob.type=='LIGHT' and ob.data.type=='SUN':ob.data.energy=1.55 if name=='aarav' else .32
  light((1.12,-.4,2.05),(0,0,1.41),62 if name=='aarav' else 21)
  light((-.97,-.55,1.81),(0,0,1.45),19 if name=='aarav' else 11)
  s.view_settings.exposure=-.18
 else:
  s.view_settings.exposure=.24
  for ob in s.objects:
   if ob.type=='LIGHT':ob.data.energy=4.6;ob.rotation_euler=(.86,-.77,-.44) if name=="platform" else (1.34,-.47,-.9)

def camera(p,t,lens=45):
 b.ops.object.camera_add(location=p);s.camera=b.context.object;s.camera.data.lens=lens
 s.camera.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
 b.ops.object.light_add(type='SUN',rotation=(.62,-.65,-.4));sun=b.context.object.data;sun.energy=3;sun.angle=.14;sun.color=(1,.86,.69)
def light(p,t,power):
 b.ops.object.light_add(type='AREA',location=p);o=b.context.object;o.data.energy=power;o.data.size=2;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def label(p,msg,h,c):
 b.ops.object.text_add(location=p,rotation=(pi/2,0,0));o=b.context.object;o.data.body=msg;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.size=h;o.data.extrude=.002;finish(o,c)
def aarav():

 box((0,0,-.08),(8,5,.16),'aa9d8a')
 box((4.4,.95,1.36),(9,1,2.72),navy,.06)
 box((4.4,.435,1.62),(9,.04,1.21),'e3dbc9')
 for x in [1.25,2.25,3.25]:
  box((x,.397,1.615),(.792,.079,.882),black,.038)
  box((x,.35,1.615),(.695,.036,.789),'28354a',.017)
 box((-.61,.95,1.32),(1,.13,2.64),black)
 box((-.28,.63,1.32),(.34,.35,2.64),steel,.02)
 rx,ry=globals().get('grip',(-.194,.306))
 rod((rx,ry,.34),(rx,ry,1.81),.016,steel)
 for z in [.34,1.81]:rod((rx,ry,z),(rx,.48,z),.018,steel)
 box((.256,.389,2.007),(.517,.065,.194),black,.017)
 glyphs=[[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[14,17,17,15,1,2,12],[31,16,16,30,1,17,14]]
 dots=[];quads=[]
 for i,char in enumerate([0,1,2,3,1]):
  for row,bits in enumerate(glyphs[char]):
   for col in range(5):
    if not bits&(16>>col):continue
    x=.256+(i*6+col-14)*.015;z=2.007+(3-row)*.019
    k=len(dots)
    dots.extend([(x+.0058*cos(t*pi/4),.352,z+.0068*sin(t*pi/4)) for t in range(8)])
    quads.append(tuple(range(k,k+8)))
 mesh(dots,quads,'ffdc76')
 for x in [.022,.49]:
  for z in [1.931,2.086]:ball((x,.35,z),(.005,.003,.005),steel)
 for z in [.36,1.8]:
  box((rx,.466,z),(.074,.054,.127),steel,.018)
 for x in [-.08,-.055,.627]:
  box((x,.402,1.54),(.004,.006,2.11),"8e897f")
 camera((-1.57,-1.05,1.52),(-.097,.017,1.317),41);light((-.6,-1,2.6),(0,0,1.4),36)
def vikram():

 s.world.color=(.16,.19,.28)
 box((-.381,.432,1.735),(.352,.044,.716),"141926",.018)
 for k in range(6):box((-.38,.397,1.9+k*.024),(.264,.021,.012),"3e464c",.004)
 for x in [.193,.52,.87]:
  box((x,.408,1.414),(.014,.027,1.428),"515b64")
  for z in [1.14,1.81,2.09]:ball((x,.38,z),(.012,)*3,steel)
 for j in range(5):
  x=-.38+j*.092
  box((x,-.642,.825),(.073,.09,.04),"0c1016",.006)
  box((x,-.646,.847),(.041,.048,.013),"495260",.004)
  box((x,-.665,.855),(.029,.007,.005),"ffdc76")
 for i in [-1,1]:
  for j in range(3):
   rod((i*.262,-.53,.805+j*.008),(i*.262,-.53,.813+j*.008),.065-.005*j,'303031')
 for j in range(4):
  x=-.18+.12*j
  box((x,-.569,.812),(.107,.052,.012),"101825",.004)
  label((x,-.597,.817),['MAIN','VCD','AUX','CAB'][j],.012,white)


 box((0,.53,1.15),(3,.08,3),'667582')
 box((-.58,.34,1.35),(.1,.35,2.7),'273543')
 box((0,.245,1.15),(.576,.147,.742),'432d32',.064)
 box((0,.231,1.691),(.39,.14,.212),'492f32',.041)
 for i in [-1,1]:
  rod((i*.115,.234,1.476),(i*.115,.234,1.618),.014,steel)
  box((i*.314,.062,.978),(.059,.267,.065),'201f24',.022)
  rod((i*.314,.12,.725),(i*.314,.12,.964),.022,steel)
 for x in [-.37,-.33,-.29]:
  box((x,.399,1.527),(.026,.018,.072),'364655',.006)
 for i in [-1,1]:
  rod((i*.262,-.53,.781),(i*.262,-.53,.825),.071,'25272c')
 box((0,0,.679),(.57,.52,.14),black,.047)
 box((.54,.46,1.49),(.78,.074,1.5),'9ca9a9',.027)
 rod((.288,.39,1.42),(.288,.39,1.62),.013,steel)
 box((0,-.83,.582),(2,.71,.45),'222a38',.038)
 for i in [-1,1]:
  rod((i*.262,-.533,.78),(i*.273,-.381,.87),.02,steel)
  ball((i*.273,-.381,.87),(.042,)*3,black)
 for j in range(6):rod((j*.095-.24,-.76,.802),(j*.095-.24,-.76,.832),.034,[gold,'cd3831',steel][j%3])
 camera((-1.38,-1.47,1.84),(-.091,-.106,1.241),38);light((1,-1.4,2.4),(0,0,1.3),64)
def run():
 for name in sys.argv[sys.argv.index('--')+1:]:
  setup();globals()[name]();shading(name)
  if name=='platform':commuters()
  if name=='track':morning()
  s.render.filepath=str(root/'renders'/f'{name}.png')
  s.render.image_settings.file_format='PNG'
  if os.getenv('SAVE')=='1':
   b.context.preferences.filepaths.save_version=0;b.ops.wm.save_as_mainfile(filepath=str(root/'renders'/f'{name}.blend'))
  b.ops.render.render(write_still=True)
size=int(os.getenv('SIZE',40))



def sky():
 w=s.world;w.use_nodes=True;n=w.node_tree.nodes;links=w.node_tree.links
 def plug(a,out,t,i):links.new(a.outputs[out],t.inputs[i])
 tex=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');plug(tex,'Normal',sep,0)
 mathn=n.new('ShaderNodeMath');mathn.operation='MULTIPLY';mathn.inputs[1].default_value=-2;plug(sep,2,mathn,0)
 grad=n.new('ShaderNodeValToRGB');grad.color_ramp.elements[0].color=(1,.91,.79,1);grad.color_ramp.elements[1].color=(.065,.235,.658,1);plug(mathn,0,grad,0);cloud=n.new("ShaderNodeTexNoise");cloud.inputs["Scale"].default_value=6;cloud.inputs["Detail"].default_value=7;plug(tex,"Normal",cloud,0)
 mask=n.new("ShaderNodeValToRGB");mask.color_ramp.elements[0].position=.556;mask.color_ramp.elements[1].position=.84;plug(cloud,0,mask,0)
 mix=n.new("ShaderNodeMixRGB");mix.inputs[2].default_value=(1.02,1.01,1.07,1);plug(mask,0,mix,0);plug(grad,0,mix,1);plug(mix,0,n.get("Background"),0)
def tree(x,y,h):
 landscape.tree(mesh,line,x,y,h)
def ballast():
 rand=random.uniform
 for c in ['473e36','857663','72665b','a69888']:
  v=[];f=[]
  for j in range(3900):
   x=rand(-1.82,1.82);y=rand(-7,8);z=rand(.01,.04);r=rand(.014,.042);a=len(v)
   v.extend([(x+r*cos(t+j),y+r*sin(t+j),z-r*.47) for t in [0,1.55,3.14,4.7]]+[(x+r*.4,y,z+r*.72)])
   f.extend([(a+i,a+(i+1)%4,a+4) for i in range(4)])
  mesh(v,f,c)
 for i in [-1,1]:
  box((i*2.65,15,-.015),(1.87,55,.13),'8c8178')
  for j in range(10):box((i*(4+j*1.35),22,-.052),(1.35,70,.092),random.choice(['a99742','837835','6b7721']))
 for c in ["777329","9da446","a9853b"]:
  v=[];f=[]
  for j in range(14000):
   x=rand(3.48,10);y=rand(-7,18);k=len(v)
   v.extend([(x,y,-.021),(x+.013,y,-.021),(x+rand(-.09,.09),y+.03,rand(.024,.086))])
   f.append((k,k+1,k+2))
  mesh(v,f,c)
 for i in [-1,1]:
  for y in [12,22,35]:tree(i*random.uniform(4.2,6.8),y,random.uniform(2.6,4.65))
 for i in [-1,1]:
  for j in range(6):box((i*.77,5.899,2.83+j*.14),(1.217,.025,.014),'63727b')
  for j in range(6):box((i*.64,5.832,.475+j*.066),(1.29,.047,.026),'353134')
  for x in [.35,.84,1.25]:rod((x*i,5.828,.45),(x*i,5.828,.882),.023,black)
  line([(i*.347,5.772,1.3),(i*.51,5.613,.914),(i*.305,5.71,.719)],.031,black)
 box((0,5.72,.978),(.38,.32,.34),'443834',.041)
def station_detail():
 for x,h in [(-4.6,7.5),(-1.95,7.1),(1.35,6.72),(4.7,7.4)]:tree(x,7,h)
 for x in [-2,2]:
  for i in [-1,1]:
   box((x+i*.619,-1.57,2.26),(.045,.066,2.54),steel,.008)
   box((x+i*.365,-1.587,1.82),(.034,.055,1.62),steel)
  for j in range(3):box((x,-1.59,1.015+j*.08),(1.12,.081,.045),steel)
 for x in [-.585,.585]:
  for j in range(21):box((x-.42+j*.042,-1.556,2.65),(.006,.01,1.02),'8193a1')
 for j in range(5):box((0,-1.457,1.72+j*.041),(9,.025,.018),'b9b5b3')
 for x in [-2.72,2.72]:
  for j in range(4):ball((x,0,6.27+j*.095),(.115,.114,.043),'52372d')
 box((0,0,7.38),(12,.13,.18),'504535')
 box((0,0,7.82),(12,.13,.12),"504535")
 for j in range(32):rod((-4+j*.25,0,7.42),(-3.75+j*.25,0,7.82),.032,steel)

def commuters():
 from mathutils import Quaternion
 for i,key in enumerate(['aarav','vikram']):
  with b.data.libraries.load(str(root/'renders'/(key+'.blend')),link=False) as (src,dst):
   dst.objects=[k for k in src.objects if 'Human' in k or 'Rig' in k]
  rig=next((o for o in dst.objects if o.type=='ARMATURE'),None)
  if not rig:raise RuntimeError(str([o.name for o in dst.objects]))
  for o in dst.objects:
   if o.type=='MESH' or o==rig:s.collection.objects.link(o)
  rig.rotation_euler=(0,0,pi+(.29 if not i else -.18))
  rig.location=(.806 if i else -.86,-3.26 if i else -2.98,.57)
 
  from mathutils import Matrix
  for bone in rig.pose.bones:bone.matrix_basis=Matrix.Identity(4)
  b.context.view_layer.update()
  for sign,side in [(-1,"Right"),(1,"Left")]:
   for k,d in [("UpLeg",(.012*sign,sign*(.35 if i else .11),-1)),("Leg",(0,.33 if sign==1 and i else .035,-1)),("Arm",(.20*sign,-sign*(.36 if i else .13),-1)),("ForeArm",(0,-.28 if i else -.17,-1)),("Hand",(0,-.18,-1))]:
    p=rig.pose.bones['mixamorig:'+side+k];loc=p.head.copy()
    a=(p.tail-p.head).rotation_difference(Vector(d)).to_matrix().to_4x4()@p.matrix;a.translation=loc;p.matrix=a;b.context.view_layer.update()
  def joint(side,which):return rig.matrix_world@rig.pose.bones['mixamorig:'+side+which].head
  rig.location.z+=.656-min(joint(side,"Foot").z for side in ["Left","Right"])
  b.context.view_layer.update()
  for side in ["Left","Right"]:
   foot=joint(side,"Foot")
   box((foot.x,foot.y+.064,foot.z-.03),(.133,.278,.117),'332d2a',.041)
   box((foot.x,foot.y+.064,foot.z-.082),(.138,.284,.024),'201d1d',.011)
  palm=joint("Left" if i else "Right","Hand")
  if i:
   box((palm.x,palm.y,palm.z-.158),(.169,.026,.28),'ede7d3',.01,(0,-.15,-.37))
  else:
   for dx in [-.042,.042]:rod((palm.x,palm.y,palm.z-.056),(palm.x,palm.y+dx,palm.z-.175),.006,'59321d')
   box((palm.x,palm.y,palm.z-.316),(.134,.32,.302),'945931',.027)
   box((palm.x,palm.y,palm.z-.199),(.145,.328,.073),'704328',.017)
  for obj in dst.objects:
   if obj.type!='MESH':continue
   for mat in obj.data.materials:
    if mat and mat.name.startswith(('Saffron','Railway')):
     mat.node_tree.nodes.get("Principled BSDF").inputs['Base Color'].default_value=rgb("f2eddd" if i else "88a0b3")
def platform():
 sky()
 for x in range(-5,6):
  for y in range(7):box((x,-y-2,.37),(.995,.992,.38),random.choice(['897e74','94867c','97897f']),.008)
  box((x,-2.11,.562),(.995,.28,.012),'efaa2b')
  for j in range(5):box((x+j*.19-.38,-2.11,.574),(.04,.23,.014),'ffc44a')
 box((0,0,0),(36,4,.12),'444345')
 for y in [-.84,.84]:box((0,y,.14),(30,.086,.16),steel)
 for i in range(-9,10):box((i*.54,0,.082),(.21,2.58,.082),'52423d')
 for x in [-2.46,-1.83,1.83,2.46]:rod((x,-1.16,.523),(x,1.16,.523),.382,black)
 box((0,0,.776),(22,2.24,.35),black)
 box((0,0,2.414),(22,2.8,2.887),'e4dfda',.09)
 box((0,0,3.83),(22,2.93,.45),steel,.19)
 for z,h in [(1.394,.55),(3.63,.143)]:box((0,-1.415,z),(22,.05,h),'6b2291')
 for x in [-3.49,-.585,.585,3.49]:
  box((x,-1.45,2.64),(.992,.12,1.247),black,.06)
  box((x,-1.521,2.64),(.89,.052,1.124),'3d5263',.024)
  for j in range(8):box((x,-1.557,2.22+j*.11),(.91,.019,.014),steel)
  box((x,-1.561,2.678),(.927,.018,.05),black)
 for x in [-2,2]:
  box((x,-1.471,2.232),(1.29,.16,2.554),black,.037)
  box((x,-1.563,1.38),(1.18,.03,.75),'42414a')
  for i in [-1,1]:rod((x+i*.47,-1.607,1.16),(x+i*.47,-1.607,3.23),.023,steel)
  box((x,-1.575,1.01),(1.34,.19,.075),steel)
  label((x,-1.575,3.696),'MUMBAI',.132,white)
 for x,y,floors,width in [(-6.7,15,10,5),(4.62,13,12,5),(1,24,11,4)]:
  landscape.housing(mesh,x,y,floors,width,x<0)
 station_detail()
 for x in [-2,2]:
  box((x,-1.562,2.14),(1.06,.021,1.86),"393d47")
  for j in range(4):
   box((x,-1.589,1.16+j*.093),(1.075,.028,.036),"767372")
  for j in [-1,1]:
   box((x+.51*j,-1.583,2.38),(.035,.033,1.7),steel)
  box((x,-1.59,3.33),(1.21,.06,.072),"ffdc76")
 for x in [-.585,.585]:
  for z in [2.06,3.22]:box((x,-1.592,z),(.91,.053,.026),steel,.01)
  for i in [-1,1]:box((x+i*.47,-1.591,2.64),(.021,.041,1.13),steel)
 for x in [-1.21,1.21]:
  box((x,-1.528,2.852),(.194,.052,.231),"a2353b",.012);label((x,-1.559,2.852),"II",.148,white)
 for j in range(22):
  box((j*.24-2.6,-1.476,3.91),(.178,.053,.101),"212631",.019)
 for j in range(10):
  box((-2+j*.45,-1.44,.67),(.22,.14,.221),"303037",.028)
 for z in [.53,.727]:rod((-3,-1.41,z),(3,-1.41,z),.025,"625548")
 for x,h in [(-.86,8.18),(2.68,7.54),(-3.95,7.38)]:
  landscape.coconut(mesh,line,x,h,int(100*h))
 for x in [-2.72,2.72]:
  for d in [-.18,.18]:box((x+d,0,4.4),(.07,.08,8.8),steel)
  for j in range(12):rod((x-.18,0,j*.74),(x+.18,0,j*.74+.74),.024,steel)
 for z in [6.14,7.6]:rod((-10,0,z),(10,0,z),.018,black)
 camera((0,-8.43,2.16),(0,-1.4,2.916),29)
def track():
 sky()
 box((0,18,-.245),(200,180,.33),'8d963b')
 box((0,20,-.075),(4.2,100,.175),'696159')
 for i in range(-12,66):
  box((0,i*.65,.042),(.292+2.4,.242,.114),'b3a495',.018)
 for x in [-.84,.84]:
  box((x,18,.156),(.098,80,.14),'794734')
  box((x,18,.233),(.102,80,.032),steel)
 ballast()
 for x in [-12,-6,7,14]:landscape.housing(mesh,x,46,2,3,x<0)
 for k in range(6):
  x=(k-2)*8
  for j in range(3):
   h=.92+.31*j
   box((x+j*2,42+j,h/2),(1.9,4,h),"baa78a")
   box((x+j*2,42+j,h),(2.1,4.2,.16),"8c6655")
   for dx in [-.5,.5]:box((x+j*2+dx,39.94+j,h*.58),(.39,.07,.37),"676863")
 for i in [-1,1]:
  rod((i*1.45,5.929,2.494),(i*1.45,5.929,3.839),.022,steel)
  for j in range(3):
   box((i*.895,5.982,2.57+j*.04),(.68,.033,.014),steel)
  for j in range(8):
   box((i*1.655,7.24+j*.257,3.21),(.037,.142,.788),"323036",.019)
  for k in range(4):
   x=i*(5+k*1.8);y=23+k*2
   tree(x,y,1.35+.22*k)
 for j in range(38):
  box((1.37,j*.65-6,.051),(.62,.617,.054),"9a948c",.01)
 for y in [17,34,51,68]:
  box((3,y,3.5),(.16,.21,7),steel)
  rod((3,y,6.19),(-.28,y,5.60),.041,steel)
 for z in [5.68,6.47]:rod((0,-20,z),(0,64,z),.018,black)
 for y in [13,27,41]:
  box((0,y,2.572),(3.22,13.84,3.425),'eee3c8',.164)
  for z in [1.412,2.31]:box((0,y,z),(3.238,13.88,.34),'c33523')
  for j in range(9):box((1.622,y+j*1.41-5.6,3.11),(.046,1.012,.953),'273443',.021)
  for j in [-5,-4,4,5]:rod((-1.21,y+j,.716),(1.21,y+j,.716),.471,black)
 box((0,6.11,1.025),(3.4,.437,.831),black,.064)
 for i in [-1,1]:
  x=i*.762
  box((x,6.04,3.182),(1.332,.154,1.057),black,.075)
  box((x,5.952,3.182),(1.179,.052,.916),'364457',.025)
  rod((x-.422,5.89,2.78),(x+.127,5.89,3.47),.02,black)
  for z,r,c in [(1.14,.267,'484549'),(2.02,.117,'ffdc76')]:rod((i*1.143,5.721,z),(i*1.143,6.16,z),r,c)
  rod((-.6,7,4.3),(.6,7,4.3),.17,steel)
  rod((i*.92,7,4.38),(0,7,5.03),.056,'9b4230')
  rod((0,7,5.03),(i*.82,7,5.68),.048,'9b4230')
 rod((-.94,7,5.68),(.94,7,5.68),.043,black)
 box((0,6.01,3.986),(.92,.17,.316),black,.05)
 for i in [-1,1]:ball((i*.154,5.91,3.986),(.105,.065,.105),'ffdc76')

 for i in [-1,1]:
  for z in [2.66,3.69]:
   box((.768*i,5.887,z),(1.28,.036,.034),steel)
  for j in range(7):
   rod((i*(.26+j*.164),5.813,.438),(i*(.26+j*.164),5.813,.843),.013,steel)
  for z in [.992,1.239]:
   rod((i*1.151,5.716,z),(i*1.151,5.694,z),.021,steel)
  for j in range(5):
   box((i*1.612,6.55+.49*j,2.06),(.081,.37,.196),steel,.015)
  box((i*.82,6.7,4.37),(.76,.94,.24),'494549',.055)
  rod((i*.63,5.85,4.09),(i*.85,5.85,4.09),.067,black)
  rod((i*1.43,5.883,1.59),(i*1.43,5.883,2.43),.022,steel)
  for j in range(7):
   y=6+j*6.6
   rod((i*1.047,y,.35),(i*1.047,y+1.17,.35),.062,'28292a')
 for j in range(19):
  box((3,17,.365*j),(.185,.222,.064),"454642")
 for j in range(8):
  base=5+j*9
  rod((0,base,5.691),(0,base,6.47),.012,steel)
 for x in [-.58,.58]:rod((x,7.4,4.4),(x,7.4,4.6),.085,'67342a')
 box((0,5.954,2.065),(.51,.033,.256),"f2e8c8",.015)
 label((0,5.916,2.062),'30512',.176,black)
 camera((3.24,-8,.58),(.46,7,1.99),26)
def morning():
 # Low eastern light, with a broad amber glow on the trackside horizon.
 tree=s.world.node_tree;new=tree.nodes.new;link=tree.links.new
 bg=tree.nodes.get("Background")
 original=bg.inputs[0].links[0].from_socket
 tex=new("ShaderNodeTexCoord")
 dist=new("ShaderNodeVectorMath");dist.operation='DISTANCE'
 link(tex.outputs["Normal"],dist.inputs[0]);dist.inputs[1].default_value=(-.119,-.991,-.059)
 glow=new("ShaderNodeValToRGB");link(dist.outputs["Value"],glow.inputs[0])
 ramp=glow.color_ramp;ramp.interpolation='EASE'
 ramp.elements[0].color=(13,7,2.7,1);ramp.elements[1].position=.42;ramp.elements[1].color=(0,0,0,1)
 for pos,intensity in [(.019,3.4),(.082,1.32),(.24,.26)]:
  ramp.elements.new(pos).color=(intensity,intensity*.58,intensity*.22,1)
 mix=new("ShaderNodeMixRGB");mix.blend_type="ADD";mix.inputs[0].default_value=1
 link(original,mix.inputs[1]);link(glow.outputs[0],mix.inputs[2]);link(mix.outputs[0],bg.inputs[0])
 for ob in s.objects:
  if ob.type=='LIGHT':
   ob.data.color=(1,.706,.41);ob.data.energy=6.9
   ob.rotation_euler=(1.13,-.51,-.66)
 for color in ['696159','8c8178','9a948c','b3a495']:
  tr=mats[color].node_tree;new=tr.nodes.new;link=tr.links.new
  slot=tr.nodes.get('Principled BSDF').inputs['Base Color']
  orig=slot.links[0].from_socket
  coords=new('ShaderNodeTexCoord');mul=new('ShaderNodeVectorMath');mul.operation='MULTIPLY'
  link(coords.outputs['Object'],mul.inputs[0]);mul.inputs[1].default_value=(1,.26,1)
  noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=104;noise.inputs['Detail'].default_value=5
  link(mul.outputs[0],noise.inputs[0])
  ramp=new('ShaderNodeValToRGB');link(noise.outputs[0],ramp.inputs[0])
  ramp.color_ramp.elements[0].position=.30;ramp.color_ramp.elements[0].color=(.52,.47,.41,1)
  ramp.color_ramp.elements[1].position=.72;ramp.color_ramp.elements[1].color=(1.53,1.39,1.29,1)
  mod=new('ShaderNodeMixRGB');mod.blend_type="MULTIPLY";mod.inputs[0].default_value=.8
  link(orig,mod.inputs[1]);link(ramp.outputs[0],mod.inputs[2]);link(mod.outputs[0],slot)

if __name__=='__main__':run()







