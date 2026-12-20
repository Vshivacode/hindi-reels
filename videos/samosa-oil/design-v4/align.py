from faster_whisper import WhisperModel
m=WhisperModel("medium",device="cpu",compute_type="int8",local_files_only=True)
for seg in m.transcribe("../samosa-oil-audio.wav",language="hi",clip_timestamps="0,17",word_timestamps=True,beam_size=2)[0]:
 for w in seg.words:print(w.start,w.end,w.word)
