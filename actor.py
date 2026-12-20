import bpy as b,os,sys,math,json
from pathlib import Path
from mathutils import Vector,Quaternion,Matrix
from bl_ext.blender_org.mpfb.services.humanservice import HumanService as H
from bl_ext.blender_org.mpfb.services.targetservice import TargetService as T
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
import studio as S
import grooming
assets=Path(b.utils.extension_path_user('bl_ext.blender_org.mpfb'))/'data'
args=sys.argv[sys.argv.index('--')+1:]
name=args[0];v=name=='vikram'
S.size=int(args[1]);S.setup()
s=S.s;s.cycles.samples=int(args[2]);s.cycles.max_bounces=5
m=T.get_default_macro_info_dict()
m.update(gender=1.,age=.64 if v else .445,muscle=.51 if v else .405,weight=.56 if v else .46,race=dict(african=.18,asian=.29,caucasian=.53))
body=H.create_human(macro_detail_dict=m)
import inspect
targets=Path(inspect.getfile(T)).parents[1]/'data/targets'
def morph(key,strength):
 T.load_target(body,str(targets/(key+'.target.gz')),weight=strength)
morph('head/head-rectangular' if v else 'head/head-oval',.21 if v else .15)
morph('chin/chin-bones-incr',.22 if v else .1)
morph('eyebrows/eyebrows-angle-down',.11)
for side in ['l','r']:
 morph('eyes/'+side+'-eye-scale-incr',.16 if v else .3)
 morph('eyes/'+side+'-eye-height2-incr',.12 if v else .23)
morph('mouth/mouth-scale-horiz-incr',.17)
morph('mouth/mouth-scale-vert-decr',.09)
for tribe,weight in [('asian',.34),('caucasian',.5),('african',.16)]:
 prefix='expression/units/'+tribe+'/'
 morph(prefix+'mouth-open',weight*(.139 if v else .073))
 if not v:
  morph(prefix+'eye-left-opened-up',weight*.15)
  morph(prefix+'eye-right-opened-up',weight*.21)
  morph(prefix+'mouth-corner-puller',weight*.07)
  morph(prefix+'eyebrows-left-inner-up',weight*.50)
  morph(prefix+'eyebrows-right-inner-up',weight*.16)
rig=H.add_builtin_rig(body,'mixamo',import_weights=True)
def asset(folder,key,kind):
 path=next((assets/folder/key).glob('*.mhclo'))
 before=set(s.objects)
 H.add_mhclo_asset(str(path),body,asset_type=kind,subdiv_levels=1)
 obj=next(o for o in set(s.objects)-before if o.type=='MESH')
 print('ASSET',key,obj.name,[mod.type for mod in obj.modifiers],flush=True)
 return obj
skin='middleage_asian_male' if v else 'young_asian_male'
H.set_character_skin(str(next((assets/'skins'/skin).glob('*.mhmat'))),body,skin_type='MAKESKIN')
body.modifiers.new("Smooth","SUBSURF").render_levels=1
eyes=asset('eyes','high-poly','Eyes')
teeth=asset('teeth','teeth_base','Teeth')
if not v:
 grooming.gaze(eyes,-.147,-.008)
 lashes=asset("eyelashes","eyelashes01","Eyelashes")
brows=asset('eyebrows','eyebrow008','Eyebrows')
hair=asset('hair','short01','Hair')
# Lower the fringe and round the crown, retaining the rig's skin weights.
verts=hair.data.vertices
lo=min(pt.co.y for pt in verts);hi=max(pt.co.z for pt in verts)
for pt in verts:
 x,y,z=pt.co
 t=max(0,1-(y-lo)/.094)
 pt.co.y-=t*.008
 pt.co.x*=1.012
 pt.co.z-=t*(.011 if v else .014)*(1+.22*math.cos(46*x))
 pt.co.z+=(.007 if v else .009)*math.exp(-((hi-z)/.04)**2)
 if v:
  pt.co.x*=1.025
  pt.co.z-=.009*math.exp(-((hi-z)/.028)**2)

