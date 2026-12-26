// Collision world: axis aligned boxes, upright cylinders and ramps in a spatial hash.
const C=4,key=(a,b)=>(a+512)*1024+(b+512);
export class World{
  constructor(cols){this.g=new Map();this.stamp=0;this.cols=[];for(const c of cols)this.add(c);this._t=[];}
  bounds(c){return c.t==='c'?[c.x-c.r,c.z-c.r,c.x+c.r,c.z+c.r]:[c.x0,c.z0,c.x1,c.z1];}
  add(c){c.s=0;this.cols.push(c);const b=this.bounds(c);for(let i=Math.floor(b[0]/C);i<=Math.floor(b[2]/C);i++)for(let j=Math.floor(b[1]/C);j<=Math.floor(b[3]/C);j++){const k=key(i,j);let a=this.g.get(k);if(!a)this.g.set(k,a=[]);a.push(c);}return c;}
  near(x,z,r){const o=this._t;o.length=0;const s=++this.stamp;for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++){const a=this.g.get(key(i,j));if(a)for(const c of a)if(c.s!==s&&!c.off){c.s=s;o.push(c);}}return o;}
  top(c,x,z){if(c.t!=='r')return c.y1;const t=c.ax==='x'?(x-c.x0)/(c.x1-c.x0):(z-c.z0)/(c.z1-c.z0);const u=Math.max(0,Math.min(1,t));return c.ya+(c.yb-c.ya)*u;}
  // highest surface under a disc that is not above yMax
  support(x,z,r,yMax){let b=-1e3;for(const c of this.near(x,z,r)){if(c.ns)continue;let px=x,pz=z;if(c.t==='c'){const d=Math.hypot(x-c.x,z-c.z);if(d>c.r+r)continue;}else{px=Math.max(c.x0,Math.min(c.x1,x));pz=Math.max(c.z0,Math.min(c.z1,z));if((px-x)**2+(pz-z)**2>r*r)continue;}const t=this.top(c,px,pz);if(t<=yMax&&t>b)b=t;}return b;}
  ceiling(x,z,r,y){let b=1e3;for(const c of this.near(x,z,r)){if(c.t==='c'?Math.hypot(x-c.x,z-c.z)>c.r+r:(x<c.x0-r||x>c.x1+r||z<c.z0-r||z>c.z1+r))continue;if(c.y0>=y&&c.y0<b)b=c.y0;}return b;}
  // push a cylinder (feet at p.y) out of anything taller than a step; returns true if it touched
  resolve(p,r,h,step,ghost){let hit=false;for(let it=0;it<3;it++){let any=false;for(const c of this.near(p.x,p.z,r+.05)){if(ghost&&c.gh)continue;if(c.y0>=p.y+h)continue;let nx,nz,d;
      if(c.t==='c'){if(c.y1<=p.y+step)continue;nx=p.x-c.x;nz=p.z-c.z;d=Math.hypot(nx,nz)||1e-4;const o=c.r+r-d;if(o<=0)continue;p.x+=nx/d*o;p.z+=nz/d*o;any=true;continue;}
      const qx=Math.max(c.x0,Math.min(c.x1,p.x)),qz=Math.max(c.z0,Math.min(c.z1,p.z));if(this.top(c,qx,qz)<=p.y+step)continue;nx=p.x-qx;nz=p.z-qz;d=Math.hypot(nx,nz);
      if(d>=r)continue;if(d>1e-5){const o=(r-d)/d;p.x+=nx*o;p.z+=nz*o;}else{const a=p.x-c.x0,b=c.x1-p.x,e=p.z-c.z0,f=c.z1-p.z,m=Math.min(a,b,e,f);if(m===a)p.x=c.x0-r;else if(m===b)p.x=c.x1+r;else if(m===e)p.z=c.z0-r;else p.z=c.z1+r;}any=true;}
      if(!any)break;hit=true;}return hit;}
  ray(o,d,max,res){let best=max,bc=null,nx=0,ny=0,nz=0;const s=++this.stamp;
    // walk the hash cells under the ray
    let i=Math.floor(o.x/C),j=Math.floor(o.z/C);const si=d.x>0?1:-1,sj=d.z>0?1:-1,ex=Math.abs(C/(d.x||1e-9)),ez=Math.abs(C/(d.z||1e-9));let tx=((i+(d.x>0?1:0))*C-o.x)/(d.x||1e-9),tz=((j+(d.z>0?1:0))*C-o.z)/(d.z||1e-9);if(tx<0)tx=1e9;if(tz<0)tz=1e9;let t0=0;
    for(let n=0;n<200&&t0<=best;n++){const a=this.g.get(key(i,j));if(a)for(const c of a){if(c.s===s||c.off||c.nb)continue;c.s=s;
        if(c.t==='c'){const x=o.x-c.x,z=o.z-c.z,A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,K=x*x+z*z-c.r*c.r;if(A>1e-9){const D=B*B-A*K;if(D>0){const t=(-B-Math.sqrt(D))/A,y=o.y+d.y*t;if(t>0&&t<best&&y>c.y0&&y<c.y1){best=t;bc=c;nx=(x+d.x*t)/c.r;ny=0;nz=(z+d.z*t)/c.r;}}}
          if(d.y<0){const t=(c.y1-o.y)/d.y;if(t>0&&t<best&&(x+d.x*t)**2+(z+d.z*t)**2<c.r*c.r){best=t;bc=c;nx=nz=0;ny=1;}}continue;}
        const y1=c.t==='r'?Math.max(c.ya,c.yb):c.y1;let t1=-1e9,t2=1e9,ax=0;let u,v;
        if(Math.abs(d.x)<1e-9){if(o.x<c.x0||o.x>c.x1)continue;}else{u=(c.x0-o.x)/d.x;v=(c.x1-o.x)/d.x;if(u>v){const q=u;u=v;v=q;}if(u>t1){t1=u;ax=1;}if(v<t2)t2=v;}
        if(Math.abs(d.z)<1e-9){if(o.z<c.z0||o.z>c.z1)continue;}else{u=(c.z0-o.z)/d.z;v=(c.z1-o.z)/d.z;if(u>v){const q=u;u=v;v=q;}if(u>t1){t1=u;ax=3;}if(v<t2)t2=v;}
        if(Math.abs(d.y)<1e-9){if(o.y<c.y0||o.y>y1)continue;}else{u=(c.y0-o.y)/d.y;v=(y1-o.y)/d.y;if(u>v){const q=u;u=v;v=q;}if(u>t1){t1=u;ax=2;}if(v<t2)t2=v;}
        if(c.t==='r'){const L=c.ax==='x'?c.x1-c.x0:c.z1-c.z0,sl=(c.yb-c.ya)/L,dd=c.ax==='x'?d.x:d.z,oo=c.ax==='x'?o.x-c.x0:o.z-c.z0;const f0=o.y-(c.ya+sl*oo),fd=d.y-sl*dd;if(Math.abs(fd)<1e-9){if(f0>0)continue;}else{const t=-f0/fd;if(fd<0){if(t>t1){t1=t;ax=4;}}else if(t<t2)t2=t;}
          if(t1<t2&&t1>1e-4&&t1<best){best=t1;bc=c;const q=Math.hypot(1,sl);nx=ax===1?-Math.sign(d.x):ax===4&&c.ax==='x'?-sl/q:0;ny=ax===2?-Math.sign(d.y):ax===4?1/q:0;nz=ax===3?-Math.sign(d.z):ax===4&&c.ax==='z'?-sl/q:0;}continue;}
        if(t1<t2&&t1>1e-4&&t1<best){best=t1;bc=c;nx=ax===1?-Math.sign(d.x):0;ny=ax===2?-Math.sign(d.y):0;nz=ax===3?-Math.sign(d.z):0;}}
      if(tx<tz){t0=tx;tx+=ex;i+=si;}else{t0=tz;tz+=ez;j+=sj;}}
    if(res){res.t=best;res.c=bc;res.nx=nx;res.ny=ny;res.nz=nz;}return bc?best:-1;}
  clear(a,b){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||1;return this.ray(a,{x:dx/l,y:dy/l,z:dz/l},l-.02)<0;}
}
