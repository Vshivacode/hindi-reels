"""Assemble the nine shots, preserving cuts and interpolating only within a shot."""
import cv2 as cv, numpy as np, subprocess,sys,math,os
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
from dial import speedometer
from functools import lru_cache
os.chdir(Path(__file__).resolve().parent)
cv.setNumThreads(2)
W,H=540,960
shots=[('fly',40,21),('awake',44,19),('dial',45,45),('sleep',69,32),('glide',43,22),('hand',41,17),('wheel',52,26),('slump',41,18),('vcd',75,28)]
assert sum(k for _,k,_ in shots)==450
captions=[(0,19,'Socho...'),(19,49,'Train ki kamaan'),(49,81,'tumhare haath mein hai.'),(84,100,'Raftaar'),(100,126,'110 km/h'),(130,153,'Aur achanak...'),(153,175,'tumhari aankh'),(175,196,'lag gayi.'),(199,237,'Train daud rahi hai.'),(242,279,'Haath bhi nahi hila.'),(285,305,'Ab brake'),(305,332,'kaun lagayega?'),(335,374,'Yahin kaam aata hai'),(379,444,'Vigilance Control Device')]
@lru_cache(None)
def title(line):
 size=44 if line=='110 km/h' else 32
 font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size*2)
 image=Image.new('RGBA',(W*2,160))
 draw=ImageDraw.Draw(image)
 draw.text((W,85),line,font=font,anchor='mm',fill=('#ffcf55' if line in ['110 km/h','Vigilance Control Device','kaun lagayega?'] else 'white'),stroke_width=6,stroke_fill='#0c1119')
 return np.asarray(image.resize((W,80),Image.Resampling.LANCZOS))[:,:,[2,1,0,3]]
def caption(im,f):
 for a,z,st in captions:
  if a<=f<z:
   mat=title(st);y=(143 if f>=379 else 704)+int(9*max(0,1-(f-a)/3)**2)
   alpha=mat[:,:,3:].astype(np.float32)/255
   im[y:y+80]=im[y:y+80]*(1-alpha)+alpha*mat[:,:,:3];break
def interpolate(frames,n,key):
 h,w=frames[0].shape[:2]
 grid=np.stack(np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)),axis=-1)
 flow=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_FAST)
 last=-1
 for j in range(n):
  u=(len(frames)-1)*j/(n-1);i=min(int(u),len(frames)-2);t=u-i
  a,b=frames[i:i+2]
  if t<.035 or t>.965:
   yield a if t<.5 else b;continue
  if i!=last:
   aa=cv.cvtColor(a,cv.COLOR_BGR2GRAY);bb=cv.cvtColor(b,cv.COLOR_BGR2GRAY)
   forward=flow.calc(aa,bb,None);backward=flow.calc(bb,aa,None)
   if key=='glide':
    for first,second,field in [(aa,bb,forward),(bb,aa,backward)]:
     pts=cv.goodFeaturesToTrack(first,160,.005,6)
     if pts is None or len(pts)<9:continue
     tracked,status,_=cv.calcOpticalFlowPyrLK(first,second,pts,None,winSize=(29,29))
     valid=status.ravel()>0
     if valid.sum()<9:continue
     H,mask=cv.findHomography(pts[valid],tracked[valid],cv.RANSAC,3.0)
     if H is not None and mask.sum()>10:
      flow2=cv.perspectiveTransform(grid,H)-grid
      if np.max(abs(flow2))<105:field[:]=flow2
   last=i
  l=cv.remap(a,grid-forward*t,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
  r=cv.remap(b,grid-backward*(1-t),None,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
  yield cv.addWeighted(l,1-t,r,t,0)
def blur(im,width):
 if width<2:return im
 return cv.blur(im,(width,1))
def shot(name,n,count,f0):
 target=Path('clips')/(name+'.mp4')
 target.parent.mkdir(exist_ok=True)
 if name!='dial':
  files=[Path('frames')/f'{name}{i:03}.png' for i in range(count)]
  if not all(f.exists() for f in files):raise RuntimeError(name+' still rendering')
  images=[cv.imread(str(f)) for f in files]
  frames=interpolate(images,n,name)
 else:frames=(speedometer(j/(n-1)) for j in range(n))
 proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','540x960','-r','30','-i','-','-vf','scale=720:1280:flags=lanczos,format=yuv420p','-threads','2','-c:v','libx264','-preset','veryfast','-crf','16','-g','30',str(target)],stdin=subprocess.PIPE)
 for j,im in enumerate(frames):
  t=j/(n-1);h,w=im.shape[:2]
  # Accelerating push and short directional blur on whip cuts.
  head=max(0,1-j/4)**2;tail=max(0,1-(n-1-j)/4)**2
  enter=name in ('awake','dial','glide','wheel','vcd');leave=name in ('fly','awake','sleep','hand','slump')
  whip=(head*enter-tail*leave)
  bump=1.7 if name in ('wheel','glide','fly') else .82
  scale=1.027+.073*abs(whip)+.015*t
  dx=math.sin(j*1.25)*bump+whip*17
  dy=math.sin(j*1.497)*bump
  M=cv.getRotationMatrix2D((w/2,h/2),.34*math.sin(t*5)+whip*1.6,W/w*scale)
  M[:,2]+=[(W-w)/2+dx,(H-h)/2+dy]
  im=cv.warpAffine(im,M,(W,H),flags=cv.INTER_CUBIC,borderMode=cv.BORDER_REFLECT_101)
  if name=='fly':im[650:]=cv.blur(im[650:],(3,5))
  if name=='glide':im=blur(im,7)
  if name=='wheel':im[int(H*.82):]=blur(im[int(H*.82):],16)
  if name=='vcd':
   hot=cv.threshold(cv.cvtColor(im,cv.COLOR_BGR2GRAY),203,255,cv.THRESH_TOZERO)[1]
   bloom=cv.resize(cv.GaussianBlur(cv.resize(hot,(W//5,H//5)),(0,0),5),(W,H))
   im=cv.add(im,cv.merge((bloom//12,bloom//4,bloom//2)))
  im=blur(im,int(abs(whip)*39))
  im=cv.convertScaleAbs(im,alpha=1.055,beta=-5)
  caption(im,j+f0)
  if j==n//2:cv.imwrite('clips/'+name+'.jpg',im)
  proc.stdin.write(im.tobytes())
 proc.stdin.close()
 if proc.wait():raise RuntimeError(name)
 print('Done',name,flush=True)
def join():
 Path('cuts.txt').write_text(''.join("file 'clips/"+key+".mp4'\n" for key,_,_ in shots))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','cuts.txt','-i','audio/mix.wav','-c:v','copy','-bsf:v','setts=pts=round(PTS/512)*512:dts=round(DTS/512)*512:duration=512','-c:a','aac','-b:a','192k','-t','15','-movflags','+faststart','Railway-15s.mp4'],check=True)
if __name__=='__main__':
 start=0
 for k,n,count in shots:
  if len(sys.argv)==1 or k in sys.argv:shot(k,n,count,start)
  start+=n
 if len(sys.argv)==1 or 'join' in sys.argv:join()
