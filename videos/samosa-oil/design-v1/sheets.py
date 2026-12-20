from pathlib import Path
from PIL import Image, ImageDraw,ImageFont,ImageOps
import numpy as np
D=Path(__file__).resolve().parent
pages=[
('01-cast','Meet the cast','CHARACTER STUDIES',[
('chintu','Chintu Bhai','The neighbourhood critic','Red collar and a curled tail'),
('sunil','Sunil','The hungry friend','Gully 11 tee and denim'),
('raju','Raju','The halwai','White cap and checked gamcha'),
('imran','Imran','Used oil collector','Navy checks and a staff ID'),
('sheela','Sheela','Stall assistant','Green and gold with a red bindi'),
('worker_a','Deepak','Plant operator','Navy overalls and a yellow helmet'),
('supervisor','Prakash','Quality lead','White coat and inspection glasses'),
('bus_driver','Mohan','City bus driver','Khaki uniform and depot cap')]),
('02-street','A samosa hits the street','THE STALL  /  DAY TO DUSK',[
('stall','Sadar Bazaar','Sunil stops at Raju’s cart.'),
('plate','The slip','A hot samosa tips off the steel plate.'),
('sniff','Chintu investigates','He sniffs the crust and walks away.'),
('wheel','His verdict','Chintu lifts a leg by the cart wheel.'),
('nightPickup','Cash for old oil?','At dusk, Imran pays Raju for the oil.'),
('nightLoad','Follow the blue can','UCO 07 leaves in the collection van.')]),
('03-factory','From used oil to fuel','THE PLANT  /  INTAKE TO TRANSIT',[
('receipt','Intake','Deepak receives the same blue can.'),
('filter','Filtration','The mesh catches the burnt crumbs.'),
('reactor','Inside the plant','The cleaned oil goes to the reactor.'),
('settle','Two layers','Biodiesel sits above the glycerin layer.'),
('sample','Quality check','Prakash compares the samples.'),
('road','Back on the road','A diesel blend powers the city bus.')])]
def font(f,size):return ImageFont.truetype('C:/Windows/Fonts/'+f+'.ttf',size)
def txt(x,y,s,size,color,f='segoeui',anchor='lt'):dr.text((x,y),s,fill=color,font=font(f,size),anchor=anchor)
ink='#202321';red='#b53221';teal='#046561';muted='#5c5851'
for page,(slug,title,tag,items) in enumerate(pages):
 cast=not page; accent=teal if page==2 else red
 cols=4 if cast else 3; w,h=(504,554) if cast else (576,768)
 gap=24;pad=60;bar=148 if cast else 119
 W=2*pad+cols*w+(cols-1)*gap;H=211+2*(h+bar)+gap+56
 out=Image.new('RGB',(W,H),'#f6f1e6');dr=ImageDraw.Draw(out)
 dr.rounded_rectangle((pad,35,pad+209,79),4,fill=ink)
 txt(pad+12,46,'PURA',29,'#fff3dc','ARIALNB')
 dr.rounded_rectangle((pad+89,35,pad+209,79),3,fill=red)
 txt(pad+101,46,'SCENE',29,'#fff3dc','ARIALNB')
 txt(pad+244,45,'SAMOSA  /  BIODIESEL      +      3D DESIGN     01',25,muted,'segoeuib')
 txt(W-pad,45,'0'+str(page+1)+'   /   03',27,accent,'arialbd','rt')
 txt(pad,107,title,76,ink,'segoeuib')
 txt(W-pad,142,tag,25,accent,'segoeuib','rt')
 for i,row in enumerate(items):
  x=pad+(i%cols)*(w+gap);y=211+(i//cols)*(h+bar+gap)
  p=Image.open(D/'stills'/(row[0]+'.png')).convert('RGBA')
  p=p.resize((w,h),Image.Resampling.LANCZOS)
  if cast:
   colors=['#ecc46f','#b8d1cc','#dcb49c','#e8d2aa','#e6c699','#b3c7ca','#d4cbbf','#bfcaba']
   color=np.array(Image.new('RGB',(1,1),colors[i]))[0,0].astype(float)
   yy,xx=np.mgrid[:h,:w]
   glow=np.exp(-((xx/w-.48)**2+(yy/h-.35)**2)*5)[:,:,None]
   back=Image.fromarray(np.clip(color*(.9+.145*glow)+12*glow,0,255).astype('uint8'))
   if not i:ImageDraw.Draw(back).ellipse((66,h-87,w-58,h-41),fill='#c69d52')
   back.paste(p,(0,0),p);p=back
  out.paste(p,(x,y))
  dr.rectangle((x,y+h,x+w-1,y+h+bar-1),fill='#fffdf7')
  dr.rectangle((x,y+h,x+8,y+h+bar-1),fill=accent)
  txt(x+24,y+h+22,row[1],39 if cast else 37,ink,'segoeuib')
  txt(x+23,y+h+75,row[2],26,accent if cast else muted,'segoeuib' if cast else 'segoeui')
  if cast:txt(x+23,y+h+111,row[3],23,muted)
  txt(x+w-18,y+h+27,str((6 if page==2 else 0)+i+1).zfill(2),24,muted,'arialbd','rt')
 out.save(D/(slug+'.png'))
 out.thumbnail((920,1080),Image.Resampling.LANCZOS);out.save(D/(slug+'-preview.jpg'),quality=92)
