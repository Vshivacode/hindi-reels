import cv2,numpy as np,os
v=cv2.VideoCapture(os.path.expanduser('~/Downloads/Video-51789.mp4'));fps=v.get(5);duration=v.get(7)/fps
times=np.r_[np.arange(0,6,.25),np.linspace(6,duration-.2,24)]
a=[];idx=0
for t in times:
 while idx<round(t*fps):v.grab();idx+=1
 ok,f=v.read();idx+=1
 if ok:a.append(cv2.putText(cv2.resize(f,(142,252)),str(round(t,2)),(2,18),0,.54,(0,255,255),2))
for i in (0,24):cv2.imwrite(os.environ['TEMP']+'/inspo'+str(i)+'.jpg',np.vstack([np.hstack(a[j:j+8]) for j in range(i,i+24,8)]))
