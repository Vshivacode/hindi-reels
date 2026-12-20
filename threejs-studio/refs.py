import cv2,numpy as np
from pathlib import Path
for n,ts in [('61651',[.2,26,43.9,62.8,98]),('62708',[21,35,65,79])]:
 v=cv2.VideoCapture(str(Path.home()/f'Downloads/Video-{n}.mp4'))
 for t in ts:
  v.set(1,round(t*v.get(5)));ok,f=v.read();assert ok
  cv2.imwrite(f'work/ref-{t}.png',f)
 v.release()
