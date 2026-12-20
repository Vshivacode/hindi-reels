from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
out=Path('sheets')
old=Path('../renders')
ink='#fff1d7';gold='#ffbf6f';green='#9bdbc1'
def label(d,x,y,s,size,color=ink,bold=True):
 font=ImageFont.truetype('C:/Windows/Fonts/'+('arialbd' if bold else 'arial')+'.ttf',size)
 d.text((x,y),s,fill=color,font=font,anchor='lm')
def paste(im,f,x,y,w):
 a=Image.open(f).convert('RGB');assert a.width*16==9*a.height
 im.paste(a.resize((w,w*16//9),Image.Resampling.LANCZOS),(x,y))
sets=[
 ('Bazaar   /   Street life',[(4,'4',43.9,61651,'At the carts','Vendors turn toward customers as shoppers cross the lane.'),(0,'0-6.4',35,62708,'Arrival','Compare the layered balconies, leaves and depth cues.')]),
 ('Characters   /   At the counter',[(1,'1',.2,61651,'The jeweller','He lifts the handset and turns it toward the light.'),(3,'3',26,61651,'Pintu','He leans forward and raises his hand to ask the price.')]),
 ('Staging   /   Beyond the counter',[(2,'2',65,62708,'The reply','The jeweller looks up and brings his free hand forward.'),(4,'4-5.9',98,61651,'The lane','Different people enter the frame while the exchange continues.')])]
for i,(title,rows) in enumerate(sets):
 im=Image.new('RGB',(1392,1920),'#191816');d=ImageDraw.Draw(im)
 label(d,32,45,title,40);label(d,1071,45,'SARRAFA    /    0'+str(i+1)+'    OF    03',20,gold)
 for j,s in enumerate(['THREE.JS   /   V1','THREE.JS   /   V2','REFERENCE   /   STYLE']):
  label(d,32+j*448,111,s,22,[ink,green,gold][j])
 for row,(v,t,sec,ref,cap,note) in enumerate(rows):
  y=145+row*865
  for j,f in enumerate([old/f'{v}.png',Path(f'renders/v2_{t}.png'),Path(f'../work/ref-{sec}.png')]):
   x=32+448*j;paste(im,f,x,y,432);d.rectangle((x,y+768,x+431,y+771),fill=[ink,green,gold][j])
  label(d,32,y+808,cap,24);label(d,277,y+808,note,19,ink,False)
  label(d,1050,y+808,f'{ref}    /    {int(sec//60):02}:{sec%60:04.1f}',23,gold)
 label(d,32,1877,'Reference frames show lighting, scale and staging in different locations. All columns preserve the full vertical frame.',22,'#dac5a9',False)
 im.save(out/f'comparison-{i+1}.jpg',quality=96,subsampling=0)
im=Image.new('RGB',(1200,2428),'#151b1a');d=ImageDraw.Draw(im)
label(d,30,51,'Sarrafa    /    Acting study',40);label(d,838,52,'THREE.JS  V2   /   STILLS',22,gold)
rows=[('01     Inspection',[('1-0.3','0.30   /   Hold'),('1','2.82   /   Inspect'),('1-5.3','5.30   /   Look up')]),('02     Asking the price',[('3-1.8','1.80   /   Wait'),('3','3.75   /   Ask'),('3-5.9','5.90   /   Listen')]),('03     Market activity',[('4','1.14   /   Arrive'),('4-3.4','3.40   /   Cross'),('4-5.9','5.90   /   Pass')])]
for j,(name,items) in enumerate(rows):
 y=150+j*764;label(d,30,y-26,name,24,gold)
 for k,(f,txt) in enumerate(items):
  x=30+k*383;paste(im,'renders/v2_'+f+'.png',x,y,378);label(d,x,y+699,txt,22,green)
im.save(out/'motion.jpg',quality=95,subsampling=0)
(out/'index.html').write_text('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sarrafa V2 | Stills</title><style>body{background:#110f0d;margin:2%}img{display:block;width:100%;max-width:1392px;margin:20px auto}</style>'+''.join(f'<a href="{f}.jpg"><img src="{f}.jpg"></a>' for f in ['comparison-1','comparison-2','comparison-3','motion']),encoding='utf8')
im=Image.new('RGB',(1370,510))
for i in range(3):im.paste(Image.open(out/f'comparison-{i+1}.jpg').resize((370,510)),(370*i,0))
im.paste(Image.open(out/'motion.jpg').resize((252,510)),(1110,0));im.save('work/sheet-test.jpg',quality=94)
