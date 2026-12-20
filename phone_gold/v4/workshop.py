from recovery import pcb,cell,display
from phone import *
def patina(c,scale,axis,low,high):
 m=mat(c);nt=m.node_tree;n=nt.nodes;link=nt.links.new;pr=n.get('Principled BSDF')
 tc=n.new('ShaderNodeTexCoord');mul=n.new('ShaderNodeVectorMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=axis;link(tc.outputs['Object'],mul.inputs[0])
 noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=8;noise.inputs['Distortion'].default_value=.32;link(mul.outputs[0],noise.inputs[0])
 ramp=n.new('ShaderNodeValToRGB')
 for el,pos,col in zip(ramp.color_ramp.elements,[.26,.74],[low,high]):el.position=pos;el.color=rgb(col)
 link(noise.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],pr.inputs[0])
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.36;bump.inputs['Distance'].default_value=.00073;link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],pr.inputs['Normal'])
def room():
 patina('DBCAAA',3,(1,1,1),'90795B','F5EDCB')
 patina('75482D',12,(.3,8,5),'361F18','C38B52')
 patina('284544',76,(1,1,1),'152C32','406666')
 patina('357574',4,(1,1,1),'16444D','60938A')
 from desi import oldroom
 oldroom()
H=1.01
def person(k):
 from mathutils import Quaternion
 from detail import fabric
 with b.data.libraries.load(str(root/'art'/'tech.blend'),link=False) as (src,dst):dst.objects=list(src.objects)
 for o in dst.objects:b.context.scene.collection.objects.link(o)
 rig=next(o for o in dst.objects if o.type=='ARMATURE')
 body=next(o for o in dst.objects if o.type=='MESH' and o.name.startswith('Human'))
 fabric(body,True)
 for o in dst.objects:
  if 'casualsuit' in o.name:fabric(o,False)
 b.context.view_layer.update()
 def turn(name,axis,a):
  bone=rig.pose.bones['mixamorig:'+name];m=bone.matrix.copy();p=m.translation.copy();m=Quaternion(axis,a).to_matrix().to_4x4()@m;m.translation=p;bone.matrix=m;b.context.view_layer.update()
 turn('LeftArm',(0,0,1),.118 if k==4 else .25 if k<8 else .42)
 if k==4:turn('LeftArm',(1,0,0),.033)
 if k==8:turn('LeftArm',(1,0,0),-.19)
 if k in [8,9,10]:turn('RightArm',(0,0,1),-.18)
 from dress import dress
 dress(dst.objects,None,'tech')
 glove=mat('60412A');body.data.materials.append(glove)
 ids={v.index for v in body.vertex_groups if 'Hand' in v.name}
 pick={v.index for v in body.data.vertices if sum(g.weight for g in v.groups if g.group in ids)>.04}
 for f in body.data.polygons:
  if f.vertices[0] in pick:f.material_index=len(body.data.materials)-1
 for side in ['Right','Left']:
  bone=rig.pose.bones['mixamorig:'+side+'Hand']
  ring(bone.head,.034,.003,'60412A').rotation_euler=(bone.tail-bone.head).to_track_quat('Z','Y').to_euler()
 eye=next(o for o in dst.objects if o.name.startswith('Eyes_')).evaluated_get(b.context.evaluated_depsgraph_get())
 pts=[eye.matrix_world@v.co for v in eye.data.vertices]
 e=Vector([(min(p[i] for p in pts)+max(p[i] for p in pts))/2 for i in range(3)])
 frame=group(e,(.706,0,.01))
 for s in [-1,1]:
  ring((.033*s,-.029,-.003),.029,.003,dark,frame,True)
  wire([(.06*s,-.029,0),(.076*s,-.015,0),(.081*s,.083,-.006)],.004,dark,frame)
 rod((-.007,-.03,0),(.007,-.03,0),.003,dark,frame)
 for i in range(3):orb((.017,-.124,1.31-i*.042),.0045,steel)
def benchroom():
 box((0,-.59,H-.045),(2.7,.79,.076),'75482D',.008)
 for j in range(7):
  box((0,-.254-j*.11,H-.004),(2.7,.109,.008),'75482D',.001)
 from desi import tools
 tools()
def driver(x,y,z):
 cyl((x,y,z+.039),.002,.078,steel)
 for h,r,d,c in [(.065,.009,.03,brass),(.116,.016,.088,'75482D'),(.168,.012,.019,'75482D'),(.181,.017,.009,brass)]:
  cyl((x,y,z+h),r,d,c)
 for j in range(2):ring((x,y,z+.08+j*.073),.016,.0011,gold if j in [0,7] else rubber)
