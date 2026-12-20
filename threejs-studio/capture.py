from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,base64,sys
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 t=b.new_page();t.on('pageerror',lambda x: print('ERROR',x,x.stack,flush=True));t.on('console',lambda x:print(x.text[:260],flush=True))
 t.goto(f'http://127.0.0.1:{s.server_port}/',wait_until='commit')
 t.wait_for_function('window.ready===true',timeout=125000)
 for i in sys.argv[1:] or '01234':
  data=t.evaluate('i=>window.snap(i)',int(i));Path('renders/'+i+'.png').write_bytes(base64.b64decode(data.split(',')[1]));print('Saved',i,flush=True)
 b.close()
