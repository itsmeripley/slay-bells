import {Level,rng,vnoise} from './kit.mjs';
const T=Math.PI*2,R=25;
const L=new Level('level4',{name:'Ice Cavern',sub:'He knows you are here.',gain:()=>1.25,start:[0,62,180],bounds:[-32,-32,32,68],density:7,lm:2048,nosnow:1,expo:.66,
 moon:{dir:[.32,.86,.34],c:[1.1,1.5,2.4]},sky:{top:[.03,.06,.13],hor:[.05,.09,.18]},fog:{c:'#0a1c33',d:.011,h:.55,s:.02,c2:'#1a4468'},ray:{i:.34,d:.05},snow:1,music:3,probes:[[0,2,0],[0,1.8,40],[0,1.8,56],[-14,2,-8],[14,2,-8]],
 obj:[['start','Follow the tunnel'],['boss','Defeat Krampus'],['exit','Get to the sleigh']]});
// ---- arena
L.disc(0,0,.05,R+1.5,.02,'ice',{n:60});L.cols.push({t:'b',x0:-R-3,x1:R+3,z0:-R-3,z1:R+3,y0:-.6,y1:.02});
{const pts=[],n=44,g=.105;for(let i=0;i<=n;i++){const a=Math.PI/2+g+(T-2*g)*i/n;const r=R+(vnoise(i*.7,3)-.5)*2.2;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}L.cliff(pts,-.4,14.5,'cave',{lean:-6,amp:2.4,k:.8});}
L.disc(0,0,6.4,R+1,12.6,'cave',{down:1,n:48,m:6,k:.6,f:(k,a)=>(1-k)*4.4+(vnoise(k*7+3,a*2)-.5)*1.4-(k>.75?(k-.75)*9:0)});
{const r=rng(5);for(let i=0;i<30;i++){const a=r()*T,q=9+r()*13;L.prop('stal',Math.cos(a)*q,13.2-(q-9)*.18+r()*.6,Math.sin(a)*q,{s:.9+r()*1.5,rot:r()*360});}
 for(let i=0;i<26;i++){const a=Math.PI/2+.32+(T-.64)*i/26+r()*.06,q=R-1.6-r()*1.2;L.prop(i%3===0?'crystal':'icespike',Math.cos(a)*q,-.05,Math.sin(a)*q,{s:.9+r()*.9,rot:r()*360,light:.8});}}
