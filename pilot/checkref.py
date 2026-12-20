import cv2 as cv,numpy as np
from pathlib import Path
cv.setNumThreads(1)
cap=cv.VideoCapture(str(Path.home()/'Downloads'/'Video-2625.mp4'))
a=[]
for t in [0,1.8,3.4,5.83,7.55,8.65,9.92,11.8,13.4,14.7]:
 cap.set(cv.CAP_PROP_POS_MSEC,1000*t);ok,x=cap.read()
 a.append(cv.resize(x,(135,240)))
cv.imwrite('pilot/refcheck.jpg',np.vstack([np.hstack(a[:5]),np.hstack(a[5:])]))
