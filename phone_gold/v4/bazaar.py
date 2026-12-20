from phone import *
def actor(role,p,r):
 g=group()
 with b.data.libraries.load(str(root/'art'/(role+'.blend'))) as (src,dst):dst.objects=list(src.objects)
 for o in dst.objects:
  b.context.scene.collection.objects.link(o)
  if not o.parent:o.parent=g
  if 'eye' in o.name.lower():print(o.name,flush=True)
 from detail import detail
 detail(dst.objects,g,role)
 if role.startswith('seth'):spectacles(g,dst.objects,role)
 from dress import dress
 dress(dst.objects,g,role)
 g.location=p;g.rotation_euler.z=r
def necklace(x,y,z,clr):
 g=group((x,y,z))
 for h,d,a,end in [(0,.025,.112,.112),(.025,.049,.093,.104),(.074,.087,.104,.132),(.161,.021,.132,.127),(.182,.023,.127,.064),(.205,.047,.064,.056)]:
  cyl((0,0,h+d/2),a,d,clr,parent=g,top=end).scale.y=.62
 for j in range(5):
  u=(j-2)*.006
  orb((u,-.091,.071+.005*cos(j)),.0032,pale,g)
 for i in range(2):
  pts=[]
  for j in range(-23,24):
   u=j/23;v=(.084*u,-.082+.023*u*u,.085+.021*i+.115*u*u);pts.append(v)
   if j%3==0:orb(v,.005,pale,g)
  wire(pts,.0026,gold,g)
 ring((0,-.085,.068),.021,.004,gold,g,True)
 orb((0,-.086,.068),(.014,.006,.019),green,g)
 for j in range(-2,3):orb((j*.007,-.087,.036+j*j*.002),.004,ivory,g)
def decor():
 box((0,1.16,1.5),(6,.1,3),'874935')
 for z in [.62,1,1.38,1.76,2.14]:
  box((0,.94,z),(4,.35,.04),'4B2722',.006)
  box((0,.78,z-.025),(4,.015,.008),brass)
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
 light((-.85,-1,2.16),(0,0,1.4),18,.84)
 light((.75,-.72,1.64),(0,0,1.53),5,.7,(.66,.83,1))
 light((.3,.57,2.1),(0,0,1.5),17,.48)
 light((-1,-.44,2.5),(0,.94,1.1),55,1)
def scene(k):
 street() if k==11 else decor()
 additions(k)
 bazaarprops(k)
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
  for j in range(15):box(((j-7)*.19,-.91,2.96),(.19,.82,.13),'874935',.02,(.13,0,0))
  box((0,0,4.4),(12,1,3),'DFB478')
  for xx in [-1,0,1]:
   box((xx,-.52,3.93),(.78,.12,1.12),'4B2722',.012)
   for j in range(8):
    x=xx-.32+j*.092
    box((x,-.61,3.95),(.078,.11,1.05),'106159',.005)
    rod((x,-.8,3.32),(x,-.8,3.87),.014,'4B2722')
    orb((x,-.8,3.55),(.028,.028,.091),brass)
   for z in [3.32,3.87]:box((xx,-.8,z),(1,.087,.056),'874935',.009)
  box((0,-.68,3.29),(4,.48,.09),'874935',.007)
  for i in range(4):wire([(-5,-1,3.5+i*.08),(0,-1,3.19+i*.06),(5,-1,4)],.012,dark)
  light((-3,-4,5),(0,-1,1),720,2)
  cam((.27,-5.95,1.18),(0,-.95,1.52),32,9)
 elif k==2:
  phone((0,-.5,1.016),(0,0,-.31))
  for i in range(3):ring((-.061+i*.003,-.431,1.015+i*.005),.032,.0024,gold)
  for j in range(55):
   a=j*.1;orb((.082+.066*cos(a),-.58+.044*sin(a),1.014),.0035,pale)
  cam((.028,-.673,1.383),(0,-.5,1.02),49,16,-.17)
 elif k==11:
  actor('pintu_ask',Z,.22)
  cam((.27,-.89,1.48),(-.024,-.127,1.374),37,5.5)
 else:
  actor('seth_offer' if k==12 else 'seth',Z,0)
  if k==3:phone((-.084,-.292,1.442),(1.41,.21,.24))
  cam((-.16 if k==3 else .22,-.941,1.54),(-.039,-.14,1.5),36 if k==3 else 37,5)

def spectacles(g,objects,role):
 b.context.view_layer.update()
 eye=next(o for o in objects if o.name.startswith('Eyes_')).evaluated_get(b.context.evaluated_depsgraph_get())
 pts=[eye.matrix_world@v.co for v in eye.data.vertices]
 v=Vector([(min(p[i] for p in pts)+max(p[i] for p in pts))/2 for i in range(3)])
 print('eyes',v,flush=True)
 frame=group(v,(.31 if role=='seth' else -.034,0,-.21 if role=='seth' else .09),g)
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
 light((-.44,-.7,1.86),(0,0,1.4),15,.75)
 light((.55,-.4,1.5),(0,0,1.5),4,.58,(.59,.78,1))
 light((-.6,.4,2.35),(0,0,1.4),25,.64)
 light((0,.25,2.2),(0,1.1,1.45),49,.8)

