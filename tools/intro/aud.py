import numpy as np,subprocess
SR=44100;N=int(41.05*SR);rg=np.random.default_rng(3)
def rd(f,ss=0,t=None):
    a=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'];return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
B=2.6002;S0=.18;at=lambda n:S0+B*n
mus=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def put(bus,x,t,g=1,pan=0):
    if x.ndim==1:x=np.stack([x*min(1,1-pan),x*min(1,1+pan)],1)
    i=int(t*SR);x=x[:max(0,N-i)];bus[i:i+len(x)]+=x*g
def fade(x,a,b):
    n=int(a*SR);m=int(b*SR);x=x.copy()
    if n:x[:n]*=np.linspace(0,1,n)[:,None]
    if m:x[-m:]*=np.linspace(1,0,m)[:,None]
    return x
M='/tmp/mu/banneker-1.wav'
# three pieces of the song, joined on the bar; a held breath; then its last big hit for the title
j=at(4);put(mus,fade(rd(M,0,j+.03),.01,.03),0)
a0=S0+B*8;end=at(13)-.6;put(mus,fade(rd(M,a0-.02,end-j+.02),.02,.02),j-.02)
put(mus,fade(rd(M,93.14,101.76-93.14),.004,.3),at(13)-.02)
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4));return np.fft.irfft(X,len(x))
def noise(d,lo,hi):x=filt(rg.standard_normal(int(d*SR)),lo,hi);return x/np.abs(x).max()
def boom(d=1.6,f0=120,f1=34):t=tt(d);f=f1+(f0-f1)*np.exp(-t*14);p=np.cumsum(f)/SR*2*np.pi;x=np.sin(p)*np.exp(-t*2.6);x+=noise(d,60,2500)*np.exp(-t*16)*.6;return np.tanh(x*1.6)
def sweep(d,up=True,lo=200,hi=7000):
    t=tt(d);out=np.zeros(len(t));k=9
    for i in range(k):
        c=lo*(hi/lo)**(i/(k-1));w=np.exp(-((t/d-(i/(k-1) if up else 1-i/(k-1)))**2)/.018);out+=noise(d,c*.7,c*1.4)*w
    return out/np.abs(out).max()
