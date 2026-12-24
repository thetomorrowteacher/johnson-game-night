"""Where every head is in the opening film, frame by frame: writes track.json for film.py. Run it inside the work folder that holds film/f%04d.jpg.
   python3 film-track.py     needs OpenCV; about a minute on four cores"""
import cv2,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor as P
cv2.setNumThreads(1)
g=lambda n:cv2.imread("film/f%04d.jpg"%n,0)
# shot: ref time, from, to, heads {name:(x,y,w,a)}
S=[(1.5,.2,3.0,dict(essence=(358,464,118,0),coral=(522,448,110,0),ennis=(717,428,82,0),eden=(891,448,108,0),sahab=(1049,516,30,0))),
(6.5,5.38,7.9,dict(ship=(600,430,520,0))),
(9,7.95,10.35,dict(essence=(226,172,165,10),coral=(493,143,150,12),ennis=(790,113,118,12),eden=(1148,172,130,6),sahab=(660,452,46,-10))),
(12,11.1,13.2,dict(ennis=(853,95,138,8))),(14.5,13.6,15.8,dict(coral=(338,94,175,12))),(17,16.15,18.4,dict(essence=(430,152,138,12))),(20,18.75,21.0,dict(eden=(727,68,132,6))),(22.5,21.3,23.45,dict(sahab=(594,130,68,-14))),
(30.9,29.95,31.3,dict(eden=(181,122,96,8),essence=(386,270,74,8),coral=(888,243,72,4),ennis=(1116,117,72,4),sahab=(641,420,84,0))),
(32,31.25,33.1,dict(essence=(135,385,126,4),coral=(405,378,150,8),ennis=(668,350,128,14),eden=(1073,410,-128,-6),sahab=(887,562,50,0))),
(33.6,33.35,34.0,dict(sahab=(644,214,128,0))),
(37,34.05,41.04,dict(essence=(200,470,165,-2),coral=(432,478,140,-2),sahab=(624,535,58,4),ennis=(830,466,86,-6),eden=(1114,462,122,6)))]
def job(i):
    rt,t0,t1,H=S[i];rn=round(rt*24);R=g(rn);sift=cv2.SIFT_create(2500,contrastThreshold=.02);bf=cv2.BFMatcher();cl=cv2.createCLAHE(3,(8,8));Q={}
    for name,(x,y,w,an) in H.items():
        w=abs(w);box=(260,280,680,310) if name=="ship" else (int(x-w*.75),int(y-w*.35),int(w*1.5),int(w*1.6))
        bx,by=max(0,box[0]),max(0,box[1]);bw=min(1280,box[0]+box[2])-bx;bh=min(720,box[1]+box[3])-by
        m=np.zeros_like(R);m[by:by+bh,bx:bx+bw]=255;kr,dr=cv2.SIFT_create(500,contrastThreshold=.012).detectAndCompute(cl.apply(R),m);Q[name]=(kr,dr,bx,by,bw,bh,R[by:by+bh,bx:bx+bw].astype(np.float32),{})
    for n in range(int(round(t0*24)),min(985,int(round(t1*24)))):
        F=g(n);k,d=sift.detectAndCompute(cl.apply(F),None)
        if d is None or len(k)<8:continue
        for name,(kr,dr,bx,by,bw,bh,ref,out) in Q.items():
            ok=[z[0] for z in bf.knnMatch(dr,d,k=2) if len(z)==2 and z[0].distance<.78*z[1].distance]
            if len(ok)<6:continue
            M,inl=cv2.estimateAffinePartial2D(np.float32([kr[p.queryIdx].pt for p in ok]),np.float32([k[p.trainIdx].pt for p in ok]),ransacReprojThreshold=2.5,maxIters=2000)
            if M is None or inl.sum()<6:continue
            s=float(np.hypot(M[0,0],M[1,0]))
            if not .3<s<3.2:continue
            W=cv2.warpAffine(F,cv2.invertAffineTransform(M),(1280,720))[by:by+bh,bx:bx+bw].astype(np.float32);v=W>0
            A=np.polyfit(ref[v],W[v],1) if v.sum()>200 else (1,0)
            out[n]=[round(float(q),4) for q in (*M[0],*M[1],A[0],A[1])]+[int(inl.sum())]
    return [(i,n,q[-1]) for n,q in Q.items()]
if __name__=="__main__":
    with P(4) as p:r=[z for l in p.map(job,sorted(range(len(S)),key=lambda i:S[i][1]-S[i][2])) for z in l]
    json.dump([[i,n,o] for i,n,o in r],open("track.json","w"))
    for i,n,o in r:
        a,b=round(S[i][1]*24),round(S[i][2]*24);miss=[k for k in range(a,min(985,b)) if k not in o];print(i,n,a,b,"got",len(o),"missing",miss[:3],"..",miss[-3:],len(miss))
