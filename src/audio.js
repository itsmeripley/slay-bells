// Every sound is synthesised here. Music is arranged from traditional, public domain carols.
const N=(ctx,s=1)=>{const b=ctx.createBuffer(1,ctx.sampleRate*s,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
const mtof=m=>440*2**((m-69)/12);
export class Synth{
  constructor(ctx){this.ctx=ctx;this.noise=N(ctx,2);this.out=ctx.createDynamicsCompressor();this.out.threshold.value=-13;this.out.knee.value=16;this.out.ratio.value=5;this.out.attack.value=.004;this.out.release.value=.18;this.master=ctx.createGain();this.out.connect(this.master);this.master.connect(ctx.destination);
    this.sfx=ctx.createGain();this.sfx.connect(this.out);this.mus=ctx.createGain();this.mus.gain.value=.55;this.mus.connect(this.out);
    const L=2.2,ir=ctx.createBuffer(2,ctx.sampleRate*L,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){const t=i/ctx.sampleRate;lp+=(Math.random()*2-1-lp)*(.55*Math.exp(-t*1.3)+.06);d[i]=lp*Math.exp(-t*3.1)*(t<.012?t/.012:1);}}
    this.rev=ctx.createConvolver();this.rev.buffer=ir;this.wet=ctx.createGain();this.wet.gain.value=.5;this.rev.connect(this.wet);this.wet.connect(this.out);
    const k=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;k[i]=Math.tanh(x*3.2);}this.curve=k;this.last={};}
  env(g,t,a,p,d,s=.0001){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(Math.max(s,.0001),t+a+d);}
  nz(t,d,p,f0,f1,o,{type='bandpass',q=1,a=.002,rate=1}={}){const c=this.ctx,s=c.createBufferSource();s.buffer=this.noise;s.loop=true;s.playbackRate.value=rate;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+a+d);const g=c.createGain();this.env(g,t,a,p,d);s.connect(f);f.connect(g);g.connect(o);s.start(t,Math.random()*1.5);s.stop(t+a+d+.05);}
  os(t,d,p,f0,f1,o,{type='sine',a=.002,dist=0,vib=0}={}){const c=this.ctx,s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t+a+d);if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib;lg.gain.value=f0*.06;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+a+d+.05);}const g=c.createGain();this.env(g,t,a,p,d);let n=s;if(dist){const w=c.createWaveShaper();w.curve=this.curve;const pg=c.createGain();pg.gain.value=dist;s.connect(pg);pg.connect(w);n=w;}n.connect(g);g.connect(o);s.start(t);s.stop(t+a+d+.05);}
  bell(t,f,p,d,o){for(const[m,a,k]of[[1,1,1],[2.76,.45,.6],[5.4,.22,.35],[.5,.3,1.2]])if(f*m<16000)this.os(t,d*k,p*a,f*m,f*m,o);}
  play(n,o={}){const c=this.ctx,t=o.t??c.currentTime,L=this.last;if(L[n]&&t-L[n]<.018&&t>=L[n])return;L[n]=t;const g=c.createGain();g.gain.value=(o.v??1);let out=g;
    if(o.pos&&this.lis){const l=this.lis,dx=o.pos.x-l.x,dy=o.pos.y-l.y,dz=o.pos.z-l.z,d=Math.hypot(dx,dy,dz);if(d>48)return;const at=1/(1+Math.max(0,d-2)*.16);g.gain.value*=at;const p=c.createStereoPanner();const s=d>.3?(dx*Math.cos(l.yaw)-dz*Math.sin(l.yaw))/d:0;p.pan.value=Math.max(-.85,Math.min(.85,s));const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.max(900,17000*Math.exp(-d*.055));g.connect(lp);lp.connect(p);out=p;}
    out.connect(this.sfx);const w=c.createGain();w.gain.value=(o.wet??.35)*(this.room??1);out.connect(w);w.connect(this.rev);const f=SFX[n];f?f(this,t,g,o):console.warn('no sound',n);}
}
const R=(a,b)=>a+Math.random()*(b-a);
const SFX={
  popper(s,t,o){s.nz(t,.05,.9,2600,700,o,{q:.7});s.os(t,.13,1.1,430,70,o,{type:'triangle'});s.os(t+.002,.07,.8,1150,240,o);s.nz(t,.24,.32,900,220,o,{type:'lowpass'});},
  cracker(s,t,o){s.nz(t,.05,1.6,6000,1400,o,{type:'lowpass',q:.6});s.nz(t+.004,.38,1.15,1900,110,o,{type:'lowpass'});s.os(t,.34,1.5,165,34,o,{dist:2});for(let i=0;i<7;i++)s.nz(t+.03+i*R(.012,.03),.025,.45,R(2500,6500),1500,o,{q:3});},
  pump(s,t,o){s.nz(t,.05,.5,1500,600,o,{q:2});s.os(t,.04,.4,210,120,o,{type:'square'});s.nz(t+.13,.06,.6,2300,900,o,{q:2});s.os(t+.13,.05,.5,170,90,o,{type:'square'});},
  repeater(s,t,o){const f=[880,988,1175,1319][Math.random()*4|0];s.nz(t,.045,.8,3400,900,o,{q:.8});s.os(t,.09,.55,f,f*.35,o,{type:'square'});s.os(t,.1,.9,190,48,o,{dist:1.5});},
  launcher(s,t,o){s.os(t,.32,1.4,240,42,o,{type:'triangle'});s.nz(t,.2,.9,700,160,o,{type:'lowpass'});s.bell(t+.02,1400,.12,.5,o);},
  swing(s,t,o){s.nz(t,.2,.55,500,2400,o,{q:1.6,a:.07});},
  thwack(s,t,o){s.nz(t,.07,1,1700,350,o,{q:.7});s.os(t,.14,1.2,190,55,o,{type:'triangle'});s.bell(t,1750,.09,.25,o);},
  boom(s,t,o){s.nz(t,.06,1.6,5200,900,o,{type:'lowpass'});s.nz(t,.95,1.5,1300,55,o,{type:'lowpass'});s.os(t,.75,1.9,118,24,o,{dist:2.2});for(let i=0;i<9;i++)s.bell(t+.05+i*R(.02,.06),R(2200,5200),.05,.3,o);},
  glass(s,t,o){for(let i=0;i<8;i++)s.bell(t+i*R(.004,.03),R(2600,6200),.09,.22,o);s.nz(t,.09,.6,6500,3000,o,{q:1});},
  hit(s,t,o){s.nz(t,.05,.5,1200,300,o);s.os(t,.06,.5,300,110,o,{type:'triangle'});},
  snow(s,t,o){s.nz(t,.16,.85,1100,240,o,{type:'lowpass'});s.nz(t+.02,.1,.3,3200,1200,o);},
  wood(s,t,o){for(let i=0;i<5;i++){s.os(t+i*R(.01,.035),.05,.6,R(260,620),120,o,{type:'square'});s.nz(t+i*R(.01,.04),.05,.6,R(900,2600),500,o,{q:2});}},
  crumb(s,t,o){for(let i=0;i<7;i++)s.nz(t+i*R(.008,.03),.045,.6,R(700,2300),380,o,{q:1.4});s.os(t,.1,.6,150,60,o);},
  cloth(s,t,o){s.nz(t,.2,.6,700,250,o);for(let i=0;i<5;i++)s.bell(t+i*.045,R(2300,3600),.09,.32,o);},
  elf_see(s,t,o){const f=R(560,700);s.os(t,.12,.45,f,f*1.7,o,{type:'sawtooth',vib:22});s.os(t+.13,.2,.45,f*1.8,f*1.1,o,{type:'sawtooth',vib:26});},
  elf_hurt(s,t,o){s.os(t,.14,.5,R(900,1100),480,o,{type:'sawtooth',vib:30});},elf_die(s,t,o){s.os(t,.42,.5,1050,170,o,{type:'sawtooth',vib:14});SFX.cloth(s,t+.05,o);},elf_atk(s,t,o){s.os(t,.16,.45,520,980,o,{type:'sawtooth',vib:34});},
  snowman_see(s,t,o){s.os(t,.6,.6,120,78,o,{type:'sawtooth',vib:9,dist:1.2});s.nz(t,.5,.35,700,300,o);},snowman_hurt(s,t,o){SFX.snow(s,t,o);s.os(t,.15,.4,190,110,o,{type:'sawtooth'});},snowman_die(s,t,o){SFX.snow(s,t,o);SFX.snow(s,t+.09,o);s.os(t,.5,.6,160,45,o,{type:'sawtooth',vib:7});},snowman_atk(s,t,o){s.nz(t,.18,.5,500,1500,o,{a:.05});},
  nutcracker_see(s,t,o){for(let i=0;i<4;i++){s.nz(t+i*.085,.03,.8,2000,1500,o,{q:5});s.os(t+i*.085,.03,.5,700,420,o,{type:'square'});}},nutcracker_hurt(s,t,o){s.nz(t,.04,.8,1500,900,o,{q:4});s.os(t,.05,.5,430,250,o,{type:'square'});},nutcracker_die(s,t,o){SFX.wood(s,t,o);SFX.wood(s,t+.12,o);},nutcracker_atk(s,t,o){s.nz(t,.05,1.4,5200,1000,o,{type:'lowpass'});s.nz(t,.3,.9,1700,120,o,{type:'lowpass'});s.os(t,.2,1.1,200,44,o,{dist:2});},
  aim(s,t,o){for(let i=0;i<3;i++)s.nz(t+i*.17,.025,.7,2600,2200,o,{q:8});s.os(t,.55,.16,900,1750,o,{type:'triangle'});},
  ginger_see(s,t,o){s.os(t,.3,.55,240,330,o,{type:'square',vib:13});},ginger_hurt(s,t,o){SFX.crumb(s,t,o);},ginger_die(s,t,o){SFX.crumb(s,t,o);SFX.crumb(s,t+.07,o);s.os(t,.35,.45,330,90,o,{type:'square',vib:10});},ginger_atk(s,t,o){s.os(t,.14,.45,190,360,o,{type:'square'});},
  reindeer_see(s,t,o){s.os(t,.6,.75,175,290,o,{type:'sawtooth',vib:11,dist:1.6});s.nz(t,.5,.5,900,500,o);},reindeer_hurt(s,t,o){s.os(t,.2,.6,310,180,o,{type:'sawtooth',dist:1.5});},reindeer_die(s,t,o){s.os(t,.75,.75,330,65,o,{type:'sawtooth',vib:8,dist:1.6});SFX.cloth(s,t+.25,o);},reindeer_atk(s,t,o){s.nz(t,.35,.9,600,1700,o,{a:.1});s.os(t,.4,.6,130,210,o,{type:'sawtooth',dist:2});},
  tree_see(s,t,o){s.os(t,1,.8,68,48,o,{type:'sawtooth',vib:6,dist:2.4});SFX.wood(s,t+.1,o);},tree_hurt(s,t,o){SFX.wood(s,t,o);},tree_die(s,t,o){s.os(t,1.1,.9,95,30,o,{type:'sawtooth',vib:5,dist:2.4});SFX.wood(s,t,o);SFX.wood(s,t+.2,o);SFX.glass(s,t+.3,o);},tree_atk(s,t,o){s.nz(t,.3,.7,380,1300,o,{a:.09});s.os(t,.2,.5,90,140,o,{type:'sawtooth',dist:2});},
  krampus_see(s,t,o){s.os(t,1.9,1.1,62,38,o,{type:'sawtooth',vib:5,dist:3,a:.12});s.os(t+.1,1.6,.7,93,55,o,{type:'sawtooth',vib:7,dist:3,a:.2});s.nz(t,1.7,.7,900,200,o,{a:.2});},krampus_hurt(s,t,o){s.os(t,.25,.7,110,70,o,{type:'sawtooth',dist:2.6});},krampus_die(s,t,o){SFX.krampus_see(s,t,o);s.os(t+.8,2.6,1.1,80,18,o,{type:'sawtooth',vib:4,dist:3});},krampus_atk(s,t,o){s.os(t,.5,.95,82,135,o,{type:'sawtooth',vib:9,dist:3});s.nz(t,.4,.6,500,1900,o,{a:.1});},
  slam(s,t,o){s.os(t,.8,2,88,20,o,{dist:2.4});s.nz(t,.7,1.3,700,55,o,{type:'lowpass'});},
  hoof(s,t,o){s.nz(t,.05,.6,360,150,o,{type:'lowpass'});s.os(t,.05,.5,120,55,o);},
  step_snow(s,t,o){s.nz(t,.07,.3,1500,600,o,{q:.8});s.nz(t+.04,.05,.2,2900,1400,o,{q:.8});},step(s,t,o){s.nz(t,.04,.3,480,170,o,{type:'lowpass'});s.os(t,.05,.26,115,62,o);},step_ice(s,t,o){s.nz(t,.035,.25,2700,1300,o,{q:2});s.os(t,.04,.2,160,90,o);},land(s,t,o){s.nz(t,.13,.6,420,95,o,{type:'lowpass'});s.os(t,.11,.5,95,44,o);},
  hurt(s,t,o){s.os(t,.2,.7,215,120,o,{type:'sawtooth',vib:16,dist:1.4});s.nz(t,.1,.5,900,300,o);},die(s,t,o){s.os(t,1.2,.8,200,48,o,{type:'sawtooth',vib:6,dist:1.5});},
  pickup(s,t,o){s.bell(t,1047,.22,.3,o);s.bell(t+.07,1568,.22,.4,o);},ammo(s,t,o){s.nz(t,.05,.5,2100,900,o,{q:2});s.bell(t+.05,1319,.16,.25,o);},health(s,t,o){[659,784,988].forEach((f,i)=>s.bell(t+i*.06,f,.2,.45,o));},armour(s,t,o){[523,784].forEach((f,i)=>s.bell(t+i*.08,f,.24,.4,o));s.nz(t,.15,.25,900,400,o);},
  weapon(s,t,o){[523,659,784,1047].forEach((f,i)=>s.bell(t+i*.075,f,.24,.6,o));s.nz(t,.07,.6,1800,700,o,{q:2});},key(s,t,o){[784,988,1175,1568].forEach((f,i)=>s.bell(t+i*.09,f,.26,.9,o));},secret(s,t,o){[659,622,659,988,831,1319].forEach((f,i)=>s.bell(t+i*.11,f,.2,.8,o));},power(s,t,o){s.os(t,.9,.5,130,520,o,{type:'sawtooth',dist:1.5,a:.05});[523,622,784,1047].forEach((f,i)=>s.bell(t+i*.05,f,.2,1,o));},
  door(s,t,o){s.os(t,.6,.35,92,132,o,{type:'sawtooth',vib:17});s.nz(t,.5,.4,480,220,o,{a:.05});s.nz(t+.52,.09,.8,340,95,o,{type:'lowpass'});},locked(s,t,o){s.nz(t,.05,.6,900,500,o,{q:3});s.nz(t+.11,.05,.6,800,430,o,{q:3});},slide(s,t,o){s.nz(t,1.1,.7,260,130,o,{a:.08,q:.9});s.os(t,1.1,.3,46,60,o,{type:'sawtooth',vib:21});},
  hitmark(s,t,o){s.os(t,.035,.22,1900,1500,o,{type:'triangle'});},crit(s,t,o){s.bell(t,2350,.16,.16,o);},kill(s,t,o){s.bell(t,1175,.15,.25,o);s.bell(t+.045,1760,.15,.3,o);},empty(s,t,o){s.nz(t,.025,.5,1900,1500,o,{q:4});},switch(s,t,o){s.nz(t,.05,.32,1300,700,o,{q:2});},ui(s,t,o){s.bell(t,988,.14,.2,o);},
  bigbell(s,t,o){for(const[m,a,d]of[[.5,.8,5],[1,1,4],[1.19,.55,3.2],[1.5,.4,2.6],[2,.5,2.2],[2.74,.3,1.5],[4.1,.15,.8]])s.os(t,d,.55*a,196*m,196*m*.998,o);s.nz(t,.05,.5,2500,900,o);},whoosh(s,t,o){s.nz(t,.7,.7,300,1500,o,{a:.25});},spawn(s,t,o){s.os(t,.45,.5,110,440,o,{type:'sawtooth',dist:1.4,a:.08});s.nz(t,.4,.6,400,2600,o,{a:.12});}
};
// ------------------------------------------------------------------ music
const n=(s,b=0)=>s.trim().split(/\s+/).map(x=>{if(x==='.')return null;if(x==='-')return-1;const m=/^([a-g])(#|b)?(\d)$/.exec(x);return 12*(+m[3]+1)+{c:0,d:2,e:4,f:5,g:7,a:9,b:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+b;});
// each song: step = eighth notes, root per bar, melody lines
const BELLS={bpm:158,beats:6,bars:[43,43,43,43,39,39,41,41,36,36,38,38,43,43,38,38],lead:[n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('bb4 . a4 bb4 g4 .'),n('d5 . c5 d5 bb4 .'),n('d5 . c5 d5 bb4 .'),n('d5 . c5 d5 bb4 .'),n('d5 . c5 d5 bb4 .'),n('g5 g5 g5 f5 . eb5'),n('d5 d5 d5 c5 . bb4'),n('c5 c5 c5 d5 . c5'),n('g4 . g4 g4 . .')]};
const REST={bpm:132,beats:8,bars:[40,40,45,47,40,40,45,47,43,38,40,47,45,43,47,40],lead:[n('e4 . e4 . b4 . b4 .'),n('a4 . g4 . f#4 . e4 .'),n('d4 . e4 . f#4 . g4 .'),n('a4 . b4 . - . e4 .'),n('e4 . e4 . b4 . b4 .'),n('a4 . g4 . f#4 . e4 .'),n('d4 . e4 . f#4 . g4 .'),n('a4 . b4 . - . b4 .'),n('c5 . a4 . b4 . c5 .'),n('d5 . e5 . b4 . - .'),n('a4 . g4 . e4 . f#4 .'),n('g4 . a4 . - . g4 .'),n('a4 . b4 . c5 . b4 .'),n('b4 a4 g4 . f#4 . e4 .'),n('g4 f#4 e4 . a4 . - .'),n('e4 . - . - . . .')]};
const DECK={bpm:148,beats:8,bars:[45,45,40,45,45,45,40,45,40,45,43,40,45,45,38,45],lead:[n('e5 . - d5 c5 . b4 .'),n('a4 . b4 . c5 . a4 .'),n('b4 c5 d5 b4 c5 . - b4'),n('a4 . g#4 . a4 . - .'),n('e5 . - d5 c5 . b4 .'),n('a4 . b4 . c5 . a4 .'),n('b4 c5 d5 b4 c5 . - b4'),n('a4 . g#4 . a4 . - .'),n('b4 . - c5 d5 . b4 .'),n('c5 . - d5 e5 . b4 .'),n('c5 d5 e5 . f5 g#5 a5 .'),n('g#5 . f5 . e5 . - .'),n('e5 . - d5 c5 . b4 .'),n('a4 . b4 . c5 . a4 .'),n('f5 f5 f5 f5 e5 . - d5'),n('c5 . b4 . a4 . - .')]};
const KRAMP={bpm:172,beats:6,bars:[36,36,36,36,32,32,34,34,36,36,31,31,32,34,31,31],lead:BELLS.lead.map(l=>l.map(x=>x>0?x+5:x)),lead2:[n('c5 b4 c5 a4 - -',-12),null,n('bb4 g4 a4 a4 - -',-12),null,n('c5 c5 d5 c5 bb4 a4',-12),null,n('g4 bb4 c5 a4 - -',-12),null]};
export const SONGS=[BELLS,REST,DECK,KRAMP];
export class Music{
  constructor(s){this.s=s;this.i=0;this.heat=0;this.t=0;this.on=false;const c=s.ctx;this.g=c.createGain();this.g.connect(s.mus);this.gd=c.createWaveShaper();this.gd.curve=s.curve;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;this.gd.connect(lp);const gg=c.createGain();gg.gain.value=.17;lp.connect(gg);gg.connect(this.g);const w=c.createGain();w.gain.value=.35;this.g.connect(w);w.connect(s.rev);}
  start(k,t){this.song=SONGS[k];this.k=k;this.i=0;this.t=t??this.s.ctx.currentTime+.15;this.on=true;}
  stop(){this.on=false;}
  tick(until){if(!this.on)return;const c=this.s.ctx;until??=c.currentTime+.28;if(this.t<c.currentTime-.4)this.t=c.currentTime+.05;while(this.t<until){this.step(this.i,this.t);this.t+=30/this.song.bpm;this.i++;}}
  step(i,t){const S=this.song,B=S.beats,bar=Math.floor(i/B)%S.bars.length,b=i%B,h=this.heat,s=this.s,o=this.g,root=S.bars[bar],e=30/S.bpm;const m=S.lead[bar][b];
    // quiet layer: music box, bells and a low pad
    if(b===0){for(const k of[0,7,h>.5?12:15])this.pad(t,root+12+k,e*B,.05*(1.15-h*.6));if(bar%4===0)s.nz(t,e*B*1.5,.035,300,900,o,{a:e*B*.7,q:.6});}
    if(m>0){let l=1;while(b+l<B&&S.lead[bar][b+l]===-1)l++;s.bell(t,mtof(m+12),.085*(1-h*.35),.75+l*.15,o);if(h>.35)this.lead(t,m,e*(l+.85),.075*Math.min(1,(h-.35)*2.4));}
    if((b*2)%B===0&&h<.6)s.nz(t,.05,.05,7500,6000,o,{q:3});
    if(h<.3)return;const k=Math.min(1,(h-.3)*2);
    // fight layer: drums, bass, chugging guitar
    const six=B===6;if(six?(b===0||b===3&&h>.7||b===2&&bar%2):(b===0||b===4&&h>.75||b===3||b===6&&bar%2)){s.os(t,.16,.62*k,150,40,o);s.nz(t,.018,.22*k,3000,900,o);}
    if(six?b===3:b===2||b===6){s.nz(t,.15,.36*k,2100,1100,o,{q:.6});s.os(t,.09,.3*k,225,130,o,{type:'triangle'});}
    s.nz(t,b%2?.035:.06,.075*k,9500,8000,o,{type:'highpass'});if(h>.6)s.nz(t+e/2,.025,.05*k,9500,8000,o,{type:'highpass'});
    s.os(t,e*.85,.23*k,mtof(root),mtof(root),o,{type:'sawtooth',dist:1.2});
    if(h>.55){const ch=six?[1,0,1,1,0,1][b]:[1,1,0,1,1,0,1,1][b];if(ch)this.guitar(t,root+12,e*(b===0?1.5:.62),k);}
    if(S.lead2){const q=S.lead2[bar%8];if(q&&q[b]>0)this.lead(t,q[b],e*2,.09);}
    if(bar%8===7&&b>=B-3)s.os(t,.12,.4*k,190-b*14,75,o,{type:'triangle'});
    if(bar%8===0&&b===0)s.nz(t,1.1,.16*k,7000,3500,o,{type:'highpass'});}
  pad(t,m,d,p){const c=this.s.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=750;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.15);for(const x of[-6,5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=x;o.connect(f);o.start(t);o.stop(t+d*1.2);}f.connect(g);g.connect(this.g);}
  lead(t,m,d,p){const c=this.s.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(3800,t);f.frequency.exponentialRampToValueAtTime(1100,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+.012);g.gain.setValueAtTime(p,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d);for(const x of[-9,8]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=x;o.connect(f);o.start(t);o.stop(t+d+.02);}f.connect(g);g.connect(this.g);}
  guitar(t,m,d,p){const c=this.s.ctx,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1.1*p,t+.004);g.gain.exponentialRampToValueAtTime(.02,t+d);for(const k of[0,7,12]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m+k);o.detune.value=k;o.connect(g);o.start(t);o.stop(t+d+.02);}g.connect(this.gd);}
}
