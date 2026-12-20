"""Delivery checks and reference contact sheet."""
from pathlib import Path
import os, cv2 as cv, numpy as np, subprocess, json
from PIL import Image, ImageDraw, ImageFont
os.chdir(Path(__file__).resolve().parent)
cv.setNumThreads(1)
video='Railway-15s.mp4'
data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,duration,nb_frames,width,height,avg_frame_rate:format=duration','-of','json',video]))
print(data,flush=True)
assert any(s['codec_type']=='audio' for s in data['streams'])
assert abs(float(data['format']['duration'])-15)<.03
cap=cv.VideoCapture(video)
i=0;thumbs=[];prev=None;changes=[];sample={}
while True:
 ok,frame=cap.read()
 if not ok:break
 gray=cv.resize(cv.cvtColor(frame,cv.COLOR_BGR2GRAY),(90,160),interpolation=cv.INTER_AREA)
 if prev is not None:changes.append(float(cv.absdiff(prev,gray).mean()))
 prev=gray
 if i%15==7:thumbs.append(cv.resize(frame,(126,224),interpolation=cv.INTER_AREA))
 if i in (12,73,114,181,222,306,392):sample[i]=Image.fromarray(cv.cvtColor(frame,cv.COLOR_BGR2RGB))
 i+=1
print('decoded',i,'consecutive duplicate frames',sum(x<.04 for x in changes),flush=True)
assert i==450
assert not any(sum(changes[n:n+5])<.4 for n in range(440))
cv.imwrite('timeline.jpg',np.vstack([np.hstack(thumbs[n:n+6]) for n in range(0,30,6)]))
sample[12].save('poster.jpg',quality=94)
source=Path.home()/'Downloads'/'Video-2625.mp4'
ref=cv.VideoCapture(str(source))
out=Image.new('RGB',(1730,1245),'#111b26');draw=ImageDraw.Draw(out)
def text(x,y,st,size,c='#f8f4e9'):
 draw.text((x,y),st,font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',size),fill=c)
text(44,23,'Railway pilot   /   Camera comparison',38)
text(1310,41,'15 SECONDS     /     30 FPS',23,'#ffba5b')
for j,(title,tm,idx) in enumerate([('Trackside approach',.36,12),('Into the cab',2.04,73),('Speedometer',3.00,114),('Driver nods off',5.85,181),('Coach pass',7.18,222),('Wheel detail',9.67,306)]):
 x=44+552*(j%3);y=101+563*(j//3)
 text(x,y,title,27)
 ref.set(cv.CAP_PROP_POS_MSEC,tm*1000);ok,img=ref.read();assert ok
 for k,(st,im) in enumerate([(f'REFERENCE   {tm:.2f} s',Image.fromarray(cv.cvtColor(img,cv.COLOR_BGR2RGB))),(f'PILOT   {idx/30:.2f} s',sample[idx])]):
  text(x+264*k,y+45,st,19,'#ffba5b' if k else '#aec6d4')
  out.paste(im.resize((252,448),Image.Resampling.LANCZOS),(x+264*k,y+83))
out.save('comparison.jpg',quality=94)
out.resize((865,623)).save('check.jpg',quality=92)

