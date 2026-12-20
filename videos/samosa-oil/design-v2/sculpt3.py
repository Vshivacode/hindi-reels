"""Chintu's continuous surface in millimetres. Review poses share the same proportions."""
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from pathlib import Path
from math import sin,cos,pi
import os
os.chdir(Path(__file__).parent)
def sculpt(pose):
 global field
 step=2.9
 base=np.array([-478,-16,-264])
 field=np.full((358,289,189),100.,np.float32)
 def add(c,r,k=12,angle=0,subtract=False):
  dim=np.asarray(r)*1.22+2*k+3
  if angle: dim[:2]=max(dim[:2])
  sl=tuple(slice(max(0,int((a-b-d)/step)),max(0,int((a-b+d)/step)+2)) for a,b,d in zip(c,base,dim))
  x,y,z=[a*step+b-o for a,b,o in zip(np.ogrid[sl],base,c)]
  x,y=x*cos(angle)+y*sin(angle),y*cos(angle)-x*sin(angle)
  d=(np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)-1)*min(r)
  f=field[sl];sign=-1 if subtract else 1
  f[:]=sign*(np.minimum(sign*f,d)-np.maximum(0,k-np.abs(sign*f-d))**2/(4*k))
 def sweep(nodes,k=9):
  for a,b in zip(nodes,nodes[1:]):
   for v in np.linspace(a,b,1+int(np.linalg.norm(np.subtract(b,a)[:3])/5),endpoint=False):add(v[:3],(v[3],v[3],v[3]),k)
 sniff=pose=='sniff'
 add((66,351,0),(190,121,94),27)
 add((-64,378,0),(173,86,70),32)
 add((-208,365,0),(99,105,88),26)
 add((106,316,0),(117,108,84),24)
 add((193,362,0),(85,114,81),29)
 for side in [-1,1]:
  z=side*66
  x=164+side*23
  add((x,327,z),(51,111,38),16,.18)
  sweep([(x-16,288,z,36),(x-32,226,z,30),(x-9,117,z,19),(x-12,64,z,18),(x-1,28,z,17)],11)
  for rear in [False,True]:
   px=x if not rear else -252-side*26
   if rear:
    raised=side==1 and pose=='mark'
    add((-206,315,z),(68,110,49),22,-.3)
    sweep([(-213,328,z,53),(-172,224 if not raised else 302,z if not raised else 153,39),(px,121 if not raised else 284,z if not raised else 189,22),(px-2,33 if not raised else 212,z if not raised else 195,17)],12)
   py=220 if rear and raised else 26
   pz=195 if rear and raised else z
   add((px+13,py,pz),(34,21,24),8)
   for t in [-1,0,1]:add((px+39-4*abs(t),py-8,pz+13*t),(15,12,9),3)
 # Tail drawn along a curled spine
 tail=[(-264,403,0,25),(-332,463,-5,21),(-371,540,3,17),(-357,612,22,17),(-294,652,27,16),(-236,631,38,14),(-217,590,41,10),(-224,569,40,4)]
 from scipy.interpolate import CubicSpline
 sweep(CubicSpline(range(len(tail)),tail)(np.linspace(0,7,50)),4)
 cx,cy,tilt=(334,155,-.98) if sniff else (292,568,-.085)
 def pt(x,y,z):return (cx+x*cos(tilt)-y*sin(tilt),cy+y*cos(tilt)+x*sin(tilt),z)
 add((250,262 if sniff else 457,0),(160,80,76),26,-.96 if sniff else 1.06)
 add(pt(-48,-35,0),(88,93,77),23,tilt)
 add(pt(0,8,0),(103,94,84),19,tilt)
 for s in [-1,1]:
  add(pt(21,-12,s*45),(66,56,41),12,tilt)
  add(pt(60,40,s*42),(40,19,24),12,tilt)
 add(pt(98,-14,0),(78,39,46),14,tilt)
 add(pt(108,-50,0),(71,24,38),8,tilt)
 add(pt(151,-21,0),(36,29,39),8,tilt)
 for s in [-1,1]:
  add(pt(73,18,s*54),(22,15,18),5,tilt,True)
 for s in [-1,1]:
  for i in range(30):
   u=i/29
   height=56+133*u-(100*max(0,u-.51)*2 if s<0 else 0)
   pos=pt(-28-30*u+13*sin(u*3)+ (64*max(0,u-.51)*2 if s<0 else 0),height,s*(49+36*u))
   add(pos,(33-25*u,24-17*u,39-32*u),5,tilt)
  add(pt(1,122,s*68),(15,46,20),5,tilt-.20,True)
 v,f,n,_=marching_cubes(gaussian_filter(field,.67),0,spacing=(step,)*3,gradient_direction='descent')
 v+=base
 with open('chintu3-'+pose+'.bin','wb') as file:
  for a,typ in [([len(v),len(f)],'u4'),(v/1000,'f4'),(-n,'f4'),(f,'u4')]:np.asarray(a,dtype=typ).tofile(file)
 print(pose,len(v),flush=True)
for key in ('stand','sniff','mark'):sculpt(key)
