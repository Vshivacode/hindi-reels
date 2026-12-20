import sys,bpy as b
from pathlib import Path
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parent/'phone_gold/v4'))
import setkit as K,bazaar as B
for role in ['seth','pintu','pintu_ask']:
 K.init()
 B.actor(role,K.Z,0)
 if role=='seth':B.phone((-.084,-.292,1.442),(1.41,.21,.24))
 b.context.view_layer.update()
 dg=b.context.evaluated_depsgraph_get()
 obs=[]
 for o in list(K.s.objects):
  if o.type not in ['MESH','CURVE'] or o.hide_render:continue
  if o.type=='CURVE' and len(o.data.splines)>800:continue
  ev=o.evaluated_get(dg)
  mesh=b.data.meshes.new_from_object(ev)
  if not mesh.polygons:continue
  mesh.transform(o.matrix_world)
  n=b.data.objects.new(o.name+' baked',mesh);obs.append(n)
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
 b.ops.export_scene.gltf(filepath=str(base/'assets'/(role+'.glb')),export_format='GLB',export_animations=False,export_skins=False,export_morph=False,export_tangents=False)
