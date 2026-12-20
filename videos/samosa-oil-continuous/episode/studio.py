import base64, io, math, os, shutil, subprocess, sys, threading, webbrowser
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
REVIEW = ROOT / 'review'
REVIEW.mkdir(exist_ok=True)


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_head(self):
        p = Path(self.translate_path(self.path)).resolve()
        if (
            self.headers.get('Host') != f'127.0.0.1:{self.server.server_port}'
            or not p.is_relative_to(ROOT)
            or not p.is_file()
            or p.suffix not in ('.html', '.js', '.jpg', '.png', '.wav', '.glb', '.bin', '.hdr')
        ):
            self.send_error(404)
            return
        return super().send_head()


@contextmanager
def browser(url):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as api:
        b = api.chromium.launch(
            channel='chrome',
            args=['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
        )
        page = b.new_page()
        errors = []

        def error(msg):
            errors.append(str(msg))
            print(str(msg)[:460], flush=True)

        page.on('pageerror', error)
        page.on('console', lambda m: error(m.text) if m.type == 'error' else None)
        page.goto(url)
        page.wait_for_function('!!window.studio', timeout=120000)
        try:
            yield page, errors
        finally:
            b.close()


def save_world_map(map_data):
    W, H = 1800, 560
    im = Image.new('RGB', (W, H), (236, 232, 224))
    draw = ImageDraw.Draw(im)

    def pt(x, z):
        px = int((x + 15) / 290 * (W - 60) + 30)
        pz = int((z + 6) / 24 * (H - 120) + 80)
        return px, pz

    for zn in map_data['zones']:
        x0, _ = pt(zn['x0'], 0)
        x1, _ = pt(zn['x1'], 0)
        draw.rectangle([x0, 52, x1, H - 30], fill=(224, 220, 210), outline=(170, 165, 155), width=2)
        draw.text((x0 + 8, 28), zn['name'], fill=(30, 40, 45))

    road_pts = [pt(r['x'], r['z']) for r in map_data['road']]
    draw.line(road_pts, fill=(95, 102, 108), width=16)

    for key, col in [('vanPts', (235, 160, 40)), ('busPts', (190, 45, 40)), ('truckPts', (40, 130, 110))]:
        pts = [pt(p['x'], p['z']) for p in map_data[key]]
        draw.line(pts, fill=col, width=4)

    cam_pts = [pt(p['x'], p['z']) for p in map_data['camPts']]
    draw.line(cam_pts, fill=(35, 95, 220), width=3)

    for c in map_data['crowd']:
        p0 = pt(c['x0'] - c['span'], c['z0'])
        p1 = pt(c['x0'] + c['span'], c['z0'])
        draw.line([p0, p1], fill=(150, 60, 160), width=2)

    draw.rectangle([20, H - 26, W - 20, H - 4], fill=(28, 34, 38))
    draw.text((32, H - 21), 'MAP KEY:  Grey=Road   Blue=Camera Spline   Orange=Van   Red=Bus   Teal=Truck   Purple=Crowd Loops', fill=(245, 240, 220))
    im.save(REVIEW / 'world_map.png')
    print(f"Saved {REVIEW / 'world_map.png'}", flush=True)


def check(url):
    with browser(url) as (page, errors):
        # 1. AABB overlap test
        overlaps = page.evaluate('studio.checkOverlaps()')
        print('AABB Overlaps:', overlaps, flush=True)
        assert len(overlaps) == 0, f'Hero props overlap > 2%: {overlaps}'

        # 2. Gate A Top-Down Map
        save_world_map(page.evaluate('studio.getMapData()'))

        # 3. Camera Continuity & Vehicle Wheel Physics across dense 0.05s steps
        telemetry = page.evaluate("""() => {
            const dur = studio.duration, out = [];
            for (let t = 0; t <= dur; t += 0.05) {
                const st = studio.show(t);
                out.push({
                    t: Number(t.toFixed(2)),
                    seq: st.seq.id,
                    cam: st.camPos,
                    vanDist: st.vanState.dist, vanSpin: st.vanState.wheelSpin,
                    busDist: st.busState.dist, busSpin: st.busState.wheelSpin,
                    truckDist: st.truckState.dist, truckSpin: st.truckState.wheelSpin
                });
            }
            return out;
        }""")

        cuts = []
        seq_runs = {}
        prev = None
        for row in telemetry:
            sid = row['seq']
            seq_runs.setdefault(sid, [row['t'], row['t']])
            seq_runs[sid][1] = row['t']
            if prev is not None and row['seq'] == prev['seq']:
                dp = math.dist(row['cam'], prev['cam'])
                if dp > 2.2:
                    cuts.append((prev['t'], row['t'], sid, round(dp, 2)))
            elif prev is not None and row['seq'] != prev['seq']:
                cuts.append((prev['t'], row['t'], f"{prev['seq']}->{sid}", 'SEQ_CUT'))
            prev = row

        # Verify wheel physics exactness: abs(wheelSpin - (-dist / radius)) <= 0.05
        for veh, r in [('van', 0.23), ('bus', 0.44), ('truck', 0.44)]:
            d = telemetry[-1][f'{veh}Dist']
            sp = telemetry[-1][f'{veh}Spin']
            expected = -d / r
            err = abs(sp - expected) / max(1e-4, abs(expected))
            print(f'Vehicle {veh:5s}: dist={d:6.2f}m  spin={sp:7.2f} rad  wheel_err={err*100:.2f}%', flush=True)
            assert d > 20.0, f'{veh} did not travel enough ({d:.2f}m)'
            assert err < 0.05, f'{veh} wheel spin mismatch {err*100:.2f}%'

        long_seqs = [sid for sid, (a, b) in seq_runs.items() if (b - a) >= 7.8]
        print(f'Camera cuts={len(cuts)} (max 6), Sequences >=8s={len(long_seqs)} ({long_seqs})', flush=True)
        assert len(cuts) <= 6, f'Too many camera cuts: {cuts}'
        assert len(long_seqs) >= 4, f'Fewer than 4 sequences >= 8s: {seq_runs}'

        # 4. Generate 6-up sequence contact sheets & check brightness
        seqs = page.evaluate('studio.sequences')
        for idx, sq in enumerate(seqs, 1):
            t0, t1 = sq['t0'], sq['t1']
            stamps = [t0 + (t1 - t0) * (k / 5.0) * 0.96 + 0.02 for k in range(6)]
            imgs, brights = [], []
            for ts in stamps:
                b64 = page.evaluate('t => studio.frame(t)', ts)
                im = Image.open(io.BytesIO(base64.b64decode(b64)))
                lum = ImageStat.Stat(im.convert('L')).mean[0] / 255.0 * 100.0
                brights.append(lum)
                draw = ImageDraw.Draw(im)
                draw.rectangle([8, 8, 200, 34], fill=(16, 20, 24))
                draw.text((14, 14), f"{sq['id']}  t={ts:.2f}s  L={lum:.0f}%", fill=(255, 225, 130))
                imgs.append(im)
            w, h = imgs[0].size
            sheet = Image.new('RGB', (3 * w, 2 * h))
            for k, im in enumerate(imgs):
                sheet.paste(im, ((k % 3) * w, (k // 3) * h))
            out_jpg = REVIEW / f'seq_{idx}.jpg'
            sheet.save(out_jpg, quality=90)
            avg_b = sum(brights) / len(brights)
            print(f"Sequence {idx} ({sq['id']}): {t1-t0:.2f}s, mean brightness={avg_b:.1f}% -> {out_jpg.name}", flush=True)

        if errors:
            raise RuntimeError(f'Browser reported errors: {errors}')
        print('ALL GATE CHECKS PASSED CLEANLY.', flush=True)


def export(url):
    output = ROOT / 'output'
    output.mkdir(exist_ok=True)
    target = output / 'samosa-oil-pura-scene.mp4'
    if target.exists():
        raise FileExistsError('Rename the previous export first: ' + str(target))
    temp = target.with_suffix('.partial.mp4')
    if temp.exists():
        raise FileExistsError(temp)
    if not shutil.which('ffmpeg'):
        raise RuntimeError('Install FFmpeg first')
    with browser(url + '?export') as (page, errors):
        ff = subprocess.Popen(
            [
                'ffmpeg', '-hide_banner', '-loglevel', 'error', '-n', '-f', 'image2pipe',
                '-framerate', '30', '-vcodec', 'mjpeg', '-i', 'pipe:0', '-i', 'samosa-oil-audio.wav',
                '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libx264', '-preset', 'fast', '-crf', '16',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
                '-metadata', 'artist=@pura_scene', '-metadata', 'title=Chintu Bhai aur kaale tel ka raaz',
                '-shortest', str(temp),
            ],
            stdin=subprocess.PIPE,
        )
        try:
            fps = 30
            count = round(page.evaluate('studio.duration') * fps)
            for i in range(count):
                frame = page.evaluate('t=>studio.frame(t)', i / fps)
                if errors:
                    raise RuntimeError('Browser rendering error')
                ff.stdin.write(base64.b64decode(frame))
                if i % 30 == 0:
                    print(i, '/', count, flush=True)
            ff.stdin.close()
            if ff.wait():
                raise RuntimeError('FFmpeg failed')
            temp.rename(target)
            print(target)
        finally:
            if ff.poll() is None:
                ff.kill()
                ff.wait()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Local) as server:
        url = f'http://127.0.0.1:{server.server_port}/episode/index.html'
        if len(sys.argv) == 1:
            print(url, flush=True)
            webbrowser.open(url)
            server.serve_forever()
        else:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            if sys.argv[1] == 'check':
                check(url)
            elif sys.argv[1] == 'export':
                export(url)
            else:
                raise SystemExit('Expected check or export')
