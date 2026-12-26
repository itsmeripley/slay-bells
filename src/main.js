import {Game} from './game.js';
const g=new Game();if(g.debug||g.q.has('dev'))window.SB=g;
g.boot().then(()=>g.loop()).catch(e=>{console.error(e);document.getElementById('boot').innerHTML='<p>The sleigh would not start.<br>'+(e.message||e)+'<br>Try a recent version of Chrome, Safari, Firefox or Edge.</p>';});
