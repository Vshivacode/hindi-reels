from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,webbrowser,sys
d=Path(__file__).resolve().parent
os.chdir(d.parent)
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def send_head(self):
  p=Path(self.translate_path(self.path)).resolve()
  if not p.is_relative_to(d.parent) or not p.is_file() or p.suffix.lower() not in ('.png','.jpg','.js','.html','.glb','.bin','.hdr','.mp3','.svg'):
   self.send_error(404);return
  return super().send_head()
with ThreadingHTTPServer(('127.0.0.1',8788 if '--test' in sys.argv else 0),Local) as server:
 url=f'http://127.0.0.1:{server.server_port}/{d.name}/Hook.html'
 print(url,flush=True)
 if '--test' not in sys.argv:webbrowser.open(url)
 try:server.serve_forever()
 except KeyboardInterrupt:pass
