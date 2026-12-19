export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const MODES={
 city:{title:'Cidade Aberta',targets:[],label:'Mundo aberto'},
 delivery:{title:'Distrito Aurora',targets:[[0,-36],[36,-36],[36,0],[72,0],[72,36],[36,36],[0,36]],label:'Entregas'},
 race:{title:'Rota Relâmpago',targets:[[0,-36],[36,-36],[72,-36],[72,0],[72,36],[36,36],[0,36],[0,0]],label:'Contrarrelógio'},
 free:{title:'Modo Livre',targets:[],label:'Exploração'}
};
export const BLOCKS=[];
for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){const x=i*36+18,z=j*36+18;
 for(const dx of [-6,6])for(const dz of [-6,6]){if((i+j+dx+dz)%7===0)continue;BLOCKS.push({x:x+dx,z:z+dz,hx:4.7,hz:4.9,height:7+((Math.abs(i*53+j*31+dx*3+dz*5)%19))})}}
const rooftop=BLOCKS.reduce((a,b)=>Math.hypot(b.x-12,b.z+12)<Math.hypot(a.x-12,a.z+12)?b:a);
export const CITY_MISSIONS=[
 {label:'Fale com Lia · INTERAGIR',x:0,z:-10,y:0,kind:'talk',color:'#ffd86b'},
 {label:'Ative o sinal no terraço · GANCHO',x:rooftop.x,z:rooftop.z,y:rooftop.height+.18,kind:'roof',color:'#72e8f3'},
 {label:'Recolha o kit de socorro',x:0,z:-36,y:0,kind:'walk',color:'#ffd86b'},
 {label:'Entre no veículo de serviço',x:3,z:-40,y:0,kind:'enter',color:'#ffd86b'},
 {label:'Entregue o kit na estação',x:36,z:-36,y:0,kind:'drive',color:'#74f7ba'},
 {label:'Volte a pé ao ponto de encontro',x:36,z:0,y:0,kind:'walk',color:'#ffd86b'}
];
export function newSession(mode='delivery'){
 if(!MODES[mode])throw new Error('Modo inválido');
 return {mode,x:0,y:0,z:0,heading:0,speed:0,vx:0,vz:0,vy:0,time:0,index:0,score:0,complete:false,collisions:0,feedback:'',vehicle:mode!=='city',grounded:true,grapple:null,car:{x:3,z:-6,heading:0},actionCooldown:0};
}
export function collides(x,z,y=0,r=1.05){if(Math.abs(x)>79||Math.abs(z)>79)return true;return BLOCKS.some(b=>y<b.height+.14&&Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r)}
export function targetFor(s){if(s.mode==='city'){const t=CITY_MISSIONS[s.index];return t?.kind==='enter'?{...t,x:s.car.x,z:s.car.z}:t||null;}const t=MODES[s.mode].targets[s.index];return t?{x:t[0],z:t[1],y:0,label:'Destino '+(s.index+1)+' de '+MODES[s.mode].targets.length}:null}
export function nearbyCar(s){return !s.vehicle&&s.y<1.4&&Math.hypot(s.x-s.car.x,s.z-s.car.z)<4.4}
export function npcPositions(time){const palette=['#e9a54c','#758ed7','#d98286','#73bdad','#c2a1dc'];const p=[{x:0,z:-10,heading:Math.PI,color:'#e9a54c',name:'Lia',phase:0}];
 for(let i=0;i<19;i++){const lane=(i%5-2)*36+(i%2?6:-6),length=130,t=(time*(1.25+(i%3)*.23)+i*17)% (length*2),v=t<length?t:length*2-t,coord=v-65;const horizontal=i%3===0;
 p.push({x:horizontal?coord:lane,z:horizontal?lane:coord,heading:horizontal?(t<length?Math.PI/2:-Math.PI/2):(t<length?Math.PI:0),color:palette[i%palette.length],phase:time*5+i});}
 return p;
}
function progress(s){s.index++;s.score+=150;s.feedback=s.index===CITY_MISSIONS.length?'Missões concluídas! Continue explorando.':'Missão concluída! +150';}
function toggleCar(s){if(s.vehicle){if(Math.abs(s.speed)>2.5){s.feedback='Pare o veículo para sair';return false}const c={x:s.x,z:s.z,heading:s.heading};for(const angle of [s.heading+Math.PI/2,s.heading-Math.PI/2,s.heading+Math.PI]){const x=s.x+Math.sin(angle)*2.8,z=s.z-Math.cos(angle)*2.8;if(!collides(x,z,0,.4)){s.car=c;s.x=x;s.z=z;s.y=0;s.speed=0;s.vx=s.vz=s.vy=0;s.vehicle=false;s.feedback='Você saiu do veículo';return true}}s.feedback='Sem espaço para desembarcar';return false}
 if(!nearbyCar(s)){s.feedback='Aproxime-se do carro para entrar';return false}Object.assign(s,{x:s.car.x,z:s.car.z,y:0,heading:s.car.heading,speed:0,vx:0,vz:0,vy:0,vehicle:true,grapple:null});s.feedback='No volante · segure ACELERAR';return true;
}
function grapple(s){if(s.grapple){s.grapple=null;s.feedback='Gancho solto';return}
 const roof=targetFor(s),candidate=roof?.kind==='roof'&&Math.hypot(roof.x-s.x,roof.z-s.z)<40?roof:BLOCKS.filter(b=>Math.hypot(b.x-s.x,b.z-s.z)<40&&b.height>s.y+2).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];
 if(!candidate){s.feedback='Aproxime-se de um edifício';return}const y=candidate.y??candidate.height+.18;
 s.grapple={x:candidate.x,z:candidate.z,y:y+.05,phase:'lift'};s.vy=0;s.grounded=false;s.feedback='Gancho magnético conectado';
}
function walk(s,input,dt){if(s.grapple){const g=s.grapple;const goal=g.y+.8;if(g.phase==='lift'){s.y=Math.min(goal,s.y+23*dt);if(s.y>=goal)g.phase='cross'}else{const d=Math.hypot(g.x-s.x,g.z-s.z);if(d<.35){s.x=g.x;s.z=g.z;s.y=g.y;s.grapple=null;s.grounded=true;s.speed=0;s.vx=s.vz=0}else{const a=Math.min(d,24*dt);s.x+=(g.x-s.x)*a/d;s.z+=(g.z-s.z)*a/d;s.heading=Math.atan2(g.x-s.x,-(g.z-s.z))}}return}
 const x=clamp(input.steer||0,-1,1),z=clamp(input.throttle||0,-1,1),l=Math.max(1,Math.hypot(x,z)),yaw=input.cameraYaw||0,vel=input.boost?8.2:4.6;
 const vx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*vel/l,vz=(Math.sin(yaw)*x-Math.cos(yaw)*z)*vel/l;
 const k=1-Math.exp(-dt*(s.grounded?14:5));s.vx+=(vx-s.vx)*k;s.vz+=(vz-s.vz)*k;s.speed=Math.hypot(s.vx,s.vz);
 if(s.speed>.2)s.heading=Math.atan2(s.vx,-s.vz);if(input.jump&&s.grounded){s.vy=7.8;s.grounded=false}
 const dx=s.vx*dt,dz=s.vz*dt;if(!collides(s.x+dx,s.z,s.y,.37))s.x+=dx;else s.vx=0;if(!collides(s.x,s.z+dz,s.y,.37))s.z+=dz;else s.vz=0;
 const b=BLOCKS.find(b=>Math.abs(s.x-b.x)<b.hx&&Math.abs(s.z-b.z)<b.hz&&s.y>=b.height+.1);const floor=b?b.height+.18:0;
 s.vy-=18*dt;s.y+=s.vy*dt;if(s.y<=floor){s.y=floor;s.vy=0;s.grounded=true}else{s.grounded=false}
}
function drive(s,input,dt){let throttle=clamp(input.throttle||0,-1,1);if(input.accelerate||input.boost)throttle=Math.max(throttle,1);if(input.reverse)throttle=-1;if(input.brake)throttle=0;const steer=clamp(input.steer||0,-1,1);
 const max=input.boost?24:16,accel=throttle>=0?13:9;s.speed+=throttle*accel*dt;s.speed*=Math.exp(-dt*(input.brake?9:throttle===0?2:.48));s.speed=clamp(s.speed,-8,max);
 s.heading+=steer*1.9*Math.min(Math.abs(s.speed)/2.5,1)*Math.sign(s.speed||1)*dt;
 const dx=Math.sin(s.heading)*s.speed*dt,dz=-Math.cos(s.heading)*s.speed*dt;
 if(!collides(s.x+dx,s.z+dz)){s.x+=dx;s.z+=dz}else{if(!collides(s.x+dx,s.z))s.x+=dx;if(!collides(s.x,s.z+dz))s.z+=dz;if(Math.abs(s.speed)>2){s.collisions++;s.feedback='Cuidado com os obstáculos'}s.speed*=.22}
 s.car={x:s.x,z:s.z,heading:s.heading};
}
export function tick(s,input,dt){dt=clamp(dt,0,.05);if(s.complete)return;s.feedback='';s.time+=dt;s.actionCooldown=Math.max(0,s.actionCooldown-dt);
 if(s.mode==='city'){
  let t=targetFor(s);
  if(input.interact&&s.actionCooldown===0){s.actionCooldown=.35;if(t?.kind==='talk'&&!s.vehicle&&Math.hypot(s.x-t.x,s.z-t.z)<3){progress(s)}else if(toggleCar(s)&&s.vehicle&&t?.kind==='enter')progress(s)}
  if(input.grapple&&!s.vehicle&&s.actionCooldown===0){s.actionCooldown=.35;grapple(s)}
  if(s.vehicle)drive(s,input,dt);else walk(s,input,dt);
  t=targetFor(s);if(t){const d=Math.hypot(s.x-t.x,s.z-t.z),vertical=Math.abs(s.y-t.y);if((t.kind==='roof'&&!s.vehicle&&d<2.7&&vertical<1.5)||(t.kind==='walk'&&!s.vehicle&&d<3.8&&vertical<1.4)||(t.kind==='drive'&&s.vehicle&&d<5.2))progress(s);}
  return;
 }
 drive(s,input,dt);const target=MODES[s.mode].targets[s.index];if(target&&Math.hypot(s.x-target[0],s.z-target[1])<5.2){s.index++;s.score+=s.mode==='delivery'?100:50;s.feedback=s.mode==='delivery'?'Entrega concluída! +100':'Checkpoint! +50';if(s.index===MODES[s.mode].targets.length){s.complete=true;s.speed=0;s.feedback='Missão concluída!'}}
}

// Preserve real-time movement on slow GPUs/CPU. Small simulation steps keep collision
// detection reliable; action impulses run once even if a frame spans many steps.
export function advanceFrame(s,input,elapsed){
 const total=clamp(elapsed,0,.5);const steps=Math.max(1,Math.ceil(total/.025));const dt=total/steps;let feedback='';
 for(let i=0;i<steps;i++){tick(s,i?{...input,jump:false,interact:false,grapple:false}:input,dt);if(s.feedback)feedback=s.feedback}
 s.feedback=feedback;
}
