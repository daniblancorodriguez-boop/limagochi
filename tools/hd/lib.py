import numpy as np, math
from PIL import Image, ImageDraw
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.0
def hx(s):
    s=s.lstrip('#'); return np.array([int(s[i:i+2],16) for i in (0,2,4)]+[255],np.uint8)
class C:
    def __init__(s,w=64,h=64):
        s.w,s.h=w,h; s.a=np.zeros((h,w,4),np.uint8); s.Y,s.X=np.mgrid[0:h,0:w]
    def px(s,x,y,c):
        x=int(round(x));y=int(round(y))
        if 0<=x<s.w and 0<=y<s.h: s.a[y,x]=hx(c) if isinstance(c,str) else c
    def pts(s,l,c):
        for x,y in l: s.px(x,y,c)
    def paint(s,m,idx,ramp,outline='#1d2a12',dither=True,clip=None):
        if clip is not None: m=m&clip
        ramp=[hx(c) for c in ramp]; n=len(ramp)
        if outline:
            o=np.zeros_like(m); o[1:]|=m[:-1]; o[:-1]|=m[1:]; o[:,1:]|=m[:,:-1]; o[:,:-1]|=m[:,1:]
            o&=~m
            if clip is not None: o&=clip
            s.a[o]=hx(outline)
        for y,x in zip(*np.nonzero(m)):
            t=min(max(idx[y,x],0),0.999)*(n-1); i=int(t); f=t-i
            s.a[y,x]=ramp[i+1] if (dither and f>B[y%4,x%4]) else ramp[i]
    def ell(s,cx,cy,rx,ry,rot=0,light=(-.5,-.6)):
        dx=s.X-cx; dy=s.Y-cy
        if rot: dx,dy=dx*math.cos(rot)+dy*math.sin(rot),-dx*math.sin(rot)+dy*math.cos(rot)
        nx=dx/rx; ny=dy/ry; r=nx**2+ny**2; z=np.sqrt(np.clip(1-r,0,1))
        return r<=1, np.clip((light[0]*nx+light[1]*ny+.7*z)*.95+.15,0,1)
    def rr(s,x0,y0,x1,y1,r=2):
        im=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(im).rounded_rectangle((x0,y0,x1,y1),r,fill=255); m=np.array(im)>0
        h=max(1,y1-y0+1)
        idx=.7-.3*(s.Y-y0)/h+.2*((s.Y-y0<=1)|(s.X-x0<=1))-.2*((y1-s.Y<=1)|(x1-s.X<=1))
        return m,np.clip(idx,0,1)
    def poly(s,p,top=.85,bot=.4):
        im=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(im).polygon(p,fill=255); m=np.array(im)>0
        y0=min(q[1] for q in p); y1=max(q[1] for q in p)
        return m, np.clip(top+(bot-top)*(s.Y-y0)/max(1,y1-y0),0,1)
    def flat(s,m,color,outline=None): s.paint(m,np.zeros(m.shape)+.1,[color,color],outline,dither=False)
    def img(s): return Image.fromarray(s.a,'RGBA')
