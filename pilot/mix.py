import soundfile as sf,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from pathlib import Path
root=Path(__file__).resolve().parent/'audio'
sr=48000
rng=np.random.default_rng(434)
mix=np.zeros((sr*15,2))
def at(st,y,pan=0):
 n=int(st*sr);y=y[:len(mix)-n]
 mix[n:n+len(y),0]+=y*(1-pan*.85)
 mix[n:n+len(y),1]+=y*(1+pan*.85)
def axis(d):return np.arange(round(sr*d))/sr
def noise(t,lo,hi):
 a=sosfilt(butter(3,[lo,hi],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
 return a/np.std(a)
def tone(f,t):return np.sin(2*np.pi*f*t)
def drop(start,a):
 t=axis(.67);at(start,a*np.sin(2*np.pi*(46*t-3.7*np.exp(-39*t)))*np.exp(-7*t))
def sweep(st,d,a):
 t=axis(d);x=t/d; y=noise(t,200,2400)*a*np.sin(np.pi*x)**4
 at(st,y*(1-x),-.42);at(st,y*x,.45)
t=axis(15)
wind=.008+sum(a*np.exp(-((t-ct)/w)**2) for a,ct,w in [(.048,1.1,.46),(.042,7.13,.55),(.03,10.25,.8)])
for pan in [-.55,.55]:at(0,wind*(.38*noise(t,95,1320)+.27*noise(t,22,122)),pan)
for i in range(34):
 start=.054+i*.437
 for j in [0,.119]:
  a=.042 if (start<1.4 or 6.54<start<8.04 or 9.4<start<11.12) else .012
  u=axis(.22)
  at(start+j,a*np.exp(-u*28)*(noise(u,97,794)*.77+.48*tone(143,u)+.35*tone(1028,u)),(-1)**i*.29)
t=axis(1.2)
at(.04,(tone(302,t)+.75*tone(378,t)+.35*tone(601,t))*.032*np.sin(np.pi*t/1.2)**1.25,-.18)
for j in range(30):
 f=[73.42,58.27,65.41,55][(j//4)%4];u=axis(.78);tt=j*.5
 at(tt,.031*(tone(f,u)+.4*tone(2*f,u))*np.exp(-u*4.5)*np.clip(u*70,0,1))
 if j%2==0:
  g=[293.66,440,523.25,349.23,329.63,293.66,220,261.63][(j//2)%8]
  at(tt,.017*(tone(g,u)+.35*tone(g*2.004,u))*np.exp(-u*5)*np.minimum(1,u*80),.35*(-1)**(j//2))
for c in [1.33,2.8,4.3,6.6,8.03,9.4,11.13,12.5]:
 sweep(c-.2,.35,.029 if c in (1.33,4.3,8.03,12.5) else .011)
 drop(c,.085)
for j in range(7):
 u=axis(.045);at(2.83+j*.093,.036*np.exp(-u*91)*(tone(900+j*85,u)+noise(u,1480,5600)*.78))
for start in [13.06,14.26]:
 u=axis(.26);at(start,.05*(tone(899,u)+.22*tone(1798,u))*np.clip(np.minimum(u,.26-u)*70,0,1))
drop(14.65,.19)
for i,st in enumerate([.06,2.82,4.35,6.67,8.065,9.535,11.195,12.67]):
 y,rate=sf.read(root/f'voice{i}.mp3')
 ix=np.where(abs(y)>.014)[0];y=y[max(0,ix[0]-760):ix[-1]+1200]
 y=resample_poly(y,sr,rate)
 y=sosfilt(butter(2,82,fs=sr,btype='highpass',output='sos'),y)
 y=np.tanh(y*.225/np.sqrt((y*y).mean()))*.85
 at(st,y);at(st+.072,y*.028,-.29)
mix=np.tanh(mix*1.13);mix*=.95/abs(mix).max()
mix[-9120:]*=np.linspace(1,0,9120)[:,None]
sf.write(root/'mix.wav',mix,sr)
sf.write(root/'listen.wav',resample_poly(mix.mean(1),1,3),16000)

