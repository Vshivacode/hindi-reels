from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import re,os
os.chdir(Path(__file__).parent)
ink='#152f35';red='#ab3925';paper='#faf6eb';gold='#ffce39'
def font(n):return ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',n)
def write(x,y,msg,n,c=ink):d.text((x,y),msg,font=font(n),fill=c,anchor='lt')
def start(w,h,title,slug):
 global a,d
 a=Image.new('RGB',(w,h),paper);d=ImageDraw.Draw(a)
 write(47,38,'PURA SCENE     /     SAMOSA  TO  BIODIESEL                                    '+slug,32,red)
 write(44,101,title,78)
def save(name,w):
 a.save(name+'.png');a.thumbnail((w,2400),Image.Resampling.LANCZOS);a.save(name+'.jpg',quality=94)
start(3160,1940,'Chintu Bhai and the neighbourhood','CHARACTERS     /     V4')
for i,(code,name,role) in enumerate([
('chintu','Chintu Bhai','Street dog  /  One folded ear'),('sunil','Sunil','Customer  /  25'),('raju','Raju','Samosa vendor  /  42'),('sheela','Sheela','Stall assistant  /  38'),('imran','Imran Bhai','Oil collector  /  30'),('worker_a','Worker A','Reactor operator  /  24'),('worker_b','Worker B','Intake and settling  /  38'),('supervisor','Mr. Verma','Plant supervisor  /  48'),('bus_driver','Driver','City bus  /  55'),('bus_conductor','Conductor','Tickets and boarding  /  28')]):
 x=45+i%5*619;y=228+i//5*850
 pic=Image.open('stills/'+code+'.png').convert('RGBA').resize((594,660),Image.Resampling.LANCZOS)
 d.rectangle((x,y,x+593,y+659),fill=['#aac8bc','#ead6bb','#cedadc','#e4c5a6','#c5d6ce'][i%5])
 a.paste(pic,(x,y),pic)
 write(x,y+692,name,47);write(x,y+759,role,31,red)
save('Characters',1320)
timings=re.findall(r'^\| 0:([\d.]+)-0:([\d.]+) ',next(Path('..').glob('MASTER*md')).read_text('utf8'),re.M)
titles='The plate tips|A nose in the crumbs|Sunil freezes|The first mark|Raju catches him|After sunset|The last pour|Cash changes hands|Collection run|At the gate|Receiving bay|Catch the crumbs|Into the reactor|Molecular cutaway|Mixing begins|Two layers appear|Drain the glycerin|The golden sample|Transfer to storage|Wash the fuel|Check the sample|Blend with diesel|At the pump|Back on the road|Back at the stall|Another wheel|Your verdict'.split('|')
caps='|Chintu ne soongha|Arre yaar!|Seedha wheel pe?|Arre Chintu!|Shaam ko|Ye kaala tel|Iske bhi paise?|Tel kahan gaya?|Factory mein|Pehla step|Jale tukde alag|Alcohol aur catalyst|Oil badalta hai|Tank ke andar|Kuch ghante baad|Neeche glycerin|Upar golden liquid|Biodiesel ka tank|Ab dhulai|Quality check|20% biodiesel|Bus mein bhi?|Chal padi!|Wahi samosewala|Phir se?!|Sahi ya galat?'.split('|')
moves='Follow the fall|Tilt to ground|Reaction cut|Low track|Whip to vendor|Time lapse|Follow stream|Orbit the notes|Track van|Push through|Crane down|Macro push|Orbit valve|Dive inside|Top view|Time lapse|Follow drip|Push in|Follow pipe|Surface close-up|Bench insert|Track hose|Orbit bus|Track alongside|Street wide|Low callback|Freeze and poll'.split('|')
assert len(timings)==len(caps)==len(moves)==len(titles)==27
start(2912,4075,'Would you pay for burnt oil?','STORYBOARD     /     27 SHOTS     /     58 SEC')
for i,((t,e),title,cap,mv) in enumerate(zip(timings,titles,caps,moves)):
 n=i+1;x=47+(i%6)*473;y=226+(i//6)*766
 if i==24:
  write(1510,y+65,'THE CALLBACK',37,red)
  write(1510,y+151,'Same dog. Bigger wheel.',64)
  write(1510,y+284,'04     The cart wheel sets up the joke.',42)
  write(1510,y+369,'26     A bus tyre brings it back.',42)
  write(1510,y+454,'27     Hold on Raju for the audience vote.',42)
  d.line((1510,y+571,2790,y+571),fill=red,width=5)
  write(1510,y+616,'09 SCENES    /    9:16    /    STILL REVIEW',32,red)
 p=Image.open('stills/s_'+str(n)+'.png').convert('RGB')
 f=ImageDraw.Draw(p)
 if 8<=n<=25:
  for j,word in enumerate(['Collect','Filter','React','Settle','Blend','Bus']):
   act=j==sum(n>=m for m in [11,13,16,22,23])
   l=27+74*j
   f.rounded_rectangle((l,101,l+71,137),radius=6,fill=gold if act else ink)
   f.text((l+36,118),word,anchor='mm',font=font(17),fill=ink if act else 'white')
 if cap:
  size=43 if n==27 else 39
  while f.textlength(cap,font=font(size))>385:size-=1
  ft=font(size);prefix,_,last=cap.rpartition(' ');prefix+=' ' if prefix else ''
  l=245-f.textlength(cap,font=ft)/2;b=l+f.textlength(prefix,font=ft);v=585 if n not in (2,4,26) else 655
  f.text((l,v),prefix,font=ft,anchor='lm',fill='white',stroke_width=4,stroke_fill='#201d18')
  f.rounded_rectangle((b-3,v-size*.63,b+f.textlength(last,font=ft)+7,v+size*.76),radius=8,fill=gold)
  f.text((b+2,v),last,font=ft,anchor='lm',fill='#211c19')
 a.paste(p.resize((351,624),Image.Resampling.LANCZOS),(x+51,y))
 write(x+51,y+644,str(n).zfill(2)+'    /    '+t+' – '+e+' s',23,red)
 write(x+51,y+679,title,30)
 write(x+51,y+721,mv,23,'#506768')
save('Storyboard',1420)
