"""The Christmas cut of the opening film: the same film, with hats, lights, a ribbon and snow drawn over it, frame by frame.
   python3 tools/editions/film.py <work> stills 36,216,...   a few frames to look at, as <work>/still-<n>.jpg
   python3 tools/editions/film.py <work> film out.mp4        the whole film, without sound
 <work> holds film/f%04d.jpg (the frames of intro/adventures.mp4), hats/ (hat.js), filmart/ (film-art.js), track.json and title.json
 (where each head goes, measured from the film). Needs OpenCV and numpy."""
import cv2,json,sys,os,subprocess,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
W,ROOT=sys.argv[1],os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")
BEAT=2.6002/4;START=.18;N=985;ORDER=["essence","coral","eden","ennis","sahab"]
# shot: the second it is measured at, from, to, how lit the hats are, heads {who:(brim x, y, width, tilt)}; a minus width turns the tip left
S=[(1.5,.2,3.0,.72,dict(essence=(358,464,118,0),coral=(522,448,110,0),ennis=(717,428,82,0),eden=(891,448,108,0),sahab=(1049,516,30,0))),
(6.5,5.38,7.9,1,{}),
(9,7.95,10.35,.95,dict(essence=(226,172,165,10),coral=(493,143,150,12),ennis=(790,113,118,12),eden=(1148,172,130,6),sahab=(660,452,46,-10))),
(12,11.1,13.2,1,dict(ennis=(853,95,138,8))),(14.5,13.6,15.8,1,dict(coral=(338,94,175,12))),(17,16.15,18.4,1,dict(essence=(430,152,138,12))),(20,18.75,21.0,1,dict(eden=(727,68,132,6))),(22.5,21.3,23.45,1,dict(sahab=(594,130,68,-14))),
(30.9,29.95,31.3,.95,dict(eden=(181,122,96,8),essence=(386,270,74,8),coral=(888,243,72,4),ennis=(1116,117,72,4),sahab=(641,420,84,0))),
(32,31.25,33.1,.85,dict(essence=(135,385,126,4),coral=(405,378,150,8),ennis=(668,350,128,14),eden=(1073,410,-128,-6),sahab=(887,562,50,0))),
(33.6,33.35,34.0,1,dict(sahab=(644,214,128,0))),
(37,34.05,41.04,1,dict(essence=(200,470,165,-2),coral=(432,478,140,-2),sahab=(624,535,58,4),ennis=(830,466,86,-6),eden=(1114,462,122,6)))]
SHIP=(263,277,.542)          # the ship's picture in the frame at 6.5 s
rgba=lambda p:cv2.imread(p,cv2.IMREAD_UNCHANGED)
def over(F,im,M,gain=1,lift=0,alpha=1):
    """im (BGRA) drawn on F through the 2x3 matrix M"""
    h,w=im.shape[:2];c=M@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]]);x0,y0=np.floor(c.min(1)).astype(int)-1;x1,y1=np.ceil(c.max(1)).astype(int)+2
    x0,y0,x1,y1=max(0,x0),max(0,y0),min(1280,x1),min(720,y1)
    if x1<=x0 or y1<=y0:return
    s=np.hypot(M[0,0],M[1,0]);M=M.copy()
    while s<.55:im=cv2.pyrDown(im);M[:,:2]*=2;s*=2
    M[:,2]-=(x0,y0);L=cv2.warpAffine(im,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR).astype(np.float32)
    a=L[...,3:]/255*alpha;D=F[y0:y1,x0:x1];F[y0:y1,x0:x1]=np.clip(D*(1-a)+(L[...,:3]*gain+lift*(L[...,3:]/255))*a,0,255).astype(np.uint8)
def pre(im):im=im.copy();im[...,:3]=(im[...,:3]*(im[...,3:]/255.)).astype(np.uint8);return im
def hatM(x,y,w,a):
    f=-1 if w<0 else 1;s=abs(w)/100/6.25;r=np.radians(a);c,d=np.cos(r)*s,np.sin(r)*s
    R=np.array([[c*f,-d],[d*f,c]]);return np.c_[R,np.array([x,y])-R@np.array([437.5,500])]
to3=lambda M:np.r_[M,[[0,0,1]]]
def fill(o,a,b):
    """a whole row of transforms from the frames that were found: gaps drawn straight, small shakes taken out"""
    k=np.array(sorted(o));v=np.array([o[i] for i in k],float);r=np.arange(a,b);G=np.stack([np.interp(r,k,v[:,j]) for j in range(8)],1);Q=G.copy()
    for i in range(2,len(r)-2):
        w=G[i-2:i+3];fit=np.array([-3,12,17,12,-3])/35@w
        if np.abs(np.diff(w[:,[2,5]],2,axis=0)).max()<12:Q[i]=fit
    return {int(n):q for n,q in zip(r,Q)}
