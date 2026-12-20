"""Rebuild geometry only with Blender, no render calls."""
import bpy as b,sys
from pathlib import Path
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parents[2]/'phone_gold/v4'))
import setkit as K,workshop as W,desi as D
from mathutils import Vector
# Reuse the V2 skin binding implementation with the workshop figure.
source=(base.parent/'export.py').read_text(encoding='utf-8-sig')
skin=source[source.index(' b.context.view_layer.update()\n dg='):]
skin=skin.replace("base/'assets'","base/'models'").replace("   n.vertex_groups.new(name=ix)", """   if min(v.co.z for v in mesh.vertices)<1.36:
    ix='Spine2'
    if o.type=='CURVE' and len(mesh.vertices) and max(v.co.z for v in mesh.vertices)<1.21:ix='LeftHand' if mesh.vertices[0].co.x>0 else 'RightHand'
   n.vertex_groups.new(name=ix)""")
exec("for pose in [4,8]:\n K.init();W.person(pose);before=set(K.s.objects);role='worker'+str(pose)\n"+skin)
K.init()
groups={}
def take(name,fun):
 old=set(K.s.objects);fun()
 groups[name]=[o for o in K.s.objects if o not in old and o.type in ['MESH','CURVE','FONT']]
take('Room',W.room);take('Bench',W.benchroom)
take('Phone',lambda: W.phone((.011,-.505,1.015)))
take('Driver',lambda: W.driver(-.016,-.437,1.021))
take('Probe',lambda: W.pointer(.005,-.472,1.02))
def split(name,src,fn):
 groups[name]=[o for o in groups[src] if fn(o)]
 groups[src]=[o for o in groups[src] if o not in groups[name]]
take('Shell',W.dissect)
b.context.view_layer.update()
for name,x,y in [('Screen',-.104,-.52),('Cell',.136,-.527),('Circuit',.005,-.449)]:
 def assigned(o):
  while o.parent:o=o.parent
  return abs(o.location.x-x)<.0001 and abs(o.location.y-y)<.0001
 split(name,'Shell',assigned)
old=W.tongs
W.tongs=lambda p:None
for j,name,target in [(8,'Chips',(-.126,-.493,1.075)),(9,'Metals',(-.115,-.544,1.047)),(10,'Scale',(-.134,-.591,1.101))]:
 take(name,lambda:W.sort(j));take('Pick'+str(j),lambda:old(target))
split('Shard','Chips',lambda o:abs(o.location.z-1.074)<.0001 and not o.parent)
split('Flake','Metals',lambda o:abs(o.location.z-1.046)<.0001)
split('Beam','Scale',lambda o:o.location.z>1.08 and (abs(o.location.x)>.01 or o.location.y<-.58))
b.context.view_layer.update();dg=b.context.evaluated_depsgraph_get()
out=[]
for name,ls in groups.items():
 parts=[]
 for o in ls:
  ev=o.evaluated_get(dg);data=b.data.meshes.new_from_object(ev)
  if not data.polygons:continue
  data.transform(o.matrix_world)
  parts.append(b.data.objects.new('Part',data))
 print(name,len(parts),flush=True)
 if parts:out.append((name,parts))
for o in list(K.s.objects):K.s.collection.objects.unlink(o)
for name,parts in out:
 b.ops.object.select_all(action='DESELECT')
 for obj in parts:K.s.collection.objects.link(obj);obj.select_set(True)
 b.context.view_layer.objects.active=parts[0]
 if len(parts)>1:b.ops.object.join()
 parts[0].name=name
b.ops.export_scene.gltf(filepath=str(base/'models/workshop.glb'),export_format='GLB',export_animations=False,export_skins=False,export_morph=False)
