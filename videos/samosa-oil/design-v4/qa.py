from PIL import Image
import os
from pathlib import Path
ids='raju sunil imran worker_a worker_b supervisor bus_driver bus_conductor sheela chintu'.split()
for typ in ['cast','board']:
 cast=typ=='cast';w,h,cols=(200,222,5) if cast else (124,220,9)
 a=Image.new('RGB',(w*cols,h*(2 if cast else 3)))
 for i,k in enumerate(ids if cast else ['s_'+str(j) for j in range(1,28)]):
  p=Path('stills/'+k+'.png')
  if p.exists():a.paste(Image.open(p).resize((w,h)),(i%cols*w,i//cols*h))
 a.save(os.environ['TEMP']+'/'+typ+'.jpg',quality=92)
