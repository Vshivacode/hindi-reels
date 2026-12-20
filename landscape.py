"""Batched architecture and planting for the railway sets."""
import random,math
from math import cos,sin,pi
from mathutils import Vector

class Blocks:
 def __init__(self):
  self.parts={}
 def add(self,p,d,c):
  v,f=self.parts.setdefault(c,([],[]));i=len(v)
  v.extend([(p[0]+x*d[0]/2,p[1]+y*d[1]/2,p[2]+z*d[2]/2) for z in (-1,1) for y in (-1,1) for x in (-1,1)])
  f.extend(tuple(i+j for j in face) for face in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)])
 def build(self,mesh):
  for c,(v,f) in self.parts.items():mesh(v,f,c)

def housing(mesh,x,y,floors,width,ochre=False):
 rand=random.Random(int(x*100+y*41));B=Blocks();box=B.add
 pitch=1.26;h=floors*pitch;w=width*1.46
 wall='c49770' if ochre else 'c9c7bd'
 box((x,y,h/2),(w,4,h),wall)
 box((x,y,h),(w+.19,4.2,.18),'e4ded2')
 for z in [h+.19,h+.32]:box((x,y-2,z),(w,.12,.11),'aba194')
 box((x+.63,y,h+.38),(1.8,1.63,.76),'9f9588')
 for j in range(width):
  xx=x+(j-(width-1)/2)*1.46
  box((xx-.7,y-2,h/2),(.105,.2,h),'ede6d7')
  for k in range(floors):
   z=(k+.52)*pitch;balcony=j%3==1
   glass=rand.choice(['53616d','647885','3c4651','23313a','354051'])
   box((xx,y-2.04,z),(1.08,.08,.92),'413f40')
   box((xx,y-2.095,z),(.97,.045,.81),glass)
   for off in [-.48,0,.48]:box((xx+off,y-2.133,z),(.035,.055,.82),'a6a59e')
   box((xx,y-2.15,z+.432),(1.17,.41,.067),'e4dfd3')
   if balcony:
    box((xx,y-2.31,z-.54),(1.44,.76,.113),'dbd2c3')
    for t in range(9):box((xx-.63+.158*t,y-2.65,z-.31),(.025,.022,.4),'66696c')
    for dz in [-.11,-.28]:box((xx,y-2.65,z+dz),(1.4,.04,.035),'777577')
    if rand.random()<.36:box((xx-.19,y-2.68,z-.266),(.46,.024,.32),rand.choice(['a75f51','5685a5','dfcea0']))
   elif rand.random()<.42:
    box((xx+.31,y-2.21,z-.33),(.46,.28,.264),'eee8d8')
    for k2 in range(4):box((xx+.29,y-2.36,z-.39+.04*k2),(.31,.023,.019),'727478')
 for q in [-1,1]:
  for k in range(floors):
   for j in range(3):box((x+q*(w/2+.012),y+j-1,(k+.5)*pitch),(.036,.73,.77),'58626c')
 B.build(mesh)

def tree(mesh,line,x,y,h):
 rng=random.Random(int(x*370+y*297+h*19))
 R=rng.uniform;V=Vector
 base=V((x,y,0));lean=V((R(-.07,.07),R(-.07,.07),.67))*h
 line([base,base+lean*.36+V((h*.012,0,0)),base+lean],h*.015,'544237')
 palette=['183e22','3a5c22','5e7e2e','819649','2f5128','96ac44']
 parts=[([],[]) for _ in palette]
 for j in range(18):
  a=j*2.399;reach=R(.17,.39)*h
  start=base+lean*R(.46,.91)
  end=base+V((cos(a)*reach,sin(a)*reach,h*R(.86,1.1)-reach*.72))
  middle=start.lerp(end,.57)+V((R(-.04,.04)*h,R(-.04,.04)*h,-.067*h))
  line([start,middle,end],.006*h,'564435')
  for k in range(7):
   p=end+V((R(-1,1),R(-1,1),R(-.72,.72)))*.112*h
   if k%3==0:line([middle.lerp(end,.8),p],.002*h,'645546')
   for _ in range(146 if y==7 else 64):
    point=p+V((R(-1,1),R(-1,1),R(-.74,.74)))*R(.018,.087)*h
    t=R(0,6.28);r=R(.006,.016)*h
    u=V((cos(t),sin(t),R(-.8,.78)))*r
    side=V((-sin(t),cos(t),R(-1,.45)))*r*.49
    idx=rng.choice([0,1,1,2,4] if point.z<p.z else [1,2,3,4,5])
    v,f=parts[idx];i=len(v)
    v.extend([point-u,point+side,point+u,point-side,point+V((0,0,r*.17))])
    f.extend([(i,i+1,i+4,i+3),(i+1,i+2,i+3,i+4)])
 for (v,f),c in zip(parts,palette):mesh(v,f,c)


def coconut(mesh,line,x,h,seed):
 rng=random.Random(seed);R=rng.uniform
 v=[];f=[]
 def trunk(u):return Vector((x-.45*(1-u)**2,4+.08*sin(pi*u),h*u))
 for j in range(171):
  u=j/170;mid=trunk(u)
  radius=(.164-.086*u)*(.925 if j%2 else 1)
  for k in range(12):
   a=k*pi/6;v.append(mid+Vector((radius*cos(a),radius*sin(a),0)))
   if j:
    q=12*j+k;t=12*j+(k+1)%12;f.append((q-12,t-12,t,q))
 mesh(v,f,'8d7154')
 colors=['416323','678a39','284822','9ca14a','306038']
 for j in range(24):
  angle=j*2.4+R(-.12,.12);az=Vector((cos(angle),sin(angle),0));side=Vector((-az.y,az.x,0))
  length=R(1.39,2.25);lift=R(1.58,2.93);fall=R(1.84,2.82)
  def mid(t):return trunk(1)+az*(length*t)+Vector((0,0,t*(lift-fall*t)))
  line([mid(t/10) for t in range(11)],.012,'746434')
  v=[];f=[]
  for k in range(1,54):
   t=k/55
   for sign in [-1,1]:
    r=(sin(t*pi)**.63)*R(.24,.44)
    p=mid(t);d=(side*sign*.76+az*(.21+.58*t))*r
    drop=R(.38,.99);i=len(v)
    for u in [0,.36,.74,1]:
     center=p+d*u-Vector((0,0,(u*u*drop+.22*u)*r))
     w=az*(.018*(1-u)+.001)
     v.extend([center-w,center+w])
    for m in [i,i+2,i+4]:f.append((m,m+1,m+3,m+2))
  mesh(v,f,colors[j%len(colors)])
