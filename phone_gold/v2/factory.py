from recovery import *
def shop():
 box((0,.41,.23),(3,.03,1.2),'20665D')
 for i in range(-10,11):box((i*.07,.38,.25),(.007,.016,1),steel,.002)
 board('plant',(0,.31,.21),.46,.122)
 for z in [.073,.31,.35]:
  rod((-.9,.324,z),(.9,.324,z),.011,brass if z==.35 else steel)
  for j in range(-5,6):rod((j*.1,.324,z),(j*.1+.009,.324,z),.014,dark)
 for j in [-1,1]:
  x=.285*j
  box((x,.27,.14),(.07,.1,.25),'343F48',.008)
  for i in range(3):cyl((x,.27,.28+i*.026),.02,.025,['74EAFF','FFAA28','F14B22'][i])
  for i in range(8):box((x,.218,.12+i*.01),(.052,.004,.005),dark)
 light((0,-.12,.56),(0,.33,.2),6,.45,(.71,.93,1))
def shoot(k):
 if k==7:
  shop();machinery(k)
  box((0,0,-.027),(.94,.44,.05),'343F48',.005)
  for i in range(-24,25):rod((i*.018,-.16,0),(i*.018,.16,0),.0084,steel)
  for y in [-.168,.168]:box((0,y,.002),(1,.015,.04),gold,.002)
  for i,label in enumerate(['01    CELL','02    LCD','03    CASE']):
   x=(i-1)*.106
   box((x,0,.014),(.1,.19,.012),'106159',.005)
   for a in [-1,1]:
    box((x+.048*a,0,.024),(.004,.19,.018),green,.001)
    box((x,.093*a,.024),(.099,.004,.018),green,.001)
   text(label,(x,-.0955,.024),.011,ivory)
  cell((-.106,0,.024));display((0,0,.023))
  slab((.106,0,.023),.073,.151,.005,'047970',None)
  slab((.09,.047,.026),.032,.042,.001,dark,None,.005)
  for y in [.038,.056]:ring((.084,y,.027),.007,.001,steel)
  cam((.032,-.615,.339),(0,.054,.082),33,12,-.065)
 elif k==8:
  shop();machinery(k)
  for side in [-1,1]:
   x=.051*side
   rod((x,-.16,0),(x,.16,0),.035,'697980')
   for i in range(14):
    y=-.14+i*.021+side*.005
    cyl((x,y,0),.047,.009,steel,(pi/2,0,0))
    for j in range(8):
     a=j*pi/4+i*.3
     box((x+.047*cos(a),y,.047*sin(a)),(.019,.01,.017),'697980',.001,(0,-a+.39*side,0))
   box((side*.142,0,.027),(.065,.36,.19),'343F48',.006)
   for i in range(16):
    y=(i-7.5)*.022
    box((side*.14,y,.123),(.044,.01,.001),gold if i%2 else rubber,0,(0,0,.43))
    cyl((side*.117,y,.124),.004,.002,steel,n=6)
   box((0,side*.173,.016),(.26,.03,.156),steel,.006)
  pcb((-.029,.012,.138),(.62,.41,-.38))
  for i in range(57):
   x=random.uniform(-.048,.048);y=random.uniform(-.13,.13);z=.059+random.random()**4*.065
   g=group((x,y,z),(random.random(),random.random(),random.random()*6))
   box(Z,(.016,.011,.0015),green,parent=g)
   for j in range(4):box((j*.003-.006,0,.0008),(.001,.009,.0001),gold if i%2 else steel,parent=g)
  cam((.035,-.29,.414),(0,0,.081),34,18,-.28)
 elif k==9:
  assay()
  for i,(m,name) in enumerate([(gold,'Au'),(steel,'Ag'),(cu,'Cu')]):
   x=(i-1)*.018;y=(1-i)*.104
   cyl((x,y,-.05),.049,.012,'697980')
   cyl((x,y,-.043),.046,.003,rubber)
   ring((x,y,-.04),.047,.002,steel)
   for j in range(104):
    a=random.random()*6.28;r=random.random()**.5*.032
    orb((x+r*cos(a),y+r*sin(a),-.039+(.032-r)*.24),(.005,.003,.0035),m,r=(a,r*50,a*3))
   text(name,(x-.066,y,-.053),.018,ivory,Z)
  cam((.009,-.213,.409),(-.012,0,-.035),46,32,-.08)
 else:
  for i in range(-2,3):
   for j in range(7):
    phone((i*.08,.133,-.049+j*.011),(0,0,random.uniform(-.08,.08)),[dark,red,'047970',blue,steel][(i+j)%5],False)
  box((0,-.05,-.039),(.153,.191,.033),'343F48',.011)
  box((0,-.05,-.022),(.147,.185,.004),steel,.002)
  cyl((0,-.021,-.014),.06,.013,'697980')
  cyl((0,-.021,-.006),.058,.005,steel)
  for r in [.045,.054,.057]:ring((0,-.021,-.0034),r,.00032,'697980')
  for j in range(5):orb((random.uniform(-.002,.002),-.021+random.uniform(-.002,.002),-.003),(.001,.0008,.0005),gold)
  box((0,-.104,-.019),(.093,.036,.004),dark,.002)
  text('0.03 g',(0,-.104,-.0168),.024,'74EAFF',Z)
  for x in [-.058,.058]:cyl((x,-.104,-.018),.009,.004,red if x<0 else green)
  text('PRECISION    /    0.01 g',(0,-.131,-.0197),.006,dark,Z)
  lab()
  cam((.021,-.271,.368),(0,-.016,-.012),48,24,-.09)
