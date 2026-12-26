// Generic signed distance field sculptor: primitives in, smooth coloured skinned mesh out.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define MAXB 40
typedef struct { int op,type,bone,pat,disp; float R[9],p[3]; float a,b,c,d,e; float k; float c1[3],c2[3]; float pa,pb; float da,df; float rough,metal,emi,fuzz; float soft; } Prim;
static Prim *P; static int NP,NB;
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static float hash3(int x,int y,int z){unsigned h=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
static float vn(float x,float y,float z){int X=floorf(x),Y=floorf(y),Z=floorf(z);float a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 #define H(i,j,k) hash3(X+i,Y+j,Z+k)
 float q=H(0,0,0)*(1-a)+H(1,0,0)*a,w=H(0,1,0)*(1-a)+H(1,1,0)*a,e=H(0,0,1)*(1-a)+H(1,0,1)*a,r=H(0,1,1)*(1-a)+H(1,1,1)*a;
 q=q*(1-b)+w*b;e=e*(1-b)+r*b;return q*(1-c)+e*c;}
static float fbm(float x,float y,float z){return vn(x,y,z)*.55f+vn(x*2.1f+7,y*2.1f,z*2.1f)*.3f+vn(x*4.3f,y*4.3f+3,z*4.3f)*.15f;}
static inline void loc(const Prim*q,const float*p,float*l){float x=p[0]-q->p[0],y=p[1]-q->p[1],z=p[2]-q->p[2];const float*R=q->R;
 l[0]=R[0]*x+R[3]*y+R[6]*z;l[1]=R[1]*x+R[4]*y+R[7]*z;l[2]=R[2]*x+R[5]*y+R[8]*z;}
static float shape(const Prim*q,const float*l){float x=l[0],y=l[1],z=l[2];switch(q->type){
 case 0:{float a=q->a,b=q->b,c=q->c;float k0=sqrtf(x*x/(a*a)+y*y/(b*b)+z*z/(c*c));float k1=sqrtf(x*x/(a*a*a*a)+y*y/(b*b*b*b)+z*z/(c*c*c*c));float m=mn(a,mn(b,c));if(k1<1e-6f)return -m;if(k0<1)return mx(k0*(k0-1)/k1,-m)*1.f<0?mn(k0*(k0-1)/k1,(k0-1)*m):k0*(k0-1)/k1;return k0*(k0-1)/k1;}
 case 1:{float r1=q->a,r2=q->b,h=q->c;float qx=sqrtf(x*x+z*z);float b=(r1-r2)/h;if(fabsf(b)>=1){float d1=sqrtf(qx*qx+y*y)-r1,d2=sqrtf(qx*qx+(y-h)*(y-h))-r2;return mn(d1,d2);}float a=sqrtf(1-b*b);float k=-qx*b+y*a;if(k<0)return sqrtf(qx*qx+y*y)-r1;if(k>a*h)return sqrtf(qx*qx+(y-h)*(y-h))-r2;return qx*a+y*b-r1;}
 case 2:{float r=q->d,dx=fabsf(x)-q->a+r,dy=fabsf(y)-q->b+r,dz=fabsf(z)-q->c+r;float ax=mx(dx,0),ay=mx(dy,0),az=mx(dz,0);return sqrtf(ax*ax+ay*ay+az*az)+mn(mx(dx,mx(dy,dz)),0)-r;}
 case 3:{ // torus arc in xz plane, |angle|<=c (0 = +x); full when c>=pi
  float R=q->a,r=q->b,an=q->c;float t=atan2f(z,x);if(fabsf(t)>an){float s=t>0?an:-an;float cx=R*cosf(s),cz=R*sinf(s);x-=cx;z-=cz;return sqrtf(x*x+y*y+z*z)-r;}float w=sqrtf(x*x+z*z)-R;return sqrtf(w*w+y*y)-r;}
 case 4:{ // capped cone along y 0..h
  float r1=q->a-q->d,r2=q->b-q->d,h=q->c*.5f-q->d;float qx=sqrtf(x*x+z*z),qy=y-q->c*.5f;float k2x=r2-r1,k2y=2*h;float cax=qx-mn(qx,qy<0?r1:r2),cay=fabsf(qy)-h;float t=cl(((r2-qx)*k2x+(h-qy)*k2y)/(k2x*k2x+k2y*k2y),0,1);float cbx=qx-r2+k2x*t,cby=qy-h+k2y*t;float s=(cbx<0&&cay<0)?-1:1;return s*sqrtf(mn(cax*cax+cay*cay,cbx*cbx+cby*cby))-q->d;}
 case 5:{ // star / flower prism: radius a, depth c, points b, inner d
  float r=sqrtf(x*x+y*y),t=atan2f(x,y);float n=q->b;float u=fabsf(fmodf(t*n/6.2831853f+100.5f,1.f)-.5f)*2;float R=q->a*(1-u)+q->d*u;float d1=(r-R)*.7f,d2=fabsf(z)-q->c*(1-.75f*cl(r/q->a,0,1));return mx(d1,d2*.7f);}
 case 6:{ // hollow bell: opening down, radius a, height b, thickness c
  float r=sqrtf(x*x+z*z);float t=cl(y/q->b,0,1);float R=q->a*(.42f+.58f*powf(1-t,1.7f))+ (y<q->b*.12f? q->a*.1f*(1-y/(q->b*.12f)):0);if(y>q->b*.85f){float s=(y-q->b*.85f)/(q->b*.15f);R*=sqrtf(mx(0,1-s*s));}float d=(r-R)*.7f;d=mx(d,mx(-y,y-q->b));float in=(r-(R-q->c))*.7f;in=mx(in,y-q->b*.8f);return mx(d,-in);}
 }return 1e9;}
static float disp(const Prim*q,const float*l,const float*w){float f=q->df,a=q->da;switch(q->disp){
 case 1:{float s=fbm(w[0]*f,w[1]*f*.45f,w[2]*f);return -a*(fabsf(s-.5f)*2.2f);} // fur
 case 2:return -a*(fbm(w[0]*f,w[1]*f,w[2]*f)-.35f); // lumps
 case 3:{float t=atan2f(l[2],l[0]);float n=vn(t*f*.9f+20,l[1]*3.f,1.5f)*.6f;float s=fabsf(sinf(t*f*.5f+l[1]*9.f+n*3))*.55f+fbm(w[0]*16,w[1]*9,w[2]*16)*.8f;return a*(.75f-s);} // needles
 case 4:{float t=atan2f(l[2],l[0]);return -a*(.5f+.5f*sinf(l[1]*f)*cosf(t*f*.12f));} // knit
 case 5:return a*fabsf(sinf(l[1]*f+2*vn(l[0]*8,l[1]*4,l[2]*8))); // grain
 case 6:{float t=atan2f(l[2],l[0]);return -a*cosf(t*f);} // fluted
 }return 0;}
static inline float prim(const Prim*q,const float*p,float*l){loc(q,p,l);float d=shape(q,l);if(q->disp&&d<.2f)d+=disp(q,l,p);return d;}
static float field(const float*p){float d=1e9,l[3];for(int i=0;i<NP;i++){const Prim*q=P+i;if(q->op==2)continue;float e=prim(q,p,l);
 if(q->op==1){float k=q->k;if(k>0){float h=mx(k-fabsf(-e-d),0)/k;d=mx(d,-e)+h*h*k*.25f;}else d=mx(d,-e);}
 else{float k=q->k;if(k>0){float h=mx(k-fabsf(e-d),0)/k;d=mn(d,e)-h*h*k*.25f;}else d=mn(d,e);}}return d;}
static void pcol(const Prim*q,const float*l,const float*p,float*c){float s=0;switch(q->pat){
 case 1:{float t=(q->type==3)?atan2f(l[2],l[0])*q->a:l[1];float an=(q->type==3)?atan2f(l[1],sqrtf(l[0]*l[0]+l[2]*l[2])-q->a):atan2f(l[2],l[0]);float u=t*q->pa+an*q->pb/6.2831853f;u-=floorf(u);s=u<.5f;break;}
 case 2:{float u=l[1]*q->pa+q->pb;u-=floorf(u);s=u<.5f;break;}
 case 3:s=cl((fbm(p[0]*q->pa,p[1]*q->pa,p[2]*q->pa)-.35f)*2.2f,0,1);break;
 case 4:s=cl((l[1]-q->pa)/q->pb,0,1);break;
 case 5:{float u=l[0]*q->pa+q->pb;u-=floorf(u);s=u<.5f;break;}
 case 6:{float n=vn(l[0]*q->pb,l[1]*q->pa,l[2]*q->pb);s=cl(n*1.4f-.2f,0,1);break;}
 case 7:{float ny=0;/* snow from above, handled later */(void)ny;break;}
 }for(int i=0;i<3;i++)c[i]=q->c1[i]*(1-s)+q->c2[i]*s;}
static void grad(const float*p,float e,float*n){float a[3];for(int i=0;i<3;i++){memcpy(a,p,12);a[i]+=e;float u=field(a);a[i]-=2*e;n[i]=u-field(a);}float L=sqrtf(n[0]*n[0]+n[1]*n[1]+n[2]*n[2])+1e-12f;n[0]/=L;n[1]/=L;n[2]/=L;}
int main(int argc,char**argv){float lo[3],hi[3],h;float skinK,snow;if(scanf("%f %f %f %f %f %f %f %d %d %f %f",lo,lo+1,lo+2,hi,hi+1,hi+2,&h,&NP,&NB,&skinK,&snow)!=11)return 1;
 P=calloc(NP,sizeof(Prim));for(int i=0;i<NP;i++){Prim*q=P+i;int r=scanf("%d %d %d %d %d",&q->op,&q->type,&q->bone,&q->pat,&q->disp);for(int j=0;j<9;j++)r+=scanf("%f",q->R+j);for(int j=0;j<3;j++)r+=scanf("%f",q->p+j);
  r+=scanf("%f %f %f %f %f %f",&q->a,&q->b,&q->c,&q->d,&q->e,&q->k);r+=scanf("%f %f %f %f %f %f %f %f %f %f %f %f %f %f %f",q->c1,q->c1+1,q->c1+2,q->c2,q->c2+1,q->c2+2,&q->pa,&q->pb,&q->da,&q->df,&q->rough,&q->metal,&q->emi,&q->fuzz,&q->soft);if(r!=38){fprintf(stderr,"bad prim %d r=%d\n",i,r);return 1;}}
 int n[3];for(int i=0;i<3;i++)n[i]=(int)ceilf((hi[i]-lo[i])/h)+2;size_t T=(size_t)n[0]*n[1]*n[2];float*G=malloc(T*4);
 #define ID(x,y,z) ((size_t)(z)*n[1]*n[0]+(size_t)(y)*n[0]+(x))
 const int B=6;
 #pragma omp parallel for schedule(dynamic) collapse(2)
 for(int bz=0;bz<n[2];bz+=B)for(int by=0;by<n[1];by+=B)for(int bx=0;bx<n[0];bx+=B){float c[3]={lo[0]+(bx+B*.5f)*h,lo[1]+(by+B*.5f)*h,lo[2]+(bz+B*.5f)*h};float d=field(c);int skip=fabsf(d)>B*h*.87f*1.6f+.03f;
  for(int z=bz;z<bz+B&&z<n[2];z++)for(int y=by;y<by+B&&y<n[1];y++)for(int x=bx;x<bx+B&&x<n[0];x++){if(skip)G[ID(x,y,z)]=d;else{float p[3]={lo[0]+x*h,lo[1]+y*h,lo[2]+z*h};G[ID(x,y,z)]=field(p);}}}
 int*V=malloc(T*4);memset(V,-1,T*4);int cap=1<<20,nv=0;float*vp=malloc(cap*12);
 for(int z=0;z<n[2]-1;z++)for(int y=0;y<n[1]-1;y++)for(int x=0;x<n[0]-1;x++){float g[8];int m=0;for(int i=0;i<8;i++){g[i]=G[ID(x+(i&1),y+((i>>1)&1),z+(i>>2))];if(g[i]<0)m|=1<<i;}if(m==0||m==255)continue;
  float s[3]={0,0,0};int c=0;static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};
  for(int e=0;e<12;e++){int a=E[e][0],b=E[e][1];if((g[a]<0)==(g[b]<0))continue;float t=g[a]/(g[a]-g[b]);for(int k=0;k<3;k++){float pa=(a>>k)&1,pb=(b>>k)&1;s[k]+=pa+(pb-pa)*t;}c++;}
  if(nv==cap){cap*=2;vp=realloc(vp,(size_t)cap*12);}vp[nv*3]=lo[0]+(x+s[0]/c)*h;vp[nv*3+1]=lo[1]+(y+s[1]/c)*h;vp[nv*3+2]=lo[2]+(z+s[2]/c)*h;V[ID(x,y,z)]=nv++;}
 int icap=nv*6+64,ni=0;unsigned*I=malloc(sizeof(unsigned)*(size_t)icap*2);
 for(int z=1;z<n[2]-1;z++)for(int y=1;y<n[1]-1;y++)for(int x=1;x<n[0]-1;x++){float g=G[ID(x,y,z)];for(int a=0;a<3;a++){int q[3]={x,y,z};q[a]++;float g2=G[ID(q[0],q[1],q[2])];if((g<0)==(g2<0))continue;int u=(a+1)%3,v=(a+2)%3;int c0[3]={x,y,z},c1[3]={x,y,z},c2[3]={x,y,z},c3[3]={x,y,z};c0[u]--;c0[v]--;c1[v]--;c3[u]--;
   int A=V[ID(c0[0],c0[1],c0[2])],BB=V[ID(c1[0],c1[1],c1[2])],C=V[ID(c2[0],c2[1],c2[2])],D=V[ID(c3[0],c3[1],c3[2])];if(A<0||BB<0||C<0||D<0)continue;if(g<0){unsigned t[6]={A,BB,C,A,C,D};memcpy(I+ni,t,24);}else{unsigned t[6]={A,C,BB,A,D,C};memcpy(I+ni,t,24);}ni+=6;}}
 // attributes: normal3 color3 ao rough metal emi fuzz bones4 weights4
 const int S=22;float*O=malloc((size_t)nv*S*4);
 #pragma omp parallel for schedule(dynamic,512)
 for(int i=0;i<nv;i++){float*p=vp+i*3,*o=O+(size_t)i*S;float nn[3];float f=field(p);grad(p,h*.6f,nn);if(fabsf(f)<h){for(int k=0;k<3;k++)p[k]-=nn[k]*f*.8f;grad(p,h*.6f,nn);}
  memcpy(o,p,12);memcpy(o+3,nn,12);float best=1e9,l[3],c[3]={1,1,1},m[4]={.6f,0,0,0};float bd[MAXB];for(int b=0;b<NB;b++)bd[b]=1e9;
  for(int j=0;j<NP;j++){Prim*q=P+j;if(q->op==1)continue;float e=prim(q,p,l);if(q->op==2){float w=q->soft>0?cl(.5f-e/q->soft,0,1):(e<0);if(w>0){float cc[3];pcol(q,l,p,cc);for(int k=0;k<3;k++)c[k]+=(cc[k]-c[k])*w;m[0]+=(q->rough-m[0])*w;m[1]+=(q->metal-m[1])*w;m[2]+=(q->emi-m[2])*w;m[3]+=(q->fuzz-m[3])*w;}continue;}
   if(e<bd[q->bone])bd[q->bone]=e;if(e<best){best=e;pcol(q,l,p,c);m[0]=q->rough;m[1]=q->metal;m[2]=q->emi;m[3]=q->fuzz;}}
  if(snow>0){float w=cl((nn[1]-1+snow)*4+(fbm(p[0]*5,p[1]*5,p[2]*5)-.5f)*1.5f,0,1);for(int k=0;k<3;k++)c[k]+=((k==2?1.f:.93f)-c[k])*w;m[0]+=(.75f-m[0])*w;m[1]*=1-w;m[3]*=1-w;}
  float ao=0,w=1,sw=0;float R=.03f;for(int s=0;s<5;s++){float q[3]={p[0]+nn[0]*R,p[1]+nn[1]*R,p[2]+nn[2]*R};float d=field(q);ao+=w*cl(d/R,0,1);sw+=w;R*=1.9f;w*=.8f;}ao/=sw;
  o[6]=c[0];o[7]=c[1];o[8]=c[2];o[9]=ao;o[10]=m[0];o[11]=m[1];o[12]=m[2];o[13]=m[3];
  int bi[4]={0,0,0,0};float bw[4]={0,0,0,0};float dm=1e9;for(int b=0;b<NB;b++)dm=mn(dm,bd[b]);for(int b=0;b<NB;b++){float ww=expf(-(bd[b]-dm)*skinK);if(ww<.02f)continue;for(int s=0;s<4;s++)if(ww>bw[s]){for(int t=3;t>s;t--){bw[t]=bw[t-1];bi[t]=bi[t-1];}bw[s]=ww;bi[s]=b;break;}}
  float s=bw[0]+bw[1]+bw[2]+bw[3];if(s<=0){s=1;bw[0]=1;}for(int k=0;k<4;k++){o[14+k]=bi[k];o[18+k]=bw[k]/s;}}
 fwrite(&nv,4,1,stdout);fwrite(&ni,4,1,stdout);fwrite(O,4,(size_t)nv*S,stdout);fwrite(I,4,ni,stdout);return 0;}