for(let i=0;i<6;i++){const a=i/6*T+.52,q=12.4;const x=Math.cos(a)*q,z=Math.sin(a)*q;L.prop('icespike',x,-.05,z,{s:1.35,rot:i*50});L.cols.push({t:'c',x,z,r:1.0,y0:0,y1:4});L.prop('crystal',x*1.12,0,z*1.12,{s:.7,rot:i*80,light:.9});}
L.box(-4,0,-23,4,.8,-17.4,'stone',{top:'carpet'});L.ramp(-2,-17.4,2,-15.4,.8,.02,'z','carpet','stone');L.prop('throne',0,.8,-20.6,{s:1.25});
for(const[x,z]of[[-5.4,-16.6],[5.4,-16.6],[-18,8],[18,8],[-9,19],[9,19]]){L.prop('pillar',x,-2.7,z,{s:.95});L.prop('fire',x,1.1,z,{s:1.15,light:1.15});}
for(const[x,z]of[[-15.6,-12.6],[15.6,-13],[-20,-2]])L.prop('cage',x,.02,z,{s:1.1});L.prop('sack',-3,.8,-18.6).prop('sack',3.1,.8,-18.9,{s:.8});
L.prop('sleigh',17,.02,-3,{rot:-75,s:1.1});L.ent('exit',14.2,-2.2,{r:2.4,need:'sleighOpen',msg:'Krampus still has the reins'});
{const r=rng(9);for(let i=0;i<16;i++){const a=r()*T,q=19+r()*3;if(Math.abs(a-Math.PI/2)<.4)continue;L.prop(['present','presentg','presentb'][i%3],Math.cos(a)*q,.02,Math.sin(a)*q,{rot:r()*360,s:.8+r()*.6});}}
L.light(0,9,0,'#6ab8ff',26,1.5);L.light(-14,6,4,'#4a90ff',14,1);L.light(14,6,-6,'#4a90ff',14,1);
// ---- tunnel and camp
const W=(p,o)=>L.cliff(p,-.4,5.4,'cave',{lean:-2.6,amp:1.3,k:.85,...o});
L.floor(-8.5,24,8.5,66,.02,'ice');W([[2.7,25],[3,31.6],[7.4,34],[7.8,44],[3.4,47],[3.2,54],[5,58],[4.8,64]].reverse().map(p=>p).reverse().map(p=>p));
W([[4.8,64],[-4.8,64]]);W([[-4.8,64],[-5,58],[-3.2,54],[-3.4,47],[-7.8,44],[-7.4,34],[-3,31.6],[-2.7,25]]);
L.ceil(-9,24,9,66,5,'cave',{k:.6});
{const r=rng(31);for(let i=0;i<22;i++){const z=27+r()*36;L.prop('stal',(r()-.5)*7,5.1,z,{s:.4+r()*.7,rot:r()*360});}for(const[x,z,s]of[[-6.4,36,1],[6.6,42,1.1],[-6.6,42.4,.8],[4,60,.8],[-3.9,61.6,.9],[2.7,50,.6],[-2.7,49,.6],[-2.4,30,.55],[2.4,28.6,.55]])L.prop('crystal',x,-.05,z,{s,rot:r()*360,light:1.1});}
L.prop('fire',0,.02,39,{s:1.2,light:1.1}).cols.push({t:'c',x:0,z:39,r:.6,y0:0,y1:.6});L.prop('logs',-4.6,.02,40.8,{rot:70}).prop('crate',5.4,.02,36.6,{rot:12}).prop('crate',5.9,.02,38,{rot:4}).prop('barrel',-5.6,.02,37.4).prop('sack',4.6,.02,41.6,{s:.8}).prop('cage',-5.2,.02,43.2,{s:.8});for(const[x,z,r]of[[2.7,52,-90],[-2.7,56,90]])L.prop('lantern',x,2.4,z,{rot:r,s:1.2,light:1.4});
const E=(k,x,z,o)=>L.ent('e',x,z,{k,...o}),I=(k,x,z,o)=>L.ent('i',x,z,{k,...o});
E('elf',-1.4,50,{a:0});E('elf',1.4,48.6,{a:0});E('ginger',3.4,42,{a:0});E('nutcracker',-2.6,35.6,{a:0});E('nutcracker',2.8,35,{a:0,min:1});E('snowman',0,33.4,{a:0});E('elf',-3.6,39,{a:20});E('elf',3.6,39.4,{a:-20,min:1});
I('w_cracker',-2,58);I('w_repeater',2,58);I('a_cork',0,56);I('w_launcher',0,42.6);I('a_cracker',-4.4,35.2);I('a_light',4.6,34.8);I('a_bauble',-3,43.4);I('jumper',3,44);I('cocoa',-1.8,33);I('cocoa',1.8,33);I('a_light',0,29);I('a_bauble',0,27.4);
E('krampus',0,-11,{on:'boss'});L.ent('trig',0,17,{r:5.5,fire:'boss',obj:'boss',say:'Krampus'});
for(let i=0;i<10;i++){const a=i/10*T+.2;L.ent('bossspawn',Math.cos(a)*18.4,Math.sin(a)*18.4);}
for(const[k,a,q]of[['pie',.9,17],['a_cracker',1.35,20],['a_light',2.2,17],['cocoa',2.9,20.4],['a_bauble',3.6,17.4],['a_cracker',4.15,19],['a_light',5.4,18.4],['pie',5.9,16.6],['a_bauble',.35,20.6],['jumper',2.55,21],['a_cork',4.9+.6,21]])I(k,Math.cos(a)*q,Math.sin(a)*q);
for(const[a,q]of[[1.2,9],[3.3,8.6],[5.2,9.2],[.2,8]])L.ent('pud',Math.cos(a)*q,Math.sin(a)*q);
L.build(+process.env.SPP||90);
