import asyncio,edge_tts,subprocess
from pathlib import Path
async def run(i,t):
 p=Path(f'hook-{i}.mp3')
 if not p.exists():
  await asyncio.wait_for(edge_tts.Communicate(t,'hi-IN-MadhurNeural',rate='+8%',pitch='+3Hz').save(str(p)),25)
 print(i,subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]))
async def main():
 await asyncio.gather(run(1,'चिंटू ने तो समोसा सूँघकर छोड़ दिया!'),run(2,'फिर ये आदमी उसी काले तेल के पैसे क्यों दे रहा है?'))
asyncio.run(main())
