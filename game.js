(()=>{'use strict';
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const T=32,W=36,H=24;
const player={x:17.5,y:7.5,r:0.25,speed:3.1,energy:100,health:100};
const powers=['Llama astral','Raíces vivientes','Rayo azul','Sombra errante','Agua sanadora','Viento veloz','Cristal protector','Pulso eléctrico'];
const power=powers[Math.floor(Math.random()*powers.length)];
document.getElementById('power').textContent=power;
let time=480,day=1,joy={x:0,y:0},keys={},last=performance.now(),messageTimer=0,particles=[],castCooldown=0,walkTime=0,facing=1,activeRoom=null,transition={x:18,y:12,fromX:18,fromY:12,toX:18,toY:12,t:1,flash:0};
const rooms=[
 {name:'Habitación del protagonista',x:1,y:1,w:11,h:9,floor:'#967653',accent:'#76583e'},
 {name:'Sala',x:13,y:1,w:10,h:9,floor:'#a17d58',accent:'#785b43'},
 {name:'Cocina',x:25,y:1,w:10,h:9,floor:'#9a815e',accent:'#756247'},
 {name:'Baño',x:1,y:13,w:11,h:9,floor:'#827f72',accent:'#626c69'},
 {name:'Habitación de mamá o papá',x:25,y:13,w:10,h:9,floor:'#987956',accent:'#73563d'}
];
const obstacles=[
{x:2,y:2,w:3,h:2},{x:8,y:2,w:2,h:1},{x:14,y:2,w:3,h:1},{x:18,y:4,w:4,h:2},
{x:26,y:2,w:2,h:2},{x:31,y:2,w:3,h:1},{x:2,y:14,w:2,h:2},{x:6,y:18,w:3,h:1},{x:27,y:14,w:3,h:2},{x:32,y:18,w:2,h:2}
];
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x*T),Math.round(y*T),Math.round(w*T),Math.round(h*T))}
function pixel(x,y,w,h,c){box(x,y,w,h,c)}
function floorRoom(r){box(r.x,r.y,r.w,r.h,r.floor);for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if((x+y)%2===0)pixel(x+.03,y+.03,.92,.92,'#ffffff08');if(y===r.y||x===r.x)pixel(x,y,.98,.08,'#00000012')}}
function wall(x,y,w,h){box(x,y,w,h,'#49372c');box(x,y,w,.22,'#80664c');box(x,y+h-.18,w,.18,'#33271f')}
function bed(x,y,w=3,h=2){box(x+.08,y+.15,w,h,'#513b32');box(x+.18,y+.25,w-.2,h-.2,'#76504a');box(x+.25,y+.3,w-.35,.62,'#e0d4b4');box(x+.3,y+.35,.85,.5,'#d7c7a3');box(x+.25,y+1,w-.35,h-1.1,'#527b76');box(x+.2,y+h-.2,w-.25,.12,'#b79b70')}
function cabinet(x,y,w=2){box(x,y,w,1.3,'#65452e');box(x+.08,y+.08,w-.16,1.12,'#a47748');box(x+.15,y+.2,w-.3,.08,'#d0a56a');box(x+w/2-.05,y+.55,.1,.1,'#e0c17c')}
function table(x,y,w=2,h=1.5){box(x+.12,y+.12,w,h,'#503a2b');box(x,y,w,h,'#9b7048');box(x+.12,y+.12,w-.24,h-.24,'#bb8b59')}
function sofa(x,y){box(x,y,3,1.4,'#4a3c34');box(x+.1,y+.1,2.8,1.2,'#627b66');box(x+.2,y+.2,1.2,.9,'#789078');box(x+1.6,y+.2,1.1,.9,'#789078')}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);box(0,0,W,H,'#342a23');
 rooms.forEach(r=>{floorRoom(r);wall(r.x,r.y,r.w,.25);wall(r.x,r.y+r.h-.25,r.w,.25);wall(r.x,r.y,.25,r.h);wall(r.x+r.w-.25,r.y,.25,r.h)});
 // Muros interiores con puertas abiertas en los pasos
 wall(12,1,.25,3.2);wall(12,5.5,.25,4.5);wall(24,1,.25,3.5);wall(24,5.8,.25,3.7);
 wall(1,11.5,9.5,.25);wall(12.5,11.5,10.5,.25);wall(25,11.5,10,.25);
 wall(12,13,.25,3);wall(12,17.2,.25,4.8);wall(24,13,.25,3);wall(24,17.2,.25,4.8);
 // Detalles y muebles de cada espacio
 bed(2.2,2.1,3.2,2.5);cabinet(8.4,2.2,2);table(7.7,6.3,2,1.4);box(2,6,2,1,'#775d42');
 sofa(14.2,2.2);table(18,6.2,2.4,1.5);box(14,7.3,7,.12,'#d3b77b');
 cabinet(26,2.1,2.3);cabinet(29,2.1,2.3);box(26,4.1,5,.35,'#c1a16b');box(27,4.5,1.3,1.2,'#51483b');box(31,4.5,1.3,1.2,'#51483b');table(28,6.5,3,1.6);
 // Baño: bañera, lavabo, inodoro
 box(2,14,4,2,'#587e83');box(2.15,14.15,3.7,1.7,'#a6c5c0');box(7,14,2,1.3,'#e1d8bf');box(7.3,14.3,1.4,.7,'#7ca6a4');box(3,18,1.2,1.3,'#ded7c6');box(3.2,18.2,.8,.9,'#9eb6b2');
 // Habitación del progenitor
 bed(27,14.2,3.5,2.7);cabinet(32,14.2,2);table(29,19,2,1.2);
 // Alfombras, ventanas, puertas
 box(15,5.1,5,1.1,'#8c5146');box(15.15,5.22,4.7,.8,'#b77c61');
 for(const x of [3,17,29]){box(x,1.05,2,.14,'#4a3328');box(x+.12,1.18,1.76,.12,'#83a7a0')}
 // Puertas visibles en los muros
 for(const [x,y] of [[11.8,4],[23.8,4.5],[5,11.45],[17,11.45],[30,11.45],[11.8,15.5],[23.8,15.5]]){box(x,y,.42,.22,'#b78b54')}
 // Efectos de magia visibles en el escenario
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x*T,p.y*T,Math.max(2,p.size*T),Math.max(2,p.size*T));ctx.globalAlpha=1});
 // Luz suave en casa
 const grd=ctx.createRadialGradient(player.x*T,player.y*T,40,player.x*T,player.y*T,360);grd.addColorStop(0,'#fff2c008');grd.addColorStop(1,'#17150e28');ctx.fillStyle=grd;ctx.fillRect(0,0,canvas.width,canvas.height);
 // Protagonista pixel art
 const px=player.x*T,py=player.y*T;box(player.x-.22,player.y+.02,.44,.18,'#00000033');pixel(player.x-.22,player.y-.38,.44,.34,'#3a302b');pixel(player.x-.18,player.y-.34,.36,.3,'#e5b98e');pixel(player.x-.2,player.y-.42,.4,.13,'#513b2e');pixel(player.x-.2,player.y-.06,.4,.35,'#425e86');pixel(player.x-.18,player.y+.28,.14,.16,'#4a3329');pixel(player.x+.04,player.y+.28,.14,.16,'#4a3329');pixel(player.x-.25,player.y-.03,.12,.23,'#e5b98e');pixel(player.x+.13,player.y-.03,.12,.23,'#e5b98e');
}
function roomAt(){return rooms.find(r=>player.x>=r.x&&player.x<r.x+r.w&&player.y>=r.y&&player.y<r.y+r.h)}
function collide(x,y){if(x<1.35||y<1.35||x>34.65||y>22.65)return true;
 // Collision with internal wall segments
 const walls=[{x:12,y:1,w:.25,h:3.2},{x:12,y:5.5,w:.25,h:4.5},{x:24,y:1,w:.25,h:3.5},{x:24,y:5.8,w:.25,h:3.7},{x:1,y:11.5,w:9.5,h:.25},{x:12.5,y:11.5,w:10.5,h:.25},{x:25,y:11.5,w:10,h:.25},{x:12,y:13,w:.25,h:3},{x:12,y:17.2,w:.25,h:4.8},{x:24,y:13,w:.25,h:3},{x:24,y:17.2,w:.25,h:4.8}];
 if(walls.some(o=>x>o.x-.25&&x<o.x+o.w+.25&&y>o.y-.25&&y<o.y+o.h+.25))return true;
 return obstacles.some(o=>x>o.x-.35&&x<o.x+o.w+.35&&y>o.y-.35&&y<o.y+o.h+.35);
}
function setMessage(s){document.getElementById('message').textContent=s;messageTimer=4}
function cast(which){if(castCooldown>0)return;if(player.energy<8){setMessage('Estás cansado. Necesitas descansar.');return}player.energy=Math.max(0,player.energy-8);castCooldown=.35;for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,s=.7+Math.random()*2;particles.push({x:player.x,y:player.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.7+Math.random()*.5,max:1.2,size:.06+Math.random()*.09,color:['#d5a6ff','#8c6bff','#fff0a6','#75d8ff'][Math.floor(Math.random()*4)]})}const names={ 'Llama astral':'Una pequeña llama mágica ilumina la habitación.','Raíces vivientes':'Unas raíces verdes brotan y se desvanecen.','Rayo azul':'Un destello azul recorre el suelo.','Sombra errante':'Una sombra mágica se mueve a tus pies.','Agua sanadora':'Una esfera de agua brilla en tus manos.','Viento veloz':'Una ráfaga de viento agita la habitación.','Cristal protector':'Un escudo de cristal aparece a tu alrededor.','Pulso eléctrico':'Chispas mágicas iluminan el cuarto.'};setMessage(names[power]||'Tu poder mágico responde.');draw();updateUI()}
function updateUI(){document.getElementById('healthText').textContent=player.health;document.getElementById('energyText').textContent=Math.round(player.energy);document.getElementById('healthBar').style.width=player.health+'%';document.getElementById('energyBar').style.width=player.energy+'%'}
function updateClock(dt){time+=dt*1.5;while(time>=1440){time-=1440;day++}const h=String(Math.floor(time/60)).padStart(2,'0'),m=String(Math.floor(time%60)).padStart(2,'0');document.getElementById('clock').textContent='Día '+day+' · '+h+':'+m}
function loop(now){const dt=Math.min(.04,(now-last)/1000);last=now;let dx=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}if(len>.08){const oldRoom=roomAt(),nx=player.x+dx*player.speed*dt,ny=player.y+dy*player.speed*dt;if(!collide(nx,player.y))player.x=nx;if(!collide(player.x,ny))player.y=ny;facing=dx<-.05?-1:dx>.05?1:facing;walkTime+=dt;player.energy=Math.max(0,player.energy-dt*.25);updateClock(dt);const newRoom=roomAt();if(newRoom&&newRoom!==activeRoom){activeRoom=newRoom;transition.fromX=transition.x;transition.fromY=transition.y;transition.toX=newRoom.x+newRoom.w/2;transition.toY=newRoom.y+newRoom.h/2;transition.t=0;transition.flash=.9}}else{player.energy=Math.min(100,player.energy+dt*.18)}if(transition.t<1)transition.t=Math.min(1,transition.t+dt*1.65);transition.flash=Math.max(0,transition.flash-dt*1.5);if(messageTimer>0)messageTimer-=dt;if(castCooldown>0)castCooldown-=dt;particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.98;p.vy*=.98});const room=roomAt();document.getElementById('roomName').textContent=room?room.name:'Pasillo de la casa';updateUI();draw();requestAnimationFrame(loop)}
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys[k]=true;if(k===' ')cast(1)});document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
const joyEl=document.getElementById('joystick'),stick=joyEl.querySelector('.stick');let pointer=null;
function joyStart(e){pointer=e.pointerId;joyEl.setPointerCapture(pointer);joyMove(e)}
function joyMove(e){if(pointer!==e.pointerId)return;const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width*.34),dy=(e.clientY-cy)/(r.height*.34),l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;stick.style.transform='translate('+dx*25+'px,'+dy*25+'px)'}
function joyEnd(e){if(pointer!==e.pointerId)return;pointer=null;joy.x=0;joy.y=0;stick.style.transform='translate(0,0)'}
joyEl.addEventListener('pointerdown',joyStart);joyEl.addEventListener('pointermove',joyMove);joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);document.getElementById('magic1').addEventListener('pointerdown',e=>{e.preventDefault();cast(1)});document.getElementById('magic2').addEventListener('pointerdown',e=>{e.preventDefault();cast(2)});
if(!activeRoom){activeRoom=roomAt();transition.x=transition.fromX=transition.toX=activeRoom.x+activeRoom.w/2;transition.y=transition.fromY=transition.toY=activeRoom.y+activeRoom.h/2;}updateUI();requestAnimationFrame(loop);
})();