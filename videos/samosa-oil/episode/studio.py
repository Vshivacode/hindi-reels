import os,sys,threading,subprocess,base64,webbrowser,shutil,io
from pathlib import Path
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from PIL import Image,ImageDraw,ImageStat
ROOT=Path(__file__).resolve().parents[1]
REVIEW=ROOT/'review';REVIEW.mkdir(exist_ok=True)
os.chdir(ROOT)
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_head(self):
  p=Path(self.translate_path(self.path)).resolve()
  if self.headers.get('Host')!=f'127.0.0.1:{self.server.server_port}' or not p.is_relative_to(ROOT) or not p.is_file() or p.suffix not in ('.html','.js','.jpg','.png','.wav','.glb','.bin','.hdr'):
   self.send_error(404);return
  return super().send_head()
@contextmanager
def browser(url,software=False):
 from playwright.sync_api import sync_playwright
 with sync_playwright() as api:
  args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--mute-audio']
  if software:args.extend(['--use-gl=angle','--use-angle=swiftshader'])
  b=api.chromium.launch(channel='chrome',args=args)
  page=b.new_page()
  errors=[]
  def error(msg):errors.append(str(msg));print(str(msg)[:460],flush=True)
  page.on('pageerror',error)
  page.on('console',lambda m:error(m.text) if m.type=='error' else None)
  page.goto(url);page.wait_for_function('!!window.studio',timeout=90000)
  try:yield page,errors
  finally:b.close()
def check(url):
 with browser(url+'?export') as (page,errors):
  shots=page.evaluate('studio.shots')
  imgs=[]
  for s in shots:
   print(s['i'],s['id'],flush=True)
   mid=(s['start']+s['end'])*.5
   page.evaluate("""async s=>{await studio.show((s.start+s.end)*.5);
   const o=studio.cache.get(s.i);for(const t of [s.start,s.end-.00001]){o.update(t);o.g.updateMatrixWorld(true);o.g.traverse(n=>{if(!n.matrixWorld.elements.every(Number.isFinite)) throw Error('invalid transform '+s.id)})}}""",s)
   # Capture early and late samples inside multi-beat shots for visual QA
   stamps=[s['start']+0.12*(s['end']-s['start']),s['start']+0.72*(s['end']-s['start'])]
   for ts in stamps:
    b64=page.evaluate('t=>studio.frame(t)',ts)
    im=Image.open(io.BytesIO(base64.b64decode(b64))).resize((360,640))
    lum=ImageStat.Stat(im.convert('L')).mean[0]/255*100
    d=ImageDraw.Draw(im)
    d.rectangle([6,6,210,30],fill=(16,20,24))
    d.text((12,11),f"{s['id']} t={ts:.2f}s L={lum:.0f}%",fill=(255,225,130))
    imgs.append(im)
   if errors:raise RuntimeError('Browser reported errors')
  # Save contact sheets (14 tiles -> 7x2 or 4-col grid across 2 sheets)
  for si,chunk in enumerate([imgs[:12],imgs[12:]],1):
   if not chunk:continue
   cols=4;rows=(len(chunk)+cols-1)//cols;tw,th=chunk[0].size
   sheet=Image.new('RGB',(cols*tw,rows*th),(18,20,22))
   for k,im in enumerate(chunk):sheet.paste(im,((k%cols)*tw,(k//cols)*th))
   sheet.save(REVIEW/f'shots_sheet_{si}.jpg',quality=90)
   print(f"Saved review/shots_sheet_{si}.jpg",flush=True)
  print('Checked all shots cleanly')
def export(url,software=False):
 output=ROOT/'output';output.mkdir(exist_ok=True)
 target=output/'samosa-oil-pura-scene.mp4'
 if target.exists():raise FileExistsError('Rename the previous export first: '+str(target))
 temp=target.with_suffix('.partial.mp4')
 if temp.exists():temp.unlink()
 if not shutil.which('ffmpeg'):raise RuntimeError('Install FFmpeg first')
 with browser(url+'?export',software=software) as (page,errors):
  ff=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-n','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-i','samosa-oil-audio.wav','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','artist=@pura_scene','-metadata','title=Chintu Bhai aur kaale tel ka raaz','-shortest',str(temp)],stdin=subprocess.PIPE)
  retry_sw=False
  try:
   fps=30
   count=round(page.evaluate('studio.shots.at(-1).end')*fps)
   for i in range(count):
    frame=page.evaluate('t=>studio.frame(t)',i/fps)
    if errors:
     if not software:
      retry_sw=True;break
     raise RuntimeError('Browser rendering error')
    ff.stdin.write(base64.b64decode(frame))
    if i%30==0:print(i,'/',count,flush=True)
   if not retry_sw:
    ff.stdin.close()
    if ff.wait():raise RuntimeError('FFmpeg failed')
    temp.rename(target);print(target)
  finally:
   if ff.poll() is None:ff.kill();ff.wait()
  if retry_sw:
   print('Hardware WebGL shader failed; retrying with SwiftShader software rendering...',flush=True)
   export(url,software=True)
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),Local) as server:
  url=f'http://127.0.0.1:{server.server_port}/episode/index.html'
  if len(sys.argv)==1:
   print(url,flush=True);webbrowser.open(url);server.serve_forever()
  else:
   threading.Thread(target=server.serve_forever,daemon=True).start()
   if sys.argv[1]=='check':check(url)
   elif sys.argv[1]=='export':export(url,software='--software' in sys.argv[2:])
   else:raise SystemExit('Expected check or export')
