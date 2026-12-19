export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const MODES={
 delivery:{title:'Distrito Aurora',targets:[[0,-36],[36,-36],[36,0],[72,0],[72,36],[36,36],[0,36]],label:'Entregas'},
 race:{title:'Rota Relâmpago',targets:[[0,-36],[36,-36],[72,-36],[72,0],[72,36],[36,36],[0,36],[0,0]],label:'Contrarrelógio'},
 free:{title:'Modo Livre',targets:[],label:'Exploração'}
};
export const BLOCKS=[];
for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){const x=i*36+18,z=j*36+18;
  for(const dx of [-6,6])for(const dz of [-6,6]){if((i+j+dx+dz)%7===0)continue;BLOCKS.push({x:x+dx,z:z+dz,hx:4.7,hz:4.9,height:7+((Math.abs(i*53+j*31+dx*3+dz*5)%19))})}}
export function newSession(mode='delivery'){if(!MODES[mode])throw new Error('Modo inválido');return {mode,x:0,z:0,heading:0,speed:0,time:0,index:0,score:0,complete:false,collisions:0,feedback:''}}
export function collides(x,z){if(Math.abs(x)>79||Math.abs(z)>79)return true;return BLOCKS.some(b=>Math.abs(x-b.x)<b.hx+1.05&&Math.abs(z-b.z)<b.hz+1.05)}
export function tick(s,input,dt){dt=clamp(dt,0,.05);if(s.complete)return;const throttle=clamp(input.throttle||0,-1,1),steer=clamp(input.steer||0,-1,1);
 s.feedback='';s.time+=dt;const max=input.boost?24:16;const accel=throttle>=0?13:9;
 s.speed+=throttle*accel*dt;s.speed*=Math.exp(-dt*(input.brake?7.5:throttle===0?2.0:.48));s.speed=clamp(s.speed,-8,max);
 const turn=steer*1.9*(Math.min(Math.abs(s.speed)/4,1))*Math.sign(s.speed||1);s.heading+=turn*dt;
 const dx=Math.sin(s.heading)*s.speed*dt,dz=-Math.cos(s.heading)*s.speed*dt;
 if(!collides(s.x+dx,s.z+dz)){s.x+=dx;s.z+=dz}else{if(!collides(s.x+dx,s.z))s.x+=dx;if(!collides(s.x,s.z+dz))s.z+=dz;if(Math.abs(s.speed)>2){s.collisions++;s.feedback='Cuidado com os obstáculos';}s.speed*=.22}
 const target=MODES[s.mode].targets[s.index];if(target&&Math.hypot(s.x-target[0],s.z-target[1])<5.2){s.index++;s.score+=s.mode==='delivery'?100:50;s.feedback=s.mode==='delivery'?'Entrega concluída! +100':'Checkpoint! +50';if(s.index===MODES[s.mode].targets.length){s.complete=true;s.speed=0;s.feedback='Missão concluída!'}}
}
