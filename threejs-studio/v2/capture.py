from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,base64,sys
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 t=b.new_page();t.on('pageerror',lambda x: print('ERROR',x,x.stack,flush=True));t.on('console',lambda x:print(x.text[:320],flush=True))
 mode=sys.argv[1];t.goto(f'http://127.0.0.1:{s.server_port}/?capture&'+mode,wait_until='commit')
 t.wait_for_function('window.ready===true',timeout=125000)
 print(t.evaluate('window.inspectRig()'),flush=True)
 for item in sys.argv[2:]:
  if item=='--verify':continue
  parts=item.split('-');i=int(parts[0]);sec=float(parts[1]) if len(parts)>1 else None
  data=t.evaluate('a=>window.snap(a)',[i,sec]);Path('renders/'+mode+item+'.png').write_bytes(base64.b64decode(data.split(',')[1]));print('Saved',item,flush=True)
 if '--verify' in sys.argv:
  print('Buttons',t.locator('section button').count())
  t.evaluate('''async()=>{document.querySelector('#play').click(); await new Promise(r=>setTimeout(r,530)); document.querySelector('#play').click()}''')
  print('Played',t.locator('output').text_content())
  print('Scrub',t.evaluate('''()=>{let a=document.querySelector('input');a.value=3.5;a.dispatchEvent(new Event('input'));return document.querySelector('output').textContent}'''))
 b.close()