def machinery(k):
 for side in [-1,1]:
  x=.247*side
  box((x,.237,.096),(.085,.06,.157),'697980',.005)
  box((x,.204,.116),(.069,.008,.064),rubber,.004)
  text('LINE  0'+str(k-5),(x,.199,.133),.012,'74EAFF')
  for j in range(6):
   box((x-.023+j*.009,.199,.105),(.004,.002,.013+random.random()*.019),'74EAFF' if j<4 else gold)
  for j in range(3):cyl((x-.023+.023*j,.202,.057),.008,.012,[red,green,'FFAA28'][j],(pi/2,0,0))
  for j in [-1,1]:
   rod((x+.034*j,.24,.17),(x+.034*j,.24,.364),.006,steel)
   for h in [.18,.21,.31,.34]:cyl((x+.034*j,.24,h),.009,.009,brass,n=6)
  for j in range(5):
   wire([(x+j*.004,.202,.02),(x+j*.004,.197,-.01),(x*.6,.189,-.037),(x*.55,.16,-.09)],.0018,red if j==3 else dark)
  for j in range(12):
   x1=side*(.018+j*.013)
   box((x1,.284,.104),(.014,.009,.031),gold if j%2 else dark,0,(0,.32,0))
  for i in range(11):
   cyl(((i-5)*.029,side*.168,.026 if k==7 else .097),.004,.006,steel,n=6)
  if k==7 and side==1:
   for x1 in [-.126,.126]:
    cyl((x1,.096,.065),.006,.112,steel)
    cyl((x1,.096,.119),.012,.024,dark)
    cyl((x1,.096,.133),.008,.005,'FFAA28')
   box((0,.096,.113),(.257,.012,.013),'697980',.002)
   for i in [-1,0,1]:
    box((i*.103,.088,.112),(.038,.017,.027),dark,.003)
    box((i*.103,.078,.112),(.024,.002,.004),'F14B22')
   break
def assay():
 box((0,0,-.061),(.34,.5,.012),'343F48',.005)
 for x in [-.098,.098]:
  rod((x,-.21,-.051),(x,.21,-.051),.004,steel)
  for j in range(15):cyl((x,j*.023-.165,-.047),.004,.004,brass,n=6)
 for j in [-1,1]:
  for i in range(-4,5):box((i*.018,j*.165,-.054),(.012,.003,.001),gold if i%2 else rubber)
 for i,x in enumerate([-.018,0,.018]):
  y=.104-i*.104
  for a in range(12):
   t=a*pi/6;cyl((x+.048*cos(t),y+.048*sin(t),-.038),.0018,.003,brass,n=6)
  box((x-.066,y,-.054),(.029,.031,.001),dark,.0004)
def lab():
 for j in [-1,1]:
  x=.065*j
  for y in [-.135,.034]:
   cyl((x,y,-.019),.003,.002,'697980',n=6)
   box((x,y,-.0179),(.004,.0007,.0001),dark)
  text('T' if j==1 else 'ON',(x*.89,-.104,-.0158),.006,ivory,Z)
 for j in range(60):
  a=j*pi/30;rod((.05*cos(a),-.021+.05*sin(a),-.0033),((.053 if j%5 else .054)*cos(a),-.021+(.053 if j%5 else .054)*sin(a),-.0033),.00016,'697980')

