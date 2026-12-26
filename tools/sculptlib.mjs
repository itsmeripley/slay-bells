import {execFileSync} from 'node:child_process';
import {MeshoptSimplifier as MS, MeshoptEncoder} from 'meshoptimizer';
await MS.ready;
export const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
const hex=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const D=Math.PI/180;
function rotM([x,y,z]){x*=D;y*=D;z*=D;const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
 // Ry*Rx*Rz, rows
 const Y=[[cy,0,sy],[0,1,0],[-sy,0,cy]],X=[[1,0,0],[0,cx,-sx],[0,sx,cx]],Z=[[cz,-sz,0],[sz,cz,0],[0,0,1]];const m=(A,B)=>A.map(r=>B[0].map((_,j)=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));return m(m(Y,X),Z).flat();}
function alignM(a,b){const y=V.norm(V.sub(b,a));let t=Math.abs(y[1])<.95?[0,1,0]:[0,0,1];const x=V.norm(V.cross(t,y)),z=V.cross(x,y);return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]];}
export class Sculpt{
 constructor(name,o={}){this.name=name;this.h=o.h||.015;this.skinK=o.skinK||28;this.snow=o.snow||0;this.lods=o.lods||[9000,2500];this.pad=o.pad??.06;this.P=[];this.bones=[{n:'root',p:[0,0,0],q:-1}];this.cur={c:'#888888',r:.6,m:0,e:0,f:0,k:0,b:'root'};}
 bone(n,p,par='root',mx){this.bones.push({n,p,q:par});if(mx)this.bones.push({n:n.replace(/L$/,'R'),p:[-p[0],p[1],p[2]],q:par.replace(/L$/,'R')});return this;}
 mat(o){Object.assign(this.cur,{c2:undefined,pat:0,pa:0,pb:0,disp:0,da:0,df:0,e:0,m:0,f:0,r:.6,k:0},o);return this;}
 add(type,R,p,ab,o={}){const q={...this.cur,...o,type,R,p,ab};this.P.push(q);if(o.mx){const g={...q,mx:0,R:[-R[0],-R[1],-R[2],R[3],R[4],R[5],R[6],R[7],R[8]],p:[-p[0],p[1],p[2]],b:q.b.replace(/L$/,'R')};this.P.push(g);}return this;}
 ell(p,r,o={}){r=Array.isArray(r)?r:[r,r,r];return this.add(0,rotM(o.rot||[0,0,0]),p,[r[0],r[1],r[2],0,Math.max(...r)],o);}
 cap(a,b,r1,r2,o={}){const h=V.len(V.sub(b,a));return this.add(1,alignM(a,b),a,[r1,r2??r1,h,0,h+Math.max(r1,r2??r1)],o);}
 chain(pts,r,o={}){for(let i=0;i<pts.length-1;i++){const f=Array.isArray(r)?r:[r,r];const t=i/(pts.length-1),u=(i+1)/(pts.length-1);const R=x=>r.length>2?r[Math.round(x*(pts.length-1))]:f[0]+(f[1]-f[0])*x;this.cap(pts[i],pts[i+1],R(t),R(u),{...o,b:o.bs?o.bs[i]:(o.b||this.cur.b)});}return this;}
 box(p,s,r=.01,o={}){return this.add(2,rotM(o.rot||[0,0,0]),p,[s[0],s[1],s[2],r,V.len(s)],o);}
 tor(p,R,r,o={}){return this.add(3,rotM(o.rot||[0,0,0]),p,[R,r,o.arc??4,0,R+r],o);}
 cyl(a,b,r1,r2,rd=.005,o={}){const h=V.len(V.sub(b,a));return this.add(4,alignM(a,b),a,[r1,r2??r1,h,rd,h+Math.max(r1,r2??r1)],o);}
 star(p,R,pts,th,inner,o={}){return this.add(5,rotM(o.rot||[0,0,0]),p,[R,pts,th,inner,R],o);}
 bell(p,R,h,t,o={}){return this.add(6,rotM(o.rot||[0,0,0]),p,[R,h,t,0,R+h],o);}
 // include another sculpt's primitives, transformed (uniform scale)
 merge(o,{p=[0,0,0],s=1,rot=[0,0,0],b='root'}={}){const M=rotM(rot);const mul=(A,B)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return r;};
  for(const q of o.P){const v=V.mul(q.p,s);this.P.push({...q,b,R:mul(M,q.R),p:[M[0]*v[0]+M[1]*v[1]+M[2]*v[2]+p[0],M[3]*v[0]+M[4]*v[1]+M[5]*v[2]+p[1],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]+p[2]],ab:q.type==3?[q.ab[0]*s,q.ab[1]*s,q.ab[2],0,q.ab[4]*s]:q.type==5?[q.ab[0]*s,q.ab[1],q.ab[2]*s,q.ab[3]*s,q.ab[4]*s]:q.ab.map(x=>x*s),k:q.k*s,da:(q.da||0)*s,df:(q.df||0)/([1,2].includes(q.disp)?s:1),pa:q.pat==1||q.pat==2||q.pat==5?q.pa/s:q.pa});}return this;}
 build(){const bi={};this.bones.forEach((b,i)=>bi[b.n]=i);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const q of this.P){if(q.op)continue;let c=q.p,e;const R=q.R,[a,b,cc]=q.ab;
   if(q.type==1||q.type==4){const y=[R[1],R[4],R[7]];const t=V.add(q.p,V.mul(y,cc));for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q.p[i]-a,t[i]-b);hi[i]=Math.max(hi[i],q.p[i]+a,t[i]+b);}continue;}
   const E=q.type==0||q.type==2?[a,b,cc]:q.type==3?[a+b,b,a+b]:q.type==5?[a,a,cc]:[a*1.15,b,a*1.15];
   for(let i=0;i<3;i++){let x=Math.abs(R[i*3])*E[0]+Math.abs(R[i*3+1])*E[1]+Math.abs(R[i*3+2])*E[2];lo[i]=Math.min(lo[i],c[i]-x);hi[i]=Math.max(hi[i],c[i]+x);}}
  lo=lo.map(x=>x-this.pad);hi=hi.map(x=>x+this.pad);
  const L=[[...lo,...hi,this.h,this.P.length,this.bones.length,this.skinK,this.snow].join(' ')];
  for(const q of this.P){if(bi[q.b]===undefined)throw Error(this.name+' no bone '+q.b);const c=hex(q.c),c2=hex(q.c2||q.c);L.push([q.op||0,q.type,bi[q.b],q.pat||0,q.disp||0,...q.R,...q.p,...q.ab,q.k||0,...c,...c2,q.pa||0,q.pb||0,q.da||0,q.df||0,q.r,q.m,q.e,q.f,q.soft||0].join(' '));}
  const out=execFileSync(new URL('../build/sculpt',import.meta.url).pathname,{input:L.join('\n'),maxBuffer:4e9});
  const nv=out.readUInt32LE(0),ni=out.readUInt32LE(4);const ab=out.buffer.slice(out.byteOffset+8,out.byteOffset+out.length);const O=new Float32Array(ab,0,nv*22),I=new Uint32Array(ab,nv*88,ni);
  const pos=new Float32Array(nv*3),att=new Float32Array(nv*8);for(let i=0;i<nv;i++){for(let k=0;k<3;k++)pos[i*3+k]=O[i*22+k];for(let k=0;k<6;k++)att[i*8+k]=O[i*22+3+k];att[i*8+6]=O[i*22+12];att[i*8+7]=O[i*22+10];}
  const lods=this.lods.map(t=>{let[idx]=t*3>=ni?[I]:MS.simplifyWithAttributes(I,pos,3,att,8,[.35,.35,.35,.9,.9,.9,1.5,.3],null,t*3,1,[]);
   const map=new Int32Array(nv).fill(-1);let c=0;const id=new Uint32Array(idx.length);for(let i=0;i<idx.length;i++){if(map[idx[i]]<0)map[idx[i]]=c++;id[i]=map[idx[i]];}
   const v=new Float32Array(c*22);for(let i=0;i<nv;i++)if(map[i]>=0)v.set(O.subarray(i*22,i*22+22),map[i]*22);return{nv:c,v,idx:id};});
  console.log(this.name.padEnd(16),'raw',(ni/3|0),'lods',lods.map(l=>l.idx.length/3|0).join(','));
  return{name:this.name,bones:this.bones.map(b=>({n:b.n,p:b.p,q:b.q===-1?-1:bi[b.q]})),lo,hi,lods};}
}
// binary container: u32 json length, json, 4-aligned buffers, gzipped
import {gzipSync} from 'node:zlib';import fs from 'node:fs';
export class Pack{constructor(){this.j={};this.b=[];this.o=0;}buf(a){const t=a.constructor.name;const u=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const r=[t,this.o,a.length];this.b.push(u);this.o+=u.length;const p=(4-this.o%4)%4;if(p){this.b.push(Buffer.alloc(p));this.o+=p;}return r;}
 save(f){let j=Buffer.from(JSON.stringify(this.j));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const h=Buffer.alloc(4);h.writeUInt32LE(j.length);const z=gzipSync(Buffer.concat([h,j,...this.b]),{level:9});fs.writeFileSync(f,z);console.log(f,(z.length/1e6).toFixed(2)+'MB');}}
