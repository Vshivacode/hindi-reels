from setkit import *
wood='75482D';iron='44382F';clay='A44E2F'
def matka(p,r,c):
 x,y,z=p
 for h,a,e,l in [(0,.53,.66,.17),(.17,.66,.92,.34),(.51,.92,1,.34),(.85,1,.92,.33),(1.18,.92,.5,.25),(1.43,.5,.46,.16)]:
  cyl((x,y,z+(h+l*.5)*r),a*r,l*r,c,top=e*r)
 ring((x,y,z+1.59*r),r*.49,.07*r,c)
 cyl((x,y,z+1.6*r),r*.42,.005*r,'2C1A0E')
 for h,a in [(.86,1),(1.08,.95),(1.17,.93)]:ring((x,y,z+h*r),a*r,.018*r,ivory if c==clay else brass)
def wheel(p,R):
 x,y,z=p
 for r,c in [(1,iron),(.91,brass),(.25,iron)]:
  ring(p,r*R,.048*R,c,vertical=True)
 for i in range(8):
  a=i*pi/4;rod(p,(x+.92*R*cos(a),y,z+.92*R*sin(a)),R*.039,iron)
 rod((x,y+.24*R,z),(x,y-.27*R,z),R*.121,brass)
 rod((x,y-.27*R,z),(x+.54*R,y-.27*R,z-.34*R),.037*R,iron)
 rod((x+.54*R,y-.28*R,z-.34*R),(x+.54*R,y-.72*R,z-.34*R),R*.073,wood)
 for side in [-1,1]:
  rod((x,y+.17*R,z),(x+side*.56*R,y+.17*R,z-1.2*R),R*.089,iron)
 box((x,y,z-R*1.24),(R*1.5,R*.64,R*.13),wood,.005)
def oldroom():
 box((0,1.2,1.52),(6,.14,3.2),'DBCAAA')
 box((0,1.11,.59),(6,.05,1.18),clay)
 for x in [-1.44,-.58,.58,1.44]:
  box((x,1.04,1.47),(.087,.13,2.95),wood,.009)
 for i in range(25):
  x=(i-12)*.126
  rod((x,-2.1,2.52),(x,1.24,2.84),.068,'874935')
 for i in range(7):
  x=.34+i*.105
  box((x,1.07,1.8),(.095,.04,.94),'FFF2CE')
  for j in range(5):box((x,1.04,1.42+j*.184),(.12,.04,.024),wood)
 for z in [.92,1.31]:
  box((-.65,.825,z),(1.14,.42,.054),wood,.01)
  for i in range(5):matka((-1.06+i*.195,.78,z+.028),.075+.014*(i%2),[clay,brass,'874935'][i%3])
 board('plant',(-.43,.84,2.08),.98,.261)
 for j in range(9):
  x=-.97+j*.116
  rod((x,.89,1.906),(x+.024,.89,1.665),.018,wood)
  if j%2==0:box((x,.89,1.867),(.093,.045,.045),iron,.008)
  else:
   for s in [-1,1]:rod((x,.89,1.79),(x+s*.029,.89,1.695),.009,iron)
 box((.72,.73,1.025),(.95,.43,.074),wood)
 wheel((.518,.49,1.369),.235)
 wire([(-1.08+.132*i,.784,1.936-.125*abs(sin(i*pi/7))) for i in range(14)],.004,wood)
 for i in range(14):
  x=-1.08+.132*i
  orb((x,.784,1.936-.125*abs(sin(i*pi/7))),.032,'F38A11' if i%3 else 'B5390B')
 for x in [-1,1]:
  cyl((x,.38,2.28),.006,.76,iron)
  cyl((x,.38,1.93),.128,.094,'166155',top=.046)
  orb((x,.38,1.86),.044,'FFF2CE')
 light((-.85,-.87,1.94),(0,-.32,1.11),43,.62,(1,.8,.56))
 light((.81,.64,2.19),(0,-.44,1.3),118,.63,(1,.87,.62))
 light((.74,-1.02,1.67),(0,-.4,1.2),10,.78,(.81,.86,1))
def tools():
 h=1.01
 for i in range(7):
  x=-.323+i*.023;y=-.65+.019*sin(i)
  rod((x,y,h+.01),(x-.031,y+.116,h+.01),.009,wood)
  rod((x-.031,y+.116,h+.01),(x-.048,y+.174,h+.01),.002,iron)
  for j in range(3):ring((x-.028+j*.001,y+.105-j*.004,h+.01),.009,.001,brass).rotation_euler=(pi/2,0,.26)
 for i in range(2):
  x=.19+.055*i
  rod((x,-.696,h+.016),(x+.033,-.547,h+.016),.012,wood)
  box((x+.033,-.545,h+.02),(.08,.025,.033),iron,.004,(0,0,-.2))
 for x in [-.168,.228]:
  cyl((x,-.349,h+.009),.041,.016,brass,top=.051)
  ring((x,-.349,h+.018),.051,.003,gold)
  for j in range(21):
   a=j*1.235;r=.038*sin(j)
   cyl((x+r*cos(a),-.349+r*sin(a),h+.019),.003,.004,iron,n=6)
 wheel((-.419,-.33,h+.161),.123)
 matka((.414,-.37,h),.064,clay)
def tarazu():
 y=-.57;z=1.01
 box((0,y,z+.016),(.415,.164,.034),wood,.009)
 for h,r in [(.035,.052),(.044,.039),(.054,.028),(.305,.023)]:cyl((0,y,z+h),r,.012,brass)
 cyl((0,y,z+.188),.009,.281,brass)
 rod((-.156,y-.021,z+.29),(.156,y-.021,z+.29),.005,brass)
 orb((0,y-.022,z+.29),.014,gold)
 rod((0,y-.022,z+.29),(0,y-.022,z+.228),.002,dark)
 for x in [-.134,.134]:
  cyl((x,y-.021,z+.075),.054,.012,brass,top=.068)
  ring((x,y-.021,z+.081),.068,.002,gold)
  for i in range(3):
   a=i*2*pi/3
   rod((x,y-.021,z+.289),(x+.067*cos(a),y-.021+.067*sin(a),z+.082),.00125,brass)
  if x>0:
   for j in range(3):
    u=x-.025+j*.022
    cyl((u,y-.017,z+.099),.009,.033,iron,n=8)
    cyl((u,y-.017,z+.118),.005,.008,brass)
  else:
   for j in range(8):orb((x+.005*sin(j),y-.021+.004*cos(j),z+.083),(.002,.002,.001),gold)
