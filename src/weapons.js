import * as THREE from 'three';import {geomFrom} from './pack.js';import {sculptMaterial,G} from './materials.js';import {rnd} from './fx.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const WEAPONS=[
  {id:'cane',name:'Candy Cane',ammo:null,rate:.42,dmg:46,range:2.7,parts:['w_cane'],pos:[.25,-.2,-.58],rot:[-.42,-.12,-.2],kick:0},
  {id:'popper',name:'Cork Popper',ammo:'cork',rate:.2,dmg:15,spread:.007,parts:['w_popper','m_cork'],pos:[.135,-.115,-.47],rot:[.03,.09,.02],kick:.85,mz:[0,.052,-.3],snd:'popper'},
  {id:'cracker',name:'Cracker Blaster',ammo:'cracker',rate:.88,dmg:9.5,pellets:11,spread:.062,parts:['w_cracker','w_pump'],pos:[.15,-.135,-.4],rot:[.03,.1,.02],kick:2.7,mz:[0,.05,-.47],snd:'cracker'},
  {id:'repeater',name:'Fairy Light Repeater',ammo:'light',rate:.078,dmg:10,spread:.02,parts:['w_repeater','w_repbarrel','w_rephand'],pos:[.205,-.165,-.46],rot:[.05,.13,.03],kick:.42,mz:[0,.03,-.45],snd:'repeater'},
  {id:'launcher',name:'Bauble Launcher',ammo:'bauble',rate:.85,dmg:120,parts:['w_launcher','m_bauble'],pos:[.19,-.17,-.5],rot:[.05,.12,.02],kick:2.4,mz:[0,.05,-.42],snd:'launcher'}];
