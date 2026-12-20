import bpy as b,math,random,sys,os
from mathutils import Vector,Matrix,Euler
from math import sin,cos,pi,radians as D
from pathlib import Path
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
gold='EDAC36';pale='FFD776';steel='A9B1B0';dark='131A22';ivory='F5E2B7';red='862332';green='07675C';brass='BD752E';ice='59DDDC';rubber='0A1119';blue='235375'
def rgb(c):return tuple((int(c[j:j+2],16)/255)**2.2 for j in [0,2,4])+(1,)
def init():
 global s,mats,cache
 b.ops.wm.read_factory_settings(use_empty=True)
 mats={};cache={};s=b.context.scene
 s.world=b.data.worlds.new('Air');s.world.color=(.12,.15,.2)
 s.render.engine='CYCLES';s.cycles.samples=int(os.environ.get('QUALITY',10));s.cycles.max_bounces=4;s.cycles.transparent_max_bounces=8;s.cycles.use_denoising=True
 s.render.resolution_x=9*int(os.environ.get('SIZE',54));s.render.resolution_y=16*int(os.environ.get('SIZE',54));s.render.resolution_percentage=100
 s.view_settings.look='AgX - Medium High Contrast'
 random.seed(32)
def mat(c):
 if c in mats:return mats[c]
 m=b.data.materials.new(c);m.use_nodes=True;m.diffuse_color=rgb(c);p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=rgb(c)
 metal=c in [steel,gold,pale,brass,'697980','D56B36','FDE077']
 p.inputs['Metallic'].default_value=.92 if metal else .04
 p.inputs['Roughness'].default_value=.235 if metal else .165 if c in [dark,rubber,'0D344A','125956'] else .57
 if c in ['FFF2CE','FFAA28','74EAFF','F14B22','BDFFFF']:
  p.inputs['Emission Color'].default_value=rgb(c);p.inputs['Emission Strength'].default_value=3.4
 if c in ['874935','4B2722','DFB478','8A7657','A9B1B0','047970','106159','343F48','862332','9D9484','20665D']:
  n=m.node_tree.nodes;link=m.node_tree.links.new
  tc=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise');link(tc.outputs['Object'],noise.inputs[0]);noise.inputs['Scale'].default_value=132 if c==steel else 36;noise.inputs['Detail'].default_value=5
  ramp=n.new('ShaderNodeValToRGB')
  for k,q in zip(ramp.color_ramp.elements,[.48,1.3]):k.color=tuple(v*q for v in rgb(c)[:3])+(1,)
  link(noise.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],p.inputs[0])
  bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00041;bump.inputs['Strength'].default_value=.21
  link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
 mats[c]=m;return m
def obj(data,p,rot,parent=None):
 o=b.data.objects.new(data.name if data else 'Assembly',data);s.collection.objects.link(o);o.parent=parent;o.location=p;o.rotation_euler=rot;return o
Z=(0,0,0)
def group(p=Z,r=Z,parent=None):return obj(None,p,r,parent)
def geo(v,f,c,p=Z,r=Z,parent=None,key=None,smooth=False):
 if key and key in cache:m=cache[key]
 else:
  m=b.data.meshes.new(c);m.from_pydata(v,[],f);m.update();m.materials.append(mat(c))
  if smooth:m.polygons.foreach_set('use_smooth',[True]*len(f))
  if key:cache[key]=m
 return obj(m,p,r,parent)
def box(p,d,c,bev=0,r=Z,parent=None):
 key=('B',d,c)
 o=geo([(a*d[0]/2,h*d[1]/2,k*d[2]/2) for k in [-1,1] for h in [-1,1] for a in [-1,1]],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)],c,p,r,parent,key)
 if bev:
  m=o.modifiers.new('Radius','BEVEL');m.width=bev;m.segments=4;o.modifiers.new('Polish','WEIGHTED_NORMAL')
 return o
def cyl(p,rad,depth,c,r=Z,parent=None,n=36,top=None):
 key=('C',rad,depth,c,n,top)
 v=[((top if k==1 and top!=None else rad)*cos(j*2*pi/n),(top if k==1 and top!=None else rad)*sin(j*2*pi/n),k*depth*.5) for k in [-1,1] for j in range(n)]
 f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))]
 return geo(v,f,c,p,r,parent,key)
