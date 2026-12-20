from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
for key,name,title,items in [
('D','Chintu','Chintu Bhai',['Face study','Curious tilt','On alert','Sniff the crumbs','Turn away','Mark the wheel']),
('L','Liquids','From used oil to biodiesel',['Crumbs in used oil','Pour and splash','Reactor agitation','Separation layers','Clear sample','Fuel in motion'])]:
 a=Image.new('RGB',(2660,1980),'#f8f4e9')
 d=ImageDraw.Draw(a)
 def label(x,y,s,n,c='#162c32'):
  d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',n),fill=c)
 label(46,28,'PURA SCENE    /    SAMOSA     +     BIODIESEL',34,'#ba4429')
 label(44,74,title,76)
 label(2210,102,'3D STUDY     /     03',40)
 for j,item in enumerate(items):
  x=44+j%3*866;y=208+j//3*870
  a.paste(Image.open('stills/study'+key+str(j)+'.png'),(x,y))
  label(x,y+771,'0'+str(j+1),44,'#ba4429')
  label(x+87,y+771,item,44)
 a.save(name+'-V3.png')
 a.thumbnail((1080,900),Image.Resampling.LANCZOS)
 a.save(name+'-V3.jpg',quality=94)
