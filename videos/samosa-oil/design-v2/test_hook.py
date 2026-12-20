from playwright.sync_api import sync_playwright
from PIL import Image
import io,os
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--mute-audio'])
 t=b.new_page(viewport={'width':780,'height':620});t.on('pageerror',lambda e:print(e,flush=True));t.on('console',lambda m:print(m.text[:160],flush=True) if m.type=='error' else None)
 t.goto('http://127.0.0.1:8788/design-v2/Hook.html')
 t.wait_for_function("window.seekHook!==undefined",timeout=120000)
 print('ready',flush=True)
 proof=Image.new('RGB',(960,572))
 for j,x in enumerate([0,.81,1.61,2.87,3.45,4.45,5.94,7.84]):
  t.evaluate('x=>window.seekHook(x)',x)
  im=Image.open(io.BytesIO(t.locator('#stage').screenshot()))
  proof.paste(im.resize((160,286)),(j%6*160,j//6*286))
 proof.save(os.environ['TEMP']+'/ho2.jpg',quality=94)
 t.click('#play');t.wait_for_timeout(8450)
 print(t.inner_text('#time'),t.inner_text('#play'));b.close()
