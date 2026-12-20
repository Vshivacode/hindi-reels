from studio import *
with ThreadingHTTPServer(('127.0.0.1',0),Local) as srv:
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 with browser(f'http://127.0.0.1:{srv.server_port}/episode/index.html') as (page,errors):
  page.wait_for_function("!document.getElementById('go').disabled",timeout=120000)
  print(page.evaluate("document.querySelector('audio').duration"),flush=True)
  page.evaluate('studio.play()')
  page.wait_for_function("document.querySelector('audio').currentTime>.15",timeout=60000)
  page.evaluate('studio.pause()')
  print('playback ok',flush=True)
  for t in [23.9,41.53,49.43,4.31]:
   page.evaluate("t=>studio.jump(t)",t)
   print(t,page.locator('#info').text_content(),flush=True)
  assert not errors
