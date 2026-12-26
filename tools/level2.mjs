import {Level,rng,vnoise,beams,post,door,D3,win,presents,crates} from './kit.mjs';
const L=new Level('level2',{name:'Reindeer Stables',sub:'They were promised carrots.',gain:(x,z)=>(x<-14.3&&x>-32&&z>-14&&z<10)||(x>16&&x<30&&z>-10&&z<6)||(Math.abs(x)<8&&z<-28)?1.9:.95,start:[0,33,180],bounds:[-40,-46,40,40],density:6,lm:2048,
 moon:{dir:[-.5,.6,.42],c:[.62,.82,1.35]},sky:{top:[.012,.021,.05],hor:[.04,.062,.12]},fog:{c:'#0c1526',d:.0105},music:1,probes:[[0,1.8,22],[0,2,0],[-23,2.4,-2],[23,2.2,-2],[0,2.2,-33],[-24,2,-28],[24,2,-28]],
 obj:[['start','Search the barn, west of the pond'],['red','Unlock the smithy across the yard'],['green','Grab the green key by the forge'],['exit','Unlock the tack house to the north and take the sleigh']]});
const edge=(x,z)=>Math.max(0,Math.abs(x)-31)*.5+Math.max(0,z-33.5)*.6+Math.max(0,-39.5-z)*.6;
L.terrain(-38,-44,38,40,{f:(x,z)=>Math.min(2.2,edge(x,z))*(.7+.6*vnoise(x*.5,z*.5)),cell:1.15,holes:[[-32,-14,-14,10],[16,-10,30,6],[-8,-40,8,-28],[-39.6,-32.4,-34.6,-27.6]]});
L.cliff([[-34,36],[-34.6,14],[-33.6,-8],[-34.6,-42]],-.5,8,'cave',{lean:3.5,amp:2}).cliff([[-34.6,-42],[-12,-42.6],[12,-42],[34.6,-42]],-.5,9,'cave',{lean:3.5,amp:2}).cliff([[34.6,-42],[33.6,-12],[34.6,10],[34,36]],-.5,8,'cave',{lean:3.5,amp:2}).cliff([[34,36],[12,36.6],[-12,36.4],[-34,36]],-.5,7,'cave',{lean:3.5,amp:2});
{const r=rng(17);for(let i=0;i<26;i++){const s=i%4,t=(i/26+r()*.03);const p=s===0?[-37-r()*2,34-r()*74]:s===1?[-34+r()*68,-45-r()*2]:s===2?[37+r()*2,34-r()*74]:[-34+r()*68,39+r()*2];L.prop('pine',p[0],5.5+r()*2,p[1],{s:1.1+r()*.7,rot:r()*360,lod:1,nc:1});}}
for(const[x,z,s,r]of[[-28,28,1.2,0],[-20,31,1,50],[27,30,1.3,20],[20,33,1,99],[31,18,1.1,40],[-30.5,17,1.15,9],[-29,-20,1.1,70],[29,-19,1.2,10],[15,-38,1.2,33],[-15,-39,1.3,12],[31,-37,1.1,5]])L.prop('pine',x,0,z,{s,rot:r});
// gate, road, pond
L.disc(0,2,.05,6.4,.05,'ice',{wob:.34,n:44,nc:1});L.patch(2,14,(()=>{const P=[];for(let j=0;j<=14;j++)for(let i=0;i<=2;i++){const z=36-j*2;P.push([(i-1)*1.9+Math.sin(z*.22)*1.1,.055+.03*(i===1),z]);}return P;})(),'cobble');
for(const s of[-1,1]){L.prop('canepost',s*3,0,30,{rot:s>0?180:0,s:1.25});L.prop('lamp',s*4.3,0,24,{});L.prop('lamp',s*8.6,0,9);L.prop('lamp',s*8.8,0,-6);L.prop('lamp',s*5,0,-20);L.prop('lamp',s*3.4,0,-26.4);}
const fence=(x0,z0,x1,z1,skip=[])=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/2.05),a=Math.atan2(-(z1-z0),x1-x0)*57.2958;for(let i=0;i<n;i++){if(skip.includes(i))continue;const t=(i+.5)/n;L.prop('fence',x0+(x1-x0)*t,0,z0+(z1-z0)*t,{rot:a});}};
fence(-32,-16.5,-4,-16.5,[4,9]);fence(4,-16.5,32,-16.5,[3,8]);fence(-13.4,12,-13.4,30,[3,4]);fence(13.4,12,13.4,30,[4,5]);fence(-14,-18,-14,-38,[3,4,8]);fence(14,-18,14,-30,[2,3]);
// ---- the barn
const by=0;L.floor(-32,-14,-14,10,.03,'floor',{thick:.6});L.house(-32,-14,-14,10,6,{mat:'wall',ridge:'z',rise:4.4,rev:'beam',e:[D3(-2,3.2)],n:[win(-24.4,-21.6,3.6,5.2)],s:[win(-24.4,-21.6,2.2,4)]});
L.ceil(-31.8,-13.8,-14.2,9.8,5.9,'wall',{nc:1});beams(L,-31.8,-13.8,-14.2,9.8,5.9,'x',3,.17);for(const x of[-27,-19])for(const z of[-6.6,-1,4.6])post(L,x,z,0,5.9,.17);
L.box(-31.8,0,-13.8,-14.2,2.6,-7,'wall',{top:'floor',f:'ZY'});L.ramp(-18.6,-7,-15.4,-1.8,2.6,0,'z','floor','beam');for(let x=-31.2;x<-19;x+=1.5)L.box(x-.06,2.6,-7.14,x+.06,3.55,-7.02,'beam',{nc:1,k:.6});L.box(-31.8,3.5,-7.16,-18.8,3.62,-7,'beam',{nc:1,k:.6});L.cols.push({t:'b',x0:-31.8,x1:-18.8,z0:-7.16,z1:-7,y0:2.6,y1:3.6,nb:1});
for(const z of[-3.6,.4,4.4]){L.box(-31.8,.03,z-.08,-28,1.5,z+.08,'wall',{top:'beam',f:'xXzZY'});L.prop('trough',-31.2,.03,z+1.9,{rot:90});}
for(const[x,z,r,y]of[[-29.4,8.4,0,0],[-28.2,8.5,8,0],[-28.8,8.4,0,.62],[-23,8.6,90,0],[-16.2,8.8,0,0],[-30.6,-12.6,0,2.6],[-29.2,-12.7,5,2.6],[-30,-12.6,0,3.2],[-26.6,-12.8,0,2.6],[-21.8,-12.8,90,2.6]])L.prop('hay',x,y+.02,z,{rot:r});
L.prop('barrel',-15,.03,5.8).prop('barrel',-15.2,.03,6.8).prop('cart',-22.6,.03,2.4,{rot:70}).prop('sack',-15.2,.03,-5.6+1.2,{s:.7}).prop('shelf',-23,.03,-6.65).prop('workbench',-16.6,2.62,-13.2);
for(const[x,y,z,r]of[[-14.3,2.8,3,-90],[-14.3,2.8,-5.2,-90],[-31.7,2.9,6.6,90],[-31.7,4.4,-10.4,90],[-14.3,4.4,-10.4,-90],[-25.6,2.8,9.7,180],[-19.4,2.8,9.7,180]])L.prop('lantern',x,y,z,{rot:r});L.prop('chandelier',-23,4.0,1.4,{light:1.1});
L.ent('mover',-31.55,-10.4,{y:2.6,m:'shelf',rot:90,dx:0,dz:2.3,secret:1});L.cols=L.cols.filter(c=>!(c.x0<-32.1&&c.x1>-31.9&&c.x1<-31&&c.z0<-13&&c.z1>9&&c.y0<1&&!c.r));
for(const[a,b,y0,y1]of[[-14,-11.4,0,6],[-9.4,10,0,6],[-11.4,-9.4,0,2.6]])L.cols.push({t:'b',x0:-32.2,x1:-31.8,z0:a,z1:b,y0,y1});L.vbox(-31.79,2.6,-11.4,-31.77,4.9,-9.4,'#050302',1);
L.floor(-36,-12.4,-31.8,-8.4,2.6,'floor',{thick:3});L.wall(-36,-12.4,-36,-8.4,2.6,5.4,'stone');L.wall(-36,-12.4,-32,-12.4,2.6,5.4,'stone');L.wall(-36,-8.4,-32,-8.4,2.6,5.4,'stone');L.ceil(-36,-12.4,-32,-8.4,5.4,'stone');L.prop('candle',-35.4,2.6,-11.8,{light:4}).prop('candle',-35.4,2.6,-9,{light:4}).ent('i',-34,-11.2,{k:'w_launcher',y:2.6}).ent('i',-34,-9.6,{k:'a_bauble',y:2.6}).ent('secret',-34,-10.4,{r:1.8,y:2.6});
// ---- smithy
L.floor(16,-10,30,6,.03,'stone');L.house(16,-10,30,6,4.8,{mat:'stone',ridge:'x',rise:3.6,rev:'beam',w:[D3(-2,3.2)],e:[win(-3.4,-.8,1.8,3.8)],s:[win(20,22.6,1.8,3.8)]});L.ceil(16.2,-9.8,29.8,5.8,4.7,'wall',{nc:1});beams(L,16.2,-9.8,29.8,5.8,4.7,'x',2.8,.15);
L.box(25,0,-9.8,29.8,1.1,-6.8,'brick');L.box(25.6,1.1,-9.8,29.2,4.7,-8.4,'brick',{f:'xXZ'});L.prop('fire',27.4,1.12,-7.7,{s:1.5});L.box(25.4,2.5,-8.4,29.4,3.1,-6.6,'metal',{f:'xXzZy'});L.prop('anvil',23.2,.03,-5.6,{rot:30}).prop('workbench',20,.03,-9.2).prop('workbench',28.9,.03,2.8,{rot:-90}).prop('barrel',29,.03,-4.8).prop('crate',17.2,.03,4.9).prop('crate',18.3,.03,5,{rot:8}).prop('shelf',24.8,.03,5.5,{rot:180}).prop('gear',29.6,2.7,-3.4+4.6,{rot:-90,s:.8});
for(const[x,z,r]of[[16.3,-5.4,90],[16.3,2,90],[29.7,-6.4+1.4,-90],[27.6,5.7,180]])L.prop('lantern',x,2.7,z,{rot:r});
// ---- tack house
L.floor(-8,-40,8,-28,.03,'floor');L.house(-8,-40,8,-28,5,{mat:'wall',ridge:'x',rise:3.8,rev:'beam',s:[D3(0,3.2)]});L.ceil(-7.8,-39.8,7.8,-28.2,4.9,'wall',{nc:1});beams(L,-7.8,-39.8,7.8,-28.2,4.9,'z',2.7,.15);L.floor(-1.4,-38,1.4,-28.4,.045,'carpet',{nc:1});L.prop('sleigh',0,.04,-36.6,{rot:0,s:.95});L.prop('chandelier',0,3.6,-32.5,{s:.9});for(const s of[-1,1]){L.prop('lantern',s*7.78,2.8,-34,{rot:-s*90});L.prop('shelf',s*5.4,.03,-39.5);L.prop('hay',s*6.7,.03,-30,{rot:90});}
L.ent('exit',0,-33.4,{r:1.5});
for(const[x,y,z,s]of[[-5,2.4,-27.78,'s'],[5,2.4,-27.78,'s'],[-13.78,2.7,5.6,'e'],[-13.78,2.7,-8.6,'e'],[15.78,2.5,3.2,'w'],[15.78,2.5,-7.2,'w']])L.pane(x,y,z,1.5,1.6,s);
for(const s of[-1,1])L.prop('lantern',s*2.3,2.7,-27.76,{s:1.2});L.prop('wreath',0,4.1,-27.74,{s:1.1});for(const z of[-4.4,.4])L.prop('lantern',-13.76,2.7,z,{rot:90,s:1.2}).prop('lantern',15.76,2.7,z,{rot:-90,s:1.2});for(const x of[-5,5])L.prop('garland',x,4.4,-27.7);L.prop('wreath',-13.72,4.3,-2,{rot:90,s:1.2}).prop('wreath',15.72,4,-2,{rot:-90});
// ---- yard clutter used as cover
for(const[x,z,r]of[[-6,15,20],[-7.2,15.4,20],[7.6,14,-30],[9.8,-11.6,0],[-9.6,-12,80],[3.6,-12.6,10],[-20,20,0],[-21.3,20.2,5],[22,14,60],[-23,-24,0],[-24.3,-24.2,0],[22.6,-24.4,20]])L.prop('hay',x,.02,z,{rot:r});L.prop('hay',-20.6,.64,20.1,{rot:0}).prop('hay',-23.7,.64,-24.1,{rot:4});
L.prop('cart',9.6,0,18,{rot:40}).prop('cart',-9.8,0,-8.2,{rot:100}).prop('cart',24,0,24,{rot:-20}).prop('logs',20,0,-20.6).prop('logs',26.4,0,-23.4,{rot:90}).prop('logs',27,0,-30,{rot:80}).prop('logs',19,0,-33,{rot:20}).prop('trough',0,0,11,{rot:0}).prop('trough',-20,0,-30,{rot:30}).prop('sack',11,0,9,{s:.9}).prop('statue',-5.4,0,-23.6,{s:.62}).prop('statue',5.4,0,-23.6,{s:.62});
for(const[x,z,s]of[[-29,-36,1.4],[27,10,1.2],[-11,33.4,1.1],[9,33.8,1.2],[-26,13.4,1],[30,-8+2-20,1.1],[22,29,1.3]])L.prop('rock',x,-.05,z,{s,rot:x*9});crates(L,-18,25.6,3);crates(L,28,15,4);crates(L,-12,-21,5,{n:2});crates(L,17,-36,8);

