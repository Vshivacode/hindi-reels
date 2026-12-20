from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import os,wave
os.chdir(Path(__file__).parent)
from scipy.io import wavfile
import numpy as np
rate,sound=wavfile.read('../samosa-oil-audio.wav')
sound=sound[:15*rate].astype(float).reshape(15,-1)
sound/=np.abs(sound).max()
def font(n):return ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',n)
ids='wav_0 s_1 wav_2 wav_4 s_2 wav_5 s_4 s_5 s_6 s_9 wav_9 wav_16 wav_11 wav_13 wav_15'.split()
ts=[.69,1.57,2.53,3.63,4.34,5.61,6.71,7.53,8.91,9.79,10.36,11.54,12.31,13.92,14.86]
caps='Dost ki plate se|Garma garam|Neeche gir gaya!|Chintu Bhai|Soongha...|Seedha thele par|Marking laga di!|Par usse bhi...|Shaam ko|Ek aadmi|Aaya...|Isi jale hue|Kaale tel ke badle|Paise dekar|Ise le gaya!'.split('|')
ink='#132e36';paper='#fff8ec';red='#b63b24';yellow='#ffcf37'
a=Image.new('RGB',(2690,3360),paper);d=ImageDraw.Draw(a)
def label(x,y,t,n,c=ink):d.text((x,y),t,font=font(n),anchor='lt',fill=c)
label(44,32,'PURA SCENE     /     AUDIO STORYBOARD                                       SAMOSA-OIL-AUDIO.WAV',32,red)
label(40,92,'Chintu Bhai aur kaale tel ka raaz',78)
label(2030,117,'00:00 – 00:15    /    15 FRAMES',36)
for i,(id,t,txt) in enumerate(zip(ids,ts,caps)):
 x=45+524*(i%5);y=215+1036*(i//5)
 p=Image.open('stills/'+id+'.png').convert('RGB')
 b=ImageDraw.Draw(p)
 n=42
 while b.textlength(txt,font=font(n))>380:n-=1
 f=font(n);l=246-b.textlength(txt,font=f)/2
 first,_,last=txt.rpartition(' ');first+=' ' if first else ''
 h=l+b.textlength(first,font=f);v=614 if i not in (4,6,13) else 654
 b.text((l,v),first,font=f,anchor='lm',fill='white',stroke_width=4,stroke_fill=ink)
 b.rounded_rectangle((h-4,v-26,h+b.textlength(last,font=f)+7,v+33),9,fill=yellow)
 b.text((h+1,v),last,font=f,fill='#1c1913',anchor='lm')
 a.paste(p,(x,y))
 label(x,y+921,f'00:{i:02} – 00:{i+1:02}',30)
 label(x+346,y+921,f'{t:05.2f} s',28,red)
 for k,bin in enumerate(np.array_split(sound[i],168)):
  h=max(1,int(25*np.max(np.abs(bin))**.62));xx=x+3*k
  d.line((xx,y+984-h,xx,y+984+h),fill='#457578',width=2)
 xx=x+int(504*(t-i));d.line((xx,y+958,xx,y+1010),fill=red,width=5)
a.save('First-15-seconds.png')
