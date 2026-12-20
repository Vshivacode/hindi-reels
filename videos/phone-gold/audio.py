"""Hindi timing, narration, original percussion, shop ambience and object cues."""
import asyncio, hashlib, subprocess as sp, wave
from pathlib import Path
import numpy as np
from script import parts,spoken,DISPLAY
from speech import align
RATE=24000
def profile(n):
 if n in (11,15,17):return 'hi-IN-MadhurNeural','+3%','+14Hz'
 if n in (13,16):return 'hi-IN-MadhurNeural','-9%','-16Hz'
 return 'hi-IN-SwaraNeural','+10%','+0Hz'

async def get_line(n,text,offline):
 for ext in ('wav','mp3','m4a'):
  p=Path(f'voices/{n:02}.{ext}')
  if p.is_file():return p
 voice,rate,pitch=profile(n)
 key=hashlib.sha256(repr((voice,rate,pitch,text)).encode()).hexdigest()[:14]
 path=Path(f'work/speech-{n:02}-{key}.mp3')
 if path.exists() and path.stat().st_size>512:return path
 if offline:raise FileNotFoundError(f'Record voices/{n:02}.wav or use --online')
 import edge_tts
 tmp=path.with_suffix('.part')
 for attempt in range(4):
  try:
   print(f'Hindi voice {n}',flush=True)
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
 pad=.32 if n==19 else .55 if n==14 else .12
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
   cues.append((bounds[j]-a,bounds[j+1]-a,DISPLAY[key][len(cues)]));j+=1
  end=bounds[j]
  shots.append(dict(key=key,line=n,start=start+a,count=end-a,cues=cues,lip=lip[a:end].round(3).tolist()))
 performance=align(n,data,fps)
 if performance:
  assert len(shots)==1
  shots[0].update(performance)
 return shots,data

# Phrase boundary timestamps (seconds) for voices/phone-gold-audio.wav
MASTER_AUDIO=Path('voices/phone-gold-audio.wav')
MASTER_PHRASE_ENDS={
 'lane':[0.68,1.94],
 'arrive':[3.06,3.60],
 'inspect':[4.66,5.75],
 'reaction':[7.06],
 'shop':[8.23],
 'question':[9.52],
 'open':[10.98],
 'reveal':[11.98,12.57],
 'contacts':[14.33],
 'layer':[15.19,16.56],
 'conduct':[17.95,18.88],
 'protect':[19.80,20.73],
 'work':[22.19,23.00],
 'battery':[25.11],
 'screen':[26.45],
 'shell':[27.53],
 'break':[28.71,29.87],
 'sort':[30.74,32.21],
 'smelt':[33.16,34.53],
 'refine':[35.57,37.23],
 'residue':[38.55,39.89],
 'samples':[41.13,41.43],
 'trace':[42.97],
 'scale':[44.08,44.91],
 'weights':[46.82],
 'dozens':[48.61],
 'return':[49.62],
 'ask':[51.01],
 'look':[51.90],
 'offer':[53.51],
 'share':[54.59],
 'follow':[55.93,56.63,None],
}

def decode_master(path):
 raw=sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ar',str(RATE),'-ac','1','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').copy()
 if len(x)<100:raise ValueError(f'Empty audio in {path}')
 x*=min(.83/max(.001,np.max(abs(x))),.153/max(.001,np.sqrt(np.mean(x*x))))
 return x

def build_from_master(path,fps):
 x=decode_master(path)
 samples=RATE//fps
 frames=int(np.ceil(len(x)/samples))
 data=np.pad(x,(0,frames*samples-len(x)))
 level=np.sqrt(np.mean(data.reshape(frames,samples)**2,axis=1))
 lip=np.clip(np.convolve(level,[.22,.56,.22],mode='same')*6.2,0,1)
 shots=[];cursor=0
 for n,_,cc in parts():
  for key,phrases in cc:
   ends=MASTER_PHRASE_ENDS[key]
   assert len(ends)==len(phrases),f'Phrase count mismatch for {key}'
   a=cursor;cues=[]
   for idx,t_end in enumerate(ends):
    b=frames if t_end is None else round(t_end*fps)
    b=max(cursor+3,min(frames,b))
    cues.append((cursor-a,b-a,DISPLAY[key][idx]))
    cursor=b
   shot=dict(key=key,line=n,start=a,count=cursor-a,cues=cues,lip=lip[a:cursor].round(3).tolist())
   if len(cc)==1:
    performance=align(n,data[a*samples:cursor*samples],fps)
    if performance:shot.update(performance)
   shots.append(shot)
 assert cursor==frames
 return shots,data

def build(fps,offline=False,dry=False):
 if not dry and MASTER_AUDIO.is_file():
  return build_from_master(MASTER_AUDIO,fps)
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
   if any(q['key'] in ('look','shock') and q['start']/fps<=when<(q['start']+q['count'])/fps for q in shots):continue
   if j%2==0:sound(when,.198,122 if j%8 else 92,.036,6,.08,-190)
   if j%4==3:sound(when,.085,620,.016,6,.56)
   if j%4==0:
    note=[293.66,369.99,440,329.63,493.88,440,369.99,329.63][(j//4)%8]
    for ratio,gain in [(1,.021),(2,.009),(3.01,.004)]:sound(when,.92,note*ratio,gain)
 for q in shots:
  k=q['key'];s=q['start']/fps;dur=q['count']/fps
  if k=='hero':
   for at,pitch in [(0,125),(.095,180),(.27,90)]:sound(s+at,.19,pitch,.066,5,.12,-173)
   sound(s+.12,.21,520,.016,4,.56,1830)
  if k=='share':
   sound(s+.41*dur,.82,720,.019,1,.98,-170)
   sound(s+.59*dur,.19,238,.041,4,.25,-460)
  if k=='follow':
   sound(s+.02,.23,127,.048,5,.18,-340)
  if k=='shock':sound(s+.12,.24,363,.034,4,.09,-740)
  if k=='lane':
   sound(s,.36,198,.055,5,.07,-300)
   sound(s+.04,.47,1192,.041)
   sound(s+dur*.31,.15,295,.038,4,.39,1350)
  if k in ('arrive','offer','scale','samples','follow'):
   for f in [790,1192,1570]:sound(s+(.22*dur if k=='offer' else .04),.78,f,.038)
  if k in ('open','work','battery','screen','shell','sort','weights','break','refine'):
   for u in ([.16,.5,.83] if k=='break' else [.26,.69]):
    sound(s+dur*u,.12,171,.068,6,.55);sound(s+dur*u+.019,.19,1290,.021)
  if k=='question':
   for fraction in [.29,.45,.61]:sound(s+dur*fraction,.061,1120,.026,4,.36,-650)
   sound(s+.89*dur,.108,1710,.03)
  if k in ('layer','trace','return'):sound(s,.27,258,.031,4,.28,1170)
  if k=='reaction':
   for i,hz in enumerate([880,1320,1760]):sound(s+i*.065,.5,hz,.028,4,.01)
  if k=='trace':sound(s+.7*dur,.18,2060,.026)
  if k=='dozens':
   for i in range(6):sound(s+(.12+i*.114)*dur,.071,168+i*12,.033,6,.36)
  if k=='arrive':
   sound(s+.39*dur,.074,310,.078,5,.4)
   sound(s+.42*dur,.13,960,.035)
  if k=='offer':sound(s,.32,630,.047,4,.93,-245)
  if k=='conduct':sound(s+.23*dur,.09,670,.04,4,.31)
  if k in ('arrive','follow'):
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
