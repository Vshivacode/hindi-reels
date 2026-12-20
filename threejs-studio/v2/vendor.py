"""Build fresh posed MakeHuman figures in the local MPFB installation."""
from pathlib import Path
import bpy as b,sys,inspect,math,bmesh
from mathutils import Vector,Quaternion
from bl_ext.blender_org.mpfb.services.humanservice import HumanService as H
from bl_ext.blender_org.mpfb.services.targetservice import TargetService as T
root=Path(__file__).resolve().parent/'work'
library=Path(b.utils.extension_path_user('bl_ext.blender_org.mpfb'))/'data'
morphs=Path(inspect.getfile(H)).parents[1]/'data/targets'
def make(role):
 b.ops.wm.read_factory_settings(use_empty=True)
 worker=role=='tech'
 shop=role.startswith('seth');sale=role.endswith('offer');ask=role.endswith('ask')
 traits=T.get_default_macro_info_dict()
 traits.update(gender=0.,age=.65 if worker else .86 if shop else .46,muscle=.375 if shop else .35,weight=.692 if shop else .371,height=.49 if shop else .51,race=dict(african=.25,asian=.24,caucasian=.51))
 human=H.create_human(macro_detail_dict=traits)
 def shape(key,val):T.load_target(human,str(morphs/(key+'.target.gz')),weight=val)
 shape('head/head-round' if shop else 'head/head-diamond',.43 if shop else .22)
 shape('nose/nose-scale-depth-incr',.38 if shop else .24)
 shape('nose/nose-nostrils-width-incr',.21)
 shape('chin/chin-height-incr',.16 if shop else .09)
 shape('chin/chin-cleft-incr',.24)
 shape('chin/chin-bones-incr',.19 if shop else .11)
 shape('eyebrows/eyebrows-trans-up',.095 if shop else .18)
 for side in 'lr':shape('eyes/'+side+'-eye-scale-incr',.09 if shop else .13)
 for origin,f in traits['race'].items():
  def expr(key,w):shape('expression/units/'+origin+'/'+key,w*f)
  expr('mouth-open',.19 if sale or ask else .038)
  expr('mouth-corner-puller',.62 if sale else .14 if ask else .025)
  expr('eyebrows-right-inner-up',.59 if ask or sale else .21)
  expr('eyebrows-left-up',.53 if ask else .32)
  if not shop:expr('eye-right-opened-up',.25);expr('eye-left-opened-up',.26)
 rig=H.add_builtin_rig(human,'mixamo',import_weights=True)
 def fit(category,key,mode):
  seen=set(b.context.scene.objects)
  H.add_mhclo_asset(str(next((library/category/key).glob('*.mhclo'))),human,asset_type=mode,subdiv_levels=1)
  obj=next(x for x in b.context.scene.objects if x not in seen and x.type=='MESH')
  obj.name=mode+'_'+key
  return obj
 def tint(obj,color):
  for mat in obj.data.materials:
   for n in list(mat.node_tree.nodes):
    if n.type!='BSDF_PRINCIPLED':continue
    slot=n.inputs['Base Color']
    if slot.links:
     tree=mat.node_tree;mul=tree.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
     mul.inputs[2].default_value=(*color,1);tree.links.new(slot.links[0].from_socket,mul.inputs[1]);tree.links.new(mul.outputs[0],slot)
 skin='middleage_caucasian_male' if shop else 'young_asian_female'
 H.set_character_skin(str(next((library/'skins'/skin).glob('*.mhmat'))),human,skin_type='MAKESKIN')
 human.modifiers.new('Face','SUBSURF').render_levels=1
 tint(human,(.51,.28,.16) if shop else (.40,.204,.108))
 eyes=fit('eyes','high-poly','Eyes');fit('teeth','teeth_base','Teeth')
 tint(fit('eyebrows','eyebrow010' if shop else 'eyebrow007','Eyebrows'),(.032,.018,.01))
 hair=fit('hair','short03' if worker else 'short04' if shop else 'ponytail01','Hair')
 tint(hair,(.13,.11,.094) if shop else (.095,.073,.056))
 if shop:tint(fit('clothes','rehmanpolanski_moustache_viking','Clothes'),(.18,.13,.09))
 cloth=fit('clothes','male_casualsuit05' if shop else 'female_casualsuit01','Clothes')
 # Separate the garment islands and assign a woven check or a warm silk jacket.
 bm=bmesh.new();bm.from_mesh(cloth.data);seen=set()
 islands=[]
 for pt in bm.verts:
  if pt in seen:continue
  stack=[pt];part=[]
  while stack:
   q=stack.pop()
   if q in seen: continue
   seen.add(q);part.append(q);stack.extend(e.other_vert(q) for e in q.link_edges)
  if min(x.co.z for x in part)>.66:islands.append(part)
 mat=b.data.materials.new('Marigold silk' if shop else 'Bottle green checks')
 mat.use_nodes=True;nodes=mat.node_tree.nodes;join=mat.node_tree.links.new
 shader=nodes.get('Principled BSDF');shader.inputs['Roughness'].default_value=.64;shader.inputs['Sheen Weight'].default_value=.19
 tex=nodes.new('ShaderNodeTexCoord')
 uv=nodes.new('ShaderNodeSeparateXYZ');join(tex.outputs['UV'],uv.inputs[0])
 if worker:shader.inputs[0].default_value=(.027,.095,.155,1)
 elif not shop:
  def stripe(axis):
   out=uv.outputs[axis]
   for op,k in [('MULTIPLY',28),('FRACT',0)]:
    n=nodes.new('ShaderNodeMath');n.operation=op;n.inputs[1].default_value=k;join(out,n.inputs[0]);out=n.outputs[0]
   ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='CONSTANT'
   ramp.color_ramp.elements[0].color=(.012,.063,.061,1)
   for pos,col in [(.32,(.029,.18,.17,1)),(.63,(.31,.36,.274,1)),(.68,(.02,.145,.13,1)),(.88,(.011,.042,.045,1)),(.94,(.39,.163,.055,1)),(.969,(.01,.04,.05,1))]:
    ramp.color_ramp.elements.new(pos).color=col
   join(out,ramp.inputs[0]);return ramp.outputs[0]
  mix=nodes.new('ShaderNodeMixRGB');mix.inputs[0].default_value=.5
  join(stripe(0),mix.inputs[1]);join(stripe(1),mix.inputs[2]);join(mix.outputs[0],shader.inputs['Base Color'])
 else:shader.inputs['Base Color'].default_value=(.245,.049,.009,1)
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=430;join(tex.outputs['UV'],noise.inputs[0])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.0004;join(noise.outputs[0],bump.inputs['Height']);join(bump.outputs[0],shader.inputs['Normal'])
 cloth.data.materials.append(mat)
 for island in []:
  for x in island:
   for face in x.link_faces:face.material_index=1
 bm.to_mesh(cloth.data);bm.free()
 def bone(k):return rig.pose.bones['mixamorig:'+k]
 def turn(k,q):
  pb=bone(k);m=pb.matrix.copy();p=m.translation.copy();m=q.to_matrix().to_4x4()@m;m.translation=p;pb.matrix=m;b.context.view_layer.update()
 def aim(k,xyz):turn(k,(bone(k).tail-bone(k).head).rotation_difference(Vector(xyz)))
 b.context.view_layer.update()
 for s,side in [(-1,'Right'),(1,'Left')]:
  raised=s==-1 and (shop or ask)
  aim(side+'Arm',(s*.22,-.38 if raised else -.14,-1))
  aim(side+'ForeArm',(-s*.33,-.91,.80 if raised else -.37) if raised or shop else (.13*s,-.12,-1))
  aim(side+'Hand',(-s*.37,-.41,1) if raised else (.05*s,-.67,-.79))
  for j in ['Index','Middle','Ring','Pinky']:
   turn(side+'Hand'+j+'1',Quaternion((0,1,0),{'Index':.07,'Middle':0,'Ring':-.047,'Pinky':-.12}[j] if raised else 0))
   for k in range(1,4):turn(side+'Hand'+j+str(k),Quaternion((1,0,0),.21 if raised and not sale and shop else .095 if raised else .14))
 turn('Head',Quaternion((0,0,1),(.09 if sale else -.21) if shop else -.12)@Quaternion((1,0,0),.31 if shop and not sale else -.034))
 if worker:
  turn('Head',Quaternion((0,0,1),.13)@Quaternion((1,0,0),.74))
  for side,s in [('Right',-1),('Left',1)]:
   aim(side+'Arm',(s*.21,-.61,-1))
   aim(side+'ForeArm',(-s*.58,-1,-.1 if s<0 else -.32))
   aim(side+'Hand',(-s*.63,-1,-.34))
   for digit in ['Index','Middle','Ring','Pinky']:
    for j in range(1,4):turn(side+'Hand'+digit+str(j),Quaternion((1,0,0),.36 if s<0 else .08))
   for j in ['Hand','HandIndex1','HandIndex3','HandThumb3','HandMiddle1','HandMiddle3','HandPinky3']:print(side+j,bone(side+j).head,bone(side+j).tail,flush=True)
 for k in ['Head','RightHand','RightHandMiddle1','LeftHand']:print(role,k,bone(k).head,flush=True)
 b.context.preferences.filepaths.save_version=0;b.ops.file.pack_all();b.ops.wm.save_as_mainfile(filepath=str(root/'art'/(role+'.blend')))
for role in sys.argv[sys.argv.index('--')+1:]:make(role)
