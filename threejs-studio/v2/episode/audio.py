"""Hindi timing, narration, original percussion, shop ambience and object cues."""
import asyncio, hashlib, subprocess as sp, wave
from pathlib import Path
import numpy as np
from script import parts,spoken
RATE=24000
def profile(n):
 if n==11:return 'hi-IN-MadhurNeural','+3%','+14Hz'
 if n==13:return 'hi-IN-MadhurNeural','-9%','-16Hz'
 return 'hi-IN-SwaraNeural','+10%','+0Hz'

async def get_line(n,text,offline):
 for ext in ('wav','mp3','m4a'):
  p=Path(f'voices/{n:02}.{ext}')
  if p.is_file():return p
 if offline:raise FileNotFoundError(f'Record voices/{n:02}.wav first. See voices/lines.txt.')
 import edge_tts
 voice,rate,pitch=profile(n)
 key=hashlib.sha256(repr((voice,rate,pitch,text)).encode()).hexdigest()[:14]
 path=Path(f'work/speech-{n:02}-{key}.mp3')
 if path.exists() and path.stat().st_size>512:return path
 tmp=path.with_suffix('.part')
 for attempt in range(4):
  try:
   print(f'Hindi voice {n}/14',flush=True)
   await edge_tts.Communicate(text,voice,rate=rate,pitch=pitch).save(str(tmp))
   if tmp.stat().st_size<512:raise ValueError('Empty speech')
   tmp.replace(path);return path
  except Exception as e:
   if attempt==3:raise RuntimeError(f'Voice service failed at line {n}. Retry or supply a local WAV.') from e
   await asyncio.sleep(2**attempt)

def decode(path):
 raw=sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ar',str(RATE),'-ac','1','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').copy()
 hits=np.flatnonzero(np.abs(x)>.008)
 if len(hits)<100:raise ValueError(f'No audible voice in {path}')
 x=x[max(0,hits[0]-720):hits[-1]+1000]
 x*=min(.83/max(.001,np.max(abs(x))),.153/max(.001,np.sqrt(np.mean(x*x))))
 return x

def timing(n,x,clips,fps,start):
 # Round narration to whole frames, then snap phrase boundaries towards quiet syllable gaps.
 pad=.39 if n in (12,13) else .55 if n==14 else .12
 frames=int(np.ceil((len(x)/RATE+pad)*fps))
 if frames<sum(len(c) for _,c in clips)*3:raise ValueError(f'Line {n} too short')
 samples=RATE//fps
 data=np.pad(x,(0,frames*samples-len(x)))
 level=np.sqrt(np.mean(data.reshape(frames,samples)**2,axis=1))
 lip=np.clip(np.convolve(level,[.22,.56,.22],mode='same')*6.2,0,1)
 captions=[p for _,cc in clips for p in cc]
 weights=np.array([sum(max(1,len(w)**.58) for w in spoken(p).split())+.35 for p in captions])
 bounds=[0]
 for j,f in enumerate(np.cumsum(weights)[:-1]/weights.sum()):
  center=f*len(x)/samples
  choices=np.arange(bounds[-1]+3,frames-3*(len(weights)-j-1)+1)
  cost=np.abs(choices-center)/(fps*.19)+np.minimum(level[choices]*8,1)
  bounds.append(int(choices[np.argmin(cost)]))
 bounds.append(frames)
 shots=[];j=0
 for key,cc in clips:
  a=bounds[j];cues=[]
  for phrase in cc:
   cues.append((bounds[j]-a,bounds[j+1]-a,phrase));j+=1
  end=bounds[j]
  shots.append(dict(key=key,shop=n<=3 or n>=10,line=n,start=start+a,count=end-a,cues=cues,lip=lip[a:end].round(3).tolist()))
 return shots,data

def build(fps,offline=False,dry=False):
 shots=[];clips=[];start=0
 for n,text,cc in parts():
  x=np.zeros(int(RATE*max(2,len(text.split())*.35)),dtype=np.float32) if dry else decode(asyncio.run(get_line(n,text,offline)))
  spans,data=timing(n,x,cc,fps,start);clips.append(data);shots.extend(spans);start+=len(data)//(RATE//fps)
 return shots,np.concatenate(clips)

def mix(voice,shots,fps,music=True):
 rng=np.random.default_rng(935);bed=np.zeros_like(voice)
 def sound(when,duration,freq,vol,decay=5,noise=.0,bend=0):
  i=int(when*RATE);n=min(len(bed)-i,int(duration*RATE))
  if n<=0:return
  t=np.arange(n)/RATE
  tone=np.sin(2*np.pi*(freq*t+bend*t*t/2))+.27*np.sin(2*np.pi*freq*2.006*t)
  wave=(tone*(1-noise)+noise*rng.normal(size=n))*np.exp(-decay*t/duration)*np.minimum(t*900,1)
  bed[i:i+n]+=vol*wave
 if music:
  for j,when in enumerate(np.arange(0,len(bed)/RATE,.30)):
   if j%2==0:sound(when,.198,122 if j%8 else 92,.036,6,.08,-190)
   if j%4==3:sound(when,.085,620,.016,6,.56)
   if j%4==0:
    note=[293.66,369.99,440,329.63,493.88,440,369.99,329.63][(j//4)%8]
    for ratio,gain in [(1,.021),(2,.009),(3.01,.004)]:sound(when,.92,note*ratio,gain)
 for q in shots:
  k=q['key'];s=q['start']/fps;dur=q['count']/fps
  if k in ('arrive','offer','scale','samples','follow'):
   for f in [790,1192,1570]:sound(s+(.22*dur if k=='offer' else .04),.78,f,.038)
  if k in ('open','work','battery','screen','shell','sort','weights','break','refine'):
   for u in ([.16,.5,.83] if k=='break' else [.26,.69]):
    sound(s+dur*u,.12,171,.068,6,.55);sound(s+dur*u+.019,.19,1290,.021)
  if k in ('layer','question','trace','return'):sound(s,.27,258,.031,4,.28,1170)
  if k in ('lane','arrive','follow'):
   for w in np.arange(.08,dur,.48):sound(s+w,.12,71,.038,5,.35)
   for w in [.16,.32]:sound(s+w,.17,1590,.012,3,.02,2100)
 out=np.clip(voice+bed,-.965,.965)
 out[-6000:]*=np.linspace(1,0,6000)
 return (out*32767).astype('<i2')

def write_sound(folder,shots,voice,fps,music):
 audio=mix(voice,shots,fps,music)
 with wave.open(str(folder/'mix.wav'),'wb') as f:
  f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes(audio.tobytes())
 def stamp(frame):
  ms=round(frame*1000/fps);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
 cues=[]
 for q in shots:
  for a,b,txt in q['cues']:
   cues.append(f"{len(cues)+1}\n{stamp(q['start']+a)} --> {stamp(q['start']+b)}\n{txt}\n")
 (folder/'episode.srt').write_text('\n'.join(cues),encoding='utf-8-sig')
