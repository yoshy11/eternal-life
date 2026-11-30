(()=>{'use strict';
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const W=720,H=1280;
const player={x:360,y:690,speed:190,energy:100,health:100};
const powers=['Telequinesis','Llama astral','Raíces vivientes','Rayo azul','Sombra errante','Agua sanadora','Viento veloz','Cristal protector'];
const power=powers[Math.floor(Math.random()*powers.length)];document.getElementById('power').textContent=power;
let joy={x:0,y:0},keys={},last=performance.now(),walk=0,face=1,particles=[],cool=0,day=1,minutes=480;
let cam={x:360,y:650,z:1,targetX:360,targetY:650,targetZ:1};
const rooms=[
{name:'Habitación del protagonista',x:48,y:150,w:300,h:300},
{name:'Baño',x:372,y:150,w:300,h:300},
{name:'Cocina',x:48,y:510,w:300,h:270},
{name:'Sala',x:372,y:510,w:300,h:420},
{name:'Habitación de mamá o papá',x:372,y:960,w:300,h:230}
];
const solids=[
[80,190,150,125],[255,190,65,90],[420,180,100,70],[550,175,90,235],
[75,545,95,205],[185,545,135,90],[440,540,190,75],[525,710,125,75],
[430,1000,175,150],[620,990,35,180],[125,830,180,140]
];
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function stroke(x,y,w,h,c,l=4){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.strokeRect(x,y,w,h)}
function shadow(x,y,w,h){ctx.fillStyle='#120d0a55';ctx.fillRect(x+6,y+9,w,h)}
function plankFloor(x,y,w,h,base='#9c603c'){rect(x,y,w,h,base);for(let yy=y+18;yy<y+h;yy+=36){rect(x,yy,w,2,'#623c2c66');let offset=((Math.floor((yy-y)/36)%2)*45);for(let xx=x+offset;xx<x+w;xx+=90){rect(xx,yy-34,2,36,'#58382855')}}}
function room(x,y,w,h,base){shadow(x,y,w,h);rect(x,y,w,h,'#332820');rect(x+8,y+8,w-16,h-16,base);for(let yy=y+20;yy<y+h-10;yy+=32){rect(x+8,yy,w-16,2,'#46362e55');for(let xx=x+12+((yy/32|0)%2)*38;xx<x+w-10;xx+=76)rect(xx,yy-30,2,30,'#49372e44')}rect(x,y,w,10,'#634333');rect(x,y+h-10,w,10,'#392a24');rect(x,y,10,h,'#634333');rect(x+w-10,y,10,h,'#392a24');rect(x+8,y+8,w-16,3,'#c28c5c')}
function rug(x,y,w,h,c){rect(x,y,w,h,'#3a2630');rect(x+7,y+7,w-14,h-14,c);stroke(x+12,y+12,w-24,h-24,'#d2a56b88',3);rect(x+w/2-4,y+12,8,h-24,'#d8b57833')}
function bed(x,y,w,h,cover){shadow(x,y,w,h);rect(x,y,w,h,'#4d3327');rect(x+8,y+8,w-16,h-16,cover);rect(x+12,y+12,w-24,43,'#e6d7bc');rect(x+16,y+15,(w-40)/2,35,'#f0e5d1');rect(x+w/2+5,y+15,(w-40)/2,35,'#d5c4a9');rect(x+10,y+60,w-20,h-75,cover);rect(x+7,y+h-12,w-14,7,'#c3935d')}
function cabinet(x,y,w,h){shadow(x,y,w,h);rect(x,y,w,h,'#513222');rect(x+5,y+5,w-10,h-10,'#9b6339');rect(x+9,y+9,w-18,4,'#d5a36b');rect(x+w/2-2,y+18,4,h-36,'#613d28');rect(x+w/2-8,y+h/2,5,5,'#e8c27a')}
function table(x,y,w,h){shadow(x,y,w,h);rect(x+5,y+8,w,h,'#503322');rect(x,y,w,h,'#a56b3e');rect(x+7,y+7,w-14,h-14,'#bf8550');rect(x+12,y+12,w-24,3,'#e0ae6b')}
function plant(x,y){rect(x+7,y+18,20,19,'#a65e38');rect(x+4,y+17,26,5,'#d59a60');for(const [dx,dy] of [[0,0],[14,-12],[-8,-13],[20,-5]]){rect(x+dx+10,y+dy+5,10,13,'#397747');rect(x+dx+13,y+dy+2,5,8,'#70a34b')}}
function sofa(x,y){shadow(x,y,170,75);rect(x,y,170,75,'#312a36');rect(x+8,y+8,154,58,'#48566c');rect(x+12,y+12,68,48,'#65758a');rect(x+87,y+12,68,48,'#65758a');rect(x+80,y+10,7,52,'#293345')}
function kitchen(){cabinet(75,550,95,180);rect(83,558,79,54,'#d8d5c8');rect(87,563,70,43,'#3b4245');for(let yy of [635,675]){rect(85,yy,72,3,'#d3a06b');rect(120,yy+12,5,6,'#e2c58d')}rect(190,550,130,88,'#765039');rect(198,558,114,70,'#c7c4b4');rect(207,567,40,45,'#8caaa7');rect(258,567,43,45,'#8caaa7');rect(204,644,110,100,'#85512f');rect(210,651,98,42,'#a56b40');rect(210,700,98,37,'#9b6039');rect(252,661,5,6,'#e4c48b');rect(252,711,5,6,'#e4c48b');}
function bathroom(){rect(420,175,205,235,'#587f91');for(let yy=180;yy<410;yy+=45)for(let xx=425;xx<625;xx+=45)stroke(xx,yy,40,40,'#a8c4c8aa',2);rect(550,180,70,220,'#9abdc5');stroke(550,180,70,220,'#d4e6df',5);rect(425,185,75,55,'#e4dfd0');rect(432,192,61,42,'#93b5b8');rect(425,250,75,55,'#e4dfd0');rect(432,257,61,42,'#93b5b8');rect(480,280,80,60,'#d9d9d1');rect(490,290,60,42,'#87a9ad');rect(440,350,52,48,'#e7e0d1');rect(450,359,32,28,'#b4c8c4')}
function drawHouse(){
rect(0,0,W,H,'#172a24');for(let i=0;i<65;i++){let x=(i*113)%720,y=(i*197)%1280;rect(x,y,3,3,'#3d5940')}
room(40,140,320,320,'#8e6048');room(360,140,320,320,'#718a94');room(40,500,320,290,'#9b7049');room(360,500,320,440,'#a36d48');room(360,950,320,250,'#987253');
bed(82,205,145,250,'#344e83');cabinet(255,190,70,100);rug(88,355,130,80,'#34476b');plant(60,160);
bathroom();kitchen();
rug(430,725,215,190,'#743c46');sofa(465,570);table(500,755,110,70);plant(625,525);rect(630,645,30,115,'#50352b');rect(637,652,17,90,'#1c2731');
rug(405,1000,210,155,'#8b745e');bed(430,1010,170,155,'#bd916d');cabinet(610,985,45,170);plant(620,1150);
rug(95,830,225,130,'#8a5142');table(135,850,150,90);for(let x of [130,280])for(let y of [825,930])rect(x,y,28,28,'#65412c');
 // Muros de separación con huecos que funcionan como puertas
 rect(350,150,10,105,'#50372b');rect(350,310,10,150,'#50372b');rect(40,470,185,10,'#50372b');rect(280,470,80,10,'#50372b');
 rect(360,470,90,10,'#50372b');rect(515,470,165,10,'#50372b');rect(350,500,10,105,'#50372b');rect(350,690,10,100,'#50372b');
 rect(360,930,110,10,'#50372b');rect(540,930,140,10,'#50372b');
 // Puertas abatidas en las entradas
 door(350,265,true);door(225,470,false);door(475,470,false);door(350,625,true);door(490,930,false);
 // Marco exterior y umbral
 stroke(28,128,664,1085,'#6b4935',13);stroke(35,135,650,1070,'#c08b5b66',3);
 rect(310,1198,100,15,'#6e4b32');rect(325,1213,70,12,'#bd8c5c');
}
function door(x,y,vertical){ctx.save();ctx.translate(x,y);ctx.fillStyle='#3d281e';ctx.fillRect(0,0,vertical?12:70,vertical?70:12);ctx.fillStyle='#9c6237';ctx.fillRect(3,3,vertical?7:64,vertical?64:7);ctx.fillStyle='#e3bd76';ctx.fillRect(vertical?7:55,vertical?52:7,5,5);ctx.restore()}
function drawPlayer(){const x=player.x,y=player.y,b=Math.sin(walk*12)*3,leg=Math.sin(walk*15)*4;ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(x,y+17,15,6,0,0,Math.PI*2);ctx.fill();rect(x-12,y-3+leg,9,16,'#3a2924');rect(x+3,y-3-leg,9,16,'#3a2924');rect(x-13,y-24+b,26,29,'#263d60');rect(x-17,y-21+b,5,19,'#e7b88f');rect(x+12,y-21+b,5,19,'#e7b88f');rect(x-11,y-48+b,22,23,'#e6b58c');rect(x-13,y-53+b,26,11,'#1c1717');rect(x-13,y-45+b,6,8,'#1c1717');rect(x+7,y-45+b,6,8,'#1c1717');rect(x-6,y-38+b,3,3,'#29201d');rect(x+4,y-38+b,3,3,'#29201d');}
function roomFor(){return rooms.find(r=>player.x>r.x&&player.x<r.x+r.w&&player.y>r.y&&player.y<r.y+r.h)}
function solid(x,y){if(x<48||x>672||y<155||y>1180)return true;return solids.some(o=>x>o[0]-14&&x<o[0]+o[2]+14&&y>o[1]-12&&y<o[1]+o[3]+12)}
function render(){ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);drawHouse();particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);rect(p.x,p.y,p.size,p.size,p.color);ctx.globalAlpha=1});drawPlayer();ctx.restore()}
function useMagic(n){if(cool>0)return;if(player.energy<7)return;player.energy-=7;cool=.35;for(let i=0;i<30;i++){let a=Math.random()*Math.PI*2,s=25+Math.random()*95;particles.push({x:player.x,y:player.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.5+Math.random()*.65,max:1.15,size:3+Math.random()*7,color:['#d38cff','#8e5cff','#fff0a0','#78dfff'][i%4]})}}
function tick(now){let dt=Math.min(.04,(now-last)/1000);last=now;let dx=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}if(l>.08){let nx=player.x+dx*player.speed*dt,ny=player.y+dy*player.speed*dt;if(!solid(nx,player.y))player.x=nx;if(!solid(player.x,ny))player.y=ny;walk+=dt;player.energy=Math.max(0,player.energy-dt*.2);minutes+=dt*1.4;face=dx<0?-1:dx>0?1:face}else player.energy=Math.min(100,player.energy+dt*.12);
 const rm=roomFor();if(rm){cam.targetX=rm.x+rm.w/2;cam.targetY=rm.y+rm.h/2;cam.targetZ=1.08}else{cam.targetX=360;cam.targetY=650;cam.targetZ=1}
 cam.x+=(cam.targetX-cam.x)*Math.min(1,dt*2.5);cam.y+=(cam.targetY-cam.y)*Math.min(1,dt*2.5);cam.z+=(cam.targetZ-cam.z)*Math.min(1,dt*1.8);
 particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.97;p.vy*=.97});cool=Math.max(0,cool-dt);
 document.getElementById('roomName').textContent=rm?rm.name:'Pasillo de la casa';let mins=Math.floor(minutes%60),hrs=Math.floor(minutes/60)%24;document.getElementById('clock').textContent='Día '+day+' · '+String(hrs).padStart(2,'0')+':'+String(mins).padStart(2,'0');render();requestAnimationFrame(tick)}
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if(k===' ')useMagic(1)});document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const j=document.getElementById('joystick'),knob=j.querySelector('.stick');let pid=null;
j.addEventListener('pointerdown',e=>{pid=e.pointerId;j.setPointerCapture(pid);moveJoy(e)});j.addEventListener('pointermove',e=>{if(pid===e.pointerId)moveJoy(e)});function moveJoy(e){let r=j.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.34),dy=(e.clientY-r.top-r.height/2)/(r.height*.34),d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d}joy.x=dx;joy.y=dy;knob.style.transform='translate('+dx*25+'px,'+dy*25+'px)'}function endJoy(e){if(pid!==e.pointerId)return;pid=null;joy={x:0,y:0};knob.style.transform='translate(0,0)'}j.addEventListener('pointerup',endJoy);j.addEventListener('pointercancel',endJoy);
document.getElementById('magic1').addEventListener('pointerdown',e=>{e.preventDefault();useMagic(1)});document.getElementById('magic2').addEventListener('pointerdown',e=>{e.preventDefault();useMagic(2)});
requestAnimationFrame(tick);
})();