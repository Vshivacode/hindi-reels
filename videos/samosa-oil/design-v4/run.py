from pathlib import Path
import subprocess,sys
for n in range(1,28,4):
 names=['s_'+str(j) for j in range(n,min(28,n+4))]
 subprocess.run([sys.executable,'build.py',*names],check=True)