def additions(k):
 if k==11:
  for i in range(7):
   x=-.7+i*.21
   cyl((x,.76,1.98),.019,.061,brass)
   orb((x,.76,1.925),(.027,.027,.036),'FFF2CE')
  for i in range(4):wire([(-.9,.84,1.94+i*.02),(-.26,.84,1.68+i*.02),(.6,.84,1.92+i*.02)],.004,rubber)
  return
 if k==1:
  for i in range(21):
   x=(i-10)*.121;z=2.24-.115*abs(sin(i*pi/10))
   for j in range(4):orb((x+j*.03,-.992,z-.02*sin(j*pi/4)),.019,'F68508' if i%3 else 'FFBC19')
   if i%2==0:orb((x,-.992,z-.045),(.012,.012,.045),green,r=(0,.5,0))
  for x in [-.86,.83]:
   for i in range(3):
    box((x,-.58,1.024+i*.026),(.246,.168,.026),[red,green,red][i],.004)
    box((x,-.59,1.024+i*.026),(.239,.16,.019),ivory,.002)
  for i in range(14):
   x=-1.13+i*.175
   box((x,-.774,.38),(.149,.03,.4),'4B2722',.009)
   for a in [.24,.52]:orb((x,-.795,a),.01,gold)
   ring((x,-.798,.38),.046,.005,brass,vertical=True)
  for i in range(48):
   orb((random.uniform(-1,1),random.uniform(-1.99,-.88),.004),(.017,.009,.004),'E9960A' if i%2 else red,r=(0,0,i))
  for x in [-.79,.77]:
   for j in range(4):
    z=.84+.36*j
    cyl((x,.72,z+.137),.024,.06,brass)
    cyl((x,.72,z+.102),.02,.011,'FFF2CE')
  for i in [-1,1]:
   x=i*.621
   for j in range(2):
    cyl((x+j*.084,-.48,1.062),.032,.102,steel,top=.042)
    cyl((x+j*.084,-.48,1.114),.035,.002,'693522')
 if k==2:
  for j in range(3):
   x=.044+.011*j;y=-.476+j*.008
   ring((x,y,1.016),.01,.0017,gold)
   for a in range(9):orb((x+.01*cos(a*.68),y+.01*sin(a*.68),1.017),.0013,pale)
   orb((x,y-.01,1.019),.003,green if j%2 else red)
  tag=group((-.047,-.552,1.012),(0,0,.28))
  box(Z,(.037,.019,.0008),ivory,.0003,parent=tag)


  wire([(-.05,-.549,1.013),(-.069,-.53,1.012),(-.075,-.466,1.014),(-.064,-.453,1.016)],.00043,ivory)

def bazaarprops(k):
 from desi import matka
 if k==1:
  for x in [-1.18,1.18]:
   for i in range(12):
    z=.24+i*.154
    box((x,-.944,z),(.146,.062,.138),'4B2722',.01)
    ring((x,-.982,z),.045,.005,brass,vertical=True)
    orb((x,-.991,z),(.018,.012,.018),gold)
   for j in range(4):box((x,-.865,2.035+.042*j),(.24+j*.052,.4,.043),'874935',.006)
  for i in range(37):
   x=(i-18)*.08
   rod((x,-.9,3.077),(x,-1.4,2.946),.048,'A24421' if i%3 else '913718')
   ring((x,-1.407,2.946),.032,.007,'733019',vertical=True)
  for x in [-.689,.701]:
   for i in range(16):
    a=2*pi*i/16
    wire([(x+.043*cos(a),-1.412+.043*sin(a),.004),(x+.122*cos(a-.115),-1.412+.122*sin(a-.115),.004),(x+.188*cos(a),-1.412+.188*sin(a),.004),(x+.122*cos(a+.115),-1.412+.122*sin(a+.115),.004),(x+.043*cos(a),-1.412+.043*sin(a),.004)],.005,ivory)
    orb((x+.098*cos(a),-1.412+.098*sin(a),.004),(.015,.015,.003),'E78416' if i%2 else red)
   ring((x,-1.412,.004),.206,.008,red)
   matka((x,-1.412,.01),.064,brass)
  for i in range(12):
   x=(i-5.5)*.17
   cyl((x,-1.035,2.11),.027,.07,brass,top=.013)
   orb((x,-1.035,2.069),.01,gold)
  for x in [-1.47,1.47]:
   box((x,-.86,1.6),(.24,.22,3.2),'A7512D',.016)
 elif k==2:
  for a in range(5):
   x=.049+.002*a;y=-.551
   cyl((x,y,1.013+a*.002),.013,.002,brass)
   ring((x,y,1.014+a*.002),.011,.00038,gold)
  for j in range(8):
   a=j*pi/4;orb((.057+.005*cos(a),-.551+.005*sin(a),1.022),(.001,.002,.0005),gold,r=(0,0,a))
  for j in range(10):
   a=j*pi/5;orb((-.048+.008*cos(a),-.551+.008*sin(a),1.014),(.003,.006,.002),'EB7F0F',r=(0,0,a))
 if k in [1,3,12]:
  for x in [-.32,.32]:
   for i in range(13):
    z=1.14+i*.071
    orb((x,.636,z),.037,'ED8615' if i%4 else 'A8240C')
    orb((x+.021,.618,z+.019),.022,'FDAC2B')
