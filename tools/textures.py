# Procedural PBR texture sets: albedo, normal, and occlusion/roughness/metal.
import numpy as np, cv2, os
N=1024;OUT='../assets/tex/';os.makedirs(OUT,exist_ok=True)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
def noise(seed,beta=2.,lo=1,hi=400,ax=1,ay=1):
    r=np.random.default_rng(seed);f=np.fft.rfft2(r.standard_normal((N,N)));ky=np.fft.fftfreq(N)[:,None]*N*ay;kx=np.fft.rfftfreq(N)[None]*N*ax
    k=np.hypot(kx,ky);a=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1e-6)**(beta/2+.5),0);n=np.fft.irfft2(f*a,s=(N,N));n=(n-n.mean())/n.std();return n.astype(np.float32)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(h,s):
    p=int(s*3)+2;q=cv2.copyMakeBorder(h.astype(np.float32),p,p,p,p,cv2.BORDER_WRAP);return cv2.GaussianBlur(q,(0,0),s)[p:-p,p:-p]
def hexc(c):return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def mix(a,b,t):return a+(b-a)*t[...,None]
def save(name,col,h,rough,metal=0,depth=1.,aoS=1.,size=1024):
    # h in centimetres over a texture; depth scales the slope
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/2*depth;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/2*depth
    n=np.stack([-dx,dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    ao=np.clip(1-(np.maximum(blur(h,6)-h,0)*9+np.maximum(blur(h,20)-h,0)*6)*aoS*depth*3,.25,1)
    orm=np.stack([ao,np.broadcast_to(np.clip(rough,.04,1),h.shape),np.broadcast_to(metal,h.shape)],-1)
    for k,im,q in(('c',np.clip(col,0,1),86),('n',n*.5+.5,88),('o',orm,80)):
        im=(im*255+.5).astype(np.uint8)
        if k=='o':im=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'{OUT}{name}_{k}.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
def planks(name,n,c1,c2,seed,rows=2,vertical=False,rough=.5,gap='#120a05',gold=False):
    u,v=(xx,yy)if not vertical else(yy,xx) # planks run along u
    i=np.floor(v*n).astype(int);fv=v*n-i;r=np.random.default_rng(seed);off=r.random(n)[i];tint=r.random((n,rows));
    uu=(u*rows/1.+off)%rows;j=np.floor(uu).astype(int);fu=uu-j;t=tint[i,j]
    g=noise(seed,1.2,2,2500,*((18,1)if not vertical else(1,18)));g2=noise(seed+1,1.8,1,400,*((7,1)if not vertical else(1,7)));
    s=(j*37+i*101)*13
    g=g[(np.arange(N)[:,None]+(s if not vertical else 0))%N,(np.arange(N)[None]+(s if vertical else 0)*1+(s if not vertical else 0)*3)%N]
    e=np.minimum(np.minimum(fv,1-fv)/n,np.minimum(fu,1-fu)/rows)*N
    edge=sm(1.,7.,e+noise(seed+3,1.6,8,80)*.7)
    h=edge*.0045+g*.00022+t*.0012
    k=np.clip(.45+g*.17+g2*.14+(t-.5)*.7,0,1);col=mix(hexc(c1),hexc(c2),k)
    # nails
    nv=np.minimum(np.abs(fv-.22),np.abs(fv-.78))/n;nu=np.minimum(fu,1-fu)/rows;d=np.hypot(nv,nu-.013)*N;nail=1-sm(3.,5.,d)
    wear=sm(.6,2.2,noise(seed+5,2.2,1,40));col=col*(1-.28*wear[...,None]*0)+col*.0;col=mix(col,col*1.35+.02,wear*.5)
    col=mix(hexc(gap),col,edge);col=mix(col,hexc('#1c1a1a'),nail);h=h+nail*.0008
    save(name,col,h,np.where(nail>.5,.4,rough+g*.05-wear*.14+(1-edge)*.3),nail*.8,1.)
def bricks(name,nx,ny,cols,mort,seed,rough=.82,snow=0,bulge=.004,gapw=(3,11),rnd=.35):
    r=np.random.default_rng(seed);i=np.floor(yy*ny).astype(int);u=(xx*nx+(i%2)*.5)%nx;j=np.floor(u).astype(int);fu=u-j;fv=yy*ny-i
    w=noise(seed,1.8,4,60)*2.4;d=np.minimum(np.minimum(fu,1-fu)/nx,np.minimum(fv,1-fv)/ny)*N;cx=np.maximum(0,1-np.minimum(fu,1-fu)/nx*N/26)*np.maximum(0,1-np.minimum(fv,1-fv)/ny*N/26);d=d-cx*12+w
    e=sm(*gapw,d);t=r.random((ny,nx))[i,j];t2=r.random((ny,nx))[i,j];n1=noise(seed+1,1.7,2,300);n2=noise(seed+2,2.2,2,40)
    col=mix(hexc(cols[0]),hexc(cols[1]),np.clip(t+n2*.12,0,1));col=mix(col,hexc(cols[2]),(t2>.75)*.7*np.ones_like(d));col=col*(1+n1*.10)[...,None]
    h=e*bulge+sm(8,40,d)*bulge*.35+n1*.0007*e+n2*.0008*e+t*.002*rnd*3;m=hexc(mort)*(1+noise(seed+4,1.2,20,400)*.08)[...,None];col=mix(m,col,e);ro=rough+n1*.05
    if snow:
        s=sm(.2,1.1,noise(seed+9,2.4,1,60)+(1-e)*1.4-.5+snow);col=mix(col,hexc('#e9f0fa'),s);h=h*(1-s*.7)+s*(.0045+noise(seed+7,2.2,3,90)*.0006);ro=ro*(1-s)+.8*s
    save(name,col,h,ro,0,1.)
planks('floor',8,'#8f6846','#553b25',3,2,rough=.42)
planks('wall',9,'#8f6946','#5a402a',11,1,True,rough=.6)
planks('beam',3,'#5d4531','#33251a',21,1,rough=.62)
bricks('stone',4,6,['#6f747f','#4c515c','#7f7b78'],'#2b2d33',5,.84,bulge=.006,rnd=.5)
bricks('brick',5,13,['#7d2f22','#59201a','#8f4a35'],'#6b655e',8,.86,bulge=.004)
bricks('cobble',9,9,['#5d626d','#3f434d','#706a66'],'#1f2126',31,.72,snow=-.75,bulge=.008,gapw=(4,22))
# snow: soft drifts plus fine grain
n=noise(41,2.6,1,60);g=noise(42,.8,60,500);save('snow',np.clip(hexc('#e3ebf7')+(n*.018+g*.012)[...,None],0,1),n*.0030+g*.00016,.82-n*.03,0,1.,.6)
# ice: cracks and frost
def cracks(seed,w):
    a=np.abs(noise(seed,2.3,1,60));b=np.abs(noise(seed+1,2.2,2,90));return np.maximum(1-sm(0,w,a),.7*(1-sm(0,w*.8,b)))
c=cracks(51,.035);fr=sm(.1,1.7,noise(55,2.1,1,200));n=noise(56,2.4,1,30);col=mix(hexc('#1d4b74'),hexc('#4f93bd'),np.clip(.5+n*.25,0,1));col=mix(col,hexc('#cfe8f7'),np.clip(c*.75+fr*.55,0,1));save('ice',col,-c*.0014+fr*.0006+n*.0006,.09+fr*.45+c*.3,0,1.)
# cave ice: facets
def voro(seed,k):
    r=np.random.default_rng(seed);p=r.random((k,2));d1=np.full((N,N),9.,np.float32);d2=d1.copy();idx=np.zeros((N,N),int);wx=xx+noise(seed+2,2.4,2,20)*.008;wy=yy+noise(seed+3,2.4,2,20)*.008
    for i,(a,b)in enumerate(p):
        dx=np.abs(wx-a)%1;dy=np.abs(wy-b)%1;dx=np.minimum(dx,1-dx);dy=np.minimum(dy,1-dy);d=np.hypot(dx,dy*.6);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,i,idx);d1=np.where(m,d,d1)
    return d1,d2,idx,p
d1,d2,idx,p=voro(61,46);r=np.random.default_rng(3);t=r.random(46)[idx];sx=(r.random(46)-.5)[idx];sy=(r.random(46)-.5)[idx];ed=sm(0,.02,d2-d1);n=noise(63,2.0,2,200)
dx=((xx-p[idx,0]+.5)%1-.5);dy=((yy-p[idx,1]+.5)%1-.5);h=(dx*sx+dy*sy)*.09+n*.0009-(1-ed)*.004
col=mix(hexc('#2c5a80'),hexc('#7fb4d6'),np.clip(t*.75+n*.13+.1,0,1));col=mix(hexc('#cfe6f5'),col,.62+.38*ed);save('cave',col,h,.2+t*.22+np.clip(n,0,2)*.12,0,1.,.7)
# gingerbread: baked, pitted, with an icing lattice variant
n=noise(71,2.2,2,60);g=noise(72,1.1,40,420);pit=sm(1.6,2.4,noise(73,1.4,30,120));col=mix(hexc('#9a5a28'),hexc('#6a3814'),np.clip(.5+n*.24+g*.07,0,1));col=mix(col,hexc('#3f1f0b'),pit*.7);H=n*.0014+g*.0004-pit*.003;save('ginger',col,H,.8+g*.03,0,1.)
i=np.floor(yy*8).astype(int);u=(xx*6+(i%2)*.5)%6;fu=u-np.floor(u);fv=yy*8-i;dd=np.minimum(np.minimum(fu,1-fu)/6,np.minimum(fv,1-fv)/8)*N+noise(75,2.,3,50)*2;ic=1-sm(5,11,dd);save('gingerbrick',mix(col*.95,hexc('#f3ece0'),ic),H*(1-ic)+ic*.006,(.8*(1-ic)+.32*ic),0,1.)
# wafer / icing plaster
n=noise(81,2.4,1,50);g=noise(82,1.2,40,400);save('icing',np.clip(hexc('#efe7da')+(n*.02+g*.008)[...,None],0,1),n*.0032+g*.0002,.34+n*.05,0,1.)
# roof tiles
ny=8;nx=8;i=np.floor(yy*ny).astype(int);u=(xx*nx+(i%2)*.5)%nx;j=np.floor(u).astype(int);fu=u-j;fv=yy*ny-i;t=np.random.default_rng(5).random((ny,nx))[i,j];e=sm(0,.07,np.minimum(fu,1-fu));low=sm(0,.10,fv)*1.;n=noise(85,1.8,3,300)
save('roof',mix(hexc('#4c4038'),hexc('#2a2320'),np.clip(t+n*.12,0,1))*(.35+.65*(e*low))[...,None],(fv*.012+e*.003+n*.0005+t*.002),.8+n*.04,0,.8)
# riveted iron plate
u=xx*2%1;v=yy*2%1;d=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v));e=sm(.0,.018,d);du=np.minimum(np.abs(u-.07),np.abs(u-.93));dv=np.abs((v*6)%1-.5)/6;du2=np.abs((u*6)%1-.5)/6;dv2=np.minimum(np.abs(v-.07),np.abs(v-.93));rv=np.maximum(1-np.hypot(du,dv)/.018,1-np.hypot(du2,dv2)/.018);rv=np.sqrt(np.clip(rv,0,1));n=noise(91,1.8,2,300);ru=sm(.7,2.,noise(92,2.2,2,80));save('metal',mix(mix(hexc('#4b515c'),hexc('#363a43'),np.clip(.5+n*.2,0,1)),hexc('#6b3a1e'),ru*.6)*(.4+.6*e)[...,None],e*.004+rv*.006+n*.0003,.42+n*.06+ru*.35,.85-ru*.6,1.)
# carpet
n=noise(95,1.,60,500);g=noise(96,2.2,1,20);w=np.sin(xx*N*np.pi/4)*np.sin(yy*N*np.pi/4);fx=np.abs((xx*4)%1-.5);fy=np.abs((yy*4)%1-.5);pt=sm(.02,.05,np.abs(np.hypot(fx,fy)-.3))*sm(.02,.045,np.abs(fx-fy)+.02);save('carpet',mix(hexc('#b98b3a'),hexc('#6e0f15'),pt)*(1+n*.13+g*.05)[...,None],n*.0005+w*.0004,.96,0,1.)
