import os,subprocess,numpy as np
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',os.path.expanduser('~/Downloads/Video-51789.mp4'),'-t','19','-ar','16000','-ac','1','-f','f32le','-']),dtype='f4')
model=WhisperModel('medium',local_files_only=True,device='cpu',cpu_threads=4,compute_type='int8')
segments,info=model.transcribe(a,beam_size=2,task='translate')
print(info.language,info.language_probability)
for s in segments:print(s.start,s.end,s.text)