def tracks():
    T={(i,n):{int(k):v[:8] for k,v in o.items()} for i,n,o in json.load(open(W+"/track.json"))};out={}
    for i,(rt,t0,t1,_,H) in enumerate(S):
        a,b=round(t0*24),min(N,round(t1*24))
        if i==11:
            for n,o in json.load(open(W+"/title.json")).items():
                k={int(q):v for q,v in o.items() if v[2]>.7 and abs(v[0])<12 and int(q)<973};x=np.convolve(np.pad([k[q][0] for q in sorted(k)],6,"edge"),np.ones(13)/13,"valid")
                last=max(k);d={q:[1,0,x[j],0,1,k[q][1],1,0] for j,q in enumerate(sorted(k))};d[last+1]=[1,0,x[-1],0,1,k[last][1]+75,1,0];d[last+2]=[1,0,x[-1],0,1,k[last][1]+190,1,0];out[i,n]=d
            continue
        for n in list(H)+(["ship"] if i==1 else []):
            o=T[i,n]
            if i in(0,9) and n=="sahab":
                o={};P=[q for q in H if q!="sahab"]
                for f in range(a,b):
                    g=[q for q in P if f in T[i,q]]
                    if len(g)<3:continue
                    A=np.float32([H[q][:2] for q in g]);B=np.float32([[T[i,q][f][0]*x+T[i,q][f][1]*y+T[i,q][f][2],T[i,q][f][3]*x+T[i,q][f][4]*y+T[i,q][f][5]] for q,(x,y) in zip(g,A)])
                    M,_=cv2.estimateAffinePartial2D(A,B,method=cv2.LMEDS)
                    if M is not None:o[f]=[*M[0],*M[1],*np.median([T[i,q][f][6:8] for q in g],0)]
            o={k:v for k,v in o.items() if v[6]>.05};s=min(o)
            if i==8:o={k:v for k,v in o.items() if not(k==720)};s=min(o)
            if i==0:                       # the camera rushes at the screen: measured by eye, a zoom about one point
                for f,z in zip(range(60,68),(1.49,1.64,1.82,2.01,2.25,2.53,2.87,3.3)):o[f]=[z,0,640*(1-z),0,z,318*(1-z),.76,6]
            out[i,n]=fill(o,s if i in(8,10) or i>1 else a,max(o)+1 if i in(0,8,9) else b)
    for i in(0,2,9):                    # one light for the whole shot, so nobody's hat is brighter than the picture
        ks=[k for k in out if k[0]==i]
        for f in set().union(*[out[k] for k in ks]):
            g=[out[k][f][6:8] for k in ks if f in out[k]];m=np.median(g,0) if i else min(g,key=lambda q:q[0])
            for k in ks:
                if f in out[k]:out[k][f][6:8]=m
    return out
class Art:pass
A=Art()
def load():
    A.hat={n:pre(rgba(f"{W}/hats/hat-{n}.png")) for n in ORDER};A.T=tracks()
    for n in("ribbon","garland","lights-a","lights-b"):setattr(A,n.replace("-","_"),pre(rgba(f"{W}/filmart/{n}.png")))
    c=rgba(ROOT+"/editions/christmas/avatars/ship/transport.webp");o=rgba(ROOT+"/avatars/ship/transport.webp")
    if c.shape!=o.shape:raise SystemExit("ship pictures differ in size: %s %s"%(c.shape,o.shape))
    d=(np.abs(c.astype(int)-o).max(2)>40).astype(np.uint8);k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate(d,np.ones((5,5))));d=d*(np.isin(lb,[j for j in range(1,k) if st[j,4]>260])).astype(np.uint8)*255;d=cv2.GaussianBlur(cv2.dilate(d,np.ones((3,3))),(3,3),0);c=c.copy();c[...,3]=np.minimum(c[...,3],d);A.ship=pre(c)
    r=np.random.default_rng(12);A.flakes=np.c_[r.random(150)*1500-100,r.random(150)*760,r.random(150),r.random(150)*6.28]
    q=cv2.imread(W+"/film/f0833.jpg");A.clean=q
