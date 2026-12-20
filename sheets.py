from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
Path('work').mkdir(exist_ok=True)
Path('sheets').mkdir(exist_ok=True)
for n,title,shots in [(1,'Characters',[('aarav','Aarav  /  Passenger','14075   00:00.0'),('vikram','Vikram  /  Driver','2625   00:32.5')]),(2,'Railway settings',[('platform','Mumbai  /  Platform','14075   00:32.7'),('track','Locomotive  /  Trackside','2625   00:00.0')])]:
 im=Image.new('RGB',(2020,1100),'#111b26');d=ImageDraw.Draw(im)
 def txt(x,y,t,sz=24,color='#f6f2ea',bold=False):
  d.text((x,y),t,fill=color,font=ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib' if bold else 'segoeui')+'.ttf',sz))
 accent='#ffbe51'
 txt(44,22,'0%d    /    %s'%(n,title),44,bold=True)
 txt(1580,42,'HINDI  3D   /   LOOK DEVELOPMENT     06',20,accent,True)
 d.line((44,100,1976,100),fill='#42505e',width=2)
 for i,(key,sub,ref) in enumerate(shots):
  x=44+988*i
  txt(x,117,sub,30,bold=True)
  for j,path in enumerate(['refs','renders']):
   p=x+j*478
   txt(p,170,'CODE RENDER     /     CYCLES' if j else 'REFERENCE     /     '+ref,20,accent if j else '#b1c4d4',True)
   im.paste(Image.open(f'{path}/{key}.png').convert('RGB').resize((468,832),Image.Resampling.LANCZOS),(p,210))
 im.save('sheets/'+('characters' if n==1 else 'railway')+'.png')
 im.resize((808,440)).save(f'work/proof{n}.jpg',quality=92)

if Path('previous/aarav.png').exists():
 im=Image.new('RGB',(1680,1640),'#111b26')
 d=ImageDraw.Draw(im)
 txt(44,20,'Design evolution    /    05 to 06',42,bold=True)
 for row,pair in enumerate([['aarav','vikram'],['platform','track']]):
  for col,key in enumerate(pair):
   for i,folder in enumerate(['previous','renders']):
    x=44+col*814+i*394
    y=100+row*764
    txt(x,y,key.title()+('    /    06' if i else '    /    05'),24,accent if i else '#b1c4d4',True)
    im.paste(Image.open(f'{folder}/{key}.png').convert('RGB').resize((378,672),Image.Resampling.LANCZOS),(x,y+48))
 im.save('sheets/evolution.png')
 im.resize((840,820)).save('work/proof3.jpg',quality=92)

# The supplied source has a different framing in each shot.
# Crops are normalized (center x, center y, width) relative to portrait width.
im=Image.new("RGB",(1480,1210),"#111b26")
d=ImageDraw.Draw(im)
txt(38,20,"Character detail    /    Faces",42,bold=True)
for col,(folder,label) in enumerate([("refs","Original reference"),("previous","Version 5"),("renders","Version 6")]):
 x=38+col*474
 txt(x,89,label,26,accent if col==2 else "#b1c4d4",True)
 for row,(key,crops) in enumerate([("aarav",[(.57,.643,.49),(.525,.586,.432),(.532,.565,.436)]),("vikram",[(.813,.611,.45),(.565,.559,.4),(.575,.547,.412)])]):
  img=Image.open(f"{folder}/{key}.png").convert("RGB")
  cx,cy,size=crops[col]
  left=max(0,min(1-size,cx-size/2))
  im.paste(img.crop(tuple(round(k*img.width) for k in (left,cy-size/2,left+size,cy+size/2))).resize((454,454),Image.Resampling.LANCZOS),(x,140+row*525))
  txt(x,602+row*525,key.title(),24,bold=True)
im.save("sheets/faces.png")
im.resize((740,605)).save("work/proof4.jpg",quality=94)

# Review contact points and the shirt silhouette at a common display scale.
im=Image.new('RGB',(1640,1020),'#111b26')
d=ImageDraw.Draw(im)
txt(38,20,'Hands and clothing    /    05 to 06',40,bold=True)
for row,(key,caption,boxes) in enumerate([
 ('aarav','Aarav   /   Door rail',[(.0,.56,.44),(.0,.56,.44)]),
 ('vikram','Vikram   /   Controls',[(.284,.95,.55),(.286,.96,.55)])]):
 for i,folder in enumerate(['previous','renders']):
  src=Image.open(f'{folder}/{key}.png').convert('RGB')
  x,y,w=boxes[i]
  for j,(xx,yy,ww) in enumerate([(x,y,w),(.395,.69,.55) if not row else (.22,.6,.55)]):
   px=38+row*796+i*390
   py=161+412*j
   if not j:txt(px,97,caption.split('   /')[0]+'   /   '+('Version 6' if i else 'Version 5'),25,accent if i else '#a5bbcf',True)
   crop=src.crop(tuple(round(n*src.width) for n in (xx,yy,xx+ww,yy+ww)))
   im.paste(crop.resize((374,374),Image.Resampling.LANCZOS),(px,py))
im.save('sheets/details.png')
im.resize((820,510)).save('work/proof5.jpg',quality=94)
