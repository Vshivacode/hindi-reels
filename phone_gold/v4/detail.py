from setkit import *
from mathutils.bvhtree import BVHTree
def fabric(o,skin):
 for m in o.data.materials:
  if not m or not m.use_nodes:continue
  nt=m.node_tree;new=nt.nodes.new;join=nt.links.new
  for p in list(nt.nodes):
   if p.type!='BSDF_PRINCIPLED':continue
   tc=new('ShaderNodeTexCoord')
   def grain(scale):
    n=new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=3;join(tc.outputs['Object'],n.inputs[0]);return n.outputs[0]
   t=grain(640 if skin else 900)
   bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.33;bump.inputs['Distance'].default_value=.00048
   join(t,bump.inputs['Height']);join(bump.outputs[0],p.inputs['Normal'])
   slot=p.inputs['Base Color'];mul=new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
   if slot.links:join(slot.links[0].from_socket,mul.inputs[1])
   else:mul.inputs[1].default_value=slot.default_value
   ramp=new('ShaderNodeValToRGB');a,h=ramp.color_ramp.elements;a.position=.24;h.position=.73
   a.color=(.82,.77,.74,1) if skin else (.67,.52,.38,1);h.color=(1,.98,.95,1)
   join(grain(195 if skin else 350),ramp.inputs[0]);join(ramp.outputs[0],mul.inputs[2]);join(mul.outputs[0],slot)
   p.inputs['Roughness'].default_value=.49 if skin else .74
   if skin:p.inputs['Subsurface Weight'].default_value=.048;p.inputs['Subsurface Scale'].default_value=.005
def detail(objects,g,role):
 shop='seth' in role
 b.context.view_layer.update();dg=b.context.evaluated_depsgraph_get()
 skin=next(o for o in objects if o.type=='MESH' and o.name.startswith('Human'))
 fabric(skin,True)
 for o in objects:
  if 'casualsuit' in o.name:fabric(o,False)
 def mesh(prefix):
  o=next(x for x in objects if x.type=='MESH' and x.name.startswith(prefix)).evaluated_get(dg)
  return [o.matrix_world@v.co for v in o.data.vertices],[list(f.vertices) for f in o.data.polygons]
 ep,_=mesh('Eyes_');e=Vector([(min(p[i] for p in ep)+max(p[i] for p in ep))*.5 for i in range(3)])
 yaw=(.09 if role=='seth_offer' else -.21) if shop else -.12
 pitch=.31 if role=='seth' else -.034
 M=Euler((pitch,0,yaw)).to_matrix()
 def local(x,y,z):return e+M@Vector((x,y,z))
 pts,faces=mesh('Human');tree=BVHTree.FromPolygons(pts,faces)
 def hit(x,z):
  return tree.ray_cast(local(x,-.15,z),M@Vector((0,1,0)),.22)[0]
 if shop:
  a=hit(0,.036)
  if a is not None:orb(a,(.004,.0025,.008),'A1250F',g,(pitch,0,yaw))
  for i in range(3):
   a=hit(.005*i-.005,.036)
   if a is not None:orb(a,.0015,'FFBB40',g)
 for s in [-1,1]:
  for i in range(48 if shop else 0):
   u=random.uniform(-1,1);a=hit(s*(.035+.022*u),.018+.005*(1-u*u)-.004*u+random.uniform(-.003,.003))
   if a is not None:rod(a,a+M@Vector((s*.004,-.001,.002-u*.002)),.00031,'291711',g)
 pts,faces=mesh('Hair_')
 def coat(name,col,radius):
  c=b.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=radius;c.bevel_resolution=0;c.materials.append(mat(col));obj(c,Z,Z,g)
  return c
 def strand(c,v):
  spl=c.splines.new('POLY');spl.points.add(len(v)-1)
  for j,a in enumerate(v):spl.points[j].co=(*a,1);spl.points[j].radius=1-j*.84/(len(v)-1)
 hair=[coat('Combed hair',col,.00021) for col in ['100B09','281912','49342A','867464' if shop else '352016']]
 for face in random.choices(faces,k=0 if shop else 6900):
  a,h,d=[pts[i] for i in face[:3]];u=random.random();p=a.lerp(h,u).lerp(d,random.random()*.7)
  localp=M.transposed()@(p-e)
  if not shop and abs(localp.x)<.064 and localp.z<.052:continue
  n=(h-a).cross(d-a).normalized()
  if n.dot(p-local(0,.085,.035))<0:n=-n
  direction=Vector((.55 if shop else -.89,1,.21))
  t=(direction-n*direction.dot(n)).normalized()*random.uniform(.004,.013)
  strand(random.choices(hair,[49,30,17,4])[0],[p+t*f+n*(.0004+.0017*sin(f*2.6)) for f in [0,.3,.67,1]])
 if role=='pintu_ask':
  rig=next(o for o in objects if o.type=='ARMATURE')
  bone=rig.pose.bones['mixamorig:RightHand']
  vec=(bone.tail-bone.head).normalized()
  for index,col in enumerate(['9C1D0E','F0A321','A11E11']):
   ring(bone.head-vec*(.009+index*.0026),.032,.0016,col,g).rotation_euler=vec.to_track_quat('Z','Y').to_euler()
 st=coat('Stubble','382118',.00019)
 for i in range(1550):
  x=random.uniform(-.064,.064);z=random.uniform(-.117,-.013)
  if z>-.093+abs(x)*.91 and not (-.066<z<-.05 and abs(x)<.026):continue
  if abs(x)<.03 and -.087<z<-.062:continue
  a=hit(x,z)
  if a is not None and (a-e).length<.145:strand(st,[a,a+M@Vector((x*.013,-.00085,-random.uniform(.0007,.0022)))])

