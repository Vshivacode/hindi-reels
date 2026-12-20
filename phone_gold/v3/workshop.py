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
 box((0,1.28,1.5),(7,.14,3),'DBCAAA')
 box((0,1.19,.65),(7,.05,1.3),'357574')
 box((0,1.155,1.3),(7,.025,.03),'75482D')
 box((0,0,2.96),(6,6,.12),'9D9484')
 box((1.76,0,1.5),(.12,6,3),'DBCAAA')
 box((0,0,-.03),(6,6,.06),'9D9484')
 for i in range(7):
  box((-.96+i*.34,1.13,1.95),(.315,.05,.91),'BDFFFF')
  for j in range(6):box((-.96+i*.34,1.09,1.58+j*.15),(.335,.044,.012),'343F48')
  box((-.79+i*.34,1.1,1.95),(.034,.12,1.03),'75482D')
 for i in range(3):
  x=.8+i*.15
  wire([(x,1.1,2.98),(x,1.1,2.59),(x+.12,1.1,2.49),(1.6,1.1,2.49)],.012,'697980')
 for s in [-1,1]:
  x=s*.92
  for j in range(4):
   z=.72+j*.31
   box((x,.715,z),(.77,.43,.046),'75482D',.006)
   for t in [-1,1]:box((x+t*.36,.51,z),(.031,.04,.35),'343F48')
   for i in range(3):
    u=x+.216*(i-1)
    box((u,.69,z+.114),(.195,.33,.18),['8A7657','235375','106159','874935'][(j+i)%4],.007)
    box((u,.522,z+.124),(.121,.004,.057),ivory)
    text(['SCRAP','GLASS','BOARDS','PARTS'][(j+i)%4],(u,.518,z+.125),.022,dark)
    for a in range(3):box((u,.69,z+.211+.012*a),(.13,.078,.011),dark,.002,(0,0,.1*a))
 board('plant',(-.29,.883,1.91),.78,.208)
 for x in [-.607,.027]:rod((x,.9,2),(x,.9,2.91),.003,steel)
 light((-.94,.68,2.26),(0,-.32,1.2),145,1.1,(.68,.83,1))
 light((.64,-.86,1.89),(0,-.32,1.14),28,.54,(1,.78,.51))
 light((-.59,-.84,1.49),(0,-.42,1.05),12,.5,(.77,.93,1))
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
 glove=mat('205472');body.data.materials.append(glove)
 ids={v.index for v in body.vertex_groups if 'Hand' in v.name}
 pick={v.index for v in body.data.vertices if sum(g.weight for g in v.groups if g.group in ids)>.04}
 for f in body.data.polygons:
  if f.vertices[0] in pick:f.material_index=len(body.data.materials)-1
 for side in ['Right','Left']:
  bone=rig.pose.bones['mixamorig:'+side+'Hand']
  ring(bone.head,.034,.003,'205472').rotation_euler=(bone.tail-bone.head).to_track_quat('Z','Y').to_euler()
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
 box((0,-.519,H-.003),(.82,.522,.006),'284544',.002)
 for j in range(74):
  x=random.uniform(-.37,.37);y=random.uniform(-.74,-.31)
  box((x,y,H+.00003),(random.uniform(.003,.051),.00017,.00006),'486663',0,(0,0,random.uniform(0,3)))
 for x in [-.37,.37]:
  for i in range(20):box((x,-.71+i*.021,H+.001),(.048,.001,.002),'173739')
 for i in range(8):
  x=-.355+i*.019;y=-.67+random.uniform(-.03,.03)
  rod((x,y,H+.009),(x+.02,y+.105,H+.009),.008,[red,dark,blue][i%3])
  rod((x+.02,y+.105,H+.009),(x+.03,y+.15,H+.009),.002,steel)
  for j in range(5):ring((x+.002*j,y+.01*j,H+.009),.008,.0008,steel).rotation_euler=(pi/2,0,-.19)
 for x in [-.47,.48]:
  for j in range(4):
   phone((x,-.52,H+.011*j),(0,0,.34*j),[blue,dark,green,red][j],False)
 for x in [-.156,.26]:
  y=-.357
  cyl((x,y,H+.003),.049,.005,'697980')
  ring((x,y,H+.009),.048,.005,steel)
  for j in range(14):
   a=random.random()*6;r=random.uniform(0,.034)
   cyl((x+r*cos(a),y+r*sin(a),H+.007),.002,.004,steel,n=6)
 for j in range(3):
  y=-.64-j*.022
  box((.249,y,H+.005),(.128,.016,.009),[gold,red,steel][j],.003,(0,0,.07))
  rod((.185,y-.004,H+.005),(.143,y-.008,H+.005),.002,steel)
 for x in [-.616,.56]:
  cyl((x,-.325,H+.07),.053,.148,'697980')
  for j in range(9):
   end=(x+random.uniform(-.072,.072),-.325+random.uniform(-.058,.058),H+random.uniform(.18,.27))
   rod((x,-.325,H+.03),end,.007,random.choice([red,gold,dark,green]))
