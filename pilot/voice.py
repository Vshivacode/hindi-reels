import asyncio,edge_tts
from pathlib import Path
root=Path(__file__).resolve().parent/'audio'
lines=[
'सोचो, ट्रेन की कमान तुम्हारे हाथ में है।',
'रफ़्तार, एक सौ दस।',
'और अचानक, तुम्हारी आँख लग गई।',
'ट्रेन दौड़ रही है।',
'हाथ भी नहीं हिला।',
'अब ब्रेक कौन लगाएगा?',
'यहीं काम आता है',
'विजिलेंस कंट्रोल डिवाइस।']
async def main():
 for i,line in enumerate(lines):
  p=root/f'voice{i}.mp3'
  if p.exists() and p.stat().st_size:continue
  for attempt in range(3):
   try:
    await edge_tts.Communicate(line,'hi-IN-MadhurNeural',rate='+10%').save(str(p));break
   except Exception as err:print(err,flush=True)
if __name__=='__main__':asyncio.run(main())
