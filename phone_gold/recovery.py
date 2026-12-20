from phone import *
cu='D56B36'
def pcb(p,r=Z):
 g=group(p,r);slab(Z,.066,.053,.0015,'106159',g,.003)
 for i in range(24):
  x=(i-11.5)*.0022
  box((x,-.022,.00085),(.00165,.008,.00018),gold,.00008,parent=g)
  wire([(x,-.018,.0008),(x,-.015,.0008),(x*.76,-.009,.0008),(x*.76,.016,.0008)],.00011,'71AC75',g)
  ring((x,-.0159,.00083),.00034,.00012,brass,g)
 for x,y,d in [(-.01,.005,.02),(.013,.013,.013),(.016,-.005,.009),(-.025,-.007,.006)]:
  box((x,y,.0016),(d,d,.0016),dark,.0003,parent=g)
  text('NX  820' if d>.015 else 'IC',(x,y,.0025),d*.2,steel,Z,g)
  for i in range(14):
   for j in [-1,1]:
    for a,e in [(j*.51,(i-6.5)/16),((i-6.5)/16,j*.51)]:box((x+a*d,y+e*d,.0011),(.0004,.0004,.0006),steel,parent=g)
 for x in [-.029,.029]:
  for y in [-.022,.022]:
   ring((x,y,.0009),.0016,.00055,gold,g);cyl((x,y,.0009),.001,.0001,dark,parent=g)
 for i in range(11):
  for j in range(3):
   x=.023+j*.002;y=(i-5)*.003
   box((x,y,.0013),(.001,.002,.001),brass if i%3 else rubber,parent=g)
   for a in [-1,1]:box((x,y+a*.00088,.0013),(.001,.00036,.0011),steel,parent=g)
 text('MB-17   /   REV.02',(-.011,.021,.00085),.0027,ivory,Z,g)
 return g
def cell(p,r=Z):
 g=group(p,r);slab(Z,.059,.079,.005,steel,g,.003);slab((0,0,.0025),.058,.077,.001,dark,g,.002)
 for st,y,h in [('N A V A',.025,.009),('Li-ion    +    3.8 V',.011,.005),('IS 16046    /    B-39',-.004,.003),('DO NOT OPEN',-.023,.004)]:text(st,(0,y,.0031),h,ivory,Z,g)
 for j in range(34):box(((j-17)*.001,-.013,.0031),(random.uniform(.0001,.0009),.007,.0001),ivory,parent=g)
 box((.017,.042,0),(.01,.012,.0006),cu,parent=g)
def display(p,r=Z):
 g=group(p,r);slab(Z,.073,.151,.003,rubber,g);slab((0,0,.0015),.069,.14,.0005,'0D344A',g)
 cyl((0,.065,.002),.002,.0001,dark,parent=g)
 for i in range(6):wire([(-.032+j*.004,-.054+j*.004*i*.36+random.uniform(-.002,.002),.0019) for j in range(8)],.00013,steel,g)
def scene(k):
 box((0,0,-.061),(2,2,.01),'10243A')
 light((-.16,-.15,.31),Z,3,.21,(1,.87,.62))
 light((.18,.1,.2),Z,4,.22,(.46,.78,1),.15)
 light((-.1,.25,.12),Z,2,.18,(1,.56,.25),.2)
 if k==4:
  phone((0,0,-.028))
  cell((0,-.028,.012));pcb((0,.044,.023))
  display((0,0,.087))
  for x in [-.031,.031]:
   for y in [-.067,.067]:
    for j in range(14):rod((x,y,-.02+j*.007),(x,y,-.017+j*.007),.00021,ice)
  cam((.113,-.318,.177),(0,0,.03),50,30,-.19)
 elif k==5:
  pcb(Z)
  cam((.009,-.059,.052),(0,-.013,0),41,46,-.29)
 elif k==6:
  for i in range(-4,5):
   x=i*.012
   for z,h,m,y in [(-.005,.009,'106159',0),(.0005,.002,cu,.001),(.002,.001,steel,.004),(.00265,.0003,gold,.008)]:
    box((x,y,z),(.009 if z>0 else .012,.047,h),m,.00012)
   if i==0:
    for j in range(4):orb((0,.002+j*.005,.0034),.00057,'74EAFF')
    wire([(0,0,.0033),(0,.021,.0033)],.00014,'74EAFF')
    text('Au',(0,-.011,.0029),.005,rubber,Z)
  cam((.012,-.052,.029),(0,-.009,0),55,68,-.32)
 else:
  from factory import shoot
  shoot(k)