cloth=asset('clothes','male_casualsuit03' if v else 'male_casualsuit06','Clothes')
import bmesh
bm=bmesh.new();bm.from_mesh(cloth.data)
uniform=cloth.data.materials[0].copy()
uniform.name='Railway blue' if v else 'Saffron cotton'
cloth.data.materials.append(uniform)
tr=uniform.node_tree;bs=tr.nodes.get("Principled BSDF")
slot=bs.inputs["Base Color"]
for link in list(slot.links):tr.links.remove(link)
slot.default_value=S.rgb("488ed2" if v else "ffb707")
bs.inputs["Roughness"].default_value=.77
bs.inputs["Sheen Weight"].default_value=.12
seen=set()
for vertex in bm.verts:
 if vertex in seen:continue
 pending=[vertex];part=[]
 while pending:
  pt=pending.pop()
  if pt in seen:continue
  seen.add(pt);part.append(pt)
  pending.extend(edge.other_vert(pt) for edge in pt.link_edges)
 if min(pt.co.z for pt in part)>.7:
  for pt in part:
   for face in pt.link_faces:face.material_index=1
if v:
 # Cut each sleeve perpendicular to its rest-pose upper arm.
 for sign,side in [(-1,'Right'),(1,'Left')]:
  upper=rig.data.bones['mixamorig:'+side+'Arm']
  normal=(upper.tail_local-upper.head_local).normalized()
  center=upper.head_local.lerp(upper.tail_local,.73)
  region=[pt for pt in bm.verts if sign*pt.co.x>.201 and pt.co.z>.965]
  selected=set(region)
  faces=[f for f in bm.faces if all(pt in selected for pt in f.verts)]
  edges=list({ed for f in faces for ed in f.edges})
  bmesh.ops.bisect_plane(bm,geom=region+edges+faces,plane_co=center,plane_no=normal,clear_outer=True,dist=.0001)
  mask=body.vertex_groups.get("Delete.male_casualsuit03")
  if mask:
   mask.remove([pt.index for pt in body.data.vertices if sign*pt.co.x>.218 and pt.co.z>.84 and (pt.co-center).dot(normal)>-.072])
bm.to_mesh(cloth.data);bm.free()
if v:
 hem=cloth.modifiers.new("Sewn edge","SOLIDIFY");hem.thickness=.002;hem.offset=-1
if v:
 import inspect
 path=Path(inspect.getfile(H)).parents[1]/'data/rigs/standard/weights.default.json'
 weights=json.loads(path.read_text())['weights']
 blink=body.shape_key_add(name='Sleeping',from_mix=False)
 for side in ['L','R']:
  for group,amount in [('orbicularis03',-.0084),('orbicularis04',.0034)]:
   for j,w in weights[group+'.'+side]:
    blink.data[j].co.z+=amount*w
    blink.data[j].co.y-=.0016*w
 blink.value=1.
def tone(obj,col):
 for mat in obj.data.materials:
  tr=mat.node_tree
  for p in list(tr.nodes):
   if p.type!='BSDF_PRINCIPLED':continue
   slot=p.inputs['Base Color']
   if not slot.links:continue
   a=slot.links[0].from_socket
   mix=tr.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
   mix.inputs[2].default_value=(*col,1);tr.links.new(a,mix.inputs[1]);tr.links.new(mix.outputs[0],slot)
tone(body,(.88,.582,.437) if v else (.95,.658,.494));tone(hair,(.036,.024,.016));tone(brows,(.07,.05,.04))
if v:
 moustache=asset("clothes","rehmanpolanski_moustache_viking","Clothes")
 tone(moustache,(.14,.11,.08))
def bone(k):return rig.pose.bones['mixamorig:'+k]
def rotate(k,q):
 p=bone(k);a=p.matrix.copy();loc=a.translation.copy();a=q.to_matrix().to_4x4()@a;a.translation=loc;p.matrix=a;b.context.view_layer.update()
