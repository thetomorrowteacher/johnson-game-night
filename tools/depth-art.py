"""Packs the painted scenery pieces for games/depth.js.   python3 tools/depth-art.py <folder with <world>.png sheets>
Each sheet is transparent with six pieces, 3 across and 2 down: three that stand in the middle distance, then two low
ones and a tall thin one for right in front of the camera. Out comes worlds/depth/<world>.webp: six cells of 448, every piece
trimmed, in the middle of its cell, feet on the bottom edge, and the colour spread out under the clear parts so no dark line shows."""
import sys,os,glob
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage
CELL,PAD=448,10
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","worlds","depth");os.makedirs(here,exist_ok=True)
for f in sorted(glob.glob(os.path.join(sys.argv[1],"*.png"))):
    im=Image.open(f).convert("RGBA");a=np.array(im);a[a[...,3]<14]=0
    lab,n=ndimage.label(ndimage.binary_dilation(a[...,3]>40,iterations=5));H,W=lab.shape
    keep=[np.zeros((H,W),bool) for _ in range(6)]
    for i,s in enumerate(ndimage.find_objects(lab),1):
        m=lab[s]==i
        if m.sum()<300:continue
        cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        keep[min(1,int(cy/H*2))*3+min(2,int(cx/W*3))][s]|=m
    out=Image.new("RGBA",(CELL*3,CELL*2));say=[]
    for k,m in enumerate(keep):
        b=a.copy();b[~m]=0;p=Image.fromarray(b);box=p.getbbox()
        if not box:sys.exit(f"{f}: cell {k} is empty")
        p=p.crop(box);r=min((CELL-2*PAD)/p.width,(CELL-PAD)/p.height);p=p.resize((max(1,round(p.width*r)),max(1,round(p.height*r))),Image.LANCZOS)
        out.alpha_composite(p,(k%3*CELL+(CELL-p.width)//2,k//3*CELL+CELL-p.height));say.append(f"{p.width}x{p.height}")
    q=np.array(out).astype(float);al=q[...,3:]/255;num=q[...,:3]*al;den=al.copy();rgb=q[...,:3].copy()
    for s in (2,6,20):
        d=ndimage.gaussian_filter(al,(s,s,0));c=ndimage.gaussian_filter(num,(s,s,0))/np.maximum(d,1e-5);hole=(al[...,0]<.02)&(den[...,0]<.02)&(d[...,0]>1e-3);rgb[hole]=c[hole];den[hole]=1
    Image.fromarray(np.dstack([rgb.clip(0,255),q[...,3]]).astype("uint8")).save(o:=os.path.join(here,os.path.basename(f)[:-4]+".webp"),quality=80,method=6,exact=True)
    print(os.path.basename(f),say,os.path.getsize(o)//1024,"KB")
