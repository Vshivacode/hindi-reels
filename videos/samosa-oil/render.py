"""Run from PowerShell. Checking never calls the renderer or the speech service."""
from pathlib import Path
import argparse,base64,hashlib,json,os,shutil,subprocess as sp,time
from browser import player,ROOT
os.chdir(ROOT)
from audio import build,mix,write_sound,RATE
from script import parts,HIGHLIGHT
project=json.loads(Path('project.json').read_text('utf-8-sig'))
def scene(q):return project['beats'][q['key']]['scene']
def cuts(q):return project['beats'][q['key']]['cuts']

def frames(shots,fps):
 result=[];previous=None
 for q in shots:
  if scene(q)!=previous:
   previous=scene(q);start=q['start']
  edits=cuts(q)
  starts=[q['cues'][int(at[1:])][0] if isinstance(at,str) and at.startswith('@') else round(at*q['count']) for at,_ in edits]+[q['count']]
  assert starts[0]==0 and all(l<r for l,r in zip(starts,starts[1:]))
  n=q['count'];a=[]
  for i in range(n):
   u=i/max(n-1,1);t=(q['start']+i)/fps
   j,phrase=next((j,c) for j,(left,right,c) in enumerate(q['cues']) if left<=i<right)
   idx=next(k for k,r in enumerate(starts[1:]) if i<r)
   v=(i-starts[idx])/max(1,starts[idx+1]-starts[idx]-1)
   clock=(q["start"]+i-start)/fps
   a.append(dict(key=q['key'],headline=project['beats'][q['key']].get('headline',''),step=project['beats'][q['key']].get('step',0),highlight=HIGHLIGHT.get(q['key'],''),cut=edits[idx][1],v=v,u=u,at=t,localTime=clock,lip=q['lip'][i],actor=q.get('actor'),mouth=q['mouth'][i] if 'mouth' in q else None,caption=phrase,accent=j%2==1 or q['key'] in project.get('accent',[])))
  result.append(a)
 return result

def check():
 for binary in ['ffprobe','ffmpeg']:
  if not shutil.which(binary):raise RuntimeError('Missing '+binary)
 if 'libx264' not in sp.check_output(['ffmpeg','-hide_banner','-encoders'],text=True):raise RuntimeError('FFmpeg requires libx264')
 assert (ROOT/'node_modules/three/build/three.module.js').exists(), 'Run npm ci'
 for fps in (24,30):
  try:shots,x=build(fps,offline=True)
  except FileNotFoundError:shots,x=build(fps,dry=True);print('Using estimated voice timing')
  speaking=[q for q in shots if 'actor' in q]
  for q in speaking:
   assert len(q['mouth'])==q['count']
   assert q['phones'][0][1]==0 and all(a[2]==b[1] for a,b in zip(q['phones'],q['phones'][1:]))
   assert all(0<=w<=1 for frame in q['mouth'] for w in frame)
  print(len(speaking),'dialogues,',sum(len(q['phones']) for q in speaking),'aligned phone/pause intervals')
  seq=frames(shots,fps);assert len(shots)==len(seq)
  assert set(project['beats'])=={q['key'] for q in shots}
  print(f'{fps} fps, {sum(map(len,seq))/fps:.2f}s, {sum(len(cuts(q)) for q in shots)} cuts',flush=True)
  assert sum(map(len,seq))*RATE//fps==len(x)==len(mix(x,shots,fps))
  assert len(set(q['key'] for q in shots))==len(shots)
  assert all(q['start']==sum(s['count'] for s in shots[:i]) for i,q in enumerate(shots))
  assert all(a[0]['u']==0 and a[-1]['u']==1 for a in seq)

 with player(check=True) as load:
  for location in dict.fromkeys(map(scene,shots)):
   data=[f for q,b in zip(shots,seq) if scene(q)==location for f in b]
   p=load(location);stats=p.evaluate('data=>window.audit(data)',data);p.close()
   assert not stats['rendered'] and stats['poses']==len(data)
   print(location,stats,flush=True)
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
 for p in [*sorted(ROOT.glob('*.js')),*ROOT.glob('*.py'),ROOT/'project.json',ROOT/'studio.html',*sorted((ROOT/'models').rglob('*')),*sorted((ROOT/'assets').rglob('*'))]:
  if p.is_file():h.update(p.relative_to(ROOT).as_posix().encode());h.update(p.read_bytes())
 return h.hexdigest()[:14]

def render(args):
 if project.get('draft'):raise SystemExit('Add your own story and assets, then set draft to false in project.json.')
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
   if page is None or location!=scene(q):
    if page:page.close()
    location=scene(q);page=load(location,args.width,args.clean)
   print(f"[{j}/{len(shots)}] {q['key']}",flush=True)
   encode(page,frameset,path,args.fps,args.width)
 playlist=cache/'clips.txt';playlist.write_text(''.join(f"file '{f.name}'\n" for f in files),encoding='ascii')
 target=output/f"{project['title']}-{args.width}x{args.width*16//9}-{args.fps}fps{'-clean' if args.clean else ''}.mp4"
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