// secret cave in the north west cliff
L.ent('mover',-33.2,-30,{m:'boulder',s:1.75,rot:90,dx:0,dz:3,secret:1,h:1.6,cr:1.2});L.cols=L.cols.filter(c=>!(c.t==='c'&&c.r===.95&&c.x<-33&&c.z<-27.6&&c.z>-32.4));L.ent('i',-29.6,-35.8+1,{k:'nose'});
L.floor(-39.6,-32.4,-34.2,-27.6,.02,'ice');L.wall(-39.6,-32.4,-34,-32.4,0,3,'cave');L.wall(-39.6,-27.6,-34,-27.6,0,3,'cave');L.wall(-39.6,-32.4,-39.6,-27.6,0,3,'cave');L.ceil(-39.6,-32.4,-34,-27.6,3,'cave');L.prop('crystal',-38.8,0,-31.6,{light:2}).prop('crystal',-38.8,0,-28.4,{s:.7,light:2}).ent('i',-37.4,-30,{k:'brandy'}).ent('i',-36,-31,{k:'jumper'}).ent('secret',-37,-30,{r:1.7});
// ---- doors, cast
door(L,-14,-2,'z',{h:3.2});door(L,16,-2,'z',{h:3.2,key:'red'});door(L,0,-28,'x',{h:3.2,key:'green'});
const E=(k,x,z,o)=>L.ent('e',x,z,{k,...o}),I=(k,x,z,o)=>L.ent('i',x,z,{k,...o});
E('elf',-3,20,{a:10});E('elf',4,18,{a:-10});E('snowman',0,14,{a:0});E('elf',9,12,{a:-20,min:1});I('a_cork',-7,28);I('a_cracker',7,29);I('pie',-9,23);I('w_cracker',0,25.6);
E('reindeer',-6,-9,{a:20});E('reindeer',7,-8,{a:-20});E('snowman',10.6,2,{a:-60});E('elf',-9.6,4,{a:60});E('nutcracker',0,-14,{a:0,min:1});I('cocoa',0,2);I('a_cork',10.4,-4);I('a_cracker',-10.6,9.6);
E('elf',-20,-3.4,{a:90});E('elf',-25,4,{a:90});E('ginger',-29.6,2.4,{a:90});E('ginger',-29.6,6.4,{a:90,min:1});E('snowman',-20,6,{a:90});E('nutcracker',-26,-10,{y:2.6,a:40});E('elf',-21,-10,{y:2.6,a:40,min:1});I('key',-28.6,-9.4,{c:'red',y:2.6,fire:'stampede',obj:'red'});I('pie',-30,-1.6);I('a_cork',-17,8);I('jumper',-24.6,-8.4,{y:2.6});I('a_cracker',-19.4,-12.6,{y:2.6});
for(const[x,z]of[[-5,-12],[2,-13],[9,-10],[-2,10.6]])E('reindeer',x,z,{on:'stampede',a:-90,min:x===9?2:x===2?1:0});for(const[x,z]of[[-10,-4],[-9.6,2],[-10.4,6]])E('elf',x,z,{on:'stampede'});E('elf',-17.4,2,{on:'stampede'});E('ginger',-18.6,-1,{on:'stampede'});
E('nutcracker',21,-4,{a:-90});E('ginger',25,0,{a:-90});E('ginger',20,3,{a:-90,min:1});E('elf',26.6,3.8,{a:-90});I('w_repeater',23.4,-1.4);I('a_light',28.4,-1);I('key',27.4,-5.4,{c:'green',fire:'smith',obj:'exit'});I('cocoa',19,-7.6);
E('elf',18.6,1,{on:'smith'});E('elf',19,-5,{on:'smith'});E('nutcracker',12,-2,{on:'smith'});E('reindeer',9.6,7,{on:'smith',min:1});E('tree',-10.4,-25,{on:'smith'});E('tree',10.4,-25,{on:'smith'});E('snowman',0,-22,{on:'smith'});
E('snowman',22,22,{a:-120});E('elf',27,20,{a:-120});E('elf',19,27,{a:180,min:1});I('a_light',29.4,26);I('pie',26,33);I('a_cork',18,20);
E('snowman',-22,24,{a:120});E('ginger',-26,22,{a:120});E('elf',-19,29,{a:160});I('pie',-29.6,24);I('a_cracker',-24,30);
E('reindeer',-24,-32,{a:30});E('snowman',-18,-35,{a:30});E('elf',-27,-26,{a:30});E('elf',-17.6,-21,{a:20,min:1});I('a_light',-20,-37);I('pie',-30,-22);
E('tree',24,-34,{a:-20});E('nutcracker',29.4,-34,{a:-30});E('ginger',18,-27,{a:-30});E('ginger',30,-21.6,{a:-30,min:1});I('a_bauble',30.4,-39);I('jumper',20.6,-38);I('a_cracker',23,-18.4);
for(const k of[['a_light',-6.4,-36],['a_cracker',6.4,-36],['pie',-4,-30],['cocoa',4,-30]])I(k[0],k[1],k[2]);
for(const[x,z]of[[-8.4,17.6],[11.4,-9],[-20.6,1],[-18,-26],[25,-20.8],[20.4,18],[21,-.4+4],[6.8,-18.8]])L.ent('pud',x,z);for(const[x,z]of[[-16,-8+5],[12,14],[-24,18],[28.6,-6.6+3],[17,-22],[-30.4,-27]])L.ent('box',x,z);
L.ent('trig',19,-2,{r:2.6,obj:'green'});
L.build(+process.env.SPP||90);
