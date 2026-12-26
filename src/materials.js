// All surfaces share one physically based material, extended with baked lighting.
import * as THREE from 'three';
export const G={ // uniforms shared by every material
  uTime:{value:0},uEnvLum:{value:1},uBake:{value:1},uDetail:{value:null},uFogCol2:{value:new THREE.Color()},uFogH:{value:new THREE.Vector4(0,.12,0,0)},uVP:{value:new THREE.Matrix4()},uFill:{value:new THREE.Color(.012,.014,.02)}
};
const PARS=`
uniform float uTime,uEnvLum,uBake;uniform vec4 uFogH;uniform vec3 uFogCol2,uFill;
vec3 gIrr=vec3(0.);float gAO=1.;float gFuzz=0.;
float lum3(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`;
const CUBE=`uniform vec3 uCube[6];
vec3 ambCube(vec3 n){vec3 q=n*n;return q.x*(n.x>0.?uCube[0]:uCube[1])+q.y*(n.y>0.?uCube[2]:uCube[3])+q.z*(n.z>0.?uCube[4]:uCube[5]);}`;
// indirect light: baked irradiance for diffuse, env map scaled by local brightness for reflections
const MAPSF=v=>`
#if defined( RE_IndirectDiffuse )
  irradiance += (gIrr+uFill)*PI*gAO;
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  float eo=clamp(lum3(gIrr)/uEnvLum,0.,2.5)${v?'*1.5+.35':''};
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )*eo*mix(1.,gAO,.7);
#endif`;
const MAPS=MAPSF(0);
const FOG=`
#ifdef USE_FOG
  float fd=vFogDepth;float ff=1.-exp(-fogDensity*fogDensity*fd*fd);
  float gh=clamp(exp(-(vWP.y-uFogH.x)*uFogH.y*3.)*(1.-exp(-fd*uFogH.z)),0.,.85);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogCol2,gh);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);
#endif`;
export function sculptMaterial(o={}){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,side:o.side||THREE.FrontSide});
  const U={uCube:{value:Array.from({length:6},()=>new THREE.Vector3(.3,.3,.3))},uFlash:{value:0},uDis:{value:0},uDisCol:{value:new THREE.Color(1,.6,.2)},uTint:{value:new THREE.Color(1,1,1)},uEmi:{value:o.emi??7},uGlow:{value:new THREE.Color(0,0,0)}};
  m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,G,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aCol,aMat;varying vec4 vC4_,vM4_;varying vec3 vRest,vWP;${o.baked?'attribute vec3 aIrr;varying vec3 vIrr;':''}`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
vC4_=aCol;vM4_=aMat;vRest=position;${o.baked?'vIrr=aIrr;':''}`)
    .replace('#include <fog_vertex>',`#include <fog_vertex>
{vec4 w=vec4(transformed,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
vWP=(modelMatrix*w).xyz;}${o.view?'gl_Position=uVP*mvPosition;gl_Position.z=gl_Position.z*.06-gl_Position.w*.94;':''}`);if(o.view)s.vertexShader='uniform mat4 uVP;\n'+s.vertexShader;
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vC4_,vM4_;vec4 vC4,vM4;varying vec3 vRest,vWP;uniform float uFlash,uDis,uEmi;uniform vec3 uDisCol,uTint,uGlow;uniform sampler2D uDetail;${PARS}${o.baked?'varying vec3 vIrr;':CUBE}
float tri(vec3 p,vec3 n){vec3 w=abs(n);w/=w.x+w.y+w.z;return texture2D(uDetail,p.yz).r*w.x+texture2D(uDetail,p.xz).r*w.y+texture2D(uDetail,p.xy).r*w.z;}`)
    .replace('#include <color_fragment>',`