export const AMMO={cork:{max:120,start:45,box:18},cracker:{max:48,start:0,box:8},light:{max:320,start:0,box:60},bauble:{max:30,start:0,box:5}};
export class ViewModel{
  constructor(cam,pack){this.root=new THREE.Group();cam.add(this.root);this.mat=sculptMaterial({view:1,scale:9,emi:1.9});this.g=WEAPONS.map(w=>{const o=new THREE.Group();w.parts.forEach(n=>{const m=new THREE.Mesh(geomFrom(pack,pack.json.meshes.find(q=>q.name===n),0),this.mat);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=2;o.add(m);o.userData[n]=m;});o.visible=false;this.root.add(o);return o;});
    this.g[1].userData.m_cork.position.set(0,.052,-.255);this.g[3].userData.w_repbarrel.position.set(0,.03,-.13);this.g[4].userData.m_bauble.position.set(0,.05,-.3);
    this.i=1;this.next=-1;this.sw=0;this.t=9;this.bob=0;this.rk=0;this.rv=0;this.sx=0;this.sy=0;this.spin=0;this.sp=0;this.land=0;this.vp=new THREE.PerspectiveCamera(52,1,.02,20);this.swing=0;this.dir=1;this.tmp=V(0,0,0);}
  set(i){this.i=i;this.next=-1;this.sw=1;this.g.forEach((g,k)=>g.visible=k===i);this.t=9;}
  want(i){if(i===this.i&&this.next<0)return;this.next=i;}
  get ready(){return this.next<0&&this.sw<.25;}
  fire(){const w=WEAPONS[this.i];this.t=0;this.rv+=w.kick*4.4;if(this.i===0){this.dir=-this.dir;this.swing=1;}}
  muzzle(cam,out){const w=WEAPONS[this.i],g=this.g[this.i];out.set(...(w.mz||[0,0,-.5]));g.updateWorldMatrix(true,false);out.applyMatrix4(g.matrixWorld);/* the gun is drawn with a narrower lens, so slide the point to where it appears on screen */cam.worldToLocal(out);const k=Math.tan(cam.fov*Math.PI/360)/Math.tan(this.vp.fov*Math.PI/360);out.x*=k;out.y*=k;return cam.localToWorld(out);}
  update(dt,s,aspect){const w=WEAPONS[this.i];this.vp.aspect=aspect;const fov=aspect<1?66:52;if(this.vp.fov!==fov||this.a!==aspect){this.vp.fov=fov;this.a=aspect;this.vp.updateProjectionMatrix();G.uVP.value.copy(this.vp.projectionMatrix);}
    this.t+=dt;if(this.next>=0){this.sw+=dt*6.5;if(this.sw>=1)this.set(this.next);}else this.sw=Math.max(0,this.sw-dt*5.5);
    this.rv+=(-this.rk*190-this.rv*19)*dt;this.rk+=this.rv*dt;this.bob+=dt*s.speed*1.32;const mv=Math.min(1,s.speed/6)*(s.ground?1:.2);this.mv=(this.mv||0)+(mv-(this.mv||0))*Math.min(1,dt*9);this.sx+=(-s.dx*.0016-this.sx)*Math.min(1,dt*11);this.sy+=(-s.dy*.0016-this.sy)*Math.min(1,dt*11);this.sx=Math.max(-.07,Math.min(.07,this.sx));this.sy=Math.max(-.05,Math.min(.05,this.sy));this.land+=(0-this.land)*Math.min(1,dt*8);this.vy=(this.vy||0)+((s.vy||0)*-.006-(this.vy||0))*Math.min(1,dt*10);
    const g=this.g[this.i],b=this.bob,m=this.mv,e=this.sw*this.sw*(3-2*this.sw),id=Math.sin(s.time*1.5)*.0035;
    g.position.set(w.pos[0]+Math.sin(b)*.0115*m+this.sx,w.pos[1]-Math.abs(Math.cos(b))*.0125*m+.006*m+id-e*.34-this.land*.055+this.sy+this.vy+this.rk*.05,w.pos[2]+this.rk*.42+e*.05);
    g.rotation.set(w.rot[0]+this.rk*1.15-e*.8+this.sy*1.4-this.land*.12,w.rot[1]+this.sx*2.2+Math.sin(b)*.008*m,w.rot[2]+this.sx*2.6+Math.sin(b)*.014*m+(s.strafe||0)*-.028);
    const t=this.t,u=g.userData;
    if(this.i===0){const k=Math.min(1,t/.34);if(k<1){const a=k<.2?-(k/.2):-1+2.55*Math.sin(Math.min(1,(k-.2)/.42)*1.57)*(k>.62?1-((k-.62)/.38)**2*.61:1);const d=this.dir;g.rotation.x-=.35+a*.62;g.rotation.z+=d*(a*.95);g.rotation.y+=d*a*.75;g.position.x+=-d*a*.17-(d<0?.1:.05)*(1-Math.abs(k-.5)*2);g.position.z-=Math.max(0,a)*.17;g.position.y+=.09*Math.sin(k*3.14);}}
    if(this.i===1){u.m_cork.visible=s.ammo>0&&t>.13;u.m_cork.position.z=-.255+Math.max(0,.24-t)*.32;}
    if(this.i===2){const k=t<.3?0:t<.44?(t-.3)/.14:t<.62?1-(t-.44)/.18:0;u.w_pump.position.z=Math.max(0,k)*.105;g.rotation.x+=k*.07;g.rotation.z+=k*.06;}
    if(this.i===3){this.sp+=((s.firing?34:0)-this.sp)*Math.min(1,dt*(s.firing?14:2.6));this.spin+=this.sp*dt;u.w_repbarrel.rotation.z=this.spin;if(s.firing){g.position.x+=rnd(-1,1)*.0022;g.position.y+=rnd(-1,1)*.0022;}}
    if(this.i===4){u.m_bauble.visible=s.ammo>0&&t>.3;u.m_bauble.position.z=t<.62?-.3+(.62-t)*.7:-.3;g.rotation.x+=t<.6&&t>.2?Math.sin((t-.2)/.4*3.14)*.11:0;}
  }
}
