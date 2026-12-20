"""Local viewer. Prepare sound and pose data in memory, never encode video."""
import io, wave, webbrowser, json, argparse
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from render import ROOT,frames,build,mix,RATE,scene,project

def prepare(fps):
 shots,voice=build(fps,offline=True)
 seq=[dict(f,location=scene(q)) for q,b in zip(shots,frames(shots,fps)) for f in b]
 audio=io.BytesIO()
 with wave.open(audio,'wb') as wav:
  wav.setparams((1,2,RATE,0,'NONE','not compressed'))
  wav.writeframes(mix(voice,shots,fps).tobytes())
 return {'/timeline':('application/json',json.dumps(dict(title=project['title'],fps=fps,frames=seq)).encode()),
         '/sound':('audio/wav',audio.getvalue())}

class Viewer(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
 def send_head(self):
  path=urlsplit(self.path).path
  if self.headers.get('Host')!=f'127.0.0.1:{self.server.server_port}':
   self.send_error(403);return
  if path in self.server.payload:
   kind,data=self.server.payload[path]
   self.send_response(200);self.send_header('Content-Type',kind)
   self.send_header('Content-Length',str(len(data)));self.end_headers()
   return io.BytesIO(data)
  if path=='/':self.path='/preview.html'
  file=ROOT.joinpath(self.translate_path(self.path)).resolve()
  if not file.is_relative_to(ROOT) or not file.is_file():
   self.send_error(404);return
  rel=file.relative_to(ROOT)
  if not ((len(rel.parts)==1 and file.suffix in ('.html','.js','.json')) or rel.parts[0] in ('assets','models','node_modules')):
   self.send_error(403);return
  return super().send_head()

if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('--port',type=int,default=0)
 p.add_argument('--fps',type=int,choices=(24,30),default=30)
 p.add_argument('--no-open',action='store_true')
 args=p.parse_args()
 print('Preparing local dialogue and shot timings...',flush=True)
 payload=prepare(args.fps)
 with ThreadingHTTPServer(('127.0.0.1',args.port),Viewer) as server:
  server.payload=payload
  url=f'http://127.0.0.1:{server.server_port}/'
  print(url,'  Keep this window open. Ctrl+C stops preview.',flush=True)
  if not args.no_open:webbrowser.open(url)
  try:server.serve_forever()
  except KeyboardInterrupt:pass
