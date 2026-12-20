import cv2,numpy as np,os
v=cv2.VideoCapture('../phone-gold/output/phone-gold.mp4');fps=v.get(5);a=[]
for i in range(int(v.get(7))):
 if not v.grab():break
 if i%round(fps)==0:
  ok,f=v.retrieve()
  a.append(cv2.putText(cv2.resize(f,(116,206)),str(round(i/fps)),(3,17),0,.5,(50,255,255),2))
while len(a)%10:a.append(a[-1])
cv2.imwrite(os.environ['TEMP']+'/published.jpg',np.vstack([np.hstack(a[j:j+10]) for j in range(0,len(a),10)]))
