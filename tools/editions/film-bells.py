"""Sleigh bells and a line of Jingle Bells (James Pierpont, 1857, free to use) over the opening film's own music, played by numbers alone.
   python3 tools/editions/film-bells.py in.wav out.wav      (16 bit, stereo, 44100)"""
import sys,wave,numpy as np
SR=44100;BAR=2.6002;B=BAR/4;S0=.18
w=wave.open(sys.argv[1]);x=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,2)/32768.;n=len(x);out=np.zeros((n+SR*3,2));r=np.random.default_rng(4)
def add(s,t,g,pan):
    i=int(t*SR);out[i:i+len(s),0]+=s*g*np.cos(pan*np.pi/2);out[i:i+len(s),1]+=s*g*np.sin(pan*np.pi/2)
def jingle(k):
    """a handful of tiny bells shaken once"""
    q=np.random.default_rng(k);L=int(.32*SR);t=np.arange(L)/SR;s=np.zeros(L)
    for _ in range(26):
        d=int(q.random()*.03*SR);f=q.uniform(4200,9800);s[d:]+=np.sin(6.283*f*t[:L-d]+q.random()*6)*np.exp(-t[:L-d]*q.uniform(14,30))*q.uniform(.4,1)
    return s/9
J=[jingle(k) for k in range(8)]
def bell(m,d=2.2):
    f=440*2**((m-69)/12);t=np.arange(int(d*SR))/SR
    return sum(a*np.sin(6.283*f*p*t)*np.exp(-t*c) for p,a,c in((1,1,2.6),(2.0,.35,4),(2.76,.32,6),(5.4,.16,11),(8.9,.05,18)))*np.minimum(1,t*900)
end=n/SR-.7;k=0;t=S0
while t<end:                                  # shaken on the eighths, harder on two and four
    b=k%8;lv={0:.34,2:.75,4:.38,6:.8}.get(b,.24);lv*=.55 if t<5.3 else .8 if t<34 else 1
    add(J[k%8],t,.2*lv,.35+.3*(k%2));k+=1;t=S0+k*B/2
A,C,F,G=81,84,77,79
def tune(t0,u,g):
    for at,m in((0,A),(1,A),(2,A),(4,A),(5,A),(6,A),(8,A),(9,C),(10,F),(11.5,G),(12,A)):add(bell(m),t0+at*u,g,.42);add(bell(m+12,1.2),t0+at*u,g*.22,.62)
tune(S0+3*BAR,B,.085);tune(S0+14*BAR,B/2,.13)
for i,m in enumerate((69,72,77,81,84,89,93)):add(bell(m,1.6),S0+13*BAR-.42+i*.06,.075,.2+.1*i)
y=x+out[:n];pk=np.abs(y).max();y=np.where(np.abs(y)>.85,np.sign(y)*(.85+.14*np.tanh((np.abs(y)-.85)/.14)),y)
print("peak before the limiter %.2f, bells are %.1f dB under the music"%(pk,20*np.log10(np.sqrt((x**2).mean())/np.sqrt((out**2).mean()))))
o=wave.open(sys.argv[2],"w");o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
