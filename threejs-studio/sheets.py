from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
out=Path('sheets')
old=Path('../phone_gold/v4/renders')
ink='#fff1d7';gold='#ffbf6f';green='#9bdbc1'
def label(d,x,y,s,size,color=ink,bold=True):
 font=ImageFont.truetype('C:/Windows/Fonts/'+('arialbd' if bold else 'arial')+'.ttf',size)
 d.text((x,y),s,fill=color,font=font,anchor='lm')
def paste(im,f,x,y,w):
 a=Image.open(f).convert('RGB');assert a.width*16==9*a.height
 im.paste(a.resize((w,w*16//9),Image.Resampling.LANCZOS),(x,y))
for i,(title,rows) in enumerate([
 ('Market & shopfront',[(1,4,35,62708,'Street depth','Balconies, carts and paving establish the shop’s position.'),(1,0,43.9,61651,'Shop entrance','Compare light on the street with the shaded counter.')]),
 ('Character close-ups',[(3,1,.2,61651,'The jeweller','Inspect the phone grip, facial detail and fabric folds.'),(11,3,26,61651,'The customer','Compare the pose and light against a busy background.')]),
 ('Space & staging',[(3,2,65,62708,'Inside the shop','The foreground counter separates the viewer from the shelves.'),(1,4,98,61651,'Street activity','The reference has a crowd. The prototype has two posed figures.')])
]):
 im=Image.new('RGB',(1392,1920),'#191816');d=ImageDraw.Draw(im)
 label(d,32,45,title,42);label(d,1071,45,'SARRAFA    /    0'+str(i+1)+'    OF    03',20,gold)
 for j,s in enumerate(['BLENDER   /   V4','THREE.JS   /   V1','REFERENCE   /   STYLE']):
  label(d,32+j*448,111,s,22,[ink,green,gold][j])
 for row,(v,t,sec,ref,cap,note) in enumerate(rows):
  y=145+row*865
  for j,f in enumerate([old/f'{v:02}.png',Path(f'renders/{t}.png'),Path(f'work/ref-{sec}.png')]):
   x=32+448*j;paste(im,f,x,y,432);d.rectangle((x,y+768,x+431,y+771),fill=[ink,green,gold][j])
  label(d,32,y+808,cap,24);label(d,277,y+808,note,19,ink,False)
  label(d,1050,y+808,f'{ref}    /    {int(sec//60):02}:{sec%60:04.1f}',23,gold)
 label(d,32,1877,'Reference frames show lighting, scale and staging in different locations. All columns preserve the full vertical frame.',22,'#dac5a9',False)
 im.save(out/f'comparison-{i+1}.jpg',quality=96,subsampling=0)
im=Image.new('RGB',(1880,796),'#1f1915');d=ImageDraw.Draw(im)
label(d,24,48,'Sarrafa Bazaar    /    Three.js V1',34);label(d,1520,48,'FIVE CAMERA VIEWS',22,gold)
for j,(n,title) in enumerate([(4,'The lane'),(0,'Arrival'),(2,'The counter'),(1,'Inspection'),(3,'The question')]):
 x=16+j*372;paste(im,f'renders/{n}.png',x,92,360);label(d,x,760,title,24,gold)
im.save(out/'views.jpg',quality=96,subsampling=0)
(out/'index.html').write_text('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sarrafa | Three.js V1 comparisons</title><style>body{background:#110f0d;margin:2%}img{display:block;width:100%;max-width:1392px;margin:20px auto}</style>'+''.join(f'<a href="{f}.jpg"><img src="{f}.jpg"></a>' for f in ['views','comparison-1','comparison-2','comparison-3']),encoding='utf8')
im=Image.new('RGB',(1110,510))
for i in range(3):im.paste(Image.open(out/f'comparison-{i+1}.jpg').resize((370,510)),(370*i,0))
im.save('work/sheet-test.jpg',quality=93)
