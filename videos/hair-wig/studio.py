"""python studio.py             open the player
python studio.py board [ids]   write storyboard images and STORYBOARD.jpg
python studio.py render [ids]  render the 1080p video, one file per shot, then join them"""
import base64, os, shutil, subprocess, sys, threading, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
COLS = 6


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def moments(s):
    return s.get('at') or [s['sec'] * .82]


def sheet(frames, panels, target, cols, width):
    from PIL import Image, ImageDraw, ImageFont
    height = width * 16 // 9
    bar, gap = 44, 8
    rows = -(-len(frames) // cols)
    out = Image.new('RGB', (cols * (width + gap) + gap, rows * (height + bar + gap) + gap), (18, 20, 24))
    draw = ImageDraw.Draw(out)
    font = ImageFont.load_default(size=21)
    for i, path in enumerate(frames):
        s, t = panels[i]
        x, y = gap + i % cols * (width + gap), gap + i // cols * (height + bar + gap)
        draw.text((x + 6, y + 9), f"{s['id']}   {s['start'] + t:.1f}s", fill=(255, 177, 59), font=font)
        out.paste(Image.open(path).convert('RGB').resize((width, height), Image.LANCZOS), (x, y + bar))
    out.save(target, quality=92)
    print(target, out.size, flush=True)


def browser(api, url, errors):
    exe = os.environ.get('CHROME_PATH')
    launch = {'executable_path': exe} if exe else {'channel': 'chrome'}
    extra = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'] if exe else []
    chrome = api.chromium.launch(args=extra + ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **launch)
    page = chrome.new_page()
    page.set_default_timeout(600000)
    page.on('pageerror', lambda e: (errors.append(str(e)), print('ERROR', str(e)[:500], flush=True)))
    page.on('console', lambda m: (errors.append(m.text), print('CONSOLE ERROR', m.text[:500], flush=True)) if m.type == 'error' else None)
    page.goto(url)
    page.wait_for_function('!!window.board', timeout=240000)
    return chrome, page


def frame(page, n):
    return base64.b64decode(page.evaluate('n=>board.frame(n)', n))


def board(url, only):
    from playwright.sync_api import sync_playwright
    out = ROOT / 'storyboard'
    out.mkdir(exist_ok=True)
    errors = []
    with sync_playwright() as api:
        chrome, page = browser(api, url + '?capture', errors)
        shots, total, fps = page.evaluate('[board.shots, board.total, board.FPS]')
        for s in shots:
            if not only or s['id'] in only:
                for t in moments(s):
                    (out / f"{s['id']}-{t:.1f}.jpg").write_bytes(frame(page, min(round((s['start'] + t) * fps), total - 1)))
                print('board', s['id'], flush=True)
        chrome.close()
    if errors:
        raise SystemExit('Browser reported errors')
    panels = [(s, t) for s in shots for t in moments(s)]
    frames = [out / f"{s['id']}-{t:.1f}.jpg" for s, t in panels]
    if all(f.exists() for f in frames):
        sheet(frames, panels, ROOT / 'STORYBOARD.jpg', COLS, 360)


def render(url, only):
    from playwright.sync_api import sync_playwright
    ffmpeg = os.environ.get('FFMPEG') or shutil.which('ffmpeg') or sys.exit('ffmpeg was not found')
    work, out = ROOT / 'work', ROOT / 'output'
    work.mkdir(exist_ok=True)
    out.mkdir(exist_ok=True)
    errors = []
    with sync_playwright() as api:
        chrome, page = browser(api, url + '?capture&scale=1.5', errors)
        shots, total, fps = page.evaluate('[board.shots, board.total, board.FPS]')
        edges = [round(s['start'] * fps) for s in shots] + [total]
        for i, s in enumerate(shots):
            target, claim = work / f"{s['id']}.mp4", work / f"{s['id']}.part.mp4"
            if (only and s['id'] not in only) or target.exists():
                continue
            enc = subprocess.Popen([ffmpeg, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps), '-i', '-',
                                    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
                                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '1', str(claim)], stdin=subprocess.PIPE)
            for n in range(edges[i], edges[i + 1]):
                enc.stdin.write(frame(page, n))
            enc.stdin.close()
            if enc.wait() or errors:
                raise SystemExit(f"Shot {s['id']} failed")
            claim.rename(target)
            print('done', s['id'], edges[i + 1] - edges[i], flush=True)
        chrome.close()
    parts = [work / f"{s['id']}.mp4" for s in shots]
    if all(p.exists() for p in parts):
        listing = work / 'list.txt'
        listing.write_text(''.join(f"file '{p.name}'\n" for p in parts))
        final = out / 'Pura-Scene-Hair-To-Wig-1080x1920.mp4'
        wav = next((ROOT / n for n in ('hair-wig-mix.wav', 'hair-wig-audio.wav') if (ROOT / n).exists()), None)
        if wav:
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-f', 'concat', '-i', str(listing), '-i', str(wav),
                            '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                            '-shortest', '-movflags', '+faststart', str(final)], check=True)
        else:
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-f', 'concat', '-i', str(listing), '-c', 'copy', '-movflags', '+faststart', str(final)], check=True)
        print(final)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Local, directory=str(ROOT))) as server:
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        if len(sys.argv) > 1 and sys.argv[1] in ('board', 'render'):
            threading.Thread(target=server.serve_forever, daemon=True).start()
            {'board': board, 'render': render}[sys.argv[1]](url, set(sys.argv[2:]))
        else:
            print(url)
            webbrowser.open(url)
            server.serve_forever()
