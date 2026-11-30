(()=>{'use strict';
const C=document.getElementById('world'),X=C.getContext('2d');X.imageSmoothingEnabled=false;
const W=720,H=1280,T=32;
const player={x:354,y:650,speed:190,energy:100};let joy={x:0,y:0},keys={},walk=0,particles=[],last=performance.now(),minute=450,castLock=0,roomName='';
const powers=['Llama astral','Telequinesis','Raíces vivientes','Rayo azul','Sombra errante','Viento veloz','Agua sanadora','Cristal protector'];const power=powers[Math.random()*powers.length|0];document.getElementById('powerName').textContent=power;
const rooms=[{id:'bed',name:'Habitación del protagonista',x:40,y:150,w:310,h:300,cx:195,cy:300},{id:'bath',name:'Baño',x:370,y:150,w:310,h:300,cx:525,cy:300},{id:'kitchen',name:'Cocina',x:40,y:510,w:310,h:270,cx:195,cy:640},{id:'living',name:'Sala',x:370,y:510,w:310,h:420,cx:525,cy:710},{id:'parents',name:'Habitación de mamá o papá',x:370,y:960,w:310,h:250,cx:525,cy:1080}];
let camera={x:360,y:650,z:1,tx:360,ty:650,tz:1,fade:0};
const obstacles=[[100,195,120,130],[260,190,65,90],[425,185,70,70],[560,185,85,220],[75,550,100,180],[195,550,125,85],[460,555,175,75],[520,720,135,70],[425,1010,175,160],[610,990,45,185],[120,845,180,90]];
const box=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x|0,y|0,w|0,h|0)};
function floor(x,y,w,h,base,alt){box(x,y,w,h,base);for(let yy=y+12;yy<y+h-5;yy+=27){box(x+4,yy,w-8,2,alt);for(let xx=x+((yy/27|0)%2)*30+10;xx<x+w-8;xx+=60)box(xx,yy-24,2,24,alt)}}
function wall(x,y,w,h){box(x+5,y+7,w,h,'#1b171a');box(x,y,w,h,'#5d4032');box(x+5,y+5,w-10,h-10,'#b27b50');box(x+7,y+7,w-14,4,'#e2b579');box(x+7,y+h-10,w-14,4,'#4b3028')}
function room(x,y,w,h,fc,wc){floor(x+9,y+12,w-18,h-24,fc,'#513b3248');wall(x,y,w,12);wall(x,y+h-12,w,12);wall(x,y,12,h);wall(x+w-12,y,12,h)}
function rug(x,y,w,h,c){box(x,y,w,h,'#332638');box(x+5,y+5,w-10,h-10,c);for(let xx=x+12;xx<x+w-10;xx+=13){box(xx,y+8,2,3,'#e2bd7966');box(xx,y+h-11,2,3,'#e2bd7966')}for(let yy=y+12;yy<y+h-10;yy+=13){box(x+8,yy,3,2,'#e2bd7966');box(x+w-11,yy,3,2,'#e2bd7966')}}
function bed(x,y,w,h,cover){box(x+6,y+9,w,h,'#17131666');box(x,y,w,h,'#563728');box(x+5,y+5,w-10,h-10,'#a46d48');box(x+10,y+10,w-20,48,'#e4d5b9');box(x+14,y+14,(w-34)/2,38,'#f3e8d5');box(x+w/2+3,y+14,(w-34)/2,38,'#d9c6a7');box(x+8,y+62,w-16,h-72,cover);box(x+8,y+h-13,w-16,6,'#d5a06a')}
function cabinet(x,y,w,h){box(x+5,y+7,w,h,'#0005');box(x,y,w,h,'#67412c');box(x+5,y+5,w-10,h-10,'#a96f43');box(x+9,y+10,w-18,4,'#e1ae72');box(x+w/2-2,y+17,4,h-34,'#6a432d');box(x+w/2-7,y+h/2,5,5,'#e8c88b')}
function table(x,y,w,h){box(x+5,y+8,w,h,'#0005');box(x,y,w,h,'#65402b');box(x+5,y+5,w-10,h-10,'#b87e4b');box(x+11,y+11,w-22,3,'#e5b777')}
function plant(x,y){box(x+8,y+20,24,20,'#9b5935');box(x+5,y+17,30,5,'#d7a16b');box(x+12,y+3,8,18,'#39774a');box(x+4,y+7,13,10,'#4e9955');box(x+20,y,13,13,'#70a94f');box(x+21,y+10,12,12,'#327044')}
function lamp(x,y){box(x+8,y+15,5,20,'#65412b');box(x+2,y+4,18,13,'#f6d887');box(x+5,y+7,12,8,'#fff0b0')}
function sofa(x,y){box(x+5,y+8,170,72,'#0006');box(x,y,170,72,'#302d3c');box(x+8,y+7,154,58,'#596278');box(x+14,y+12,65,47,'#738097');box(x+88,y+12,65,47,'#68768e');box(x+80,y+9,7,55,'#363849')}
function drawHouse(){
 box(0,0,W,H,'#24452f');
 for(let i=0;i<110;i++){let x=(i*83)%720,y=(i*157)%1280;box(x,y,5,4,i%3?'#32613b':'#477444');if(i%4===0)box(x+2,y-4,3,3,'#e6a0a7')}
 // trees, shrubs, path outside
 for(let [x,y] of [[20,210],[675,250],[20,1130],[680,1120],[90,70],[630,70],[280,1210]]){box(x+5,y+18,25,22,'#48382a');box(x,y,37,25,'#17442e');box(x+5,y-7,28,22,'#28613b');box(x+12,y-10,13,13,'#44824b')}
 // stone entrance path and grass trim
 for(let yy=1180;yy<1280;yy+=38){box(305,yy,110,32,'#887f69');box(311,yy+4,46,24,'#a69b80');box(363,yy+4,45,24,'#9a9078')}
 // room blocks five-room plan
 room(40,145,310,310,'#966044');room(370,145,310,310,'#668da0');room(40,505,310,275,'#9b704d');room(370,505,310,425,'#a16b48');room(370,955,310,255,'#956e51');
 // bedroom player
 rug(78,340,150,82,'#344e79');bed(88,195,135,220,'#344f83');cabinet(255,190,65,90);lamp(275,200);plant(55,165);box(110,165,100,8,'#593c2e');box(118,170,84,35,'#4b86aa');box(122,174,76,27,'#6fc4df');
 // bathroom fixtures
 for(let yy=165;yy<440;yy+=42)for(let xx=390;xx<660;xx+=42){box(xx,yy,38,38,'#86b1b9');box(xx+2,yy+2,34,34,'#6b9ba9')}
 box(405,190,100,130,'#e0e2d8');box(411,196,88,118,'#9fc2c5');box(420,205,70,100,'#80aeb8');box(545,190,85,55,'#e4ded1');box(552,197,71,41,'#9db7b4');box(565,285,65,54,'#ddd9cb');box(572,292,51,39,'#9ab5b4');box(560,365,75,55,'#e7dfd0');box(569,373,58,39,'#9cbab6');box(595,420,18,5,'#a6b8b4');plant(638,365);
 // kitchen
 box(67,545,112,175,'#70432f');box(73,551,100,55,'#d2d0c5');box(80,558,86,42,'#41484a');for(let x of [92,135])for(let y of [568,588]){box(x,y,13,8,'#24282b');box(x+3,y+2,7,4,'#aeb2aa')}
 box(192,545,128,82,'#805033');box(198,551,116,70,'#d4d0c1');box(206,560,45,52,'#9cb9b5');box(260,560,45,52,'#9cb9b5');cabinet(205,645,105,105);box(212,653,90,38,'#b47a4d');box(212,700,90,43,'#a66b42');box(253,665,5,7,'#f2d18c');box(253,711,5,7,'#f2d18c');
 // living room
 rug(410,730,245,180,'#8b3f50');sofa(465,560);table(500,765,115,68);plant(630,525);lamp(620,575);box(625,665,38,82,'#352b2a');box(631,671,26,67,'#1e2933');
 // parents bedroom
 rug(405,1010,235,170,'#8b3f50');bed(430,1015,165,155,'#a94f43');cabinet(610,985,48,180);lamp(618,1000);plant(625,1150);
 // walls with open doorway gaps
 box(350,145,12,105,'#5d4032');box(350,315,12,140,'#5d4032');
 box(40,455,115,12,'#5d4032');box(245,455,105,12,'#5d4032');
 box(370,455,95,12,'#5d4032');box(550,455,130,12,'#5d4032');
 box(350,505,12,95,'#5d4032');box(350,700,12,80,'#5d4032');
 box(370,930,100,12,'#5d4032');box(550,930,130,12,'#5d4032');
 // door leaves and hinges
 door(350,255,true);door(350,610,true);door(155,455,false);door(465,455,false);door(470,930,false);
 // outer foundation and warm outlines
 box(28,130,664,14,'#4a3029');box(28,130,14,1090,'#4a3029');box(678,130,14,1090,'#4a3029');box(28,1210,664,14,'#4a3029');box(35,135,650,4,'#d2a06b');
}
function door(x,y,v){box(x,y,v?14:72,v?72:14,'#39271f');box(x+3,y+3,v?8:66,v?66:8,'#a96e40');box(v?x+8:x+56,v?y+54:y+8,5,5,'#f0ca7c')}
function drawPlayer(){let x=player.x,y=player.y,b=Math.sin(walk*12)*3,s=Math.sin(walk*15)*4;box(x-14,y+12,28,8,'#0006');box(x-11,y-3+s,9,16,'#49342c');box(x+3,y-3-s,9,16,'#49342c');box(x-14,y-27+b,28,29,'#345d8a');box(x-18,y-23+b,5,19,'#e5b38d');box(x+13,y-23+b,5,19,'#e5b38d');box(x-11,y-51+b,22,24,'#e9bd96');box(x-14,y-57+b,28,12,'#30201c');box(x-14,y-49+b,7,8,'#30201c');box(x+7,y-49+b,7,8,'#30201c');box(x-6,y-42+b,3,3,'#30201c');box(x+4,y-42+b,3,3,'#30201c');}
function currentRoom(){return rooms.find(r=>player.x>r.x&&player.x<r.x+r.w&&player.y>r.y&&player.y<r.y+r.h)}
function blocked(x,y){if(x<48||x>672||y<150||y>1200)return true;return obstacles.some(o=>x>o[0]-17&&x<o[0]+o[2]+17&&y>o[1]-12&&y<o[1]+o[3]+12)}
function cast(which){if(castLock>0)return;if(player.energy<8){notify('Necesitas descansar para recuperar energía');return}player.energy-=8;castLock=.45;for(let i=0;i<32;i++){let a=Math.random()*Math.PI*2,v=30+Math.random()*115;particles.push({x:player.x,y:player.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5+Math.random()*.65,max:1.15,size:3+Math.random()*7,color:which===1?['#e3a0ff','#9d55ff','#fff1b4'][i%3]:['#8df5ff','#54bde9','#d6ffff'][i%3]})}notify(which===1?power+' · ¡Magia!':'Habilidad mágica activada')}
let toastTimer=0;function notify(t){let el=document.getElementById('toast');el.textContent=t;el.classList.add('show');toastTimer=2}
function render(){X.clearRect(0,0,W,H);X.save();X.translate(W/2,H/2);X.scale(camera.z,camera.z);X.translate(-camera.x,-camera.y);drawHouse();for(let p of particles){X.globalAlpha=Math.max(0,p.life/p.max);box(p.x,p.y,p.size,p.size,p.color);X.globalAlpha=1}drawPlayer();X.restore();if(camera.fade>0){X.fillStyle='rgba(255,223,158,'+camera.fade*.18+')';X.fillRect(0,0,W,H)}}
function frame(now){let dt=Math.min(.04,(now-last)/1000);last=now;let dx=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}if(len>.08){let nx=player.x+dx*player.speed*dt,ny=player.y+dy*player.speed*dt;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;walk+=dt;player.energy=Math.max(0,player.energy-dt*.16);minute+=dt*1.1}else player.energy=Math.min(100,player.energy+dt*.1);
 let r=currentRoom();let label=r?r.name:'Pasillo';if(label!==roomName){roomName=label;document.getElementById('roomLabel').textContent=label;camera.fade=1}
 let target=r||{cx:360,cy:650};camera.tx=target.cx;camera.ty=target.cy;camera.tz=r?1.18:1;let k=1-Math.exp(-dt*3.3);camera.x+=(camera.tx-camera.x)*k;camera.y+=(camera.ty-camera.y)*k;camera.z+=(camera.tz-camera.z)*k;camera.fade=Math.max(0,camera.fade-dt*1.8);
 particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.97;p.vy*=.97});castLock=Math.max(0,castLock-dt);toastTimer-=dt;if(toastTimer<=0)document.getElementById('toast').classList.remove('show');
 let h=Math.floor(minute/60)%24,m=Math.floor(minute%60);document.getElementById('clock').textContent='Día 1 · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');render();requestAnimationFrame(frame)}
document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' ')cast(1)});document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const base=document.getElementById('stickBase'),knob=document.getElementById('stickKnob');let pointer=null;
function move(e){let r=base.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.height*.34),d=Math.hypot(x,y);if(d>1){x/=d;y/=d}joy={x,y};knob.style.transform='translate('+x*30+'px,'+y*30+'px)'}
base.addEventListener('pointerdown',e=>{pointer=e.pointerId;base.setPointerCapture(pointer);move(e)});base.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e)});function release(e){if(e.pointerId!==pointer)return;pointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)'}base.addEventListener('pointerup',release);base.addEventListener('pointercancel',release);
document.getElementById('spell').addEventListener('pointerdown',e=>{e.preventDefault();cast(1)});document.getElementById('skill').addEventListener('pointerdown',e=>{e.preventDefault();cast(2)});
requestAnimationFrame(frame);
})();