export function packMesh(pk,m){return{name:m.name,bones:m.bones.length>1?m.bones:null,lo:m.lo,hi:m.hi,lods:m.lods.map(l=>{const n=l.nv,p=new Uint16Array(n*3),nr=new Int8Array(n*4),c=new Uint8Array(n*4),mt=new Uint8Array(n*4);const sk=m.bones.length>1;const bi=sk&&new Uint8Array(n*4),bw=sk&&new Uint8Array(n*4);
  for(let i=0;i<n;i++){const v=l.v.subarray(i*22,i*22+22);for(let k=0;k<3;k++){p[i*3+k]=Math.round((v[k]-m.lo[k])/(m.hi[k]-m.lo[k])*65535);nr[i*4+k]=Math.round(v[3+k]*127);c[i*4+k]=Math.min(255,Math.max(0,Math.round(v[6+k]*255)));}
   c[i*4+3]=Math.round(v[9]*255);for(let k=0;k<4;k++){mt[i*4+k]=Math.round(Math.min(1,v[10+k])*255);if(sk){bi[i*4+k]=v[14+k];bw[i*4+k]=Math.round(v[18+k]*255);}}}
  return{n,p:pk.buf(p),nr:pk.buf(nr),c:pk.buf(c),mt:pk.buf(mt),bi:sk?pk.buf(bi):null,bw:sk?pk.buf(bw):null,idx:pk.buf(n<65536?new Uint16Array(l.idx):l.idx)};})};}
