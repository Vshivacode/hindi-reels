"""Run from PowerShell. Checking never calls the renderer or the speech service."""
from pathlib import Path
import argparse,base64,hashlib,json,os,shutil,subprocess as sp,time
from browser import player,ROOT
os.chdir(ROOT)
from audio import build,mix,write_sound,RATE
from script import parts
from importlib.util import find_spec

def frames(shots,fps):
 result=[];crowd=0
 for q in shots:
  # A separate establishing pass at the end keeps pedestrians in frame.
  if q['key']=='return':crowd=0
  n=q['count'];a=[]
  for i in range(n):
   u=i/max(n-1,1);t=(q['start']+i)/fps
   j,phrase=next((j,c) for j,(left,right,c) in enumerate(q['cues']) if left<=i<right)
   clock=(crowd+i)/fps*.68 if q['shop'] else t
   a.append(dict(key=q['key'],u=u,at=t,clock=clock,lip=q['lip'][i],caption=phrase,accent=j%2==1 or q['key'] in ['offer','weights','layer']))
  if q['shop']:crowd+=n
  result.append(a)
 return result

def check():
 for binary in ['ffprobe','ffmpeg']:
  if not shutil.which(binary):raise RuntimeError('Missing '+binary)
 if 'libx264' not in sp.check_output(['ffmpeg','-hide_banner','-encoders'],text=True):raise RuntimeError('FFmpeg requires libx264')
 assert find_spec('edge_tts') or all(Path(f'voices/{i:02}.wav').exists() for i in range(1,15))
 for fps in (24,30):
  shots,x=build(fps,dry=True);seq=frames(shots,fps);assert len(shots)==len(seq)==30
  assert sum(map(len,seq))*RATE//fps==len(x)==len(mix(x,shots,fps))
  assert len(set(q['key'] for q in shots))==len(shots)
  assert all(q['start']==sum(s['count'] for s in shots[:i]) for i,q in enumerate(shots))
  assert all(a[0]['u']==0 and a[-1]['u']==1 for a in seq)
  assert [k for k in seq if 'दूँगा' in k[0]['caption']][0][0]['key']=='offer'
 print('Audio timeline and frame scheduling OK at 24 and 30 fps. Using placeholder durations only.',flush=True)
 with player(check=True) as load:
  for shop in (False,True):
   keys=[s['key'] for s in shots if s['shop']==shop]
   p=load(shop);stats=p.evaluate('keys=>window.audit(keys)',keys);p.close()
   assert not stats['rendered'] and stats['poses']==len(keys)*5
   print('Bazaar' if shop else 'Workshop',stats,flush=True)
 print('Checks complete. No speech request, image or video export.')

def valid(path,count,full=False):
 if not path.exists():return False
 try:
  info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type,nb_frames','-of','json',str(path)]))
  streams=info['streams'];v=next(s for s in streams if s['codec_type']=='video')
  return int(v['nb_frames'])==count and (not full or any(s['codec_type']=='audio' for s in streams))
 except (KeyError,ValueError,sp.CalledProcessError,StopIteration):return False

def encode(page,batch,path,fps,width):
 tmp=path.with_suffix('.partial.mp4');height=width*16//9
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-vf',f'scale={width}:{height}:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale',str(fps*1000),str(tmp)]
 proc=sp.Popen(cmd,stdin=sp.PIPE)
 try:
  start=time.monotonic()
  for i,frame in enumerate(batch,1):
   jpg=base64.b64decode(page.evaluate('f=>window.frame(f)',frame))
   if not jpg.startswith(b'\xff\xd8'):raise RuntimeError('No JPEG returned by browser')
   proc.stdin.write(jpg)
   if i%15==0 or i==len(batch):print(f'  {i}/{len(batch)} frames, {time.monotonic()-start:.1f}s',flush=True)
  proc.stdin.close()
  if proc.wait()!=0 or not valid(tmp,len(batch)):raise RuntimeError('Shot failed verification: '+path.name)
  tmp.replace(path)
 finally:
  if proc.poll() is None:proc.kill();proc.wait()

def fingerprint(args,shots):
 h=hashlib.sha256(json.dumps([args.width,args.fps,args.clean,shots],sort_keys=True).encode())
 for p in [*sorted(ROOT.glob('*.js')),ROOT/'render.py',ROOT/'studio.html',*sorted((ROOT/'models').glob('*.glb')),*sorted((ROOT.parent/'assets').glob('*'))]:
  if p.is_file():h.update(p.read_bytes())
 return h.hexdigest()[:14]

def render(args):
 if not args.online and not args.local:raise SystemExit('Select --online for Microsoft Edge speech or --local for your audio files.')
 if shutil.disk_usage(ROOT).free<350*1024**2:raise SystemExit('Please allow at least 350 MB of working space.')
 shots,voice=build(args.fps,args.local);batches=frames(shots,args.fps)
 cache=ROOT/'work'/fingerprint(args,shots);cache.mkdir(exist_ok=True)
 output=ROOT/'output';output.mkdir(exist_ok=True)
 write_sound(cache,shots,voice,args.fps,not args.no_music)
 (cache/'timeline.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2),encoding='utf8')
 total=sum(map(len,batches))
 print(f'{total} frames / {total/args.fps:.2f} seconds / {cache}',flush=True)
 files=[cache/f"{j:02}-{s['key']}.mp4" for j,s in enumerate(shots,1)]
 with player(software=args.software) as load:
  page=None;location=None
  for j,(q,frameset,path) in enumerate(zip(shots,batches,files),1):
   if valid(path,len(frameset)) and not args.redo:
    print('Verified cached shot',path.name,flush=True);continue
   if page is None or location!=q['shop']:
    if page:page.close()
    location=q['shop'];page=load(location,args.width,args.clean)
   print(f"[{j}/30] {q['key']}",flush=True)
   encode(page,frameset,path,args.fps,args.width)
 playlist=cache/'clips.txt';playlist.write_text(''.join(f"file '{f.name}'\n" for f in files),encoding='ascii')
 target=output/f"Phone-Gold-{args.width}x{args.width*16//9}-{args.fps}fps{'-clean' if args.clean else ''}.mp4"
 tmp=cache/'joined.mp4'
 sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','1','-i',str(playlist),'-i',str(cache/'mix.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',str(tmp)],check=True)
 if not valid(tmp,total,True):raise RuntimeError('Final video or audio stream failed verification')
 if target.exists():target=target.with_name(target.stem+'-'+str(time.time_ns())+target.suffix)
 tmp.replace(target);shutil.copyfile(cache/'episode.srt',target.with_suffix('.srt'))
 print('Finished:',target,flush=True)

if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('action',choices=['check','render'])
 g=p.add_mutually_exclusive_group();g.add_argument('--online',action='store_true');g.add_argument('--local',action='store_true')
 p.add_argument('--fps',type=int,choices=[24,30],default=30);p.add_argument('--width',type=int,choices=[360,540,720,1080],default=720)
 for name in ['clean','software','no-music','redo']:p.add_argument('--'+name,action='store_true')
 a=p.parse_args();check() if a.action=='check' else render(a)
