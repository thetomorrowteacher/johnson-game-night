"""Puts a hat on the crew's pictures: avatars/<who>/*.webp -> editions/<edition>/avatars/<who>/*.webp
   node tools/editions/hat.js /tmp/hats && python3 tools/editions/hats.py /tmp/hats [folder for check sheets] [one name or -] [christmas, party or crown]
Needs Pillow and numpy. The character art itself is never changed or mirrored: the hat is laid on top, and the picture gets
taller when the hat needs the room. HATS says where the brim sits: middle x, middle y, brim width, tilt, all in the
picture's own pixels. A negative width lets the tip fall to the left. Moods that are not listed keep their own headgear."""
import os,sys,json
import numpy as np
from PIL import Image
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..",".."))
HATS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"hats.json")))
COCKPIT={"coral":(230,82,236,3),"eden":(230,84,236,-3),"ennis":(228,58,166,0),"essence":(226,66,222,2),"sahab-loaf":(117,45,64,0),"sahab-nap":(93,78,62,-16),"sahab-over":(263,46,64,8),"sahab-sit":(131,64,72,-14)}
STRIPS={"walk":(6,-1),"run-r":(6,-1),"jump-r":(5,-1),"run-l":(6,1),"jump-l":(5,1),"walk-l":(6,1),"stop-r":(3,-1),"stop-l":(3,1),"dash-r":(5,-1),"dash-l":(5,1),"hit-r":(4,-1),"hit-l":(4,1),"use-r":(4,-1),"use-l":(4,1)}
def put(im,hat,x,y,w,a,room=True,grow=True):
    k=abs(w)/100*1.0;h=hat
    s=k*160/hat.width;h=hat.resize((max(1,round(hat.width*s)),max(1,round(hat.height*s))),Image.LANCZOS)
    if w<0:h=h.transpose(Image.FLIP_LEFT_RIGHT)
    # the brim's middle, 70,80 in the 160x128 drawing, goes to the middle of a square so it can turn
    bx=(70 if w>0 else 90)*k;by=80*k;R=int(130*k)+2
    sq=Image.new("RGBA",(2*R,2*R));sq.paste(h,(round(R-bx),round(R-by)));sq=sq.rotate(-a,Image.BICUBIC)
    box=sq.getbbox();px,py=round(x)-R,round(y)-R
    up=max(0,-(py+box[1]))+(2 if py+box[1]<0 else 0);side=max(0,-(px+box[0]),px+box[2]-im.width) if grow else 0
    if room=="square":up=side=max(up,side)
    if not grow:up=0
    if up or side:
        o=Image.new("RGBA",(im.width+2*side,im.height+up));o.paste(im,(side,up));im=o
    im=im.copy();im.alpha_composite(sq.crop((max(0,-(px+side)),max(0,-(py+up)),2*R,2*R)),(max(0,px+side),max(0,py+up)));return im
def brow(fr,right):
    """On a small side view: the top of the hair, and how far forward the face reaches under it."""
    a=np.asarray(fr).astype(np.int16);H,W=a.shape[:2];r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3];lum=r+g+b
    hair=(al>200)&(((lum<230)&(r>=b-4))|((r>140)&(g<80)&(b<90)));skin=(al>200)&(r>120)&(r>g+30)&(g>b+15)&(g>75)&(g<175);n=hair.sum(1)
    green=(al>200)&(g>r+20)&(g>b+60);n=n+green.sum(1)
    for y in range(H-8):
        if (n[y:y+6]>=H*.035).all():break
    else:return None
    xs=np.nonzero((hair|green)[y:y+int(H*.03)].any(0))[0];mid=int(np.median(xs));z=int(H*.13);l=max(0,mid-z)
    f=skin[y+int(H*.03):y+int(H*.15),l:mid+z];c=np.nonzero(f.sum(0)>=2)[0]
    if not len(c):c=np.nonzero((al>200)[y:y+int(H*.12),l:mid+z].any(0))[0]
    return y,l+(c.max() if right else c.min())