def snow(F,t,much):
    L=np.zeros((720,1280),np.uint8)
    for x,y,z,p in A.flakes[:int(150*much)]:
        v=70+150*z;X=(x+t*(-18-30*z)+22*np.sin(t*1.1+p))%1400-60;Y=(y+t*v)%780-30;cv2.circle(L,(int(X*8),int(Y*8)),int((1.4+3.6*z*z)*8),int(120+120*z),-1,cv2.LINE_AA,3)
    L=cv2.GaussianBlur(L,(3,3),0);F[:]=np.maximum(F,(F.astype(np.uint16)*(255-L[...,None]).astype(np.uint16)//255+L[...,None]*np.array([255,250,242],np.uint16)//255)).astype(np.uint8)
ease=lambda x:min(1,max(0,x))
def pop(x):x=ease(x);return 1+2.70158*(x-1)**3+1.70158*(x-1)**2
def frame(n):
    F=cv2.imread(f"{W}/film/f{n:04d}.jpg");B=F.copy() if n<260 else None;t=n/24;b=(t-START)/BEAT;on=int(b)%2;pulse=1-(b%1)*.45
    for i,(rt,t0,t1,lit,H) in enumerate(S):
        if not round(t0*24)<=n<round(t1*24):continue
        if i==1:
            m=A.T[1,"ship"].get(n)
            if m is not None:over(F,A.ship,(to3(np.reshape(m[:6],(2,3)))@to3(np.array([[SHIP[2],0,SHIP[0]],[0,SHIP[2],SHIP[1]]],float)))[:2],m[6]*(.85+.3*pulse),m[7])
            snow(F,t,.5*ease((t-5.6)*2)*ease((7.9-t)*3))
        if i==11 and n>=848:
            # the title's own small line makes way for the ribbon
            u=int(np.interp(n,[961,966,972,976,980],[413,385,310,175,50]))
            if n<=973:
                a=np.zeros((720,1280),np.float32);a[356 if n<962 else 368:452,640-u:640+u]=1;a=cv2.GaussianBlur(a,(31,31),0)[...,None]
                C=A.clean
                y=slice(330,480);F[y]=(F[y]*(1-a[y])+C[y]*a[y]).astype(np.uint8)
            elif n<=979:
                hs=cv2.cvtColor(F[330:480],cv2.COLOR_BGR2HSV);m=np.zeros((150,1280),np.uint8);z=slice(640-u,640+u)
                m[20:130,z]=cv2.inRange(hs[20:130,z],(14,90,90),(36,255,255));m=cv2.dilate(m,np.ones((13,13)));F[330:480]=cv2.inpaint(F[330:480],m,4,cv2.INPAINT_TELEA)
            k=pop((n-849)/9) if n<960 else max(0,1-((n-960)/13)**2)
            if k>.02:over(F,A.ribbon,np.array([[.47*k,0,640-800*.47*k],[0,.47*k,356-120*.47*k]]))
        for w in ORDER:
            if w not in H:continue
            m=A.T[i,w].get(n)
            if m is None:continue
            over(F,A.hat[w],(to3(np.reshape(m[:6],(2,3)))@to3(hatM(*H[w])))[:2],m[6]*lit,m[7]*lit)
        if i==11:
            d=ease((n-838)/14);d=-92*(1-d)**3-92*ease((n-962)/10)**2;g=1
            for im,q in((A.garland,1),(A.lights_a,pulse if on==0 else .12),(A.lights_b,pulse if on else .12)):over(F,im,np.array([[1,0,0],[0,1,d]],float),1,0,q)
            snow(F,t,ease((n-836)/16)*ease((984-n)/14))
    if B is not None:
        bar=B[:,::16].max((1,2))<14;top=int(np.argmin(bar)) if bar[0] else 0;end=int(np.argmin(bar[::-1])) if bar[-1] else 0
        if 20<top<90:F[:top]=B[:top]          # the film's own black bars stay black
        if 20<end<90:F[-end:]=B[-end:]
    return F
def job(n):return frame(n)[...,::-1].tobytes()
if __name__=="__main__":
    load()
    if sys.argv[2]=="stills":
        for n in map(int,sys.argv[3].split(",")):cv2.imwrite(f"{W}/still-{n}.jpg",frame(n),[1,88])
    else:
        e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1280x720","-r","24","-i","-","-c:v","libx264","-preset","medium","-b:v","2100k","-maxrate","4200k","-bufsize","6000k","-pix_fmt","yuv420p","-movflags","+faststart",sys.argv[3]],stdin=subprocess.PIPE)
        with Pool(3) as p:
            for f in p.imap(job,range(N),8):e.stdin.write(f)
        e.stdin.close();e.wait()
