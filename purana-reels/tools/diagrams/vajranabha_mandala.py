from PIL import Image, ImageDraw, ImageFilter
import math, random, sys
W,H=1800,2600; random.seed(8)
def base():
    im=Image.new('RGB',(W,H),(226,204,160)); d=ImageDraw.Draw(im)
    for _ in range(9000):
        x,y=random.randrange(W),random.randrange(H); c=random.randint(-18,10)
        d.point((x,y),fill=(226+c,204+c,160+c))
    return im.filter(ImageFilter.GaussianBlur(1.2))
S=1150; ox=(W-S)//2; oy=(H-S)//2; c=(W//2,H//2)
def grid(d,col=(250,245,235),w=6):
    for i in range(5):
        d.line([(ox+i*S/4,oy),(ox+i*S/4,oy+S)],fill=col,width=w)
        d.line([(ox,oy+i*S/4),(ox+S,oy+i*S/4)],fill=col,width=w)
def lotus(d,cx,cy,R,petal=(28,24,30),fil=((245,240,230),(190,40,30)),peri=(235,185,40),n=8):
    for k in range(n):
        a=2*math.pi*k/n; pts=[]
        for t in range(0,181,10):
            s=math.radians(t); r=R*(0.35+0.65*math.sin(s)); ang=a+(s-math.pi/2)*0.38*(1-math.sin(s)*0.2)
            pts.append((cx+r*math.cos(a+ (t-90)/90*math.pi/n*0.95)*1, cy+r*math.sin(a+(t-90)/90*math.pi/n*0.95)))
        pts=[(cx,cy)]+[(cx+R*math.cos(a+(t-90)/90*math.pi/n*0.9)*(0.4+0.6*math.sin(math.radians(t))), cy+R*math.sin(a+(t-90)/90*math.pi/n*0.9)*(0.4+0.6*math.sin(math.radians(t)))) for t in range(0,181,6)]
        d.polygon(pts,fill=petal,outline=(250,240,220))
    for k in range(32):
        a=2*math.pi*k/32; r1=R*0.22; r2=R*0.42
        d.line([(cx+r1*math.cos(a),cy+r1*math.sin(a)),(cx+r2*math.cos(a),cy+r2*math.sin(a))],fill=fil[k%2],width=max(2,int(R/40)))
    d.ellipse([cx-R*0.24,cy-R*0.24,cx+R*0.24,cy+R*0.24],fill=peri,outline=(120,70,10),width=3)
mode=sys.argv[1]
im=base(); d=ImageDraw.Draw(im)
if mode=='grid':
    d.rectangle([ox,oy,ox+S,oy+S],fill=(40,34,40)); grid(d)
    for i in range(1,4):
        for j in range(1,4): d.ellipse([ox+i*S/4-14,oy+j*S/4-14,ox+i*S/4+14,oy+j*S/4+14],fill=(235,185,40))
else:
    # border lines white, red, yellow, black
    for k,col in enumerate([(250,248,240),(200,40,30),(235,185,40),(25,20,25),(250,248,240)]):
        e=60-k*12; d.rectangle([ox-e,oy-e,ox+S+e,oy+S+e],outline=col,width=10)
    d.rectangle([ox,oy,ox+S,oy+S],fill=(25,20,25))
    # doors white
    g=S/4
    for (x0,y0,x1,y1) in [(c[0]-g*0.5,oy-48,c[0]+g*0.5,oy+40),(c[0]-g*0.5,oy+S-40,c[0]+g*0.5,oy+S+48),(ox-48,c[1]-g*0.5,ox+40,c[1]+g*0.5),(ox+S-40,c[1]-g*0.5,ox+S+48,c[1]+g*0.5)]:
        d.rectangle([x0,y0,x1,y1],fill=(250,248,240))
    # inner field blue
    d.rectangle([ox+g*0.55,oy+g*0.55,ox+S-g*0.55,oy+S-g*0.55],fill=(40,70,150))
    for i in (1,2,3):
        for j in (1,2,3):
            if (i,j)!=(2,2): lotus(d,ox+i*g,oy+j*g,g*0.42)
    lotus(d,c[0],c[1],g*0.95,n=8)
im.save(f'{mode}.jpg',quality=92)