def strip(im,hat,n,way,who,small=1):
    W=im.width//n;right=way<0;pad=0
    if im.height>300:pad=round(im.height*.1)
    fw=W if not pad else round(W*1.1);out=Image.new("RGBA",(fw*n,im.height+pad));K={"ennis":.155,"coral":.185,"essence":.185,"eden":.18}[who]
    for i in range(n):
        f=im.crop((i*W,0,i*W+W,im.height));f2=Image.new("RGBA",(fw,im.height+pad));f2.paste(f,((fw-W)//2,pad))
        b=brow(f2,right)
        if b:
            top,front=b;w=K*im.height*.92*(1 if pad else .82);cx=front-w*.46 if right else front+w*.46;f2=put(f2,hat,cx,top+w*(.3 if small==1 else .1),w*small*way,-7 if right else 7,grow=False)
        out.paste(f2,(i*fw,0))
    return out
if __name__=="__main__":
    src,check,only,ed=(sys.argv+[None]*4)[1:5];made={};only=None if only=="-" else only;ed=ed or "christmas"
    for who,rows in HATS.items():
        if only and who!=only or who=="sahab" and (ed=="crown" or os.environ.get("STRIPS")):continue
        hat=Image.open(os.path.join(src,"hat-%s.png"%who)).convert("RGBA");d=os.path.join(ROOT,"editions",ed,"avatars",who);os.makedirs(d,exist_ok=True)
        done=[];few=os.environ.get("STRIPS","").split()   # STRIPS="walk-l stop-r" makes only those strips and leaves the rest of the folder alone
        if not few:
            for f in os.listdir(d):os.remove(os.path.join(d,f))
        for m,(x,y,w,a) in ({} if few else rows).items():
            im=Image.open(os.path.join(ROOT,"avatars",who,m+".webp")).convert("RGBA")
            im=put(im,hat,x,y-w*.1,w,a,"square" if m.startswith("face") else True);im.save(os.path.join(d,m+".webp"),quality=84,method=4);done.append((m,im))
        if who!="sahab":
            for m,(n,way) in STRIPS.items():
                if few and m not in few:continue
                im=strip(Image.open(os.path.join(ROOT,"avatars",who,m+".webp")).convert("RGBA"),hat,n,way,who,.68 if ed=="party" else 1);im.save(os.path.join(d,m+".webp"),quality=80,method=4);done.append((m,im))
        made[who]=[m for m,_ in done]
        if check:
            S=236;C=8;L=[q for q in done if q[0] not in STRIPS];T=[q for q in done if q[0] in STRIPS];rr=(len(L)+C-1)//C
            o=Image.new("RGB",(C*S,rr*S+len(T)*170),(90,130,110))
            for i,(m,im) in enumerate(L):
                c=im if m.startswith("face") or who=="sahab" else im.crop((0,0,im.width,min(im.height,int(im.height*.45))));z=min(S/c.width,S/c.height);c=c.resize((int(c.width*z),int(c.height*z)));o.paste(c,((i%C)*S,(i//C)*S),c)
            for i,(m,im) in enumerate(T):z=min(1880/im.width,168/im.height);c=im.resize((int(im.width*z),int(im.height*z)));o.paste(c,(0,rr*S+i*170),c)
            o.save(os.path.join(check,"hat-"+who+"-check.png"))
    if not only and not os.environ.get("STRIPS"):
        # the crew from behind and Sahab on the dash, for the cockpit
        d=os.path.join(ROOT,"editions",ed,"cockpit");os.makedirs(d,exist_ok=True)
        for f,(x,y,w,a) in COCKPIT.items():
            who=f.split("-")[0]
            if ed=="crown" and who=="sahab":continue
            put(Image.open(os.path.join(ROOT,"cockpit",f+".webp")).convert("RGBA"),Image.open(os.path.join(src,"hat-%s.png"%who)).convert("RGBA"),x,y,w,a).save(os.path.join(d,f+".webp"),quality=86,method=4)
    print(json.dumps(made))
