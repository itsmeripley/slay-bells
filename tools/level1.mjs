import {Level,rng,vnoise,beams,post,skirt,door,D3,win,presents,crates} from './kit.mjs';
const L=new Level('level1',{name:'Toy Workshop',sub:'Clock in. Clock everyone out.',gain:(x,z)=>z<-6?2.7:z<9.6?2:.72,start:[0,33,180],bounds:[-30,-60,30,40],density:9,lm:2048,
 moon:{dir:[.42,.62,.55],c:[.55,.75,1.25]},sky:{top:[.010,.018,.045],hor:[.035,.055,.11]},fog:{c:'#0a1120',d:.010},music:0,exit:'Ring the bell to call the sleigh lift',
 seeds:[],probes:[[0,1.8,26],[0,2.4,2],[-18,2,1],[18,2,1],[0,4,-26],[0,2,-51]],
 obj:[['start','Get inside the workshop'],['red','The factory floor is locked. Find the red key in the toy store'],['factory','Unlock the factory floor'],['gold','Find the gold key up on the factory gallery'],['exit','Unlock the lift at the far end and ring the bell']]});
// ---------------------------------------------------------------- courtyard
L.terrain(-22,9.8,22,40,{f:(x,z)=>{const e=Math.max(0,Math.abs(x)-13.2)*.55+Math.max(0,z-36)*.6;return Math.min(2.6,e)*(.7+.6*vnoise(x*.5,z*.5));}});
L.cols.push({t:'b',x0:-22,z0:9,x1:-14,z1:40,y0:0,y1:9},{t:'b',x0:14,z0:9,x1:22,z1:40,y0:0,y1:9},{t:'b',x0:-22,z0:36.5,x1:22,z1:40,y0:0,y1:9});
L.floor(-2,10,2,24,.02,'cobble',{nc:1});
for(const[x,z,s,r]of[[-15.5,33,1.25,0],[-17,27,1.5,70],[-15.2,21,1.1,40],[-17,15,1.4,190],[15.5,33,1.2,10],[17.2,28,1.5,120],[15.4,22,1.05,80],[17,16,1.45,10],[-10,38,1.3,0],[-4,39,1.55,60],[4,38.8,1.3,160],[10.5,38,1.45,210]])L.prop('pine',x,.4,z,{s,rot:r});
L.prop('xmastree',-8,0,20,{s:.95});presents(L,-5,21.4,3,5,.7);presents(L,-9.3,23.1,3,9,.8);
L.prop('sleigh',8.4,0,21,{rot:205});L.prop('sack',5.6,0,18.6,{rot:40});L.prop('sack',6.4,0,17.4,{s:.8});
for(const z of[14,24,32])for(const s of[-1,1])L.prop('lamp',s*3.2,0,z,{rot:s*30});
L.prop('statue',-4.2,0,12.4,{s:.72,rot:0}).prop('statue',4.2,0,12.4,{s:.72,rot:0});L.prop('logs',11,0,13,{rot:90}).prop('barrel',9.6,0,11.6).prop('barrel',10.5,0,11.3);
L.prop('fence',-10,0,29.5,{rot:8}).prop('fence',10.4,0,29,{rot:-6}).prop('rock',12,0,33.5,{s:1.1}).prop('rock',-12.4,0,12.5,{s:.9});
// facade
L.wall(-24,9.8,24,9.8,0,7,'wall',{mp:'stone',mn:'wall',open:[D3(0,3.4),win(-14,-11.5),win(11.5,14),win(-8,-5.6),win(5.6,8)],top:'snow'});
L.box(-24,7,9.3,24,7.35,10.4,'beam',{nc:1,k:.4});L.patch(24,3,(()=>{const P=[];for(let j=0;j<=3;j++)for(let i=0;i<=24;i++){const x=-24+i*2,k=j/3;P.push([x,7.3+k*4.2+vnoise(x,j)*.25-(j===0?.05:0),10.9-k*6]);}return P;})(),'snow',{k:.5});
for(let x=-13;x<14;x+=3)if(Math.abs(x)>2.2)L.prop('garland',x,6.6,10.12);for(let x=-22;x<22;x+=2)L.prop('icicles',x+1,7.28,10.88);
L.prop('wreath',0,4.6,10.12,{s:1.5});for(const x of[-2.6,2.6])L.prop('lantern',x,2.6,10.02,{s:1.3});for(const x of[-10,10])L.prop('lantern',x,2.7,10.02,{s:1.2});
for(const x of[-10.5,10.5])post(L,x,10.25,0,7,.22);
// ---------------------------------------------------------------- entrance hall
L.floor(-9,-6,9,9.6,0,'floor');L.ceil(-9,-6,9,9.6,5.4,'wall');beams(L,-9,-6,9,9.6,5.4,'x',2.6,.17);
L.wall(-9,-6,-9,9.6,0,5.4,'wall',{open:[D3(2)]});L.wall(9,-6,9,9.6,0,5.4,'wall',{open:[D3(2)]});L.wall(-20.2,-6,20.2,-6,0,10,'wall',{mn:'brick',open:[D3(0,3.4)]});
skirt(L,-8.8,-5.8,8.8,9.6,[['n',-1.5,1.5],['s',-1.5,1.5],['w',.5,3.5],['e',.5,3.5]]);
L.floor(-1.6,-5.6,1.6,9.4,.015,'carpet',{nc:1});for(const x of[-5,5])for(const z of[-2.2,6])post(L,x,z,0,5.4,.2);
L.prop('chandelier',0,3.5,2,{});for(const x of[-5.4,5.4])L.prop('garland',x,4.6,-5.7);for(const z of[-3.4,7])for(const s of[-1,1])L.prop('garland',s*8.72,4.5,z,{rot:-s*90});
// fireplace on the north west
L.box(-7.6,0,-5.8,-3.4,2.1,-4.9,'brick',{f:'xXZ'});L.box(-7.9,2.1,-5.8,-3.1,2.35,-4.7,'beam');L.box(-7,2.35,-5.8,-4,5.4,-5.2,'brick',{f:'xXZ'});L.vbox(-6.6,0,-5.0,-4.4,1.5,-4.88,'#0a0605',.95);L.prop('fire',-5.5,.02,-4.75,{s:1.25});for(let i=0;i<4;i++)L.prop('stocking',-7.1+i*1.05,1.52,-4.62,{s:1.0});L.prop('candle',-7.5,2.35,-5).prop('candle',-3.5,2.35,-5).prop('wreath',-5.5,3.7,-5.1,{s:1.1});
L.prop('workbench',5.9,0,-5.2,{}).prop('sack',7.6,0,8.2).prop('teddy',6.4,0,8.6,{rot:190}).prop('rocker',-7.6,0,7.6,{rot:140}).prop('shelf',-6,0,9.3,{rot:180});
for(const z of[-2.4,6.4])for(const s of[-1,1])L.prop('lantern',s*8.78,2.6,z,{rot:-s*90});
// ---------------------------------------------------------------- packing room (west)
L.floor(-27,-10,-9,9.6,0,'floor');L.ceil(-27,-10,-9,9.6,5,'wall');beams(L,-27,-10,-9,9.6,5,'z',3,.16);
L.wall(-27,-10,-27,9.6,0,5,'wall',{open:[{a:-7.4,b:-5.4,y1:2.6}]});L.wall(-27,-10,-20,-10,0,5,'wall');L.wall(-20,-10,-20,-6,0,5,'wall',{skipP:0});
skirt(L,-26.8,-9.8,-9.2,9.6,[['e',.5,3.5],['w',-7.4,-5.4],['s',-24,-9]]);
for(const[x,z]of[[-15,-1],[-15,6],[-21,-1],[-21,6]])post(L,x,z,0,5,.18);
// conveyor with parcels
L.box(-24.5,0,2.6,-12.2,.62,4.0,'metal',{top:'metal'});L.vbox(-24.6,.62,2.7,-12.1,.68,3.9,'#15161a',.8);for(let x=-24;x<-12.4;x+=.7)L.vbox(x,.63,2.68,x+.06,.70,3.92,'#3a3d45',.4,.8);{const r=rng(4),k=['present','presentg','presentb'];for(let x=-23.8;x<-12.6;x+=1.5)L.prop(k[r()*3|0],x+r()*.3,.7,3.3,{rot:r()*60,s:.95,nc:1});}
for(const[x,z,n]of[[-25.6,8,1],[-20.6,8.6,2],[-12.2,8.4,3],[-18.4,-4.8,4],[-13,-4.6,5]])crates(L,x,z,n*7);
L.prop('shelf',-26.5,0,1.5,{rot:90}).prop('shelf',-26.5,0,-2.0,{rot:90}).prop('workbench',-23.4,0,-9.3).prop('barrel',-21,0,-9).prop('sack',-10.4,0,-4.6).prop('train',-17.6,0,-1.8,{rot:60}).prop('presentb',-10,0,8.6,{rot:20});presents(L,-24,-3,3,21,.6);
for(const[x,z,r]of[[-26.78,5,90],[-9.22,-1.6,-90],[-9.22,6,-90],[-16,9.58,180],[-22,9.58,180],[-22.6,-9.78,0]])L.prop('lantern',x,2.7,z,{rot:r});for(const x of[-21,-15])L.light(x,3.6,2,'#ffc890',7,.3).prop('lantern',x,3.4,1.72,{light:0});
// secret nook behind a sliding shelf
L.floor(-31,-8.6,-27.2,-4.2,0,'floor');L.ceil(-31,-8.6,-27.2,-4.2,2.9,'wall');L.wall(-31,-8.6,-31,-4.2,0,2.9,'brick');L.wall(-31,-8.6,-27,-8.6,0,2.9,'brick');L.wall(-31,-4.2,-27,-4.2,0,2.9,'brick');L.prop('candle',-30.4,0,-7.9,{light:2}).prop('candle',-30.3,0,-4.8,{light:2}).prop('barrel',-30.4,0,-6.4).ent('mover',-26.62,-6.4,{m:'shelf',rot:90,dx:0,dz:-2.3,secret:1}).ent('i',-29,-7.4,{k:'brandy'}).ent('i',-29,-5.4,{k:'jumper'}).ent('secret',-29,-6.4,{r:1.6});
// ---------------------------------------------------------------- toy store (east) with raised gallery
L.floor(9,-10,27,9.6,0,'floor');L.ceil(9,-10,27,9.6,6.2,'wall');beams(L,9,-10,27,9.6,6.2,'x',3,.17);
L.wall(27,-10,27,9.6,0,6.2,'wall',{open:[win(-3,-.6,3.4,5.4),win(3,5.4,3.4,5.4)]});L.wall(20,-10,27,-10,0,6.2,'wall');L.wall(20,-10,20,-6,0,6.2,'wall');L.wall(9,-6.0,9,9.6,5.4,6.2,'wall');
L.box(22.4,0,-6,27,2.2,9.6,'wall',{top:'floor',f:'xzY'});L.ramp(18.4,6.6,22.4,9.4,0,2.2,'x','floor','beam');L.ramp(22.4,-10,27,-6,2.2-2.2,2.2,'z','floor','beam');
for(let z=-5.6;z<6.4;z+=1.5){L.box(22.42,2.2,z-.05,22.52,3.1,z+.05,'beam',{nc:1,k:.6});}L.box(22.4,3.06,-5.7,22.54,3.18,6.4,'beam',{nc:1,k:.6});L.cols.push({t:'b',x0:22.4,x1:22.55,z0:-5.7,z1:6.4,y0:2.2,y1:3.15,nb:1});
for(const[x,z,r]of[[12,-1.4,0],[15.4,-1.4,0],[12,5.8,0],[15.4,5.8,180],[18.6,-5.2,90]])L.prop('shelf',x,0,z,{rot:r});
L.prop('blocks',18.8,0,1.6,{s:1.7,rot:15}).prop('teddy',20.8,0,-3.2,{s:2.1,rot:-60}).prop('teddy',10.4,0,8.6,{s:1.3,rot:150}).prop('rocker',13.4,0,2.2,{rot:70}).prop('train',16.5,0,9,{rot:95}).prop('barrel',10,0,-5).prop('blocks',11.6,0,-4.6,{rot:-20}).prop('sack',25.9,2.2,8.6);
for(const[x,z,r,y]of[[9.22,-2.6,90,2.7],[9.22,6.6,90,2.7],[14,9.58,180,2.7],[26.78,-4.6,-90,4.6],[26.78,1.2,-90,4.6],[26.78,7,-90,4.6]])L.prop('lantern',x,y,z,{rot:r});L.prop('chandelier',15.6,4.2,1.6);presents(L,20.4,-8,3,33,.6);
// ---------------------------------------------------------------- factory floor
L.floor(-20,-46,20,-6.2,0,'floor');L.ceil(-20,-46,20,-6.2,10,'wall');beams(L,-20,-46,20,-6.2,10,'x',4,.26);
L.wall(-20,-46,-20,-6,0,10,'brick',{open:[win(-16,-12,5.2,8.6,4),win(-26,-22,5.2,8.6,4),win(-36,-32,5.2,8.6,4)]});L.wall(20,-46,20,-6,0,10,'brick',{open:[win(-16,-12,5.2,8.6,4),win(-26,-22,5.2,8.6,4),win(-36,-32,5.2,8.6,4)]});L.wall(-20,-46,20,-46,0,10,'brick',{open:[{a:-1.5,b:1.5,y0:2.6,y1:5.8}]});
// gallery: north ledge and two wings, with stairs
L.box(-20,0,-46,20,2.6,-40,'stone',{top:'floor',f:'ZY'});L.box(-20,0,-40,-15,2.6,-22,'stone',{top:'floor',f:'XZY'});L.box(15,0,-40,20,2.6,-22,'stone',{top:'floor',f:'xZY'});
L.ramp(-19,-22,-16,-17,2.6,0,'z','floor','beam');L.ramp(16,-22,19,-17,2.6,0,'z','floor','beam');L.ramp(-2,-40,2,-35.2,2.6,0,'z','floor','beam');
const rail=(x0,z0,x1,z1)=>{const X=x0!==x1,n=Math.round((X?x1-x0:z1-z0)/1.5);for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;L.box(x-.06,2.6,z-.06,x+.06,3.6,z+.06,'beam',{nc:1,k:.6});}L.box(Math.min(x0,x1)-.07,3.55,Math.min(z0,z1)-.07,Math.max(x0,x1)+.07,3.68,Math.max(z0,z1)+.07,'beam',{nc:1,k:.6});L.cols.push({t:'b',x0:x0-.08,x1:x1+.08,z0:z0-.08,z1:z1+.08,y0:2.6,y1:3.6,nb:1});};
rail(-15,-40,-2.2,-40);rail(2.2,-40,15,-40);rail(-15,-40,-15,-22);rail(15,-40,15,-22);
for(const x of[-11,11])for(const z of[-12,-20,-28,-36])post(L,x,z,0,10,.3);
L.prop('statue',0,0,-22,{s:1.45});for(let i=0;i<8;i++){const a=i/8*6.283;L.prop('candle',Math.cos(a)*2.1,0,-22+Math.sin(a)*2.1,{s:1.3,light:1.2});}
for(const[x,y,z,r,s]of[[-19.6,3.6,-29,90,2.2],[-19.6,6.4,-30.8,90,1.4],[19.6,4.2,-29,-90,2.4],[19.6,7,-26.9,-90,1.5],[-6.8,6.6,-45.6,0,2.1],[-9.6,5.2,-45.6,0,1.3],[7,6.4,-45.6,0,2.2],[10,5.0,-45.6,0,1.3]])L.prop('gear',x,y,z,{rot:r,s});
// conveyors
for(const s of[-1,1]){L.box(s>0?4:-9,0,-14.6,s>0?9:-4,.7,-13.2,'metal');L.vbox(s>0?3.9:-9.1,.7,-14.5,s>0?9.1:-3.9,.76,-13.3,'#15161a',.8);L.box(s>0?5:-6.4,0,-33.6,s>0?6.4:-5,.7,-26,'metal');L.vbox(s>0?5.1:-6.3,.7,-33.7,s>0?6.3:-5.1,.76,-25.9,'#15161a',.8);for(let i=0;i<4;i++)L.prop(['present','presentg','presentb','teddy'][i],s*5.7,.76,-32.6+i*1.9,{nc:1,rot:i*40,s:i===3?.6:.95});for(let i=0;i<3;i++)L.prop(['train','present','presentb'][i],s*(5+i*1.6),.76,-13.9,{nc:1,rot:90+i*10,s:i?.9:.5});}
crates(L,-18.6,-9,71);crates(L,17,-9.4,72);crates(L,12.8,-17,73);crates(L,-14.4,-15,74,{n:2});crates(L,8.8,-37.5,75,{n:2});crates(L,-9.8,-38,76);
L.prop('workbench',-13,0,-7,{}).prop('workbench',13.4,0,-7,{}).prop('shelf',-17,0,-6.6).prop('anvil',12.8,0,-24).prop('barrel',13.9,0,-30).prop('barrel',14.3,0,-31).prop('cage',-12.8,0,-31).prop('sack',-13.8,0,-26).prop('cage',12.6,0,-36.6);
for(const[x,z,r]of[[-19.78,-9.6,90],[-19.78,-19.4,90],[19.78,-9.6,-90],[19.78,-19.4,-90]])L.prop('lantern',x,3,z,{rot:r,s:1.4,light:1.6});for(const[x,z]of[[-18,-45.78],[-13.5,-45.78],[-3,-45.78],[3,-45.78],[13.5,-45.78],[18,-45.78]])L.prop('lantern',x,5,z,{s:1.3,light:1.4});
for(const z of[-14,-30])L.prop('chandelier',0,6.4,z,{s:1.7,light:1.5});for(const x of[-11,11])for(const z of[-12,-28,-36])L.prop('lantern',x+(x<0?.3:-.3),3.2,z,{rot:x<0?90:-90,s:1.2,light:1.3});
for(const x of[-14,-9,9,14])L.prop('garland',x,2.45,-39.85);for(const z of[-37,-33,-29,-25])for(const s of[-1,1])L.prop('garland',s*14.85,2.45,z,{rot:-s*90});
// gallery nook secret behind the east shelf
L.wall(15,-46,15,-40,2.6,6,'brick',{open:[{a:-44.6,b:-42.6,y0:2.6,y1:5.1}]});L.ceil(15,-46,20,-40,6,'wall');L.wall(15,-40,20,-40,2.6,6,'brick');L.prop('candle',19.3,2.6,-45,{light:3}).ent('mover',14.6,-43.6,{y:2.6,m:'shelf',rot:-90,dx:0,dz:2.3,secret:1}).ent('i',18.4,-44.6,{k:'w_repeater',y:2.6}).ent('i',18.4,-41.6,{k:'a_light',y:2.6}).ent('secret',17.6,-43.4,{r:1.7,y:2.6});
// ---------------------------------------------------------------- lift lobby
L.floor(-6,-57,6,-46.2,2.6,'floor');L.ceil(-6,-57,6,-46.2,7,'wall');beams(L,-6,-57,6,-46.2,7,'x',2.6,.16);L.wall(-6,-57,-6,-46,2.6,7,'wall');L.wall(6,-57,6,-46,2.6,7,'wall');L.wall(-6,-57,6,-57,2.6,7,'brick');
L.floor(-1.4,-54,1.4,-46.4,2.615,'carpet',{nc:1});L.prop('bell',0,3.7,-55.4,{s:.95,nc:1}).box(-1.6,2.6,-56.4,1.6,2.95,-54.4,'stone');for(const x of[-1.5,1.5])post(L,x,-55.4,2.95,5.6,.13);L.box(-1.7,5.5,-55.6,1.7,5.8,-55.2,'beam',{nc:1});L.prop('xmastree',-4.1,2.6,-54.6,{s:.42,light:.35}).prop('sack',4.4,2.6,-55.2);for(const s of[-1,1])for(const z of[-49,-53])L.prop('lantern',s*5.78,5,z,{rot:-s*90});L.prop('chandelier',0,5.6,-50.5,{s:.7,light:.6});
L.ent('exit',0,-53.8,{r:1.5,y:2.6});
// ---------------------------------------------------------------- doors
door(L,0,9.8,'x',{h:3.4});door(L,-9,2,'z');door(L,9,2,'z');door(L,0,-6,'x',{h:3.4,key:'red'});door(L,0,-46,'x',{y:2.6,h:3.2,key:'gold'});
// ---------------------------------------------------------------- cast
const E=(k,x,z,o)=>L.ent('e',x,z,{k,...o}),I=(k,x,z,o)=>L.ent('i',x,z,{k,...o});
E('elf',-3.5,16.5,{a:20});E('elf',4,15.4,{a:-10,min:0});E('snowman',9.5,15.6,{a:-60,min:1});I('a_cork',-6,31);I('a_cork',2.4,20);I('pie',6,27);I('pie',-11.4,17.4);
E('elf',-3,-2.5,{a:0});E('elf',3.4,-3.4,{a:0});E('elf',6.8,4.6,{a:-60,min:1});I('a_cork',7.4,-3.6);I('cocoa',-7.8,4.6);
E('ginger',-14,-2.6,{a:60});E('elf',-19,6.6,{a:90});E('elf',-23,7.4,{a:90});E('ginger',-23,-5.6,{a:60});E('elf',-12.6,6.6,{a:90,min:1});E('snowman',-18.2,-7.4,{a:20,min:2});I('w_cracker',-23.6,-7.8);I('a_cracker',-24.6,-1);I('pie',-25.4,6.3);I('a_cork',-14,1);I('jumper',-11,-7.6+2.6);
E('elf',12.8,.6,{a:-90});E('elf',16.8,3.4,{a:-90});E('ginger',19.8,-6,{a:-50});E('elf',24.4,-1,{y:2.2,a:-90});E('nutcracker',24.8,4.6,{y:2.2,a:-90});I('a_cracker',10.6,4);I('pie',21,3.6);I('cocoa',19.6,-8.6);I('a_cork',25.6,-3.6,{y:2.2});I('key',25,1.4,{c:'red',y:2.2,fire:'store',obj:'factory'});
for(const[x,z]of[[12,2],[16,-3.8],[19,4.6],[14.4,7.6]])E('elf',x,z,{on:'store',a:90});E('ginger',11,-2.8,{on:'store',a:90,min:1});
E('nutcracker',-5,-18.5,{a:10});E('nutcracker',5,-18.5,{a:-10,min:1});E('elf',-8,-10.6,{a:0});E('elf',8,-10.4,{a:0});E('elf',0,-16.6,{a:0});E('ginger',-9,-24,{a:20});E('ginger',9,-26,{a:-20});E('snowman',0,-30,{a:0});E('elf',-3.6,-36,{a:0});E('elf',3.6,-36,{a:0,min:1});E('nutcracker',-17.4,-30,{y:2.6,a:90});E('nutcracker',17.4,-27,{y:2.6,a:-90});E('elf',17.4,-36,{y:2.6,a:-90});E('snowman',-9,-43,{y:2.6,a:0,min:1});
I('key',17.5,-37.6,{c:'gold',y:2.6,fire:'factory',obj:'exit'});for(const[x,z]of[[-6,-24],[6,-24],[0,-26.4],[-3,-12],[3,-12]])E('elf',x,z,{on:'factory'});E('snowman',0,-34,{on:'factory'});E('ginger',10,-20,{on:'factory'});E('nutcracker',-8,-17,{on:'factory',min:1});
I('a_cork',-18,-11.4);I('a_cracker',14.6,-12);I('pie',12.6,-19);I('pie',-13,-34);I('cocoa',13,-34);I('a_cracker',-17.4,-37,{y:2.6});I('jumper',12,-43.6,{y:2.6});I('a_cork',-5,-43.4,{y:2.6});I('pie',4,-49,{y:2.6});I('cocoa',-4,-49.4,{y:2.6});I('pie',0,-9);
for(const[x,z,y]of[[-11.6,-6.9+1.4,0],[20.8,7.2-2,0],[-13.6,-21.6,0],[10.2,-31,0],[-12.4,-11,0],[2.8,-31.4,0]])L.ent('pud',x,z,{y});for(const[x,z]of[[-6.6,1.4],[7.6,-1.2],[-16.6,8.4],[12.4,8.2],[-10,-18],[9.4,-22.6]])L.ent('box',x,z);
L.ent('trig',0,26,{r:3,say:'Follow the lights. Something is wrong at the workshop.'});L.ent('trig',0,-10,{r:4,obj:'gold'});L.ent('trig',0,5,{r:5,obj:'red'});
L.build(+process.env.SPP||90);
