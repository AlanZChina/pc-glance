"""水墨、三渲二、西部、巴迪克四套用到的图，全部用代码画，没有用任何现成素材。输出到 ui/img/"""
import math,random,os
from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../stellarhub/ui/img/'); os.makedirs(O,exist_ok=True); R=random.Random(7)
def w(n,vb,body,extra=''): open(O+n,'w',encoding='utf-8',newline='\n').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb[0]} {vb[1]}" width="{vb[0]}" height="{vb[1]}"{extra}>{body}</svg>')
f=lambda x:('%.1f'%x).rstrip('0').rstrip('.')
def path(pts,close=True): return 'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')
# ---------- 水墨 ----------
def ridge(W,base,h,seed,n=260):
    r=random.Random(seed); ph=[r.random()*6.28 for _ in range(7)]; fr=[1.1,2.3,4.1,7.7,13,23,41]; am=[1,.62,.4,.2,.1,.055,.03]
    return [(W*i/n,base-h*max(.05,.5+sum(a*math.sin(k*6.28*i/n+p) for k,a,p in zip(fr,am,ph))/3.1)**1.5) for i in range(n+1)]
W,H=1920,460; b='<filter id="s" x="-2%" y="-10%" width="104%" height="120%"><feGaussianBlur stdDeviation="3"/></filter><circle cx="1500" cy="118" r="46" fill="#b3261e" opacity=".62"/>'
for base,h,sd,op,bl in((330,250,3,.10,1),(380,230,9,.15,1),(430,190,21,.22,0),(470,130,5,.34,0)):
    p=ridge(W,base,h,sd); b+=f'<path d="{path(p+[(W,H),(0,H)])}" fill="#2a2f33" opacity="{op}"{" filter=%surl(#s)%s"%(chr(34),chr(34)) if bl else ""}/>'
    # 山脊上一道浓墨
    q=[(x,y+R.uniform(1.5,4.5)) for x,y in p]; b+=f'<path d="{path(p+q[::-1])}" fill="#1e1c19" opacity="{op*1.6:.2f}"/>'
b+='<g fill="none" stroke="#1e1c19" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M1300 86q9-9 16 0q7-9 16 0M1342 64q7-7 12 0q6-7 12 0M1262 60q6-6 10 0q5-6 10 0"/></g>'
w('ink-hills.svg',(W,H),b,' preserveAspectRatio="none"')
# 毛笔框：四条边粗细不匀，九宫格拉伸
def brush(a,b_,t0,t1,n=60,sd=1):
    r=random.Random(sd); (x0,y0),(x1,y1)=a,b_; L=math.hypot(x1-x0,y1-y0); nx,ny=-(y1-y0)/L,(x1-x0)/L; up=[];dn=[]; k=[r.random()*6.28 for _ in range(4)]
    for i in range(n+1):
        u=i/n; t=(t0+(t1-t0)*u)*(1+.28*math.sin(u*9+k[0])+.18*math.sin(u*23+k[1]))+r.uniform(-.25,.25); m=.9*math.sin(u*5+k[2])
        x,y=x0+(x1-x0)*u,y0+(y1-y0)*u; up.append((x+nx*(m+t/2),y+ny*(m+t/2))); dn.append((x+nx*(m-t/2),y+ny*(m-t/2)))
    return path(up+dn[::-1])
S=240; e=5
w('ink-frame.svg',(S,S),f'<rect x="{e}" y="{e}" width="{S-2*e}" height="{S-2*e}" fill="#fffdf6"/><g fill="#1e1c19">'+''.join(f'<path d="{brush(*q,sd=i+4)}"/>' for i,q in enumerate([((2,e),(S-3,e),3.4,1.5),((S-e,2),(S-e,S-2),1.4,3.2),((S-2,S-e),(3,S-e),3.6,1.6),((e,S-3),(e,3),1.5,3)]))+'</g>')
w('ink-stroke.svg',(240,16),f'<path fill="#b3261e" d="{brush((4,8),(236,7),9,2.5,80,3)}"/>',' preserveAspectRatio="none"')
# 小船（空白页用）
w('ink-boat.svg',(220,96),f'<g fill="#1e1c19"><path d="M52 62Q110 82 168 60Q160 76 146 80H78Q60 76 52 62Z"/><path d="M84 66Q86 46 104 44H122Q136 47 138 65Q110 74 84 66Z" opacity=".72"/><path d="M152 60L156 36L160 36L159 60Z"/><circle cx="157" cy="30" r="5.500"/><path d="M146 34Q157 22 168 34Z"/></g><path d="{brush((150,22),(192,84),2,1,40,8)}" fill="#1e1c19"/><g fill="none" stroke="#1e1c19" stroke-linecap="round" stroke-width="2" opacity=".45"><path d="M20 84h44M80 88h76M170 84h34M48 92h30"/></g><circle cx="44" cy="24" r="12" fill="#b3261e" opacity=".8"/>'.replace('5.500','5.5'))
# ---------- 三渲二 ----------
def cloud(cx,cy,s,seed):
    r=random.Random(seed); n=7; c=[(cx+s*(i-(n-1)/2)*.62,cy-s*(.28+.75*math.sin(math.pi*(i+.5)/n))*r.uniform(.8,1.12),s*r.uniform(.42,.62)) for i in range(n)]
    g=lambda dx,dy,k:''.join(f'<circle cx="{f(x+dx)}" cy="{f(y+dy)}" r="{f(q*k)}"/>' for x,y,q in c)+f'<rect x="{f(cx-s*2.2+dx)}" y="{f(cy-s*.45+dy)}" width="{f(s*4.4)}" height="{f(s*1.2)}" rx="{f(s*.4)}"/>'
    return f'<g fill="#a9dcf5">{g(0,0,1)}</g><g fill="#fff">{g(-s*.07,-s*.16,.9)}</g>'