vC4=clamp(vC4_,0.,1.);vM4=clamp(vM4_,0.,1.);vec3 base=pow(vC4.rgb,vec3(2.2))*uTint;float disE=0.;
if(uDis>0.){float n=texture2D(uDetail,vRest.xy*.9+vRest.zz*.37).g*.6+texture2D(uDetail,vRest.yz*2.3).g*.4;if(n<uDis)discard;disE=1.-smoothstep(0.,.07,n-uDis);}
diffuseColor.rgb=base;gFuzz=vM4.w;gAO=vC4.a*vC4.a;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM4.x+(texture2D(uDetail,vRest.xz*1.7+vRest.y).g-.5)*.16,.06,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM4.y;')
    .replace('#include <normal_fragment_maps>',`{
 vec3 rn=cross(dFdx(vRest),dFdy(vRest));rn=length(rn)>1e-12?normalize(rn):vec3(.577);float sc=${(o.scale||3.2).toFixed(2)};float amp=mix(.0011,.0042,vM4.x)*(1.+vM4.w)*${o.view?'.16*(1.-.75*vM4.y)':'(1.-.6*vM4.y)'};
 float h0=tri(vRest*sc,rn)*amp;vec2 dh=vec2(dFdx(h0),dFdy(h0));
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;
 vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);vec3 nn=abs(det)*normal-gr;float nl=dot(nn,nn);if(nl>1e-14&&nl<1e14)normal=nn*inversesqrt(nl);}`)
    .replace('#include <emissivemap_fragment>',`float em=vM4.z;totalEmissiveRadiance=pow(base,vec3(1.25))*em*em*uEmi+uFlash*vec3(1.,.5,.3)*.16+disE*uDisCol*6.+uGlow;
{vec3 wn=inverseTransformDirection(normal,viewMatrix);gIrr=${o.baked?'vIrr*vIrr*8.*uBake':'ambCube(wn)*uBake'};
float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=gFuzz*rim*gIrr*(base*.7+.12)*1.6+rim*gIrr*.10;${o.rim?`{vec3 av=(uCube[0]+uCube[1]+uCube[2]+uCube[3]+uCube[4]+uCube[5])/6.*uBake;gIrr=gIrr*1.2+av*.12;totalEmissiveRadiance+=rim*(av+.02)*(.35+base*1.6)*1.25;}`:''}${o.view?`{vec3 av=(uCube[0]+uCube[1]+uCube[2]+uCube[3]+uCube[4]+uCube[5])/6.*uBake;vec3 V=normalize(vViewPosition),K=normalize(vec3(-.45,.75,.5));float nl=max(0.,dot(normal,K)),nh=max(0.,dot(normal,normalize(V+K)));gIrr=gIrr*1.15+av*nl*1.5;vec3 sc=mix(vec3(.05),base,metalnessFactor);float e=mix(140.,7.,roughnessFactor);totalEmissiveRadiance+=sc*av*pow(nh,e)*(e+6.)*.16*gAO;}`:''}}`)
    .replace('#include <lights_fragment_maps>',MAPSF(o.view)).replace('#include <aomap_fragment>','').replace('#include <fog_fragment>',FOG);
  };
  m.customProgramCacheKey=()=>'sc'+(o.baked?1:0)+(o.view?'v':'')+(o.rim?'r':'')+(o.scale||0);
  return m;
}
export function surfaceMaterial(tex,o={}){ // walls, floors and roofs: tiling textures plus a lightmap
  const m=new THREE.MeshStandardMaterial({map:tex.c,normalMap:tex.n,roughness:1,metalness:1,side:o.side||THREE.FrontSide});
  m.normalScale.set(o.ns||1,o.ns||1);
  const U={uORM:{value:tex.orm},uLM:{value:o.lm},uEmi:{value:o.emi||0},uTintS:{value:new THREE.Color(o.tint||0xffffff)}};m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,G,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 aLM;varying vec2 vLM;varying vec3 vWP;`).replace('#include <begin_vertex>','#include <begin_vertex>\nvLM=aLM;vWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vLM;varying vec3 vWP;uniform sampler2D uORM,uLM,uDetail;uniform float uEmi;uniform vec3 uTintS;${PARS}`)
    .replace('#include <color_fragment>',`vec3 orm=texture2D(uORM,vMapUv).rgb;float mac=texture2D(uDetail,vWP.xz*.043+vWP.y*.031).g;diffuseColor.rgb*=uTintS*mix(.78,1.18,mac);gAO=orm.r;${o.snowmix?`float sm=texture2D(uDetail,vWP.xz*.057).g*.7+texture2D(uDetail,vWP.xz*.31).r*.3;sm=smoothstep(.47,.6,sm+(1.-orm.r)*.35+(dot(diffuseColor.rgb,vec3(.33))<.03?.05:0.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.84,.93),sm);orm.g=mix(orm.g,.8,sm);gAO=mix(gAO,1.,sm);`:''}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(orm.g+(mac-.5)*.22,.04,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=orm.b;')
    .replace('#include <emissivemap_fragment>',`{vec3 l=texture2D(uLM,vLM).rgb;gIrr=l*l*8.*uBake;}${o.sparkle?`
{vec3 v=normalize(vViewPosition);vec2 c=floor(vWP.xz*55.);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec3 wv=inverseTransformDirection(v,viewMatrix);float s=step(.985,h)*pow(max(0.,sin(h*900.+dot(wv,vec3(31.,17.,23.))*3.)),24.);totalEmissiveRadiance+=s*gIrr*2.2*smoothstep(14.,2.,length(vViewPosition));}`:''}${o.sss?`totalEmissiveRadiance+=diffuseColor.rgb*gIrr*.35;`:''}`)
    .replace('#include <lights_fragment_maps>',MAPS).replace('#include <aomap_fragment>','').replace('#include <fog_fragment>',FOG);
  };
  m.customProgramCacheKey=()=>'su'+(o.snowmix?'c':'')+(o.sparkle?1:0)+(o.sss?1:0);
  return m;
}
export function makeDetail(){ // small tiling noise used for micro bumps, dissolves and large scale variation
  const N=256,d=new Uint8Array(N*N*4);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const layer=f=>{const g=Array.from({length:f*f},R);return(x,y)=>{const u=x*f/N,v=y*f/N,X=u|0,Y=v|0;let a=u-X,b=v-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(i,j)=>g[((Y+j)%f)*f+(X+i)%f];return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b;};};
  const A=layer(64),B=layer(128),C=layer(8),D=layer(16),E=layer(32);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=255*(A(x,y)*.55+B(x,y)*.45);d[i+1]=255*(C(x,y)*.5+D(x,y)*.3+E(x,y)*.2);d[i+2]=255*B(x,y);d[i+3]=255;}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;G.uDetail.value=t;return t;
}
