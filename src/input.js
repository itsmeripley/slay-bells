export class Input{
  constructor(el){this.k={};this.dx=0;this.dy=0;this.fire=false;this.jump=false;this.use=false;this.mx=0;this.my=0;this.pressed=new Set();this.locked=false;this.el=el;this.touch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window&&navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches;this.on=false;this.sens=1;this.wheel=0;this.cb={};
    addEventListener('keydown',e=>{if(e.repeat)return;if(this.on&&['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();this.k[e.code]=1;this.pressed.add(e.code);});
    addEventListener('keyup',e=>{this.k[e.code]=0;});addEventListener('blur',()=>{this.k={};this.fire=false;});
    addEventListener('mousemove',e=>{if(!this.locked)return;/* ignore the odd huge jump some browsers report */if(Math.abs(e.movementX)>400||Math.abs(e.movementY)>400)return;this.dx+=e.movementX;this.dy+=e.movementY;});
    el.addEventListener('mousedown',e=>{if(this.touch)return;if(!this.locked){if(this.on)this.lock();return;}if(e.button===0){this.fire=true;this.pressed.add('Fire');}});addEventListener('mouseup',e=>{if(e.button===0)this.fire=false;});
    addEventListener('wheel',e=>{if(this.locked)this.wheel+=Math.sign(e.deltaY);},{passive:true});addEventListener('contextmenu',e=>{if(this.on)e.preventDefault();});
    document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===el;if(this.locked&&!l&&this.on)this.cb.unlock&&this.cb.unlock();this.locked=l;if(!l)this.fire=false;/* a lock granted late must not trap the pointer in a menu */if(l&&!this.on)document.exitPointerLock();});
    this.stick=null;this.look=null;this.setupTouch();}
  lock(){if(this.touch)return;try{const p=this.el.requestPointerLock({unadjustedMovement:true});if(p&&p.catch)p.catch(()=>{try{const q=this.el.requestPointerLock();q&&q.catch&&q.catch(()=>{});}catch(e){}});}catch(e){try{this.el.requestPointerLock();}catch(_){}}}
  unlock(){if(document.pointerLockElement)document.exitPointerLock();}
  setupTouch(){const T=document.getElementById('touch'),base=document.getElementById('stick'),nub=document.getElementById('nub');const opt={passive:false};
    T.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){const b=t.target.closest&&t.target.closest('[data-b]');if(b){this.btn(b.dataset.b,true,t);b.classList.add('on');b._id=t.identifier;if(b.dataset.b==='fire'&&!this.look)this.look={id:t.identifier,x:t.clientX,y:t.clientY};continue;}
      if(t.clientX<innerWidth*.42&&!this.stick){this.stick={id:t.identifier,x:t.clientX,y:t.clientY};base.style.transform=`translate(${t.clientX}px,${t.clientY}px)`;base.classList.add('on');nub.style.transform='';}else if(!this.look)this.look={id:t.identifier,x:t.clientX,y:t.clientY};}},opt);
    T.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(this.stick&&t.identifier===this.stick.id){let x=t.clientX-this.stick.x,y=t.clientY-this.stick.y;const R=Math.min(62,innerHeight*.15),l=Math.hypot(x,y);if(l>R){x*=R/l;y*=R/l;}nub.style.transform=`translate(${x}px,${y}px)`;const d=Math.min(1,l/R),k=d<.14?0:(d-.14)/.86/(d||1);this.mx=x/R*k;this.my=y/R*k;}
      if(this.look&&t.identifier===this.look.id){const s=1.85*(900/Math.max(innerWidth,innerHeight));this.dx+=(t.clientX-this.look.x)*s;this.dy+=(t.clientY-this.look.y)*s*.8;this.look.x=t.clientX;this.look.y=t.clientY;}}},opt);
    const end=e=>{e.preventDefault();for(const t of e.changedTouches){if(this.stick&&t.identifier===this.stick.id){this.stick=null;this.mx=this.my=0;base.classList.remove('on');nub.style.transform='';}if(this.look&&t.identifier===this.look.id)this.look=null;for(const b of T.querySelectorAll('.on[data-b]'))if(b._id===t.identifier){b.classList.remove('on');this.btn(b.dataset.b,false);}}};T.addEventListener('touchend',end,opt);T.addEventListener('touchcancel',end,opt);
    for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(this.on)e.preventDefault();},opt);}
  btn(b,d){if(b==='fire'){this.fire=d;if(d)this.pressed.add('Fire');}else if(d)this.pressed.add({jump:'Space',use:'KeyE',next:'NextW',prev:'PrevW',pause:'Escape',map:'Tab'}[b]);}
  move(){const k=this.k;let x=this.mx,y=this.my;if(k.KeyA||k.ArrowLeft)x-=1;if(k.KeyD||k.ArrowRight)x+=1;if(k.KeyW||k.ArrowUp)y-=1;if(k.KeyS||k.ArrowDown)y+=1;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y];}
  take(c){const h=this.pressed.has(c);this.pressed.delete(c);return h;}
  clear(){this.pressed.clear();this.dx=this.dy=0;this.fire=false;}
}