def aim(k,d):rotate(k,(bone(k).tail-bone(k).head).rotation_difference(Vector(d)))
b.context.view_layer.update()
for i,side in [(1,'Left'),(-1,'Right')]:
 aim(side+'UpLeg',(i*.1,-1,-.19) if v else (i*.09,0,-1))
 aim(side+'Leg',(0,.05,-1))
 aim(side+'Arm',(i*.39,-.33,-1) if v else ((-.42,-.86,-.42) if i<0 else (i*.25,0,-1)))
 aim(side+'ForeArm',(-i*.004,-1,-.656) if v else ((.84,-.72,.71) if i<0 else (0,-.24,-1)))
 aim(side+'Hand',(-i*.028,-1,-.57) if v else ((.28,-.73,.75) if i<0 else (0,-.12,-1)))
 rotate(side+'Hand',Quaternion((0,1,0),-i*1.15) if v else Quaternion((0,0,1),i*1.33))
 for finger in ['Index','Middle','Ring','Pinky']:
  for n in [1,2,3]:
   k=side+'Hand'+finger+str(n)
   rotate(k,Quaternion((1,0,0),.25 if v else (-.19 if i<0 else .121)))
 print('HAND' ,side,bone(side+'Hand').head,flush=True)
if v:
 rotate('Neck',Quaternion((1,0,0),.17));rotate('Head',Quaternion((0,1,0),.597)@Quaternion((1,0,0),.105))
 rig.location.z=-.065
else:
 for k,a in [('Spine2',.07),('Neck',.37),('Head',.35)]:rotate(k,Quaternion((0,0,1),a))
 rig.rotation_euler.z=-2.49
 for i in [-1,1]:
  strap=[(i*.139,.16,1.27),(i*.148,.018,1.416),(i*.14,-.105,1.32),(i*.173,-.087,1.11),(i*.179,.115,.944)]
  for j in range(-2,3):
   S.line([(x+j*.01,y,z) for x,y,z in strap],.009,'363744');list(s.objects)[-1].parent=rig
 for pos,dim in [((0,.204,1.136),(.41,.21,.554)),((0,.298,1.044),(.339,.095,.242))]:
  S.box(pos,dim,'424654',.053).parent=rig
# Align the palm across the rail, then wrap each joint around its cylinder.
if not v:
 b.context.view_layer.update()
 wrist=bone('RightHand')
 world=rig.matrix_world.to_quaternion()
 def align_palm():
  a=bone('RightHandIndex1').head;b1=bone('RightHandPinky1').head
  f=((a+b1)*.5-wrist.head).normalized()
  target=world.inverted()@Vector((-.92,-.39,.12)).normalized()
  rotate('RightHand',f.rotation_difference(target))
  span=bone('RightHandIndex1').head-bone('RightHandPinky1').head
  span=(span-target*span.dot(target)).normalized()
  up=Vector((0,0,1));up=(up-target*up.dot(target)).normalized()
  rotate('RightHand',Quaternion(target,math.atan2(target.dot(span.cross(up)),span.dot(up))))
 align_palm()
 for j,d in enumerate([(-.53,-.16,.78),(-.84,-.19,.41),(-.74,-.36,-.46)]):
  aim('RightHandThumb'+str(j+1),world.inverted()@Vector(d))
 rail=rig.matrix_world@bone('RightHandMiddle1').head
 for finger in ['Index','Middle','Ring','Pinky']:
  for idx,d in enumerate([(-.85,-.53,-.035),(-.14,-.98,-.014),(.94,-.49,.02)]):
   aim('RightHand'+finger+str(idx+1),world.inverted()@Vector(d))
 print("RAIL",rail,flush=True)
 S.grip=(rail.x+.002,rail.y-.026)
