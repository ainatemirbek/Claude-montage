import cv2, numpy as np, sys, json
src, dst, plate = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
extras = json.loads(sys.argv[4]) if len(sys.argv)>4 else []
v=cv2.VideoCapture(src); fps=v.get(cv2.CAP_PROP_FPS)
frames=[]
while True:
    ok,f=v.read()
    if not ok: break
    frames.append(f)
def track(frames, box):
    t=cv2.TrackerCSRT_create(); t.init(frames[0], tuple(box)); out=[tuple(box)]
    for f in frames[1:]:
        ok,b=t.update(f); out.append(tuple(b) if ok else out[-1])
    return out
fw=track(frames, plate)
bw=track(frames[::-1], None or fw[-1])[::-1]
# blend forward/backward for robustness
boxes=[]
n=len(frames)
for i in range(n):
    a=np.array(fw[i],float); b=np.array(bw[i],float); w=i/(n-1)
    boxes.append(a*(1-w)+b*w)
# temporal smoothing
B=np.array(boxes); K=5
Bs=np.array([B[max(0,i-K):i+K+1].mean(0) for i in range(n)])
h,W=frames[0].shape[:2]
out=cv2.VideoWriter(dst,cv2.VideoWriter_fourcc(*'mp4v'),fps,(W,h))
p0=np.array(plate,float)
for i,f in enumerate(frames):
    x,y,w,hh=Bs[i]; s=w/p0[2]
    regs=[(x,y,w,hh)]
    for e in extras:  # extras defined relative to plate at frame 0
        ex=x+(e[0]-p0[0])*s; ey=y+(e[1]-p0[1])*s
        regs.append((ex,ey,e[2]*s,e[3]*s))
    for (x,y,w,hh) in regs:
        px,py=w*float(__import__("os").environ.get("PX","0.25"))+6,hh*0.45+6
        x0,y0=int(max(0,x-px)),int(max(0,y-py)); x1,y1=int(min(W,x+w+px)),int(min(h,y+hh+py))
        roi=f[y0:y1,x0:x1]
        if roi.size==0: continue
        sm=cv2.resize(roi,(max(1,(x1-x0)//10),max(1,(y1-y0)//10)),interpolation=cv2.INTER_AREA)
        bl=cv2.GaussianBlur(cv2.resize(sm,(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR),(0,0),6)
        m=np.zeros((y1-y0,x1-x0),np.float32); cv2.rectangle(m,(4,4),(x1-x0-5,y1-y0-5),1,-1)
        m=cv2.GaussianBlur(m,(0,0),3)[...,None]
        f[y0:y1,x0:x1]=(bl*m+roi*(1-m)).astype(np.uint8)
    out.write(f)
out.release()
json.dump(Bs.tolist(),open(dst+'.json','w'))
print('frames',n)
