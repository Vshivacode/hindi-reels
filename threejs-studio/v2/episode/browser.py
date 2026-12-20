from pathlib import Path
import contextlib,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT.parent),**kwargs)
 def log_message(self,*args):pass
@contextlib.contextmanager
def player(check=False,software=False):
 with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as p:
  threading.Thread(target=server.serve_forever,daemon=True).start()
  browser=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader']+(['--use-angle=swiftshader'] if software else []))
  try:
   def load(shop,width=720,clean=False):
    page=browser.new_page();page.set_default_timeout(180000)
    page.on('pageerror',lambda err:print('Browser error:',err,flush=True))
    page.on('console',lambda m:print(m.text[:500],flush=True) if m.type=='error' else None)
    args=f'w={width}'+('&shop' if shop else '')+('&low' if width<720 else '')+('&check' if check else '')+('&clean' if clean else '')
    page.goto(f'http://127.0.0.1:{server.server_port}/episode/studio.html?{args}',wait_until='commit')
    page.wait_for_function("window.ready || window.failure")
    err=page.evaluate('window.failure')
    if err:raise RuntimeError(err)
    return page
   yield load
  finally:
   browser.close();server.shutdown()
