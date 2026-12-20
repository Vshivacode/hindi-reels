import sys,bpy as b
from pathlib import Path
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parent.parent/'phone_gold/v4'))
import setkit as K,bazaar as B
from mathutils import Vector
import json
import dress,detail
dress.dress=lambda *args:None
exec((Path(K.__file__).parent/'dress.py').read_text(encoding='utf-8-sig').split(' # Woven')[0],dress.__dict__)
original=dress.dress
dress.dress=lambda objects,g,role:original(objects,g,role) if role=='seth' else None
B.root=base/'work'
for role in sys.argv[sys.argv.index('--')+1:]:
 K.init()
 if role in ['vendor','pintu']:
  with b.data.libraries.load(str(base/'work/art'/(role+'.blend')),link=False) as (src,dst):dst.objects=list(src.objects)
  for obj in dst.objects:
   K.s.collection.objects.link(obj)
   for mod in obj.modifiers:
    if mod.type=='SUBSURF':mod.show_viewport=False
 else:B.actor(role,K.Z,0)
 before=set(K.s.objects)
 if role=='seth':B.phone((-.084,-.292,1.442),(1.41,.21,.24))
 b.context.view_layer.update()
 dg=b.context.evaluated_depsgraph_get()
 obs=[]
 rig=next(o for o in K.s.objects if o.type=='ARMATURE')
 joints=[(q.name.split(':')[-1],q.parent.name.split(':')[-1] if q.parent else None,rig.matrix_world@q.head) for q in rig.pose.bones]
 print('JOINTS',role,[(k,list(v)) for k,_,v in joints if k in ['Head','RightHand','Hips']],flush=True)

 for o in list(K.s.objects):
  if o.type not in ['MESH','CURVE'] or o.hide_render:continue
  if o.type=='CURVE' and len(o.data.splines)>800:
   if 'Stubble' in o.name:continue
   o.data.bevel_resolution=0

  ev=o.evaluated_get(dg)
  mesh=b.data.meshes.new_from_object(ev)
  if not mesh.polygons:continue
  mesh.transform(o.matrix_world)
  n=b.data.objects.new(o.name+' baked',mesh);obs.append(n)
  if len(o.vertex_groups) and o.name.startswith(('Human','Clothes_male','Clothes_female')):
   if not len(n.vertex_groups):
    for vg in o.vertex_groups:n.vertex_groups.new(name=vg.name.split(':')[-1])
   for vg in n.vertex_groups:vg.name=vg.name.split(':')[-1]
   print('SKIN',o.name,len(n.vertex_groups),len(mesh.vertices[0].groups),list(n.vertex_groups.keys())[:5],flush=True)
  else:
   ix='RightHand' if o not in before or o.name.startswith('Bracelet') else 'Head'
   if o in before and role=='pintu_ask' and max(v.co.z for v in mesh.vertices)<1.29:ix='RightHand'
   n.vertex_groups.new(name=ix).add(list(range(len(mesh.vertices))),1,'REPLACE')
  if o.name.startswith(('Human','Hair','Eyes','Eyebrows','Clothes_')):
   for m in mesh.materials:
    if not m or not m.use_nodes:continue
    tree=m.node_tree;pr=tree.nodes.get('Principled BSDF') or next((v for v in tree.nodes if v.type=='BSDF_PRINCIPLED'),None)
    if not pr:continue
    print(o.name,m.name,[(v.image.name) for v in tree.nodes if v.type=='TEX_IMAGE' and v.image],flush=True)
    for field in ['Normal','Base Color']:
     for link in list(pr.inputs[field].links):tree.links.remove(link)
    if o.name.startswith('Human'):pr.inputs[0].default_value=(.37,.131,.052,1)
    if o.name.startswith(('Hair','Eyebrows','Clothes_reh')):pr.inputs[0].default_value=(.021,.012,.009,1)
    if o.name.startswith('Eyes'):
     tex=next((v for v in tree.nodes if v.type=='TEX_IMAGE' and v.image),None)
     if tex:tree.links.new(tex.outputs[0],pr.inputs[0])
    pr.inputs['Roughness'].default_value=.72
 for o in list(K.s.objects):K.s.collection.objects.unlink(o)
 for o in obs:K.s.collection.objects.link(o)
 b.ops.object.select_all(action='SELECT');b.context.view_layer.objects.active=obs[0];b.ops.object.join()
 skin=b.context.active_object
 b.ops.object.armature_add(enter_editmode=True)
 root=b.context.active_object
 bones=root.data.edit_bones;bones.remove(bones[0])
 for name,parent,pos in joints:
  bone=bones.new(name);bone.head=pos;bone.tail=pos+Vector((0,.045,0))
 for name,parent,pos in joints:
  if parent:bones[name].parent=bones[parent]
 b.ops.object.mode_set(mode='OBJECT')
 skin.parent=root;skin.modifiers.new('Skeleton','ARMATURE').object=root
 b.ops.export_scene.gltf(filepath=str(base/'assets'/(role+'.glb')),export_format='GLB',export_animations=False,export_skins=True,export_morph=False,export_tangents=False)