def rod(a,z,rad,c,parent=None):
 d=Vector(z)-Vector(a);return cyl((Vector(a)+Vector(z))/2,rad,d.length,c,d.to_track_quat('Z','Y').to_euler(),parent,12)
def orb(p,d,c,parent=None,r=Z):
 key=('orb',c);v=[];f=[]
 if key not in cache:
  for i in range(13):
   a=pi*i/12
   for j in range(18):
    t=j*pi/9;v.append((sin(a)*cos(t),sin(a)*sin(t),-cos(a)))
    if i:
     q=(i-1)*18+j;w=(i-1)*18+(j+1)%18;f.append((q,w,w+18,q+18))
 o=geo(v,f,c,p,r,parent,key,True);o.scale=(d,d,d) if isinstance(d,(float,int)) else d;return o
def wire(pts,rad,c,parent=None,loop=False):
 m=b.data.curves.new('Filigree','CURVE');m.dimensions='3D';m.bevel_depth=rad;m.bevel_resolution=2;sp=m.splines.new('POLY');sp.points.add(len(pts)-1)
 for a,p in zip(sp.points,pts):a.co=(*p,1)
 sp.use_cyclic_u=loop;m.materials.append(mat(c));return obj(m,Z,Z,parent)
def ring(p,R,r,c,parent=None,vertical=False):
 x,y,z=p;return wire([(x+R*cos(j*pi/24),y if vertical else y+R*sin(j*pi/24),z+R*sin(j*pi/24) if vertical else z) for j in range(48)],r,c,parent,True)
def text(st,p,h,c,r=(pi/2,0,0),parent=None):
 m=b.data.curves.new(st,'FONT');m.body=st;m.align_x='CENTER';m.align_y='CENTER';m.size=h;m.extrude=h*.008;m.materials.append(mat(c));return obj(m,p,r,parent)
def board(name,p,w,h,parent=None):
 o=geo([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],red,p,Z,parent)
 uv=o.data.uv_layers.new()
 for j,u in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[j].uv=u
 m=mat(red).copy();o.data.materials[0]=m;n=m.node_tree.nodes;tex=n.new('ShaderNodeTexImage');tex.image=b.data.images.load(str(root/'art'/(name+'.png')),check_existing=True)
 pr=n.get('Principled BSDF')
 for k in [0,'Emission Color']:m.node_tree.links.new(tex.outputs[0],pr.inputs[k])
 pr.inputs['Emission Strength'].default_value=.33;return o
def light(p,t,power,size,color=(1,.84,.6),shape=1):
 l=b.data.lights.new('Softbox','AREA');l.energy=power;l.size=size;l.shape='RECTANGLE';l.size_y=shape*size;l.color=color
 return obj(l,p,(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler())
def cam(p,t,f=48,stop=4,angle=0):
 from mathutils import Quaternion
 c=b.data.cameras.new('Portrait');c.lens=f;c.clip_start=.001;c.dof.use_dof=stop>0;c.dof.aperture_fstop=stop;c.dof.focus_distance=(Vector(t)-Vector(p)).length
 s.camera=obj(c,p,((Vector(t)-Vector(p)).to_track_quat('-Z','Y')@Quaternion((0,0,1),angle)).to_euler())
def save(k):
 s.render.filepath=str(root/'renders'/('%02d.png'%k))
 b.ops.render.render(write_still=True)
def run():
 for key in sys.argv[sys.argv.index('--')+1:]:
  k=int(key);init()
  if k in [1,2,3,11,12]:
   import bazaar
   bazaar.scene(k)
  else:
   import factory
   factory.scene(k)
  from motion import rig
  rig(k)
  save(k)
  if k==4 and os.getenv('PROOF'):
   s.render.resolution_percentage=60;s.cycles.samples=5
   for f in [1,49]:
    s.frame_set(f);s.render.filepath=str(root/'work'/f'angle{f}.png');b.ops.render.render(write_still=True)
if __name__=='__main__':
 sys.modules['setkit']=sys.modules[__name__]
 run()
