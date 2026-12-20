"""Local Hindi typesetting for the shop signs and shot notes."""
import sys
from pathlib import Path
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'work/libs'))
import freetype,uharfbuzz as hb
from PIL import Image,ImageDraw,ImageFont
facepath='C:/Windows/Fonts/Nirmala.ttc'
data=Path(facepath).read_bytes()
def hindi(s,size,color='#fff2cb'):
 face=freetype.Face(facepath,index=1);face.set_pixel_sizes(0,size)
 font=hb.Font(hb.Face(data,1));font.scale=(size*64,size*64)
 buf=hb.Buffer();buf.add_str(s);buf.guess_segment_properties();hb.shape(font,buf)
 im=Image.new('L',(size*(len(s)+3),size*3));x=size
 for info,pos in zip(buf.glyph_infos,buf.glyph_positions):
  face.load_glyph(info.codepoint,freetype.FT_LOAD_RENDER)
  g=face.glyph;b=g.bitmap
  if b.width and b.rows:
   mask=Image.frombytes('L',(b.width,b.rows),bytes(b.buffer))
   xy=(round(x+pos.x_offset/64+g.bitmap_left),round(size*1.7-g.bitmap_top-pos.y_offset/64))
   im.paste(255,xy,mask)
  x+=pos.x_advance/64
 im=im.crop(im.getbbox());res=Image.new('RGB',im.size,color);res.putalpha(im);return res
def center(im,st,y,sz,col,w):
 t=hindi(st,sz,col)
 if t.width>w:t=t.resize((w,int(w*t.height/t.width)),Image.Resampling.LANCZOS)
 im.paste(t,((im.width-t.width)//2,int(y-t.height/2)),t)
def sign(key,st,en,bg):
 im=Image.new('RGB',(1800,480),bg);d=ImageDraw.Draw(im)
 for i in (12,26):d.rounded_rectangle((i,i,1799-i,479-i),24,outline='#e7b656',width=4)
 center(im,st,190,190,'#ffe199',1490)
 d.text((900,377),en,font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',56),anchor='mm',fill='#fff4db')
 for x in [105,1695]:
  d.polygon([(x,130),(x+36,202),(x,274),(x-36,202)],fill='#f2bf67')
 im.save(root/'art'/(key+'.png'))
if __name__=='__main__':
 sign('sonar','श्री लक्ष्मी ज्वेलर्स','S H R E E   L A X M I   J E W E L L E R S','#731f29')
 sign('chai','शंकर चाय भंडार','CHAI   •   SAMOSA   •   LASSI','#145c53')
 sign('repair','मोबाइल रिपेयर','RECHARGE   •   ACCESSORIES','#19416a')
 sign('plant','ई-कचरा पुनर्चक्रण','ELECTRONICS   /   RECOVERY UNIT','#114847')
 sign('weight','कुल सोना','G O L D    •    A u','#173f43')
