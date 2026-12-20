from phone import *
def actor(role,p,r):
 g=group()
 with b.data.libraries.load(str(root/'art'/(role+'.blend'))) as (src,dst):dst.objects=list(src.objects)
 for o in dst.objects:
  b.context.scene.collection.objects.link(o)
  if not o.parent:o.parent=g
  if 'eye' in o.name.lower():print(o.name,flush=True)
 if role.startswith('seth'):spectacles(g,dst.objects,role)
 g.location=p;g.rotation_euler.z=r
def necklace(x,y,z,clr):
 g=group((x,y,z))
 for h,a,d in [(0,.112,.025),(.025,.09,.027),(.052,.093,.092),(.13,.125,.09),(.18,.138,.032),(.201,.068,.04),(.23,.056,.069)]:
  cyl((0,0,h),a,d,clr,parent=g,top=a*.93).scale.y=.62
 for i in range(2):
  pts=[]
  for j in range(-23,24):
   u=j/23;v=(.084*u,-.082+.033*u*u,.085+.021*i+.115*u*u);pts.append(v)
   if j%3==0:orb(v,.005,pale,g)
  wire(pts,.0026,gold,g)
 ring((0,-.085,.068),.021,.004,gold,g,True)
 orb((0,-.086,.068),(.014,.006,.019),green,g)
 for j in range(-2,3):orb((j*.007,-.087,.036+j*j*.002),.004,ivory,g)
def decor():
 box((0,1.16,1.5),(6,.1,3),'874935')
 for z in [.62,1,1.38,1.76,2.14]:
  box((0,.94,z),(4,.35,.04),'4B2722',.006)
  box((0,.78,z-.025),(4,.015,.008),'FFF2CE')
  for i in range(-4,5):necklace(.34*i,.91,z+.025,red if i%2 else dark)
 for x in [-1.6,-.53,.53,1.6]:
  box((x,.93,1.45),(.047,.37,2.16),'4B2722',.006)
  box((x,.736,1.45),(.009,.01,2.16),gold)
 box((0,-.48,.5),(3.4,.54,.99),'874935',.02)
 box((0,-.48,1),(3.4,.55,.02),red,.009)
 for z in [.63,.88,.95,1]:box((0,-.76,z),(3.4,.02,.015),gold,.004)
 for x in [-.35,.39]:
  rod((x-.12,-.56,1.09),(x+.12,-.56,1.09),.039,dark)
  for j in range(-9,10):ring((x+j*.011,-.56,1.09),.042,.004,gold if j%3 else pale).rotation_euler.y=pi/2
  for a in [-.09,.09]:box((x+a,-.56,1.05),(.018,.06,.084),brass,.004)
 light((-.85,-1,2.16),(0,0,1.4),23,.84)
 light((.75,-.72,1.64),(0,0,1.53),10,.7,(.66,.83,1))
 light((.3,.57,2.1),(0,0,1.5),31,.48)
 light((-1,-.44,2.5),(0,.94,1.1),55,1)
def scene(k):
 street() if k==11 else decor()
 if k==1:
  actor('pintu',(-.26,-1.45,0),pi+.18)
  actor('seth',(.28,0,0),0)
  box((0,0,-.05),(20,16,.1),'9D9484')
  for i in range(-9,10):box((i*.51,-3,.001),(.007,8,.002),'8A7657')
  for side in [-1,1]:
   x=side*1.22
   box((side*3,-.3,1.6),(3.8,.8,3.2),'DFB478')
   board('chai' if side<0 else 'repair',(side*2.55,-.75,2.34),2.4,.62)
   for j in range(48):box((side*2.5,-.74,.021+j*.043),(2,.06,.042),'106159',.006)
   box((x,-.77,1.2),(.2,.28,2.42),'874935',.01)
   for j in range(49):orb((side*1.04,-.96,.16+.044*j),.034,'EF8B0B' if j%5 else red)
   cyl((x,-1.16,.16),.105,.32,'AD4A2C',top=.19)
   for j in range(24):orb((x+random.uniform(-.14,.14),-1.16,.49),(.04,.04,.23),'418042',r=(random.random(),random.uniform(-1,1),0))
  board('sonar',(0,-.94,2.53),2.62,.7)
  for j in range(15):box(((j-7)*.19,-.91,2.96),(.19,.82,.13),red if j%2 else ivory,.02,(.13,0,0))
  box((0,0,3.5),(12,1,1.2),'DFB478')
  for i in range(4):wire([(-5,-1,3.5+i*.08),(0,-1,3.19+i*.06),(5,-1,4)],.012,dark)
  light((-3,-4,5),(0,-1,1),720,2)
  cam((.56,-5.3,1.21),(0,-.95,1.52),32,9)
 elif k==2:
  phone((0,-.5,1.016),(0,0,-.31))
  for i in range(3):ring((-.061+i*.003,-.431,1.015+i*.005),.032,.0024,gold)
  for j in range(55):
   a=j*.1;orb((.082+.066*cos(a),-.58+.044*sin(a),1.014),.0035,pale)
  cam((.052,-.665,1.297),(0,-.5,1.02),49,16,-.17)
 elif k==11:
  actor('pintu_ask',Z,.22)
  cam((.27,-.89,1.48),(-.024,-.127,1.386),43,5)
 else:
  actor('seth_offer' if k==12 else 'seth',Z,0)
  if k==3:phone((-.084,-.292,1.442),(1.41,.21,.24))
  cam((-.16 if k==3 else .22,-.941,1.54),(-.039,-.14,1.5),43 if k==3 else 41,8)

def spectacles(g,objects,role):
 b.context.view_layer.update()
 eye=next(o for o in objects if o.name.startswith('Eyes_')).evaluated_get(b.context.evaluated_depsgraph_get())
 pts=[eye.matrix_world@v.co for v in eye.data.vertices]
 v=Vector([(min(p[i] for p in pts)+max(p[i] for p in pts))/2 for i in range(3)])
 print('eyes',v,flush=True)
 frame=group(v,(.18 if role=='seth' else -.034,0,.14),g)
 for side in [-1,1]:
  ring((.033*side,-.03,-.003),.024,.0013,brass,frame,True)
  wire([(.057*side,-.03,0),(.071*side,-.026,0),(.077*side,.069,-.003),(.078*side,.084,-.018)],.0016,brass,frame)
 wire([(-.01,-.03,0),(0,-.032,.004),(.01,-.03,0)],.0014,brass,frame)
def street():
 box((0,1.3,1.5),(5,.3,3),'DFB478')
 board('chai',(-.22,1.11,1.78),1.18,.32)
 board('repair',(.97,1.11,1.78),1.18,.32)
 for j in range(31):box((0,1.105,j*.052),(4,.04,.049),'106159',.006)
 for j in range(-6,7):box((j*.185,.95,2),(.185,.53,.13),ivory if j%2 else red,.012,(.2,0,0))
 for x in [-.52,.36]:
  box((x,.65,1.3),(.09,.12,2.6),'874935')
  for i in range(34):orb((x-.05,.57,i*.055+.48),.037,'F29610' if i%4 else red)
 light((-.44,-.7,1.86),(0,0,1.4),19,.75)
 light((.55,-.4,1.5),(0,0,1.5),7,.58,(.59,.78,1))
 light((-.6,.4,2.35),(0,0,1.4),48,.64)
 light((0,.25,2.2),(0,1.1,1.45),49,.8)

