// Shared room dressing used by several levels.
export {Level,rng,vnoise} from './levellib.mjs';import {rng} from './levellib.mjs';
export function beams(L,x0,z0,x1,z1,y,ax,step=3,s=.16){if(ax==='x')for(let z=z0+step/2;z<z1;z+=step)L.box(x0,y-s*2,z-s,x1,y,z+s,'beam',{f:'zZy',nc:1,k:.7});else for(let x=x0+step/2;x<x1;x+=step)L.box(x-s,y-s*2,z0,x+s,y,z1,'beam',{f:'xXy',nc:1,k:.7});}
export function post(L,x,z,y0,y1,s=.18){L.box(x-s,y0,z-s,x+s,y1,z+s,'beam',{f:'xXzZ',k:.8});L.box(x-s*1.5,y0,z-s*1.5,x+s*1.5,y0+.25,z+s*1.5,'beam',{f:'xXzZY',nc:1,k:.7});L.box(x-s*1.5,y1-.25,z-s*1.5,x+s*1.5,y1,z+s*1.5,'beam',{f:'xXzZy',nc:1,k:.7});}
export function skirt(L,x0,z0,x1,z1,gaps=[]){const h=.26,t=.06;const run=(a,b,fn,g)=>{let p=a;for(const[u,v]of g.sort((q,w)=>q[0]-w[0])){if(u-.2>p)fn(p,u-.2);p=v+.2;}if(b>p)fn(p,b);};const G=s=>gaps.filter(g=>g[0]===s).map(g=>[g[1],g[2]]);
 run(x0,x1,(a,b)=>L.box(a,0,z0,b,h,z0+t,'beam',{f:'ZY',nc:1,k:.5}),G('n'));run(x0,x1,(a,b)=>L.box(a,0,z1-t,b,h,z1,'beam',{f:'zY',nc:1,k:.5}),G('s'));run(z0,z1,(a,b)=>L.box(x0,0,a,x0+t,h,b,'beam',{f:'XY',nc:1,k:.5}),G('w'));run(z0,z1,(a,b)=>L.box(x1-t,0,a,x1,h,b,'beam',{f:'xY',nc:1,k:.5}),G('e'));}
export const door=(L,x,z,ax,o={})=>L.ent('door',x,z,{ax,...o});
export const D3=(c,y1=3.1)=>({a:c-1.5,b:c+1.5,y1});
export const win=(a,b,y0=2,y1=4.4,bars=3)=>({a,b,y0,y1,bars});
export function presents(L,x,z,n,seed,sp=.9){const r=rng(seed),k=['present','presentg','presentb'];for(let i=0;i<n;i++)L.prop(k[r()*3|0],x+(r()-.5)*sp*2,0,z+(r()-.5)*sp*2,{rot:r()*360,s:.8+r()*.5});}
export function crates(L,x,z,seed,o={}){const r=rng(seed);const y=o.y||0;L.prop('crate',x,y,z,{rot:r()*10-5});L.prop('crate',x+.98,y,z+(r()-.5)*.2,{rot:r()*10-5});if(o.n!==2)L.prop('crate',x+.4,y+.92,z,{rot:r()*20-10});}