w('toon-sky.svg',(1920,420),cloud(230,420,112,3)+cloud(760,452,86,8)+cloud(1290,440,98,12)+cloud(1740,410,122,5),' preserveAspectRatio="xMidYMax slice"')
FL="M100 14C108 44 146 58 150 98C158 90 160 78 158 68C182 92 184 128 170 150C156 176 128 184 100 184C72 184 44 176 30 150C18 124 24 98 46 76C46 90 50 98 58 102C60 66 90 50 100 14Z"
w('toon-fire.svg',(200,200),f'<g stroke="#141a2e" stroke-linejoin="round" stroke-linecap="round"><path d="{FL}" fill="#ff5a36" stroke-width="8"/><path d="M104 62C110 84 136 94 136 124C150 160 126 178 100 178C74 178 52 162 60 128C64 118 70 112 72 104C76 112 82 114 86 114C84 92 100 84 104 62Z" fill="#ffc21f" stroke="none"/><path d="M100 124C116 138 122 176 100 177C78 176 84 138 100 124Z" fill="#fff6d0" stroke="none"/><g fill="#141a2e" stroke="none"><ellipse cx="78" cy="138" rx="8" ry="13"/><ellipse cx="122" cy="138" rx="8" ry="13"/></g><g fill="#fff" stroke="none"><circle cx="81" cy="133" r="3.5"/><circle cx="125" cy="133" r="3.5"/></g><path d="M90 156Q100 166 110 156" fill="none" stroke-width="5"/></g>')
# ---------- 西部 ----------
def paper(n,c,amp,sp,seed,sz=360):
    r=random.Random(seed); g=[[r.uniform(-1,1) for _ in range(12)] for _ in range(12)]; im=Image.new('RGB',(sz,sz)); px=im.load(); sm=lambda t:t*t*(3-2*t)
    for y in range(sz):
        for x in range(sz):
            u,v=x/sz*12,y/sz*12; i,j=int(u),int(v); a,b_=sm(u-i),sm(v-j); k=(g[j%12][i%12]*(1-a)+g[j%12][(i+1)%12]*a)*(1-b_)+(g[(j+1)%12][i%12]*(1-a)+g[(j+1)%12][(i+1)%12]*a)*b_
            d=k*amp+r.uniform(-amp,amp)*.35; px[x,y]=tuple(max(0,min(255,int(q+d))) for q in c)
    for _ in range(sp):
        x,y=r.randrange(sz),r.randrange(sz); L=r.randrange(3,13); t=r.uniform(-.5,.5)
        for i in range(L): q=px[(x+i)%sz,int(y+i*t)%sz]; px[(x+i)%sz,int(y+i*t)%sz]=tuple(int(z*.93) for z in q)
    im.quantize(64).save(O+n,optimize=True)
