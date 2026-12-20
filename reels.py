"""Create an independent reel. Only the engine and Three.js are copied."""
import argparse,json,re,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def create(slug,base):
 if not re.fullmatch('[a-z0-9][a-z0-9-]{0,59}',slug):raise ValueError('Use lowercase letters, numbers and hyphens')
 dest=base/slug
 dest.mkdir(parents=True,exist_ok=False)
 for name in ['models','assets','voices','work','output']:(dest/name).mkdir()
 for f in (ROOT/'engine').iterdir():
  if f.is_file():shutil.copy2(f,dest/f.name)
 lib=ROOT/'threejs-studio/node_modules/three'
 if lib.is_dir():shutil.copytree(lib,dest/'node_modules/three')
 else:print('Run npm ci inside the new folder')
 data=dict(title=slug,safe=[56,180,584,934],draft=True,
  scenes={'first':dict(background='#232633',models=[])},
  lenses={'start':[[0,1.5,3],[0,1.4,0],49,.21,.86]},
  beats={'opening':dict(scene='first',cuts=[[0,'start']],captions=['अपनी कहानी यहाँ लिखें'],headline='',protect=[])})
 (dest/'project.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),'utf8')
 print(dest)
 return dest
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('action',choices=['new']);p.add_argument('slug')
 create(p.parse_args().slug,ROOT/'videos')
