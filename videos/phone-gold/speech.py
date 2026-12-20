"""Hand-transcribed Hindi phones. Align to local sound features at 10 ms resolution."""
import numpy as np
# Capital letters mark long vowels, aspirates and retroflex consonants.
LINES={
 15:('buyer','bh a y A | f O n m E s O n A h ai n A'),
 16:('seller','p ai l E d i kh A t O s a h I'),
 11:('buyer','bh a y A m E r E f O n k E | k i t n E p ai s E d O g E'),
 13:('seller','D E Rh s au r u p a y A d U N g A'),
 17:('buyer','b a s')}
# jaw, round, spread, lip seal, lower lip against teeth
def target(p):
 if p=='|':return [0,0,0,0,0]
 if p in ('p','bh','b','m'):return [0,0,0,1,0]
 if p=='f':return [.09,0,.12,0,1]
 if p in ('O','u','U','au'):return [.4 if p=='O' else .26,.95,0,0,0]
 if p in ('I','i','E','ai','y'):return [.38 if p in ('E','ai') else .2,0,.85,0,0]
 if p in ('a','A'):return [.93 if p=='A' else .65,0,.08,0,0]
 if p=='s':return [.12,0,.48,0,0]
 return [.23,.05,.1,0,0]
def align(n,data,fps):
 if n not in LINES:return None
 who,text=LINES[n];phones=text.split()
 # Dynamic programming with phone duration priors and acoustic closure/frication costs.
 x=np.pad(data,(120,360))
 frames=np.lib.stride_tricks.sliding_window_view(x,480)[::240]
 power=np.abs(np.fft.rfft(frames*np.hanning(480),axis=1))**2
 amp=np.sqrt(power.sum(1))
 energy=np.clip(amp/(np.percentile(amp,88)+1e-7),0,1)
 hiss=power[:,65:].sum(1)/(power.sum(1)+1e-8)
 def weight(p):return 1.85 if p in ['A','O','U','E','I','ai','au'] else 1.4 if p=='|' else 1
 weights=np.array([weight(p) for p in phones])
 length=max(len(phones)*2,int(np.flatnonzero(energy>.035)[-1])+1 if energy.any() else len(energy))
 length=min(len(energy),length)
 dur=weights*length/weights.sum()
 dp=np.full(length+1,np.inf);dp[0]=0;back=[]
 for j,p in enumerate(phones):
  if p in ['p','b','bh','|','kh']:cost=energy*1.4
  elif p in ['s','f','h']:cost=.48-np.minimum(.45,hiss)
  elif p in ['m','n','N','l','r','y']:cost=.4*np.abs(energy-.4)
  elif p in ['d','D','Rh','g','t','k']:cost=.65*energy
  else:cost=.88*(1-energy)+hiss
  integral=np.r_[0,np.cumsum(cost[:length])]
  best=np.full_like(dp,np.inf);origin=np.zeros(length+1,int)
  for width in range(max(1,int(dur[j]*.32)),min(length,int(dur[j]*2.6))+1):
   score=dp[:-width]+integral[width:]-integral[:-width]+2.4*(width/dur[j]-1)**2
   improve=score<best[width:]
   best[width:][improve]=score[improve];origin[width:][improve]=width
  dp=best;back.append(origin)
 assert np.isfinite(dp[length])
 end=length;track=np.zeros((len(energy),5));marks=[]
 for p,row in reversed(list(zip(phones,back))):
  begin=end-int(row[end]);track[begin:end]=target(p)
  marks.append([p,begin*10,end*10]);end=begin
 assert end==0
 track[:,0]*=np.clip(energy*3+.16,0,1)
 # Blend neighbouring shapes and anticipate the sound by one centisecond.
 idx=np.minimum(len(track)-1,np.rint((np.arange(len(data)//(24000//fps))+.5)*100/fps+1).astype(int))
 out=np.stack([np.convolve(v,[.07,.23,.4,.23,.07],'same')[idx] for v in track.T],axis=1)
 out[:,0]*=1-out[:,3]
 return dict(actor=who,mouth=out.round(4).tolist(),phones=list(reversed(marks)))
