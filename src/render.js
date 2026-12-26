// Renderer: HDR scene, moon shadows, light shafts, bloom, grading.
import * as THREE from 'three';
export const PRESETS={
  low:{scale:.72,maxDpr:1.5,samples:0,shadow:1024,rays:0,lights:2,lod:1,snow:500,bloom:4,dyn:0,parts:.45},
  medium:{scale:.9,maxDpr:1.5,samples:2,shadow:1536,rays:9,lights:3,lod:0,snow:1100,bloom:5,dyn:1,parts:.75},
  high:{scale:1,maxDpr:1.75,samples:4,shadow:2048,rays:16,lights:4,lod:0,snow:2000,bloom:5,dyn:1,parts:1}};
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quadGeo=new THREE.BufferGeometry();quadGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));quadGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
const pass=(fs,u,d)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,defines:d||{},depthTest:false,depthWrite:false});
export class Renderer{
  constructor(canvas){
    this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false,depth:false});
    this.r.toneMapping=THREE.NoToneMapping;this.r.outputColorSpace=THREE.LinearSRGBColorSpace;this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;this.r.info.autoReset=false;
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(75,1,.06,260);this.scene.add(this.camera);
    this.sun=new THREE.DirectionalLight(0xffffff,1);this.sun.castShadow=true;const c=this.sun.shadow.camera;c.left=c.bottom=-27;c.right=c.top=27;c.near=1;c.far=130;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.05;this.scene.add(this.sun,this.sun.target);
    this.moonDir=new THREE.Vector3(.4,.7,.3).normalize();this.pts=[];this.dynScale=1;
    this.qs=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new THREE.Mesh(quadGeo,null);this.quad.frustumCulled=false;this.qs.add(this.quad);
    const S=n=>({value:n});
    this.down=pass(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float first;
vec3 s(vec2 o){return min(texture2D(t,vUv+o*px).rgb,vec3(60.));}
void main(){vec3 a=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));vec3 b=s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.));vec3 c=s(vec2(0.,-2.))+s(vec2(0.,2.))+s(vec2(-2.,0.))+s(vec2(2.,0.));vec3 k=a*.125+b*.03125+c*.0625+s(vec2(0.))*.125;
if(!(k.r+k.g+k.b<1e6))k=vec3(0.);if(first>.5){float l=max(k.r,max(k.g,k.b));float q=clamp(l-.75,0.,1.2);q=q*q/2.4;k*=max(q,l-1.35)/max(l,1e-4);k=min(k,vec3(9.));}gl_FragColor=vec4(k,1.);}`,{t:S(null),px:S(new THREE.Vector2()),first:S(0)});
    this.up=pass(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`,{t:S(null),px:S(new THREE.Vector2()),k:S(1)});this.up.blending=THREE.AdditiveBlending;this.up.transparent=true;
    this.rays=pass(`#include <packing>
varying vec2 vUv;uniform sampler2D tD,tS;uniform mat4 iVP,sM;uniform vec3 cam,col,mdir;uniform float seed,dens;
void main(){float d=texture2D(tD,vUv).r;vec4 w=iVP*vec4(vUv*2.-1.,d*2.-1.,1.);vec3 p=w.xyz/w.w;vec3 v=p-cam;float lz=min(2.*.06*260./(260.06-(2.*d-1.)*259.94),60.);float L=min(length(v),42.);v=normalize(v);float st=L/float(N);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+seed);float a=0.;
for(int i=0;i<N;i++){vec3 q=cam+v*(float(i)+j)*st;vec4 s=sM*vec4(q,1.);vec3 c=s.xyz/s.w;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.){a+=step(c.z,unpackRGBAToDepth(texture2D(tS,c.xy)))*st;}}
float g=dot(v,mdir);float ph=.35+1.3*pow(max(0.,g*.5+.5),5.);gl_FragColor=vec4(col*(1.-exp(-a*dens))*ph,lz);}`,{tD:S(null),tS:S(null),iVP:S(new THREE.Matrix4()),sM:S(null),cam:S(new THREE.Vector3()),col:S(new THREE.Color()),mdir:S(this.moonDir),seed:S(0),dens:S(.02)},{N:12});
    this.blur=pass(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec4 o=texture2D(t,vUv);vec3 c=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec4 q=texture2D(t,vUv+vec2(i,j)*px);float k=1./(.05+abs(q.a-o.a)/max(o.a,.5)*4.);c+=q.rgb*k;w+=k;}gl_FragColor=vec4(c/w,o.a);}`,{t:S(null),px:S(new THREE.Vector2())});
    this.final=pass(`varying vec2 vUv;uniform sampler2D t,tB,tR,tD;uniform vec2 rpx;uniform float time,hurt,low,flash,expo,rays,grey,berserk;uniform vec3 tint,flashC;uniform vec2 px;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 q=vUv-.5;float r2=dot(q,q);float ca=.0012+hurt*.006;vec3 c=vec3(texture2D(t,vUv+q*ca).r,texture2D(t,vUv).g,texture2D(t,vUv-q*ca).b);
