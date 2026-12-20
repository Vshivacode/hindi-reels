from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import base64,threading,sys,os
here=Path(__file__).resolve().parent
os.chdir(here.parent)
class Static(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with ThreadingHTTPServer(('127.0.0.1',0),Static) as server,sync_playwright() as p:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 page=b.new_page()
 page.on('pageerror',lambda e:print(e,flush=True));page.on('console',lambda m: print(m.text[:300],flush=True) if m.type in ['error','log'] else None)
 page.goto(f'http://127.0.0.1:{server.server_port}/{here.name}/')
 page.wait_for_function('window.draw!==undefined',timeout=35000)
 for name in sys.argv[1:]:
  data=page.evaluate('n=>draw(n)',name)
  (here/'stills'/f'{name}.png').write_bytes(base64.b64decode(data))
  print(name,flush=True)
 b.close();server.shutdown()