else:
 for side in ['Left','Right']:
  for f in ['Middle','Index','Ring','Pinky']:
   rotate(side+'Hand'+f+'2',Quaternion((1,0,0),{'Middle':.18,'Index':.045,'Ring':.23,'Pinky':.26}[f]))
   rotate(side+'Hand'+f+'1',Quaternion((0,0,1),(-.072 if side=='Right' else .072)*(['Index','Middle','Ring','Pinky'].index(f)-1.5)))
bone('Head').scale=(1.09,1.09,1.09)
getattr(S,name)()
b.context.view_layer.update()
if v:
 shirt=cloth.evaluated_get(b.context.evaluated_depsgraph_get())
 for z in [1.19,1.112,1.034,.956,.878]:
  hit,pt,normal,face=shirt.ray_cast(shirt.matrix_world.inverted()@Vector((.003,-.55,z)),Vector((0,1,0)))
  if hit:
   S.ball(shirt.matrix_world@pt,(.006,.0035,.006),"c7d3de")
 tone(cloth,(.135,.173,.25))
 slot.default_value=S.rgb('487fb8')
else:
 for i in [-1,1]:
  S.box((i*.184,.139,1.092),(.024,.079,.05),"2e333a",.008).parent=rig
 S.line([(-.071,.18,1.366),(0,.166,1.449),(.071,.18,1.366)],.011,'373939');list(s.objects)[-1].parent=rig
if v:
 # A small woven badge follows the chest surface in the posed still.
 hit,pt,n,idx=shirt.ray_cast(shirt.matrix_world.inverted()@Vector((-.096,-.56,1.22)),Vector((0,1,0)))
 if hit:
  pt=shirt.matrix_world@pt
  o=S.box(pt+n*.004,(.088,.006,.022),'182f44',.002)
  o.rotation_euler=(-n).to_track_quat('Y','Z').to_euler()
  for j in [-1,1]:
   S.ball(pt+n*.008+o.rotation_euler.to_matrix()@Vector((.036*j,0,0)),(.002,)*3,'dfc584')
else:
 for j in [-1,1]:
  S.line([(j*.195,.147,.935),(j*.197,.146,1.31),(j*.169,.146,1.386),(0,.146,1.4)],.004,'252c39')
  list(s.objects)[-1].parent=rig
grooming.fibres(hair,rig,v,S.finish)
S.shading(name)
S.light((-.28,-.62,1.94),(0,-.04,1.56),6 if v else 8)
key=b.context.object;key.data.size=.43;key.data.color=(1,.88,.77)
s.view_settings.exposure=-.18 if v else -.31
S.light((-.74,-.26,1.71),(0,0,1.555),1.3 if v else 2.7)
b.context.object.data.size=.17
if v:
 S.s.camera.location=Vector((-1.35,-1.232,1.772))
 S.s.camera.rotation_euler=(Vector((-.117,-.099,1.224))-S.s.camera.location).to_track_quat('-Z','Y').to_euler()
else:
 S.s.camera.location=Vector((-1.565,-.714,1.524))
 S.s.camera.rotation_euler=(Vector((-.10,.014,1.308))-S.s.camera.location).to_track_quat('-Z','Y').to_euler()
s.camera.data.dof.focus_distance=1.672 if not v else 1.755
s.camera.data.dof.aperture_fstop=3.3 if not v else 4.2
if not v:
 # Soft glint at the eye line, without painting the eyes.
 S.light((-.51,-.34,1.655),(0,0,1.556),.48)
 b.context.object.data.size=.11
 S.light((-1.09,-.078,1.847),(0,0,1.57),2.65)
 b.context.object.data.size=.155
 s.camera.data.dof.aperture_fstop=3.8
s.render.filepath=str(root/'renders'/f'{name}.png')
if 'save' in args:
 b.context.preferences.filepaths.save_version=0;b.ops.file.pack_all();b.ops.wm.save_as_mainfile(filepath=str(root/'renders'/f'{name}.blend'))
b.ops.render.render(write_still=True)