def scene(k):
 room();benchroom();person(k)
 if k==4:
  phone((.011,-.505,H+.005))
  cyl((-.016,-.437,H+.0105),.002,.001,steel)
  driver(-.016,-.437,H+.011)
  for a in range(6):
   ring((-.016,-.437,H+.027+a*.003),.0021,.0003,steel)
  for j in range(3):
   box((.31,-.676,H+.012+j*.012),(.139,.122,.011),[red,ivory,green][j],.003,(0,0,-.14))
  box((.304,-.677,H+.044),(.105,.086,.001),ivory,.0003,(0,0,-.14))
  for i in range(9):box((.304,-.702+i*.007,H+.0446),(.071,.0005,.0001),blue,r=(0,0,-.14))
  cam((.19,-1.796,1.425),(0,-.268,1.29),39,6,-.045)
 else:action(k)
def dissect():
 display((-.104,-.52,H+.003),(0,0,-.23))
 cell((.136,-.527,H+.003),(0,0,.21))
 g=group((.005,-.49,H+.003))
 slab(Z,.074,.152,.005,'047970',g)
 slab((0,0,.003),.069,.147,.002,'343F48',g)
 for i in range(9):box((0,-.06+i*.013,.0042),(.062,.0005,.0002),steel,parent=g)
 for x in [-.032,.032]:
  for y in [-.067,.014,.067]:
   cyl((x,y,.005),.002,.003,steel,parent=g)
   cyl((x,y,.0066),.001,.0002,dark,parent=g)
 pcb((.005,-.449,H+.009))
def pointer(x,y,z,start=(-.016,-.437,1.143)):
 a=Vector(start);p=Vector((x,y,z));axis=(a-p).normalized()
 rod(a+axis*.047,a-axis*.051,.012,'75482D')
 for t in [-.054,-.048,.044]:rod(a+axis*t,a+axis*(t+.004),.0125,gold)
 rod(a-axis*.052,p+axis*.018,.0025,steel)
 rod(p+axis*.018,p,.0008,steel)
def action(k):
 if k in [5,6,7]:
  dissect()
  pointer(.005,-.472,H+.010)
  if k==5:cam((-.162,-.746,1.3),(0,-.461,1.045),49,10,.15)
  elif k==6:cam((.017,-.527,1.079),(.005,-.469,1.02),46,38,-.28)
  else:cam((.298,-.845,1.64),(0,-.49,1.04),34,10,-.17)
 else:sort(k)
def tongs(point):
 a=Vector((-.096,-.422,1.14));p=Vector(point);v=(a-p).normalized()
 for s in [-1,1]:
  d=Vector((s*.008,0,0))
  wire([p+d*.12,p+v*.032+d*.52,a+d,a+v*.047],.0023,steel)
  rod(a+d-v*.041,a+d+v*.023,.004,'75482D')
def sort(k):
 if k==8:
  for i in range(4):
   x=-.193+i*.116
   box((x,-.516,H+.004),(.107,.178,.006),brass,.002)
   for s in [-1,1]:
    box((x+s*.052,-.516,H+.019),(.004,.178,.033),brass,.001)
    box((x,-.516+.086*s,H+.019),(.1,.004,.033),brass,.001)
 
   for j in range(35):
    g=group((x+random.uniform(-.032,.032),-.516+random.uniform(-.066,.066),H+.012+j*.00046),(.17,random.uniform(-.3,.3),random.uniform(-3,3)))
    if i==2:
     ring(Z,.009,.001,'D56B36',g);continue
    box(Z,(.022,.015,.002),[green,dark,brass,'047970'][i],.0003,parent=g)
    if i==0:
     for t in range(6):box((-.008+t*.003,0,.0012),(.001,.012,.0002),gold,parent=g)
    elif i==1:
     for t in range(7):box((-.009+t*.003,0,0),(.001,.017,.001),steel,parent=g)
  tongs((-.126,-.493,1.075))
  box((-.126,-.493,1.074),(.026,.019,.003),green,.0005,(.2,0,.25))
  cam((-.48,-1.146,1.55),(-.058,-.394,1.201),34,8,-.07)
 elif k==9:
  for i,c in enumerate([gold,steel,'D56B36']):
   x=(i-1)*.117;y=-.545+i*.026
   cyl((x,y,H+.005),.052,.009,brass)
   ring((x,y,H+.012),.048,.005,steel)
   for j in range([14,43,100][i]):
    a=random.random()*2*pi;r=random.random()**.5*(.017+i*.01)
    orb((x+r*cos(a),y+r*sin(a),H+.012+j*.00012),(.005,.003,.003),c,r=(a,0,2*a))
   box((x,y-.067,H+.002),(.046,.023,.002),ivory,.001)
   board(['au','ag','cu'][i],(x,y-.067,H+.0036),.046,.018).rotation_euler.x=-pi/2
  tongs((-.115,-.544,1.047));orb((-.115,-.544,1.046),.003,gold)
  cam((-.18,-.804,1.585),(0,-.515,1.042),34,14,.36)
 else:
  from desi import tarazu
  tarazu()
  tongs((-.134,-.591,1.101))
  cam((.066,-1.355,1.51),(0,-.531,1.217),31,10)