vec3 n=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-n)*.22,min(c,n));
c+=texture2D(tB,vUv).rgb*.42;if(rays>.5){float d=texture2D(tD,vUv).r,z=min(2.*.06*260./(260.06-(2.*d-1.)*259.94),60.);vec2 g=vUv/rpx-.5,f=fract(g);g=(floor(g)+.5)*rpx;vec3 a=vec3(0.);float w=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec4 r=texture2D(tR,g+vec2(i,j)*rpx);float k=((i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)+.02)/(.03+abs(r.a-z)/max(z,.5)*3.);a+=r.rgb*k;w+=k;}c+=a/w;}c*=expo;
c=aces(c*1.35);c=pow(c,vec3(1./2.2));
float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.03-grey);c=mix(c,c*c*(3.-2.*c),.22);c+=(vec3(.0,.006,.022)*(1.-l)+vec3(.018,.006,-.012)*l);c*=tint;
float vg=1.-smoothstep(.16,.62,r2)*.55;c*=vg;c=mix(c,vec3(.55,.02,.02),clamp((hurt*.9+low*(.28+.1*sin(time*5.)))*smoothstep(.06,.42,r2),0.,.8));c=mix(c,c*vec3(1.25,.82,.55)+vec3(.05,.01,0.),berserk*.6);c=mix(c,flashC,flash);
c+=(fract(sin(dot(gl_FragCoord.xy+time*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:S(null),tB:S(null),tR:S(null),tD:S(null),rpx:S(new THREE.Vector2()),time:S(0),hurt:S(0),low:S(0),flash:S(0),flashC:S(new THREE.Color(1,1,1)),expo:S(1),rays:S(0),grey:S(0),berserk:S(0),tint:S(new THREE.Color(1,1,1)),px:S(new THREE.Vector2())});
  }
  setPreset(n){this.name=n;this.P=PRESETS[n];const s=this.sun.shadow;if(s.mapSize.x!==this.P.shadow){s.mapSize.set(this.P.shadow,this.P.shadow);if(s.map){s.map.dispose();s.map=null;}}
    for(const p of this.pts){this.scene.remove(p);p.dispose();}this.pts=[];for(let i=0;i<this.P.lights;i++){const p=new THREE.PointLight(0xffffff,0,12,2);p.userData.life=0;this.scene.add(p);this.pts.push(p);}this.rays.defines.N=Math.max(1,this.P.rays);this.rays.needsUpdate=true;this.w=0;this.resize();}
  resize(w=innerWidth,h=innerHeight){const P=this.P,d=Math.min(devicePixelRatio||1,P.maxDpr)*P.scale*this.dynScale;const W=Math.max(320,Math.round(w*d)),H=Math.max(180,Math.round(h*d));if(W===this.w&&H===this.h)return;this.w=W;this.h=H;this.r.setPixelRatio(1);this.r.setSize(W,H,false);
    for(const t of[this.rt,...(this.bl||[]),this.ra,this.rb])t&&t.dispose();const hf={type:THREE.HalfFloatType,depthBuffer:false};
    this.rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:P.samples});this.rt.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
    this.bl=[];let a=W,b=H;for(let i=0;i<P.bloom;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.bl.push(new THREE.WebGLRenderTarget(a,b,hf));}
    const q=P.rays?3:16;this.ra=new THREE.WebGLRenderTarget(Math.ceil(W/q),Math.ceil(H/q),hf);this.rb=this.ra.clone();this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
  light(x,y,z,c,i,dist,life){let b=null;for(const p of this.pts)if(!b||p.userData.life<b.userData.life)b=p;if(!b)return;b.position.set(x,y,z);b.color.set(c);b.userData.i=i*(this.calm?.3:1);b.userData.life=b.userData.max=life;b.distance=dist;}
  updateLights(dt){for(const p of this.pts){const u=p.userData;if(u.life>0){u.life-=dt;p.intensity=u.i*Math.max(0,u.life/u.max);}else p.intensity=0;}}
  go(m,t,clear=true){this.quad.material=m;this.r.setRenderTarget(t);this.r.autoClear=clear;this.r.render(this.qs,this.qc);}
  followSun(p){const s=this.sun,R=this.P.dyn?54/this.P.shadow*6:5;const f=new THREE.Vector3(Math.round(p.x/R)*R,0,Math.round(p.z/R)*R);s.target.position.copy(f);s.position.copy(f).addScaledVector(this.moonDir,65);const k=f.x+','+f.z;const m=this.r.shadowMap;if(this.P.dyn)m.autoUpdate=true;else{m.autoUpdate=false;if(this.sk!==k){this.sk=k;m.needsUpdate=true;}}}
  render(t){const r=this.r;r.info.reset();this.followSun(this.camera.getWorldPosition(new THREE.Vector3()));r.autoClear=true;r.setRenderTarget(this.rt);r.render(this.scene,this.camera);r.shadowMap.autoUpdate=false;
    let src=this.rt;this.bl.forEach((b,i)=>{const u=this.down.uniforms;u.t.value=src.texture;u.px.value.set(1/src.width,1/src.height);u.first.value=i===0?1:0;this.go(this.down,b);src=b;});
    for(let i=this.bl.length-1;i>0;i--){const u=this.up.uniforms;u.t.value=this.bl[i].texture;u.px.value.set(1/this.bl[i].width,1/this.bl[i].height);u.k.value=.95;this.go(this.up,this.bl[i-1],false);}
    const F=this.final.uniforms;F.rays.value=0;if(this.P.rays&&this.sun.shadow.map&&this.sun.intensity>0){const u=this.rays.uniforms;u.tD.value=this.rt.depthTexture;u.tS.value=this.sun.shadow.map.texture;u.iVP.value.copy(this.camera.matrixWorld).multiply(this.camera.projectionMatrixInverse);u.sM.value=this.sun.shadow.matrix;this.camera.getWorldPosition(u.cam.value);u.seed.value=0;this.go(this.rays,this.ra);this.blur.uniforms.t.value=this.ra.texture;this.blur.uniforms.px.value.set(1/this.ra.width,1/this.ra.height);this.go(this.blur,this.rb);F.tR.value=this.rb.texture;F.tD.value=this.rt.depthTexture;F.rpx.value.set(1/this.ra.width,1/this.ra.height);F.rays.value=1;}
    F.t.value=this.rt.texture;F.tB.value=this.bl[0].texture;F.time.value=t%100;F.px.value.set(1/this.w,1/this.h);this.go(this.final,null);}
}
export function makeSky(moonDir){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},md:{value:moonDir},aur:{value:1},hor:{value:new THREE.Color('#1a2b4d')},top:{value:new THREE.Color('#050a1a')}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform float t,aur;uniform vec3 md,hor,top;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.45));
// stars
vec3 s=v*90.;vec3 i=floor(s);float r=h(i.xy+i.z*17.3);vec3 f=fract(s)-.5;c+=step(.992,r)*smoothstep(.34,.0,length(f))*vec3(.8,.9,1.)*(.5+.5*sin(t*2.+r*900.))*smoothstep(.05,.3,v.y)*1.1;
// aurora curtains
if(aur>0.&&v.y>.03){vec2 p=v.xz/(v.y+.28);float a=0.;vec3 ac=vec3(0.);for(int k=0;k<3;k++){float fk=float(k);vec2 q=p*(1.1+fk*.35)+vec2(t*.012,fk*3.1);float w=fb(q*vec2(1.2,.7)+fb(q+t*.02)*.9);float b=pow(1.-abs(w-.48)*5.5,3.);b=max(b,0.);b*=.55+.45*n(vec2(p.x*22.+fk*9.,p.y*2.+t*.15));ac+=b*mix(vec3(.08,.95,.45),vec3(.35,.2,.95),clamp(v.y*1.7+fk*.12-.15,0.,1.));}c+=ac*.30*aur*smoothstep(.03,.25,v.y)*smoothstep(1.,.45,v.y);}
// moon
float m=dot(v,md);c+=vec3(1.7,1.75,1.7)*smoothstep(.99885,.9991,m)*(.75+.35*fb(v.xy*60.+4.))*1.7;c+=vec3(.3,.4,.62)*(pow(max(m,0.),350.)*.75+pow(max(m,0.),24.)*.16);
// distant peaks
float an=atan(v.x,v.z);float pk=.045+.09*fb(vec2(an*3.2+20.,2.))+.03*fb(vec2(an*13.,7.));if(v.y<pk){float sn=smoothstep(-.03,.03,v.y-pk*.55+.03*n(vec2(an*60.,v.y*80.)));vec3 mc=mix(vec3(.022,.036,.075),vec3(.10,.15,.27),sn*(.45+.55*n(vec2(an*26.,v.y*30.))));c=mix(mc,hor*1.05,smoothstep(pk,-.02,v.y)*.75);}
gl_FragColor=vec4(c,1.);}`});
  const s=new THREE.Mesh(new THREE.SphereGeometry(100,32,16),m);s.frustumCulled=false;s.renderOrder=-10;return s;}
