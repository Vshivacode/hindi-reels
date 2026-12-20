from setkit import *
def slab(p,w,h,d,c,g,R=.008):
 v=[]
 for z in [-d/2,d/2]:
  for i in range(4):
   for j in range(9):
    a=i*pi/2+j*pi/16
    v.append(((w/2-R)*(1 if i in (0,3) else -1)+R*cos(a),(h/2-R)*(1 if i<2 else -1)+R*sin(a),z))
 o=geo(v,[tuple(reversed(range(36))),tuple(range(36,72))]+[(i,(i+1)%36,(i+1)%36+36,i+36) for i in range(36)],c,p,Z,g)
 m=o.modifiers.new('Lip','BEVEL');m.width=min(.0006,d*.25);m.segments=3
 return o
def phone(p,r=Z,c='047970',detail=True):
 g=group(p,r)
 slab(Z,.074,.152,.008,steel,g)
 slab((0,0,.004),.073,.151,.002,c,g)
 slab((0,0,-.004),.073,.151,.002,rubber,g)
 slab((-.018,.05,.006),.029,.045,.003,dark,g,.005)
 for y in [.041,.059]:
  for R,z,m in [(.008,.008,steel),(.007,.0084,rubber),(.004,.0088,'0D344A'),(.002,.009,dark)]:
   cyl((-.022,y,z),R,.0006,m,parent=g)
  orb((-.024,y+.002,.0094),.0007,ice,g)
 cyl((-.01,.06,.008),.002,.001,ivory,parent=g)
 cyl((0,.013,.005),.007,.0006,'125956',parent=g)
 ring((0,.013,.0055),.007,.0004,steel,g)
 for y in [.017,.041]:box((.037,y,0),(.001,.014,.003),steel,.0004,parent=g)
 if detail:
  text('N A V A',(0,-.049,.0052),.005,steel,Z,g)
  for i in range(11):
   a=1.25+i*.28
   wire([(.027+cos(a)*j*.003+random.uniform(-.001,.001),-.061+sin(a)*j*.003,.0052) for j in range(random.randint(4,10))],.00018,steel if i%3 else dark,g)
  for i in range(32):orb((random.choice([-.035,.035]),random.uniform(-.067,.067),.005),(.0006,.0015,.00016),steel,g)
 return g
