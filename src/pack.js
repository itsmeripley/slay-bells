// Loads the gzipped binary packs produced by tools/ (json header + raw buffers).
import * as THREE from 'three';
const T={Uint16Array,Uint32Array,Int8Array,Uint8Array,Float32Array,Int16Array};
export async function loadPack(url,onBytes){
  const r=await fetch(url);if(!r.ok)throw new Error('Could not load '+url);
  const rd=r.body.getReader(),chunks=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;chunks.push(value);n+=value.length;onBytes&&onBytes(value.length);}
  let blob=new Blob(chunks);const head=chunks[0];
  // some hosts transparently unzip, so sniff the gzip magic first
  if(head[0]===0x1f&&head[1]===0x8b)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  const ab=await blob.arrayBuffer(),jl=new DataView(ab).getUint32(0,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,jl))),base=4+jl;
  return{json,get:([t,o,l])=>new T[t](ab,base+o,l)};
}
export function geomFrom(pk,mesh,lod=0){
  const L=mesh.lods[Math.min(lod,mesh.lods.length-1)],g=new THREE.BufferGeometry(),q=pk.get(L.p),p=new Float32Array(L.n*3);
  for(let i=0;i<L.n;i++)for(let k=0;k<3;k++)p[i*3+k]=mesh.lo[k]+q[i*3+k]/65535*(mesh.hi[k]-mesh.lo[k]);
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('normal',new THREE.BufferAttribute(pk.get(L.nr),4,true));
  g.setAttribute('aCol',new THREE.BufferAttribute(pk.get(L.c),4,true));
  g.setAttribute('aMat',new THREE.BufferAttribute(pk.get(L.mt),4,true));
  if(L.bi){g.setAttribute('skinIndex',new THREE.BufferAttribute(pk.get(L.bi),4,false));g.setAttribute('skinWeight',new THREE.BufferAttribute(pk.get(L.bw),4,true));}
  g.setIndex(new THREE.BufferAttribute(pk.get(L.idx),1));
  g.boundingBox=new THREE.Box3(new THREE.Vector3(...mesh.lo),new THREE.Vector3(...mesh.hi));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());
  return g;
}
export function makeSkinned(geo,mesh,mat){
  const bones=mesh.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;return o;});
  mesh.bones.forEach((b,i)=>{const par=b.q>=0?mesh.bones[b.q].p:[0,0,0];bones[i].position.set(b.p[0]-par[0],b.p[1]-par[1],b.p[2]-par[2]);bones[i].userData.rest=bones[i].position.clone();if(b.q>=0)bones[b.q].add(bones[i]);});
  const m=new THREE.SkinnedMesh(geo,mat);m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.frustumCulled=false;
  const by={};bones.forEach(b=>by[b.name]=b);m.userData.bones=by;return m;
}
