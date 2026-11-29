(() => {
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
const tile=40, cols=24, rows=15;
const player={x:11,y:8,health:100,energy:100,xp:0};
const powers=['Llama astral','Raíces vivientes','Rayo azul','Sombra errante','Agua sanadora','Viento veloz'];
const power=powers[Math.floor(Math.random()*powers.length)];
let minutes=480,day=1,nearby='',lastAction=0;
const npcs=[{x:7,y:6,name:'Mara',line:'¡Bienvenido a Villaverde! Cada vida tiene su propio camino.'},{x:17,y:5,name:'Tobin',line:'Dicen que los poderes despiertan cuando uno se atreve a explorarlos.'},{x:15,y:11,name:'Elda',line:'El bosque guarda secretos. No todos son peligrosos.'}];
const buildings=[{x:3,y:3,w:4,h:3,c:'#9c6545',roof:'#743f37'},{x:17,y:2,w:4,h:3,c:'#b28a58',roof:'#674b3c'},{x:4,y:10,w:4,h:3,c:'#b58c60',roof:'#79513e'}];
const trees=[[1,1],[2,7],[5,1],[9,2],[12,2],[21,7],[22,8],[1,13],[10,12],[20,12],[22,13],[13,5],[9,9],[19,9]];
function log(s){document.getElementById('log').textContent=s}
function clock(){const h=String(Math.floor(minutes/60)%24).padStart(2,'0'),m=String(minutes%60).padStart(2,'0');document.getElementById('clock').textContent='Día '+day+' · '+h+':'+m}
function advance(n){minutes+=n*60;while(minutes>=1440){minutes-=1440;day++;log('Ha comenzado un nuevo día. El mundo sigue su curso.')}clock()}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x*tile,y*tile,w*tile,h*tile)}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){rect(x,y,1,1,(x+y)%2?'#78a565':'#729d60')}
 // caminos
 rect(0,7,24,2,'#b7a078');rect(10,0,2,15,'#b7a078');
 // río y puente
 ctx.fillStyle='#4c9da1';ctx.fillRect(0,540,960,60);ctx.fillRect(440,0,80,600);
 ctx.fillStyle='#b69a6b';ctx.fillRect(440,250,80,100);
 // edificios
 buildings.forEach(b=>{rect(b.x,b.y,b.w,b.h,b.c);rect(b.x-0.15,b.y-0.25,b.w+0.3,.55,b.roof);rect(b.x+b.w/2-.4,b.y+b.h-1,0.8,1,'#49382d');});
 // árboles
 trees.forEach(([x,y])=>{ctx.fillStyle='#315b3c';ctx.beginPath();ctx.arc(x*tile+20,y*tile+19,17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#477c48';ctx.beginPath();ctx.arc(x*tile+15,y*tile+13,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#70533a';ctx.fillRect(x*tile+17,y*tile+25,6,12)});
 // flores
 for(let i=0;i<35;i++){let x=(i*37+13)%940,y=(i*61+29)%520;ctx.fillStyle=i%2?'#f0d58a':'#e5a6b2';ctx.fillRect(x,y,4,4)}
 // NPC
 npcs.forEach(n=>{ctx.fillStyle='#4b344c';ctx.fillRect(n.x*tile+10,n.y*tile+10,20,24);ctx.fillStyle='#e8bd91';ctx.fillRect(n.x*tile+12,n.y*tile+2,16,14);ctx.fillStyle='#fff';ctx.font='11px sans-serif';ctx.fillText(n.name,n.x*tile-3,n.y*tile-4)});
 // player
 ctx.fillStyle='#293b68';ctx.fillRect(player.x*tile+9,player.y*tile+13,22,22);ctx.fillStyle='#efc59b';ctx.fillRect(player.x*tile+11,player.y*tile+3,18,15);ctx.fillStyle='#e8d58d';ctx.fillRect(player.x*tile+9,player.y*tile+1,22,6);
 if(nearby){ctx.fillStyle='#17251e';ctx.fillRect(12,canvas.height-38,canvas.width-24,28);ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText(nearby,22,canvas.height-19)}
}
function update(){for(const [id,val] of [['health',player.health],['energy',player.energy],['xp',player.xp]]){document.getElementById(id+'Bar').style.width=Math.min(100,val)+'%';document.getElementById(id+'Val').textContent=Math.floor(val)}}
function move(dx,dy){const nx=Math.max(0,Math.min(cols-1,player.x+dx)),ny=Math.max(0,Math.min(rows-1,player.y+dy));if(nx===player.x&&ny===player.y)return;player.x=nx;player.y=ny;player.energy=Math.max(0,player.energy-1);advance(3);nearby='';const n=npcs.find(a=>Math.abs(a.x-player.x)+Math.abs(a.y-player.y)<=1);if(n)nearby='E · Hablar con '+n.name;update();draw()}
function interact(){const n=npcs.find(a=>Math.abs(a.x-player.x)+Math.abs(a.y-player.y)<=1);if(n){log(n.name+': “'+n.line+'”');player.xp+=5;update()}else log('Exploras los alrededores. El pueblo parece tranquilo. Acércate a un habitante para conversar.')}
function magic(){if(player.energy<12){log('No tienes energía suficiente. Descansa un poco.');return}player.energy-=12;player.xp+=8;advance(15);log('Tu poder, '+power+', responde a tu voluntad. Has ganado experiencia practicándolo.');update();draw()}
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='w'||k==='arrowup')move(0,-1);if(k==='s'||k==='arrowdown')move(0,1);if(k==='a'||k==='arrowleft')move(-1,0);if(k==='d'||k==='arrowright')move(1,0);if(k==='e')interact();if(k===' ')magic()});
document.getElementById('rest').onclick=()=>{player.energy=Math.min(100,player.energy+45);player.health=Math.min(100,player.health+10);advance(120);log('Has descansado durante dos horas. Recuperas energía y salud.');update();draw()};
document.getElementById('explore').onclick=()=>{advance(60);player.xp+=3;log('Pasas una hora explorando Villaverde. Descubres nuevos rincones y ganas experiencia.');update();draw()};
document.getElementById('magic').onclick=magic;
document.getElementById('power').textContent=power;clock();update();draw();
})();