def driver(x,y,z):
 cyl((x,y,z+.039),.002,.078,steel)
 for h,r,d,c in [(.065,.009,.03,'697980'),(.116,.016,.088,'343F48'),(.168,.012,.019,red),(.181,.017,.009,steel)]:
  cyl((x,y,z+h),r,d,c)
 for j in range(8):ring((x,y,z+.08+j*.01),.016,.0011,gold if j in [0,7] else rubber)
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
  cam((.389,-1.464,1.43),(0,-.268,1.29),39,6,-.045)
 else:action(k)
def dissect():
 display((-.104,-.52,H+.003),(0,0,-.23))
 cell((.153,-.561,H+.003),(0,0,.21))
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
 rod(a+axis*.047,a-axis*.051,.012,'343F48')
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
  rod(a+d-v*.041,a+d+v*.023,.004,'343F48')
def sort(k):
 if k==8:
  for i in range(4):
   x=-.193+i*.116
   box((x,-.516,H+.004),(.107,.178,.006),'697980',.002)
   for s in [-1,1]:
    box((x+s*.052,-.516,H+.019),(.004,.178,.033),steel,.001)
    box((x,-.516+.086*s,H+.019),(.1,.004,.033),steel,.001)
   text(['BOARD','IC','Cu','CASE'][i],(x,-.605,H+.021),.015,dark)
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
   cyl((x,y,H+.005),.052,.009,'697980')
   ring((x,y,H+.012),.048,.005,steel)
   for j in range([14,43,100][i]):
    a=random.random()*2*pi;r=random.random()**.5*(.017+i*.01)
    orb((x+r*cos(a),y+r*sin(a),H+.012+j*.00012),(.005,.003,.003),c,r=(a,0,2*a))
   box((x,y-.067,H+.002),(.046,.023,.002),ivory,.001)
   text(['Au','Ag','Cu'][i],(x,y-.067,H+.0035),.017,dark,Z)
  tongs((-.115,-.544,1.047));orb((-.115,-.544,1.046),.003,gold)
  cam((-.18,-.804,1.585),(0,-.515,1.042),34,14,.36)
 else:
  x=-.068;y=-.525
  for j in range(4):
   for i in range(7):phone((.087+j*.081,-.53,H+.006+i*.011),(0,0,.07*sin(i+j)),[dark,'047970','235375',red][(i+j)%4],False)
  box((x,y,H+.016),(.156,.206,.032),'343F48',.01)
  box((x,y,H+.032),(.149,.196,.005),steel,.002)
  cyl((x,y+.021,H+.041),.061,.014,steel)
  for r in [.044,.055,.059]:ring((x,y+.021,H+.048),r,.00036,'697980')
  box((x,y-.068,H+.035),(.093,.036,.004),dark,.002)
  text('0.03 g',(x,y-.068,H+.0373),.023,'74EAFF',Z)
  for s in [-1,1]:cyl((x+.059*s,y-.068,H+.036),.008,.004,red if s<0 else green)
  for i in range(6):orb((x+random.uniform(-.003,.003),y+.021+random.uniform(-.002,.002),H+.049),(.0014,.001,.0007),gold)
  tongs((x-.012,y+.036,1.081))
  cam((.043,-.796,1.427),(x+.021,y,H+.058),39,15,-.14)
