import * as C from './models_chars.mjs';import {Pack,packMesh} from './sculptlib.mjs';import fs from 'fs';
fs.mkdirSync('../assets',{recursive:true});const p=new Pack();p.j.meshes=[];for(const k of ['elf','snowman','nutcracker','ginger','reindeer','tree','krampus']){const t=Date.now();p.j.meshes.push(packMesh(p,C[k]().build()));console.log(Date.now()-t,'ms');}p.save('../assets/chars.pack');