paper('paper-ink.png',(243,239,228),3,60,3); paper('paper-old.png',(217,192,146),5,90,4,540); paper('paper-card.png',(238,221,184),3,70,5,540); paper('leather.png',(62,37,23),8,0,6)
def star(cx,cy,r1,r2,n=5): return path([(cx+math.sin(i*math.pi/n)*(r1 if i%2==0 else r2),cy-math.cos(i*math.pi/n)*(r1 if i%2==0 else r2)) for i in range(2*n)])
w('west-star.svg',(120,120),f'<g stroke="#4a2c0e" stroke-width="3" stroke-linejoin="round"><path d="{star(60,62,52,24)}" fill="#c8963e"/>'+''.join(f'<circle cx="{f(60+math.sin(i*2*math.pi/5)*52)}" cy="{f(62-math.cos(i*2*math.pi/5)*52)}" r="6" fill="#c8963e"/>' for i in range(5))+f'<path d="{star(60,62,30,14)}" fill="#e3ba66" stroke-width="2"/></g>')
cac='<path d="M{x} 118V{t}Q{x} {t2} {x1} {t2}Q{x2} {t2} {x2} {t}V118Z"/>'
w('west-land.svg',(900,130),'<g fill="#4a2e1b"><path d="M0 130V104H60L78 58H150L160 74H196L214 104H330L352 80H380L392 46H470L480 66H520L540 104H700L716 74H772L784 104H900V130Z" opacity=".32"/><path d="M0 130V116Q220 104 450 114T900 110V130Z" opacity=".62"/>'+''.join(f'<g transform="translate({x} {y}) scale({s})" opacity=".8"><path d="M-7 0V-62Q-7 -70 0 -70Q7 -70 7 -62V0Z"/><path d="M-7 -20H-18Q-24 -20 -24 -28V-42Q-24 -47 -20 -47Q-16 -47 -16 -42V-29H-7Z"/><path d="M7 -30H17Q23 -30 23 -37V-52Q23 -56 19 -56Q15 -56 15 -52V-39H7Z"/></g>' for x,y,s in((640,114,1),(250,114,.7),(850,113,.62)))+'</g><circle cx="600" cy="54" r="26" fill="#8e1f14" opacity=".5"/>')
# ---------- 巴迪克 ----------
pt='M0 -3C9 -10 10 -27 0 -34C-10 -27 -9 -10 0 -3Z'
def kaw(fill,line,op): return ''.join(f'<g transform="translate({x} {y})">'+''.join(f'<g transform="rotate({a})"><path d="{pt}" fill="{fill}" stroke="{line}" stroke-width="1.6"/><path d="M0 -12V-25" stroke="{line}" stroke-width="2.2" stroke-linecap="round"/></g>' for a in(45,135,225,315))+f'<circle r="3" fill="{line}"/></g>' for x,y in((0,0),(60,0),(0,60),(60,60),(30,30)))
w('kawung.svg',(60,60),f'<g opacity=".9">{kaw("#38200f","#5a3820",1)}</g>')
# 巴朗纹：斜着一排排的 S 形刀纹
par=lambda bg,a,c:f'<rect width="48" height="24" fill="{bg}"/>'+''.join(f'<g transform="translate({x} 0)"><path d="M0 24C2 14 10 14 12 8C13 4 10 2 7 4C10 -2 20 -1 19 7C18 15 9 15 9 24Z" fill="{a}"/><circle cx="21" cy="17" r="2.4" fill="{c}"/></g>' for x in(-24,0,24))
w('parang.svg',(48,24),par('#5b2f16','#f0dcb4','#e3a83b'))
# 祥云（井里汶云纹）：一层套一层，颜色一层比一层浅
def mend(cx,cy,s,cols):
    o='';n=len(cols)
    for i,c in enumerate(cols):
        k=1-i*.13; g=''.join(f'<circle cx="{f(cx+x*s*k)}" cy="{f(cy-y*s*k)}" r="{f(r*s*k)}"/>' for x,y,r in((-1.55,.18,.42),(-.95,.55,.5),(-.2,.85,.62),(.62,.62,.52),(1.25,.25,.44)))
        o+=f'<g fill="{c}">{g}<rect x="{f(cx-1.95*s*k)}" y="{f(cy-.35*s*k)}" width="{f(3.6*s*k)}" height="{f(.75*s*k)}" rx="{f(.36*s*k)}"/></g>'
    return o
BL=['#f0dcb4','#16294a','#24467a','#3d6fae','#79a9d4','#d7e6f0']; RD=['#f0dcb4','#5a1712','#8a2b1c','#b8492a','#dd8747','#f5d8a4']
w('mendung.svg',(1920,300),mend(170,300,120,BL)+mend(560,322,84,RD)+mend(1370,322,90,RD)+mend(1760,300,126,BL),' preserveAspectRatio="xMidYMax slice"')
w('batik-flower.svg',(140,140),'<g transform="translate(70 70)">'+''.join(f'<g transform="rotate({a}) scale(1.75)"><path d="{pt}" fill="{c}" stroke="#f0dcb4" stroke-width="1.4"/><path d="M0 -12V-25" stroke="#f0dcb4" stroke-width="2" stroke-linecap="round"/></g>' for a,c in[(i*45,'#24467a' if i%2 else '#b8492a') for i in range(8)])+'<circle r="9" fill="#e3a83b" stroke="#f0dcb4" stroke-width="2.4"/></g>')
print({n:os.path.getsize(O+n)//1024 for n in sorted(os.listdir(O))})
