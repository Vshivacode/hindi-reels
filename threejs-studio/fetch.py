import requests,concurrent.futures as cf,hashlib
from pathlib import Path
def get(a):
 try:
  meta=requests.get('https://api.polyhaven.com/files/'+a,timeout=12).json()
  for k in ['Diffuse','nor_gl','arm']:
   f=meta[k]['1k']['jpg'];p=Path('assets/'+a+k+'.jpg')
   if p.exists():continue
   r=requests.get(f['url'],timeout=25);r.raise_for_status();assert hashlib.md5(r.content).hexdigest()==f['md5'];p.write_bytes(r.content)
  print(a,'ok')
 except Exception as e: print(a,e)
with cf.ThreadPoolExecutor(5) as pool:list(pool.map(get,'blue_plaster_weathered clay_plaster brick_wall_001 cobblestone_floor_03 oak_wood_planks red_plaster_weathered'.split()))
