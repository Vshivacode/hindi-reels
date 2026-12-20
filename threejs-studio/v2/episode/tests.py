"""Fast offline checks. No browser rendering or media output."""
import unittest
from unittest.mock import patch
import json
from render import *
class EpisodeTests(unittest.TestCase):
 def test_timeline(self):
  for fps in (24,30):
   meta,voice=build(fps,dry=True)
   plans=frames(meta,fps)
   assert len(meta)==30
   assert sum(len(block) for block in plans)*RATE==fps*len(voice)
   for block in plans:
    assert all(f['caption'] and 0<=f['lip']<=1 for f in block)
    assert all(block[i]['at']<block[i+1]['at'] for i in range(len(block)-1))
   assert all(('दूँगा' not in f['caption'] or f['key']=='offer') for batch in plans for f in batch)
 def test_resume(self):
  with patch('render.sp.check_output',return_value=json.dumps({'streams':[{'codec_type':'video','nb_frames':'43'}]})):
   assert valid(Path('render.py'),43) and not valid(Path('render.py'),42)
   assert not valid(Path('render.py'),43,True)
  with patch('render.sp.check_output',return_value=json.dumps({'streams':[{'codec_type':'video','nb_frames':'43'},{'codec_type':'audio'}]})):
   assert valid(Path('render.py'),43,True)
 def test_audio_cache_key(self):
  cfg=argparse.Namespace(width=720,fps=30,clean=False)
  q,_=build(30,dry=True)
  key=fingerprint(cfg,q)
  assert key==fingerprint(cfg,q)
  cfg.clean=True
  assert key!=fingerprint(cfg,q)
 def test_ffmpeg_flags(self):
  for name in ['ffmpeg','ffprobe']:assert shutil.which(name)
  assert 'framerate' in sp.check_output(['ffmpeg','-v','quiet','-h','demuxer=image2pipe'],text=True)
if __name__=='__main__':unittest.main()
