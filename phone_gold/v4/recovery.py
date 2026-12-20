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

 return g
def cell(p,r=Z):
 g=group(p,r);slab(Z,.059,.079,.005,steel,g,.003);slab((0,0,.0025),.058,.077,.001,dark,g,.002)
 for st,y,h in [('Li-ion    +    3.8 V',.011,.005),('DO NOT OPEN',-.023,.004)]:text(st,(0,y,.0031),h,ivory,Z,g)
 for j in range(34):box(((j-17)*.001,-.013,.0031),(random.uniform(.0001,.0009),.007,.0001),ivory,parent=g)
 box((.017,.042,0),(.01,.012,.0006),cu,parent=g)
 return g
def display(p,r=Z):
 g=group(p,r);slab(Z,.073,.151,.003,rubber,g);slab((0,0,.0015),.069,.14,.0005,'0D344A',g)
 cyl((0,.065,.002),.002,.0001,dark,parent=g)
 for i in range(6):wire([(-.032+j*.004,-.054+j*.004*i*.36+random.uniform(-.002,.002),.0019) for j in range(8)],.00013,steel,g)
 return g
