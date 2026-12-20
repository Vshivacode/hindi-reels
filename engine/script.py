import json
from pathlib import Path
def spoken(text):return text
def parts():
 for n,(key,beat) in enumerate(json.loads(Path('project.json').read_text('utf-8-sig'))['beats'].items(),1):
  phrases=beat['captions']
  yield n,beat.get('voice',' '.join(phrases)),[(key,phrases)]
