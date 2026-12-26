import {Game} from './game.js';
const fail=e=>{console.error(e);const gl=(()=>{try{return !!document.createElement('canvas').getContext('webgl2');}catch(_){return false;}})();const b=document.getElementById('boot');b.classList.remove('hide');b.innerHTML='<h1 class="wm">SLAY BELLS</h1><p></p>';b.querySelector('p').textContent=gl?'The sleigh would not start. '+(e&&e.message||e):'This browser has 3D graphics (WebGL 2) turned off or missing. Try the latest Chrome, Safari, Firefox or Edge, with hardware acceleration switched on.';};
try{
  const g=new Game();if(g.debug||g.q.has('dev'))window.SB=g;
  g.boot().then(()=>g.loop()).catch(fail);
}catch(e){fail(e);}
