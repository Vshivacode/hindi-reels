"""Procedural locomotive speedometer, calibrated from 0 to 160 km/h."""
import cv2 as cv,numpy as np, math
from math import cos,sin,pi
from PIL import Image,ImageFont,ImageDraw
cv.setNumThreads(2)
def c(hex):return tuple(bytes.fromhex(hex)[::-1])
def polar(r,a):return (round(480+cos(a)*r),round(480+sin(a)*r))
def angle(speed):return math.radians(137+speed*266/160)
def dial():
 y,x=np.indices((960,960),dtype='float32');r=np.hypot(x-480,y-480)
 a=np.arctan2(y-480,x-480)
 out=np.zeros((960,960,3),np.float32)
 for rad,hex,fac in [(990,'172129',1),(428,'0a1216',1),(415,'66737a',1+.43*np.sin(a*3)+.24*np.sin(a*8)),(394,'0c1419',1),(383,'7d8585',.65+.3*np.cos(a*5)),(374,'0b121a',.84+.27*np.sin(a*2)),(351,'1e2730',1.13-.3*r/351)]:
  m=r<rad;out[m]=np.asarray(c(hex))*np.broadcast_to(fac,r.shape)[m,None]
 out=np.clip(out+np.random.default_rng(17).normal(0,2,(960,960,1)),0,255).astype('uint8')
 for i in range(81):
  a=angle(i*2);major=i%5==0
  cv.line(out,polar(339,a),polar(300 if major else 323,a),c('fc6646' if i>=65 else 'edf4ee'),8 if major else 3,cv.LINE_AA)
 cv.ellipse(out,(480,480),(353,353),0,353,403,c('eb543d'),10,cv.LINE_AA)
 for deg in [45,135,225,315]:
  xy=polar(419,math.radians(deg));cv.circle(out,xy,12,c('222931'),-1,cv.LINE_AA);cv.circle(out,xy,8,c('99a1a5'),-1,cv.LINE_AA)
  cv.line(out,(xy[0]-5,xy[1]+4),(xy[0]+5,xy[1]-4),c('383535'),2,cv.LINE_AA)
 im=Image.fromarray(out);d=ImageDraw.Draw(im)
 def label(txt,pos,size,col='f3f4e9'):
  d.text(pos,txt,font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size),fill=c(col),anchor='mm')
 for i in range(0,161,20):label(str(i),polar(249,angle(i)),54)
 label('km/h',(480,600),35,'bccbd2');label('SPEED',(480,355),21,'91a4b0')
 d.rounded_rectangle((373,662,587,742),radius=12,fill=c('101b20'),outline=c('465964'),width=4)
 return np.array(im)
def speedometer(t,w=540,h=960):
 if not hasattr(speedometer,'base'):speedometer.base=dial()
 img=speedometer.base.copy()
 u=min(1,t/.39);v=96+14*(1-(1-u)**2)+1.8*sin(pi*u)*sin(2*pi*u)+.24*sin(24*t)
 a=angle(v)
 points=np.array([polar(99,a+pi-.136),polar(322,a),polar(99,a+pi+.136)],np.int32)
 cv.fillConvexPoly(img,points+[7,8],c('0a1119'),cv.LINE_AA)
 cv.fillConvexPoly(img,points,c('ff583d'),cv.LINE_AA)
 cv.line(img,polar(34,a),polar(314,a),c('ffb068'),4,cv.LINE_AA)
 for rad,col in [(51,'070c0f'),(43,'bec4c0'),(37,'434c55'),(31,'18232b')]:cv.circle(img,(480,480),rad,c(col),-1,cv.LINE_AA)
 text=str(round(v));sz=cv.getTextSize(text,cv.FONT_HERSHEY_DUPLEX,2,4)[0]
 cv.putText(img,text,(480-sz[0]//2,724),cv.FONT_HERSHEY_DUPLEX,2,c('ffc151'),4,cv.LINE_AA)
 y,x=np.ogrid[:960,:960]
 band=(y+x*.52-(170+435*t))
 highlight=(.095*np.exp(-(band/181)**2)+.06*np.exp(-((band+134)/18)**2))*((x-480)**2+(y-480)**2<372**2)
 img=cv.add(img,np.uint8(highlight[:,:,None]*[252,219,190]))
 q=1-(1-t)**3;scale=.59+.274*q;rotation=-.235+.255*q
 center=(480+138*q,480-74*q)
 m=cv.getRotationMatrix2D(center,rotation*57.3,scale)
 m[:,2]+=[w/2-center[0]+48*(1-q),h*.435-center[1]+64*(1-q)]
 return cv.warpAffine(img,m,(w,h),flags=cv.INTER_CUBIC,borderMode=cv.BORDER_CONSTANT,borderValue=c('172129'))

