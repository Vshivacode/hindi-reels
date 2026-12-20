import os,webbrowser,threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
os.chdir(Path(__file__).resolve().parent)
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
url=f'http://127.0.0.1:{server.server_port}/'
print('Sarrafa V2',url,'Close this window to stop the preview.')
threading.Timer(.45,lambda:webbrowser.open(url)).start()
server.serve_forever()

