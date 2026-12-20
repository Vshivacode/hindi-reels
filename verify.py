"""Validate local stills, editable files and offline gallery links."""
from html.parser import HTMLParser
from pathlib import Path
import sys
from PIL import Image
root=Path(__file__).resolve().parent
size=int(sys.argv[1]) if len(sys.argv)>1 else 80
class Links(HTMLParser):
    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key in ('src','href'):
                if value.startswith('#'):
                    assert f'id="{value[1:]}"' in html,value
                else:
                    assert (root/value).is_file(),value
html=(root/'index.html').read_text(encoding='utf-8-sig')
Links().feed(html)
for name in ['aarav','vikram','platform','track']:
    png=root/'renders'/f'{name}.png'
    blend=png.with_suffix('.blend')
    assert blend.stat().st_size>100000,blend
    with Image.open(png) as im:
        assert im.size==(size*9,size*16),(name,im.size)
        im.verify()
    print(name, 'OK')
for name in ['characters','railway','details','faces','evolution']:
    with Image.open(root/'sheets'/f'{name}.png') as im:
        assert im.width>=1400
        im.verify()
print('Five sheets and gallery links OK')