def whoosh(d=.5):x=sweep(d);t=tt(d);return x*np.sin(np.pi*t/d)**1.3
def riser(d):t=tt(d);k=t/d;f=110*2**(k*2.6);p=np.cumsum(f)/SR*2*np.pi;tone=sum(np.sign(np.sin(p*m))*.12 for m in(1,1.006,1.5));return (filt(tone,80,5000)+sweep(d)*.6)*k**2
def slam():t=tt(.9);return np.tanh(boom(.9,160,48)+noise(.9,900,9000)*np.exp(-t*22)*.8)
def zap(d=.3):t=tt(d);return np.sign(np.sin(2*np.pi*np.cumsum(1800*np.exp(-t*9)+90)/SR))*np.exp(-t*9)*.5+noise(d,2000,12000)*np.exp(-t*12)*.5
def bell(f,d=1.4):t=tt(d);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(2.5+m*1.6))/m for m in(1,2.01,3.02,5.4))*.5
def stat(d):x=noise(d,600,11000);n=int(SR/38);g=np.repeat(rg.random(len(x)//n+1)>.35,n)[:len(x)];return x*g
def crash(d=3.2):t=tt(d);return noise(d,2500,15000)*np.exp(-t*1.7)
# room
put(fx,noise(3.4,60,300)*.5,0,.10);put(fx,slam(),.55,.35);put(fx,stat(.5),.55,.28)
for i,f in enumerate((587.3,880,1174.7)):put(fx,bell(f),.78+i*.09,.16)
put(fx,riser(1.4),2.0,.55);put(fx,boom(1.8),3.4,.6);put(fx,whoosh(.7),3.2,.5)
put(fx,noise(2,80,700)*np.linspace(.3,1,2*SR),3.4,.25);put(fx,riser(1.1),at(2)-1.1,.45);put(fx,boom(2.4,140,28),at(2),.85);put(fx,crash(2.5),at(2),.16)
x=noise(1.9,50,420)*np.exp(-((tt(1.9)-.35)/.5)**2);put(fx,x,at(2),.7);put(fx,whoosh(.8),at(2)+1.75,.5,.4);put(fx,boom(1),at(3),.4);put(fx,whoosh(.35),at(3)-.2,.3)
# names
for i in range(5):
    t=at(4+i);put(fx,whoosh(.22),t-.06,.5,-.4+.2*i);put(fx,bell(1760+i*110,.7),t+.02,.08);put(fx,slam(),t+.65,.62);put(fx,zap(.18),t+.65,.12)
put(fx,noise(1.15,40,260)*(.6+.4*np.sign(np.sin(2*np.pi*13*tt(1.15)))),at(8)+1.0,.45)
a=tt(1.1);put(fx,np.sign(np.sin(2*np.pi*np.cumsum(np.where((a*3)%1<.5,740,560))/SR))*.5,at(8)+1.02,.07)
# adventures
q=[at(9.5+i/2) for i in range(6)]
for t in q:put(fx,boom(.8,150,45),t,.4);put(fx,zap(.14),t,.12)
put(fx,stat(1.25),q[0],.22);g=tt(1.2);put(fx,filt(np.sign(np.sin(2*np.pi*np.cumsum(52+18*np.sin(g*9))/SR)),40,900)*np.exp(-((g-.5)/.45)**2),q[0],.5)
put(fx,noise(1.3,35,240)*(.55+.45*np.sin(2*np.pi*5.5*tt(1.3))),q[1],.75)
for k in range(4):put(fx,boom(.35,180,60),q[1]+.12+k*.3,.4)
e=tt(1.3);put(fx,filt(np.sign(np.sin(2*np.pi*np.cumsum(np.interp(e,[0,.6,.8,1.3],[150,210,120,95]))/SR)),60,1600)*np.interp(e,[0,.5,1.3],[.2,1,.1]),q[2],.35,.2);put(fx,whoosh(.9),q[2]+.2,.6)
put(fx,slam(),q[3]+.38,.95);put(fx,noise(.7,1500,9000)*(np.sin(2*np.pi*24*tt(.7))>.2)*np.exp(-tt(.7)*3.5),q[3]+.4,.25)
for k in range(4):put(fx,whoosh(.4),q[4]+.05+k*.13,.4,-.5+k*.3)
s=tt(1.3);put(fx,filt(np.sign(np.sin(2*np.pi*np.cumsum(620+260*np.sin(2*np.pi*1.55*s-1.5))/SR)),200,3000),q[5],.13)
for k in range(4):put(fx,whoosh(.18),q[5]+.08+k*.1,.35,(-.5,.5)[k%2])
for f,o in((392,.8),(330,1.0)):put(fx,bell(f,.4),q[5]+o,.25)
# doors, breath, title
put(fx,riser(at(13)-.6-at(12.5)),at(12.5),.8);put(fx,whoosh(.9),at(13)-1.5,.7);put(fx,bell(1318,.5),at(13)-.5,.10)
put(fx,boom(3,170,27),at(13),1.0);put(fx,slam(),at(13),.7);put(fx,crash(4),at(13),.26);put(fx,zap(.4),at(13)+.02,.15)
put(fx,whoosh(.8),at(13)+1.1,.22);put(fx,slam(),at(13)+1.32,.5);[put(fx,whoosh(.25),at(13)+.42+k*.09,.22,-.6+k*.3) for k in range(5)]
put(fx,riser(1.1),at(13)+5.95,.5);put(fx,whoosh(.9),at(13)+6.1,.6)
# short room on the effects
ir=rg.standard_normal((int(1.4*SR),2))*np.exp(-np.arange(int(1.4*SR))/SR*4.2)[:,None];L=1<<22
wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:N] for c in(0,1)],1);fx+=wet/np.abs(wet).max()*np.abs(fx).max()*.16
fx[int((at(13)-.6)*SR):int((at(13)-.52)*SR)]*=np.linspace(1,0,int((at(13)-.52)*SR)-int((at(13)-.6)*SR))[:,None];fx[int((at(13)-.52)*SR):int(at(13)*SR)]*=.25
a=rd('va.wav');b=rd('vb.wav')
put(vo,a,.95);put(vo,b,at(13)+2.25)
rm=lambda x:np.sqrt((x[np.abs(x).max(1)>.02]**2).mean())
vo*=.17/rm(vo);mus*=.16/rm(mus);env=np.abs(vo).max(1);w=int(.12*SR);k=np.convolve(env,np.ones(w)/w,'same');d=1-.62*np.clip(k/.05,0,1);w=int(.18*SR);d=np.convolve(d,np.ones(w)/w,'same')
mix=mus*d[:,None]+fx*.62*(.45+.55*d)[:,None]+vo*1.25
mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None];mix=np.tanh(mix*1.15)/1.05
mix.astype(np.float32).tofile('mix.f32');print('peak',np.abs(mix).max(),[round(20*np.log10(np.sqrt((mix[i*SR:(i+1)*SR]**2).mean())+1e-6)) for i in range(41)])
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i mix.f32 -af loudnorm=I=-15:TP=-1.2:LRA=14 -ar 48000 mix.wav',shell=True,check=True)
