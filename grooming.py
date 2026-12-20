"""Hair fibres are generated over the posed MPFB scalp and bound to the head."""
import bpy
import random,math
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree

def gaze(eyes,yaw,pitch):
 for side in (-1,1):
  verts=[p for p in eyes.data.vertices if side*p.co.x>0]
  if not verts:continue
  center=Vector([(min(p.co[i] for p in verts)+max(p.co[i] for p in verts))*.5 for i in range(3)])
  R=Matrix.Rotation(yaw,3,'Z')@Matrix.Rotation(pitch,3,'X')
  for p in verts:p.co=center+R@(p.co-center)
 for mat in eyes.data.materials:
  for n in mat.node_tree.nodes:
   if n.type=='BSDF_PRINCIPLED':
    n.inputs['Roughness'].default_value=.23
    n.inputs['Coat Weight'].default_value=.61
    n.inputs['Coat Roughness'].default_value=.058

def fibres(hair,rig,driver,finish):
 rng=random.Random(611 if driver else 612)
 bpy.context.view_layer.update()
 obj=hair.evaluated_get(bpy.context.evaluated_depsgraph_get())
 head=rig.pose.bones['mixamorig:Head'];pose=rig.matrix_world@head.matrix
 # Work in rest coordinates so that each hairstyle follows the head tilt.
 world_to_rest=head.bone.matrix_local@pose.inverted()
 to_world=world_to_rest.inverted()
 verts=[world_to_rest@(obj.matrix_world@p.co) for p in obj.data.vertices]
 polys=[list(f.vertices) for f in obj.data.polygons]
 tree=BVHTree.FromPolygons(verts,polys)
 top=max(v.z for v in verts)
 for shade,count in [('130e0c',1480),('251b16',1050),('49372b',505)]:
  data=bpy.data.curves.new('Combed strands','CURVE');data.dimensions='3D';data.bevel_depth=.00033;data.bevel_resolution=0
  for _ in range(count):
   poly=rng.choice(polys);a,b,c=(verts[k] for k in poly[:3])
   start=a.lerp(b,rng.random()).lerp(c,rng.random()*.84)
   if start.z<top-.049:continue
   direction=Vector((rng.uniform(-.21,.14) if driver else rng.uniform(-.95,-.48),1,rng.uniform(.21,.58)))
   p=start;points=[];length=rng.uniform(.011,.029) if driver else rng.uniform(.021,.042)
   for j in range(8):
    point,n,_,_=tree.find_nearest(p)
    if point.z<top-.052:break
    if n.dot(point-Vector((0,0,top-.094)))<0:n=-n
    tangent=direction-n*direction.dot(n)
    if tangent.length<.05:break
    points.append(to_world@(point+n*(.00056+.0016*math.sin(j*.44))))
    p=point+tangent.normalized()*length/7
   if len(points)<4:continue
   sp=data.splines.new('POLY');sp.points.add(len(points)-1)
   for j,(pt,co) in enumerate(zip(sp.points,points)):
    pt.co=(*co,1);pt.radius=1-j/len(points)*.88
  result=bpy.data.objects.new('Hair detail',data);bpy.context.scene.collection.objects.link(result)
  finish(result,shade)
  result.parent=rig;result.parent_type='BONE';result.parent_bone=head.name
  result.matrix_parent_inverse=(pose@Matrix.Translation((0,head.length,0))).inverted()
