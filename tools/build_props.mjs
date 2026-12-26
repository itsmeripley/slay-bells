import {P,D} from './models_props.mjs';import {Pack,packMesh} from './sculptlib.mjs';import fs from 'fs';
const w=process.argv[2];
if(w!='d'){const o={};const p=new Pack();p.j.meshes=[];for(const k in P){const m=P[k]().build();m.name=k;p.j.meshes.push(packMesh(p,m));o[k]=m;}p.save('../build/props_static.pack');fs.writeFileSync('../build/props_static.json',JSON.stringify(Object.fromEntries(Object.entries(o).map(([k,m])=>[k,{lo:m.lo,hi:m.hi,lods:m.lods.map(l=>({nv:l.nv,v:Buffer.from(l.v.buffer).toString('base64'),idx:Buffer.from(l.idx.buffer).toString('base64')}))}]))));}
if(w!='s'){const p=new Pack();p.j.meshes=[];for(const k in D){const m=D[k]().build();m.name=k;p.j.meshes.push(packMesh(p,m));}p.save('../assets/items.pack');}
